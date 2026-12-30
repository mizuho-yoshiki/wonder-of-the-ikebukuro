// Hold the eye still and separate the depth hand-off from the change of
// paint. Also walk in both directions with the real scheduler. Screenshots
// always come from the full street, with the same near and far neighbours.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { elevation } from '../src/pavement.ts'
import { streetDistance, frontRange } from '../src/shops/frontStreet.ts'
import { frontLayout } from '../src/shops/frontSites.ts'
import city from '../public/city.json' with { type: 'json' }
const layout = frontLayout(city.buildings)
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
    ]) {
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
        const { shots, dist, peak, drift, other, band } = await p.evaluate(
          ({ name, sky }) => {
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
            let prev = depth
            for (const t of hasMix ? steps.slice(1) : [1]) {
              const cur = px(1, t, t === 0.5 ? 'mid' : t === 1 ? 'full' : undefined)
              data.push(diff(prev, cur))
              prev = cur
            }
            const drift = diff(far, depth)
            const other = diff(far, prev)
            const peak = data.reduce((a, b) => (b[0] > a[0] ? b : a))
            w.frame(1, 0)
            return { shots, dist: r.distance, peak, drift, other, band: hasMix }
          },
          { name, sky },
        )
        for (const [k, image] of Object.entries(shots))
          await writeFile(join(dir, id + '-' + k + '.png'), Buffer.from(image, 'base64'))
        const report = { id, dist, band, drift, other, peak }
        console.log(id, [dist, ...drift, ...other, ...peak].map((v) => v.toFixed(3)).join(' '))
        reports.push(report)
        assert.equal(band, !baseline)
        if (baseline) continue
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
