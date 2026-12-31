// Hold the eye still and separate the depth hand-off from the change of
// paint. Also walk in both directions with the real scheduler. Screenshots
// always come from the full street, with the same near and far neighbours.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { towerProps, northPiers } from '../src/shops/junctionSites.ts'
import { elevation } from '../src/pavement.ts'
import { streetDistance, frontRange } from '../src/shops/frontStreet.ts'
import { frontLayout } from '../src/shops/frontSites.ts'
import city from '../public/city.json' with { type: 'json' }
const layout = frontLayout(city.buildings)
const piers = towerProps
  .filter(({ kind }) => kind === 'pillar')
  .map(({ center: [x, z], yaw }) => {
    const front = northPiers.shaft.back - northPiers.shaft.depth / 2
    return [x - Math.sin(yaw) * front, z - Math.cos(yaw) * front]
  })
const dir = process.env.OUTPUT || '.dev/approach'
await mkdir(dir, { recursive: true })
const b = process.env.WEBKIT_EXECUTABLE_PATH
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
  : await chromium.launch({
      executablePath: process.env.CHROME || '/usr/bin/chromium',
      args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
    })
const reports = []
const baseline = process.env.OLD === '1'
try {
  for (const phone of [false, true]) {
    const approach = phone ? [-39.88, -147.67] : [-43.88, -138.49]
    const yaw = phone ? 0.58 : 0.55
    const { p, errors } = await shopPage(b, {
      phone,
      lite: phone,
      spot: 'gosaro',
      pose: [...approach, yaw, 0.25, 64],
      people: false,
      seed: 163,
      viewport: phone ? { width: 390, height: 844 } : { width: 920, height: 560 },
      sky: 'day',
    })
    for (const [name, start, angle, pitch] of [
      ['sumitomo', approach, yaw, 0.25],
      ['tower', phone ? [-53.3, -187.97] : [-43.85, -183.84], -2.29, 0.36],
      [
        'goko',
        phone ? [46.745, -89.033] : [54.63, -84.34],
        phone ? -0.559 : -0.649,
        phone ? 0.243 : 0.204,
      ],
      ['katsu', phone ? [42.62, -81.39] : [42.62, -71.39], phone ? 0.101 : 0.076, phone ? 0.265 : 0.204],
    ]) {
      if (baseline && ['goko', 'katsu'].includes(name)) continue // New full facades since v1.6.3.
      const site = layout.sites.find((s) => s.name === name)
      const { full, end } = frontRange(phone, site.distant, name)
      const [x, z] = start
      const h = elevation(x, z) + 1.61
      await p.evaluate(
        ({ x, z, h, angle, pitch }) => {
          const { cam, world: w } = window.shop
          cam.position.set(x, h, z)
          cam.rotation.set(pitch, -angle, 0, 'YXZ')
          cam.updateMatrixWorld()
          w.walker.set(x, h - 1.61, z)
          w.frame(0, 0)
        },
        { x, z, h, angle, pitch },
      )
      await p.waitForFunction(
        () => {
          const { fronts, world: w } = window.shop
          w.frame(1, 0)
          return fronts.texture.loaded.value === 1 && !fronts.rows.some((r) => r.status === 'loading')
        },
        null,
        { timeout: 90000, polling: 135 },
      )
      for (const sky of (process.env.SKIES || 'day,rain').split(',')) {
        const id = (phone ? 'phone' : 'pc') + '-' + name + '-' + sky
        const {
          shots,
          dist,
          peak,
          drift,
          other,
          band,
          exchange,
          columns,
          isolated,
          obscured,
          facades,
          signs,
        } = await p.evaluate(
          ({ name, sky, piers }) => {
            const { scene, cam, world: w, fronts: f, gpu, mirror } = window.shop
            document.querySelector('[data-time="' + sky + '"]').click()
            w.business.step(w.minute, 12)
            for (let i = 0; i < 20; i++) w.frame(1, i === 0 ? 0 : 0.05)
            const index = f.rows.findIndex((r) => r.site.name === name)
            const r = f.rows[index],
              state = f.states[index]
            if (!r.model) throw Error(name + ' at ' + r.distance + 'm ' + r.status)
            const gl = gpu.getContext()
            const shots = {}
            const data = []
            const steps = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
            const px = (cover, detail, key) => {
              state.x = cover
              r.model.update(
                w,
                cam,
                gpu.domElement.height,
                cover,
                state.y,
                1 - state.y,
                undefined,
                undefined,
                detail,
              )
              gpu.info.reset()
              mirror(gpu, cam, 2 + detail * 10 + cover)
              gpu.render(scene, cam)
              const image = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4)
              gl.readPixels(
                0,
                0,
                gl.drawingBufferWidth,
                gl.drawingBufferHeight,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                image,
              )
              if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Invalid render')
              if (key) shots[key] = gpu.domElement.toDataURL('image/png').split(',')[1]
              return image
            }
            const diff = (a, b) => {
              let total = 0,
                n = 0
              for (let j = 0; j < a.length; j += 4) {
                const v =
                  (Math.abs(a[j] - b[j]) +
                    Math.abs(a[j + 1] - b[j + 1]) +
                    Math.abs(a[j + 2] - b[j + 2])) /
                  3
                total += v
                if (v > 25) n++
              }
              return [(total * 4) / a.length, (n * 400) / a.length]
            }
            const hasMix = typeof r.detail === 'number'
            gpu.shadowMap.needsUpdate = true

            const far = px(0, 0, 'far')
            const depth = px(1, 0, 'depth')
            // For a fixed lens, a half-masked pixel should match the far or
            // near colour. MSAA at edges can mix them. Reject colours well
            // outside both endpoints, e.g. a low atlas mip sampled after
            // discarding the neighbouring fragments needed for derivatives.
            const exchange = []
            for (const cover of hasMix ? [0.25, 0.5, 0.75] : []) {
              const image = px(cover, 0, 'cover-' + cover * 100)
              let outliers = 0
              for (let j = 0; j < image.length; j += 4) {
                let error = 0
                for (let k = j; k < j + 3; k++) {
                  const low = Math.min(far[k], depth[k])
                  const high = Math.max(far[k], depth[k])
                  error += Math.max(0, low - image[k], image[k] - high)
                }
                if (error > 3 * 25) outliers++
              }
              exchange.push((outliers * 400) / image.length)
            }
            // The two endpoints can both be valid frames while the window
            // is mistakenly printed on a pillar. Check the real projected
            // centres of the eight fixed piers, high enough to clear tables.
            const columns = [],
              isolated = [],
              obscured = []
            if (name === 'tower' && hasMix) {
              // A tree or a passing vehicle can hide a shaft in BOTH layers.
              // Keep the full street for saved pictures and main checks. For
              // validation only, draw two additional passes on a spare layer.
              const plane = scene.getObjectByName('street/distant')
              const masks = new Map([[cam, cam.layers.mask]])
              let flat, solid
              try {
                for (const root of [plane, r.model.scene])
                  root.traverse((o) => {
                    masks.set(o, o.layers.mask)
                    o.layers.enable(30)
                  })
                cam.layers.set(30)
                flat = px(0, 0)
                solid = px(1, 0)
              } finally {
                for (const [o, mask] of masks) o.layers.mask = mask
              }
              const { drawingBufferWidth: width, drawingBufferHeight: height } = gl
              for (const [x, z] of piers) {
                const diffs = [],
                  close = []
                let behind = 0
                for (const heightAboveGround of [2.7, 3.4, 4.1, 4.8, 5.5]) {
                  const point = cam.position
                    .clone()
                    .set(x, r.site.level + heightAboveGround, z)
                    .project(cam)
                  const a = Math.floor((point.x * 0.5 + 0.5) * width)
                  const b = Math.floor((point.y * 0.5 + 0.5) * height)
                  if (a < 0 || a >= width || b < 0 || b >= height || Math.abs(point.z) >= 1) continue
                  const i = 4 * (b * width + a)
                  const diffAt = (a, b) => {
                    let delta = 0
                    for (let c = i; c < i + 3; c++) delta += Math.abs(a[c] - b[c])
                    return delta / 3
                  }
                  if (diffAt(flat, far) > 12) behind++
                  close.push(diffAt(flat, solid))
                  diffs.push(diffAt(far, depth))
                }
                if (diffs.length !== 0 && diffs.length !== 5) throw Error('Partial pillar')
                const average = (values) =>
                  values.length ? values.reduce((sum, x) => sum + x) / values.length : null
                columns.push(average(diffs))
                isolated.push(average(close))
                obscured.push(behind)
              }
            }
            let prev = depth
            for (const t of hasMix ? steps.slice(1) : [1]) {
              const cur = px(1, t, t === 0.5 ? 'mid' : t === 1 ? 'full' : undefined)
              data.push(diff(prev, cur))
              prev = cur
            }
            // An even crossfade can still take an entire wall from blue-black
            // to pale grey. Compare matching upper floors in a fixed lens.
            // Use actual wall coordinates: a whole-frame average hides a
            // small building in a PC view and gives the sky too much weight.
            const facades = [],
              signs = []
            const width = gl.drawingBufferWidth
            const height = gl.drawingBufferHeight
            const ray = cam.position.clone()
            const luma = (image, i) => image[i] * 0.2126 + image[i + 1] * 0.7152 + image[i + 2] * 0.0722
            function compare(cols, rows, point) {
              let low = 0,
                high = 0,
                count = 0,
                error = 0
              const rgb = [0, 0, 0]
              for (let u = 0; u < cols; u++)
                for (let v = 0; v < rows; v++) {
                  point(u / (cols - 1), v / (rows - 1)).project(cam)
                  const a = Math.floor((ray.x * 0.5 + 0.5) * width),
                    b = Math.floor((ray.y * 0.5 + 0.5) * height)
                  if (ray.z < -1 || ray.z > 1 || a < 0 || a >= width || b < 0 || b >= height) continue
                  const i = (b * width + a) * 4
                  low += luma(far, i)
                  high += luma(prev, i)
                  error += Math.abs(luma(far, i) - luma(prev, i))
                  for (let k = 0; k < 3; k++) rgb[k] += far[i + k] - prev[i + k]
                  count++
                }
              // Removing the common channel shift separates tint from brightness.
              return {
                count,
                far: low / count,
                full: high / count,
                abs: error / count,
                cast: (Math.max(...rgb) - Math.min(...rgb)) / count,
                rgb: rgb.map((n) => n / count),
              }
            }
            const sampleWall = (face, from, to, bottom, top) => {
              const { l, r: end } = r.site.faces[face]
              const score = compare(26, 21, (u, v) => {
                const t = from + (to - from) * u
                return ray.set(
                  l[0] + (end[0] - l[0]) * t,
                  r.site.level + bottom + (top - bottom) * v,
                  l[1] + (end[1] - l[1]) * t,
                )
              })
              facades.push({ face, ...score })
            }
            if (name === 'goko') {
              sampleWall(0, 0.08, 0.93, 7.5, 19.5)
              sampleWall(1, 0.04, 0.62, 8.5, 19.1)
              // Across the avenue we see both stacks. A tree obscures
              // the return sign, whose position is checked on the GLB.
              const { l, r: end, width: span } = r.site.faces[0]
              const c = (end[0] - l[0]) / span,
                s = (end[1] - l[1]) / span
              const eye = (cam.position.x - l[0]) * c + (cam.position.z - l[1]) * s
              for (const board of r.site.boards) {
                if (board.face !== 0) continue
                const x = board.x + 0.098 * Math.sign(eye - board.x)
                const score = compare(5, 16, (u, v) => {
                  const depth = board.y + (u - 0.5) * 0.7 * board.width
                  return ray.set(
                    l[0] + c * x + s * depth,
                    r.site.level + board.z + (v - 0.5) * 0.84 * board.height,
                    l[1] + s * x - c * depth,
                  )
                })
                signs.push({ label: board.label, x, ...score })
              }
            }
            if (name === 'katsu') sampleWall(0, 0.08, 0.92, 13.6, 24.4)
            const drift = diff(far, depth)
            const other = diff(far, prev)
            const peak = data.reduce((a, b) => (b[0] > a[0] ? b : a))
            w.frame(1, 0)
            return {
              shots,
              dist: r.distance,
              peak,
              drift,
              other,
              exchange,
              columns,
              isolated,
              obscured,
              facades,
              signs,
              band: hasMix,
            }
          },
          { name, sky, piers },
        )
        for (const [k, image] of Object.entries(shots))
          await writeFile(join(dir, id + '-' + k + '.png'), Buffer.from(image, 'base64'))
        const report = {
          id,
          dist,
          band,
          drift,
          other,
          peak,
          exchange,
          columns,
          isolated,
          obscured,
          facades,
          signs,
        }
        console.log(
          id,
          [dist, ...drift, ...other, ...peak, ...exchange].map((v) => v.toFixed(3)).join(' '),
        )
        reports.push(report)
        assert.equal(band, !baseline)
        if (baseline) continue
        // Percent of the full frame, with margin for sample coverage at
        // silhouettes and reflections. The original tower reached 7.16%.
        assert.equal(exchange.length, 3)
        assert.ok(
          exchange.every((v) => v < 0.03),
          'unexpected colours while transferring geometry: ' + id + ' ' + exchange.join(' / '),
        )
        if (name === 'tower') {
          for (const series of [columns, isolated]) {
            const visible = series.filter((v) => v !== null)
            assert.equal(series.length, 8)
            assert.equal(visible.length, phone ? 3 : 8, 'pillar framing: ' + id)
            // Allow small differences at MSAA edges. Even under rain the
            // projected shop used to shift some shafts by >20 on average.
            assert.ok(
              visible.every((v) => v < 12),
              'pillar colour: ' + id + ' ' + visible,
            )
          }
        }
        if (name === 'goko') {
          assert.equal(signs.length, 8)
          for (const sign of signs) {
            assert.equal(sign.count, 80)
            assert.ok(sign.abs < 46, 'projecting sign: ' + id + ' ' + JSON.stringify(sign))
          }
        }
        if (name === 'goko' || name === 'katsu') {
          assert.equal(facades.length, name === 'goko' ? 2 : 1)
          for (const wall of facades) {
            assert.ok(wall.count >= 400, 'wall outside shot: ' + id)
            assert.ok(wall.cast < 7, 'facade tint: ' + id + ' ' + JSON.stringify(wall))
            // Before daylight compensation the walls differed by 36–50
            // code values in the day and by 10–19 on a rainy night.
            assert.ok(
              Math.abs(wall.full - wall.far) < (sky === 'day' ? 11 : sky === 'rain' ? 8 : 15),
              'upper facade: ' + id + ' ' + JSON.stringify(wall),
            )
          }
        }
        assert.ok(drift[0] < other[0], 'geometry hand-off exceeds old step: ' + id)
        assert.ok(peak[0] < other[0] * 0.35, 'uneven approach: ' + id)
      }
      // Walk back over both thresholds, then stand still. The long material
      // ramp should not reset at any of the old depth cutoffs.
      const [a, c] = site.faces[0].l
      const vec = [x - a, z - c].map((v) => v / Math.hypot(x - a, z - c))
      const track = []
      for (let j = -160; j < 182; j++) {
        const xx = x + vec[0] * j * 0.115,
          zz = z + vec[1] * j * 0.115,
          d = streetDistance(site, xx, zz)
        if (d >= full - 2 && d <= end + 1) track.push([xx, zz, d])
      }
      const { rows: walk, timings } = await p.evaluate(
        ({ name, track }) => {
          const { cam, world: w, fronts: f, scene, gpu, mirror } = window.shop
          const i = f.rows.findIndex((r) => r.site.name === name)
          const r = f.rows[i]
          const path = [...track, ...track.toReversed(), ...Array(21).fill(track[0])]
          const gl = gpu.getContext()
          const pixels = new Uint8Array(4)
          const timings = []
          const rows = path.map(([x, z], j) => {
            cam.position.x = x
            cam.position.z = z
            cam.updateMatrixWorld()
            w.walker.set(x, w.walker.y, z)
            w.frame(20 + j / 30, 1 / 30)
            if (j % Math.floor(track.length / 5) === 0 || j === path.length - 1) {
              const start = performance.now()
              gpu.info.reset()
              mirror(gpu, cam, 20 + j / 30)
              gpu.render(scene, cam)
              gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
              if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Invalid walkthrough')
              timings.push({
                ms: performance.now() - start,
                d: r.distance,
                shade: r.detail,
                count: f.rows.filter((row) => row.model).length,
                calls: gpu.info.render.calls,
                triangles: gpu.info.render.triangles,
                textures: gpu.info.memory.textures,
                geometries: gpu.info.memory.geometries,
              })
            }
            return [r.distance, r.detail, f.states[i].x]
          })
          return { rows, timings }
        },
        { name, track },
      )
      reports.at(-1).walk = timings
      assert.ok(walk.length >= 100 && timings.length >= 10)
      if (baseline) continue
      assert.ok(
        walk.every(([, v], i) => i === 0 || Math.abs(v - walk[i - 1][1]) < 0.024),
        name,
      )
      assert.ok(walk.some(([, v]) => v < 0.1) && walk.some(([, v]) => v > 0.97), name)
      assert.equal(walk.at(-1)[2], 1)
    }
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await b.close()
  await writeFile(join(dir, 'results.json'), JSON.stringify(reports, null, 2))
}
