// Live movement and WebGL frames on the park and junction routes and both station crossings.
// Run against dist. No production hook, no public page or telemetry.
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { shopPage } from '../tools/shop-page.mjs'
import { elevation } from '../src/pavement.ts'
import { walks } from '../design/walks.mjs'
import { crossings } from '../src/traffic/network.ts'
import { avenueCrossings, busArm, diagonal } from '../src/avenuePlan.ts'
import { firstFork, kanameMasts } from '../src/kanamePlan.ts'
import { firstArm, junctionCrossings } from '../src/junctionPlan.ts'

const districtRoutes = walks.filter((r) =>
  [
    'gosaro',
    'it-tower',
    'excelsior',
    'westpark',
    'azalea-west',
    'yokocho',
    'kaneko',
    'c1b',
    'futamata',
    'rikkyo',
    'it-west',
  ].includes(r.spot),
)
assert.equal(districtRoutes.length, 16)
assert.equal(junctionCrossings.length, 9) // Five at the junction and four by the park.
assert.deepEqual(avenueCrossings, [crossings[busArm], crossings[diagonal]])
const routes = [...districtRoutes, ...avenueCrossings.map((path) => ({ path }))]
// Keep the independent outbound order aligned with design/walks.mjs.
// Verify each trip so a reverse-only failure cannot hide in the union.
const outbound = [
  [5], // Station
  [2], // Theatre
  [9, 10, 6, 7, 8], // Five-way junction, clockwise from C9
  [], // IT tower from C7
  [], // Hotel from C6
  [11], // Theatre exit 2a
  [12, 14, 13, 11], // Four corners by the park
  [], // IT tower from the south
  [], // The two faces of STRIX
  [], // The side street and north crossing (no signal)
  [], // Kaneko-en to the hotel
  [17, 18], // C1b, across the fork, Rikkyo-dori
  [], // West end and police box
  [], // South side of Rikkyo-dori
  [19], // IT tower to Kandaya
  [], // C7 along the north wall
  [busArm],
  [diagonal],
]
assert.equal(outbound.length, routes.length)
const requiredArms = [
  ...junctionCrossings.map((_, i) => firstArm + i),
  busArm,
  diagonal,
  ...kanameMasts.map((_, i) => firstFork + i),
]
const out = process.env.OUT
if (out) await mkdir(out, { recursive: true })
const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
const chrome = process.env.WEBKIT_EXECUTABLE_PATH
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
  : await chromium.launch({
      executablePath: process.env.CHROME || '/usr/bin/chromium',
      args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
    })
const cadence = 0.065,
  speed = 1.62
function steps(path) {
  const result = []
  let distance = 0
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      len = gap(a, b),
      n = Math.ceil(len / speed / cadence)
    // Identify complete zebra crossings, including the station approach.
    const arm = crossings.findIndex(
      ([p, q]) => (gap(p, a) < 0.01 && gap(q, b) < 0.01) || (gap(p, b) < 0.01 && gap(q, a) < 0.01),
    )
    const yaw = Math.atan2(b[0] - a[0], a[1] - b[1])
    for (let k = 0; k < n; k++) {
      const x = a[0] + ((b[0] - a[0]) * k) / n,
        z = a[1] + ((b[1] - a[1]) * k) / n
      result.push([x, z, elevation(x, z), yaw, k === 0 ? arm : -1, len / speed, distance])
      distance += len / n
    }
  }
  const [x, z] = path.at(-1)
  result.push([x, z, elevation(x, z), result.at(-1)[3], -1, 0, distance])
  return result
}
async function check(phone, sky) {
  const key = (phone ? 'phone-' : 'pc-') + sky
  const { p, errors } = await shopPage(chrome, {
    spot: 'gosaro',
    view: null,
    phone,
    lite: phone,
    traffic: true,
    sky,
    season: sky === 'day' ? 'summer' : 'autumn',
    clock: sky === 'day' ? '13:36' : '20:22',
    people: true,
    seed: 206,
    viewport: phone ? { width: 390, height: 844 } : { width: 920, height: 560 },
  })
  try {
    await p.evaluate(
      ({ sky, dt, phone, markings }) => {
        const { world: w, cam, gpu, mirror, scene, fronts, studies, optician } = window.shop
        const life = window.activeLife,
          road = window.roadTest
        if (
          road?.signals?.length !== markings.length ||
          !life?.update ||
          life.blocks !== road.blocks ||
          w.mobile !== phone ||
          w.wetness > 0 !== (sky === 'rain')
        )
          throw Error('Scene hooks, sky or device')
        // The motion test waits on indices in the live bundle. Check both
        // ends so a reordered or reversed crossing cannot pass by count.
        for (const [i, [[x, z], [u, v]]] of markings.entries()) {
          const g = road.signals[i]
          const error = Math.hypot(
            g.x - x,
            g.z - z,
            g.x + g.dx * g.length - u,
            g.z + g.dz * g.length - v,
          )
          if (g.i !== i || !(error < 1e-5)) throw Error('Signal alignment ' + i)
        }
        let time = 0,
          x,
          z,
          loaded = new Set(),
          ticked = 0
        function advance(delta) {
          time += delta
          life.update(delta, x, z, true, sky)
          w.detail.update(x, z)
          w.frame(time, delta)
          if (delta > 0) ticked++
          for (const r of fronts.rows) if (r.model) loaded.add(r.site.name)
        }
        function pass(points) {
          const signals = [],
            traffic = []
          for (const [u, v, floor, yaw, arm, crossTime] of points) {
            if (x !== undefined) {
              const [a, b] = w.move(x, z, u - x, v - z)
              if (Math.hypot(a - u, b - v) > 0.0001) throw Error('Obstruction ' + [x, z, u, v, a, b])
              let n = 0
              while (life.blocks(x, z, u, v)) {
                if (++n * dt > 105) throw Error('Vehicle did not clear ' + [x, z])
                advance(dt)
              }
              if (n) traffic.push(n)
            }
            x = u
            z = v
            w.walker.set(x, floor, z)
            cam.position.set(x, floor + 1.61, z)
            cam.rotation.set(0.032, -yaw, 0, 'YXZ')
            cam.fov = phone ? 77 : 64
            cam.updateProjectionMatrix()
            cam.updateMatrixWorld()
            advance(dt)
            if (arm >= 0) {
              const s = road.signals[arm]
              let waited = 0
              while (!s.greenMan || s.walkDuration - s.elapsed < crossTime + 0.15) {
                if (waited > 128) throw Error('Signal did not change ' + [x, z, arm, s.stage, s.elapsed])
                advance(dt)
                waited += dt
              }
              signals.push([arm, Math.round(waited * 10) / 10])
            }
          }
          return { signals, traffic, ticked }
        }
        function settle() {
          advance(0)
          return (
            !w.detail.stats().pending &&
            fronts.texture.loaded.value === 1 &&
            optician.status !== 'loading' &&
            [...studies.stores.values(), ...fronts.rows].every((r) => r.status !== 'loading')
          )
        }
        function snapshot(num) {
          for (let j = 0; j < 7; j++) advance(dt)
          const broken = [optician, ...studies.stores.values(), ...fronts.rows].filter((r) =>
            ['error', 'fallback'].includes(r.status),
          )
          if (broken.length) throw Error('Missing assets ' + broken.map((r) => r.site?.name))
          const gl = gpu.getContext()
          gpu.info.reset()
          gpu.shadowMap.needsUpdate = true
          const start = gpu.info.render.frame
          mirror(gpu, cam, 10000 + num)
          const reflected = start !== gpu.info.render.frame
          gpu.render(scene, cam)
          const pixels = new Uint8Array(4)
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
          const { calls, triangles } = gpu.info.render
          if (
            gl.isContextLost() ||
            gl.getError() !== gl.NO_ERROR ||
            calls < 1 ||
            triangles === 0 ||
            !w.clear(x, z, 0.31)
          )
            throw Error('Invalid frame ' + [x, z, num])
          return {
            x,
            z,
            time,
            reflected,
            calls,
            triangles,
            models: fronts.rows.filter((r) => r.model).map((r) => r.site.name),
            memory: { ...gpu.info.memory },
            image: gpu.domElement.toDataURL('image/jpeg', 0.92).split(',')[1],
          }
        }
        window.tripTest = {
          start: () => {
            x = z = undefined
          },
          pass,
          settle,
          snapshot,
          loaded,
        }
      },
      { sky, dt: cadence, phone, markings: crossings },
    )
    // The map boundary alone does not contain building setbacks, handrails
    // or trees. Sample the live world, including both ends of each segment,
    // before simulating travel and waiting for traffic below.
    const clearance = await p.evaluate(
      (paths) => {
        const { world } = window.shop
        let samples = 0
        for (const [i, path] of paths.entries()) {
          for (let j = 1; j < path.length; j++) {
            const [x, z] = path[j - 1]
            const [u, v] = path[j]
            const count = Math.max(1, Math.ceil(Math.hypot(u - x, v - z) / 0.08))
            for (let k = 0; k <= count; k++) {
              const t = k / count
              const a = x * (1 - t) + u * t
              const b = z * (1 - t) + v * t
              if (!world.clear(a, b, 0.255)) throw Error('Blocked segment ' + [i, j, a, b])
              samples++
            }
          }
        }
        return samples
      },
      routes.map(({ path }) => path),
    )
    const snapshots = [],
      trips = [],
      arms = new Set()
    for (const [i, { path }] of routes.entries()) {
      await p.evaluate(() => window.tripTest.start())
      for (const back of [false, true]) {
        const track = steps(back ? path.toReversed() : path)
        const meters = track.at(-1)[6]
        const entry = { i, back, meters, steps: track.length, signals: [], traffic: [] }
        let point = 0
        const stops = [
          0,
          ...[0.34, 0.68].map((f) => track.findIndex((k) => k[6] >= f * meters)),
          track.length - 1,
        ]
        for (const stop of stops) {
          // Yield to the loader between short runs. Time outside the loop
          // does not advance the traffic or the daylight in this pass.
          while (point <= stop) {
            const slice = track.slice(point, Math.min(stop + 1, point + 40))
            const res = await p.evaluate((s) => window.tripTest.pass(s), slice)
            entry.signals.push(...res.signals)
            entry.traffic.push(...res.traffic)
            res.signals.forEach(([arm]) => arms.add(arm))
            point += slice.length
          }
          await p.waitForFunction(() => window.tripTest.settle(), null, { polling: 70, timeout: 90000 })
          const n = snapshots.length
          const { image, ...data } = await p.evaluate((n) => window.tripTest.snapshot(n), n)
          if (out) await writeFile(out + '/' + key + '-' + n + '.jpg', Buffer.from(image, 'base64'))
          snapshots.push({ i, back, ...data })
        }
        assert.deepEqual(
          entry.signals.map(([arm]) => arm),
          back ? outbound[i].toReversed() : outbound[i],
          key + ' route ' + (i + 1) + (back ? ' back' : ' out'),
        )
        trips.push(entry)
        console.log(
          key,
          'route',
          i + 1,
          back ? 'back' : 'out',
          meters.toFixed(2),
          'm',
          JSON.stringify(entry.signals),
        )
      }
    }
    const loaded = await p.evaluate(() => [...window.tripTest.loaded])
    for (const m of [
      'tower',
      'center',
      'sugiyama',
      'wics',
      'stone',
      'strix',
      'azalea',
      'sumitomo',
      'westpark',
      'civic',
      'koban',
      'kishino',
      'kaneko',
      'sato',
      'kandaya',
      'superhotel',
      'veloce',
      'ezawa',
      'rikkyo',
      'campus',
      'fukushin',
      'yajima',
    ])
      assert.ok(loaded.includes(m), key + ' ' + m)
    assert.deepEqual(
      [...arms].filter((g) => g >= firstArm).sort((a, b) => a - b),
      requiredArms,
    )
    assert.equal(snapshots.length, routes.length * 2 * 4)
    assert.deepEqual(errors, [])
    if (out)
      await writeFile(
        out + '/' + key + '.json',
        JSON.stringify({ trips, snapshots, loaded, clearance }, null, 2) + '\n',
      )
    console.log(
      'PASS',
      JSON.stringify({
        key,
        routes: trips.length,
        clearance,
        frames: snapshots.length,
        metres: Math.round(trips.reduce((n, r) => n + r.meters, 0)),
        models: loaded.length,
        calls: Math.max(...snapshots.map((s) => s.calls)),
        triangles: Math.max(...snapshots.map((s) => s.triangles)),
        reflected: snapshots.filter((s) => s.reflected).length,
      }),
    )
  } finally {
    await p.close()
  }
}
try {
  for (const phone of [false, true])
    if (!process.argv.includes(phone ? '--pc' : '--mobile'))
      for (const sky of ['day', 'rain'])
        if (!process.argv.includes(sky === 'day' ? '--rain' : '--day')) await check(phone, sky)
} finally {
  await chrome.close()
}
