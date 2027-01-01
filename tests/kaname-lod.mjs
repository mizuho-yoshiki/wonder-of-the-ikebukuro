// Separate the distant mesh hand-off from changes in weather, footsteps,
// lighting, and the longer approach that reveals the full materials.
// Use production shaders, the entire street, and one fixed eye per facade.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { walks } from '../design/walks.mjs'
import { surveyRetail } from '../design/retail.mjs'
import { frontLayout, kanameStores } from '../src/shops/frontSites.ts'
import { frontRange, streetDistance, streetExposure } from '../src/shops/frontStreet.ts'
import { elevation } from '../src/pavement.ts'
import city from '../public/city.json' with { type: 'json' }

const { w } = surveyRetail()
const { sites } = frontLayout(city.buildings)
const district = sites.filter(
  ({ name }) => kanameStores.has(name) || name === 'tower' || name === 'strix',
)
const folder = process.env.OUTPUT

// Find a point on a real walk, at the inner edge of the 4 m depth fade.
// Prefer visible frontages over a view blocked by an intervening building.
function approach(site, phone) {
  const limit = frontRange(phone, site.distant, site.name).end - 4
  const candidates = []
  for (const { path } of walks)
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      const point = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      const d = (t) => streetDistance(site, ...point(t)) - limit
      const start = d(0)
      if (start * d(1) > 0) continue
      let lo = 0,
        hi = 1
      for (let k = 0; k < 35; k++) {
        const mid = (lo + hi) * 0.5
        if (d(mid) * start > 0) lo = mid
        else hi = mid
      }
      const [x, z] = point((lo + hi) * 0.5)
      if (streetExposure(site, x, z) < 1 || !w.clear(x, z, 0.25)) continue
      for (const { l, r, tier, width } of site.faces) {
        if (tier || width < 1) continue
        const dx = (l[0] + r[0]) * 0.5 - x,
          dz = (l[1] + r[1]) * 0.5 - z,
          dist = Math.hypot(dx, dz)
        const facing = ((r[1] - l[1]) * dx - (r[0] - l[0]) * dz) / dist / width
        if (facing < 0.08) continue
        let seen = 0
        for (let m = 0.2; m < dist - 3; m += 0.4)
          if (w.clear(x + (dx * m) / dist, z + (dz * m) / dist, 0.01)) seen += 0.4
        const extra = seen - dist + 3
        const score = extra * (extra > 0 ? 0.1 : 0.2) + (facing * width) / dist
        candidates.push({
          x,
          z,
          y: elevation(x, z) + 1.61,
          yaw: Math.atan2(dx, -dz),
          pitch: Math.atan2(1.9, dist),
          id: site.name,
          limit,
          score,
        })
      }
    }
  assert.ok(candidates.length, site.name + ' needs a clear walk at ' + limit + 'm')
  return candidates.sort((a, b) => b.score - a.score)[0]
}

// Full-frame differences can hide a narrow illuminated sign or two metres
// of sky. Limit the second pass to the projected bounds of those objects.
function details(id) {
  const s = sites.find((site) => site.name === id)
  function bounds(label, index, x0, x1, d0, d1, y0, y1) {
    const { l, r, width } = s.faces[index],
      c = (r[0] - l[0]) / width,
      t = (r[1] - l[1]) / width
    const corners = []
    for (const x of [x0, x1])
      for (const d of [d0, d1])
        for (const y of [y0, y1]) corners.push([l[0] + x * c + d * t, y + s.level, l[1] + x * t - d * c])
    return { label, corners }
  }
  if (id === 'rikkyo') return [bounds('roof', 1, -2.55, 9.18, 0, 3.487, 16.756, s.height)]
  const signs = (s.boards ?? []).map(({ label, face, x, y, z, width, height }) =>
    bounds(
      label,
      face,
      x - 0.098,
      x + 0.098,
      y - width / 2,
      y + width / 2,
      z - height / 2,
      z + height / 2,
    ),
  )
  if (id === 'superhotel') signs.push(bounds('stairs', 0, 0, 6.231, 0, 2.78, 0, 3.012))
  return signs
}

async function sample(p, pose, phone) {
  await p.evaluate(
    ({ x, y, z, pitch, yaw, phone }) => {
      const { world: w, cam } = window.shop
      cam.position.set(x, y, z)
      cam.rotation.set(pitch, -yaw, 0, 'YXZ')
      cam.fov = phone ? 77 : 64
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld()
      w.walker.set(x, y, z)
      w.minute = phone ? 815 : 1054
      for (let k = 0; k < 18; k++) {
        w.detail.update(x, z)
        w.frame(2, 0.06)
      }
    },
    { ...pose, phone },
  )
  await p.waitForFunction(
    () => {
      const { world: w, fronts: f, cam } = window.shop
      w.detail.update(cam.position.x, cam.position.z)
      w.frame(2, 0.06)
      return (
        !w.detail.stats().pending &&
        f.texture.loaded.value === 1 &&
        !f.rows.some((r) => r.status === 'loading')
      )
    },
    null,
    { timeout: 90000, polling: 190 },
  )
  return p.evaluate(
    ({ id, limit, regions, save }) => {
      const { world: w, cam, fronts: f, gpu, scene } = window.shop
      const i = f.rows.findIndex((r) => r.site.name === id),
        r = f.rows[i]
      for (let k = 0; k < 24; k++) w.frame(3, 0.06)
      if (!r.model || Math.abs(r.distance - limit) > 0.0001 || r.detail > 1e-5)
        throw Error('range ' + [id, r.distance, limit, r.detail])
      const frames = [],
        shots = []
      const gl = gpu.getContext(),
        width = gl.drawingBufferWidth,
        height = gl.drawingBufferHeight
      if (!width || !height || gl.isContextLost()) throw Error('lost ' + id)
      for (const share of [0, 0.5, 1]) {
        r.blend = share
        w.frame(3, 0)
        if (f.states[i].x !== share) throw Error(id + ' ' + f.states[i].x)
        gpu.render(scene, cam)
        const frame = new Uint8Array(width * height * 4)
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, frame)
        if (gl.getError() !== gl.NO_ERROR || gl.isContextLost()) throw Error('frame ' + id)
        frames.push(frame)
        if (save) shots.push(gpu.domElement.toDataURL('image/png').split(',')[1])
      }
      function compare(a, b, x0 = 0, y0 = 0, x1 = width, y1 = height) {
        let rgb = 0,
          high = 0
        for (let y = y0; y < y1; y++)
          for (let x = x0; x < x1; x++) {
            const k = 4 * (width * y + x)
            const r = b[k] - a[k],
              g = b[k + 1] - a[k + 1],
              b2 = b[k + 2] - a[k + 2]
            rgb += Math.abs(r) + Math.abs(g) + Math.abs(b2)
            if (Math.abs(0.213 * r + 0.715 * g + 0.072 * b2) > 45) high++
          }
        const count = (x1 - x0) * (y1 - y0)
        return { mae: rgb / (3 * count), contrast: (100 * high) / count }
      }
      const [far, mid, near] = frames
      const local = regions.map(({ label, corners }) => {
        const projected = corners.map((pt) =>
          cam.position
            .clone()
            .set(...pt)
            .project(cam),
        )
        const xs = projected.map((q) => ((q.x + 1) * width) / 2),
          ys = projected.map((q) => ((q.y + 1) * height) / 2)
        const x0 = Math.max(0, Math.floor(Math.min(...xs))),
          x1 = Math.min(width, Math.ceil(Math.max(...xs)))
        const y0 = Math.max(0, Math.floor(Math.min(...ys))),
          y1 = Math.min(height, Math.ceil(Math.max(...ys)))
        if (x1 <= x0 || y1 <= y0) throw Error(label + ' out of view')
        return { label, rect: [x0, height - y1, x1, height - y0], ...compare(far, near, x0, y0, x1, y1) }
      })
      return {
        id,
        shots,
        local,
        endpoints: compare(far, near),
        steps: [compare(far, mid), compare(mid, near)],
      }
    },
    { ...pose, regions: details(pose.id), save: !!folder },
  )
}
const browser = process.env.WEBKIT_EXECUTABLE_PATH
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
  : await chromium.launch({
      executablePath: process.env.CHROME || '/usr/bin/chromium',
      args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
    })
const changed = []
try {
  if (folder) await mkdir(folder, { recursive: true })
  for (const phone of [true, false]) {
    const { p, errors } = await shopPage(browser, {
      phone,
      lite: phone,
      spot: 'azalea-west',
      view: null,
      sky: phone ? 'day' : 'dusk',
      clock: phone ? '13:35' : '17:34',
      people: false,
      viewport: phone ? { width: 390, height: 844 } : { width: 920, height: 552 },
    })
    try {
      const poses = district.map((s) => approach(s, phone)).sort((a, b) => b.z - a.z)
      const device = phone ? 'phone' : 'pc'
      const numbers = []
      for (const pose of poses) {
        const { shots, local, endpoints, steps } = await sample(p, pose, phone)
        for (const [i, data] of shots.entries())
          await writeFile(
            folder + '/' + device + '-' + pose.id + '-' + i + '.png',
            Buffer.from(data, 'base64'),
          )
        const row = { ...pose, local, endpoints, steps }
        numbers.push(row)
        for (const { label, mae, contrast } of local) {
          const [tone, area] = label === 'roof' ? [4, 3] : label === 'stairs' ? [21, 15] : [37, 29]
          if (mae > tone || contrast > area) changed.push({ device, ...row })
        }
        for (const { mae, contrast } of [endpoints, ...steps])
          if (mae > (phone ? 0.62 : 0.31) || contrast > (phone ? 0.49 : 0.21)) {
            changed.push({ device, ...row })
            break
          }
      }
      if (folder) await writeFile(folder + '/' + device + '.json', JSON.stringify(numbers, null, 2))
      const worst = (key) => numbers.reduce((a, b) => (a.endpoints[key] > b.endpoints[key] ? a : b))
      console.log(
        device,
        numbers.length,
        'max MAE',
        worst('mae').id,
        worst('mae').endpoints.mae.toFixed(3),
        'max contrast %',
        worst('contrast').id,
        worst('contrast').endpoints.contrast.toFixed(3),
      )
      assert.deepEqual(errors, [])
    } finally {
      await p.close()
    }
  }
} finally {
  await browser.close()
}
assert.deepEqual(changed, [], 'Inspect transition images: ' + JSON.stringify(changed))
