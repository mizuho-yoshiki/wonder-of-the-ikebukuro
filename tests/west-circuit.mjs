// BASE=dist OUTPUT=.dev/circuit PROFILES=pc-normal,phone-lite SKIES=day,rain node tests/west-circuit.mjs
// Physics, traffic and streaming run between stops. Only the named frames are
// rendered. The readback cost on this machine is not a device FPS estimate.
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { formatMinute } from '../src/timetable.ts'
import { crossings } from '../src/traffic/network.ts'
import { frontLayout } from '../src/shops/frontSites.ts'
import { frontRange, streetDistance, streetExposure } from '../src/shops/frontStreet.ts'
import city from '../public/city.json' with { type: 'json' }
import { cadence, clocks, start, trail } from './west-circuit-data.mjs'

const profiles = (process.env.PROFILES ?? 'pc-normal,phone-lite').split(',')
const skies = (process.env.SKIES ?? 'day,rain').split(',')
assert.ok(profiles.every((s) => /^(pc|phone)-(normal|lite)$/.test(s)))
assert.ok(skies.every((s) => Object.hasOwn(clocks, s)))
const out = process.env.OUTPUT
if (out) await mkdir(out, { recursive: true })
const base = process.env.BASE || 'dist'
const { version } = JSON.parse(await readFile(join(base, 'version.json'), 'utf8'))
const { sites } = frontLayout(city.buildings)
const routes = { out: trail(false), back: trail(true) }

// Installed only in the intercepted local copy. Check each actual crossing
// against the live traffic lights before using their phase and duration.
function install({ start, crossings, dt, phone, lite, minute, sky, reload }) {
  const { world: w, cam, gpu, scene, mirror, studies, fronts, optician } = window.shop
  const { activeLife: life, roadTest: road } = window
  let { x, z } = w.walker
  const gl = gpu.getContext()
  const scale = lite ? 0.68 : 1
  const size = [gl.drawingBufferWidth, gl.drawingBufferHeight]
  if (
    !life?.update ||
    life.blocks !== road.blocks ||
    !w.detailedShops ||
    w.mobile !== (phone || lite) ||
    w.season !== 'autumn' ||
    w.minute !== minute ||
    w.wetness > 0 !== (sky === 'rain') ||
    size[0] !== Math.floor(innerWidth * scale) ||
    size[1] !== Math.floor(innerHeight * scale) ||
    Math.hypot(x - start[0], z - start[1], cam.position.x - x, cam.position.z - z) > 1e-5 ||
    !w.clear(x, z) ||
    (reload && performance.getEntriesByType('navigation')[0].type !== 'reload')
  )
    throw Error('Startup ' + JSON.stringify({ x, z, size, minute: w.minute, wet: w.wetness, reload }))
  for (const [i, [[a, b], [u, v]]] of crossings.entries()) {
    const s = road.signals[i]
    if (
      s.i !== i ||
      Math.hypot(s.x - a, s.z - b, s.x + s.dx * s.length - u, s.z + s.dz * s.length - v) > 1e-5
    )
      throw Error('Wrong signal ' + i)
  }
  const pose = [cam.rotation.x, -cam.rotation.y, cam.fov]
  const visits = {},
    current = new Map(),
    signals = []
  let time = 0,
    steps = 0,
    blocked = 0
  function track(name, status, root) {
    if (status === 'fallback' || status === 'error') throw Error('Missing ' + [name, x, z])
    if (status === 'ready' && root?.parent !== scene) throw Error('Detached ' + name)
    const previous = current.get(name)
    if (previous === root) return
    const counts = (visits[name] ??= { loads: 0, releases: 0 })
    if (previous) {
      if (previous.parent) throw Error('Retained ' + name)
      counts.releases++
      current.delete(name)
    }
    if (root) {
      counts.loads++
      current.set(name, root)
    }
  }
  function advance(delta) {
    time += delta
    w.business.step(w.minute, delta)
    studies.prepareFloor(delta)
    life.update(delta, x, z, true, sky)
    w.detail.update(x, z)
    w.frame(time, delta)
    for (const r of fronts.rows) track(r.site.name, r.status, r.model?.scene)
    for (const [name, r] of studies.stores) track(name, r.status, r.gallery?.scene)
    track(
      'owndays',
      optician.status,
      optician.status === 'ready'
        ? (current.get('owndays') ?? scene.getObjectByName('bel/model'))
        : undefined,
    )
  }
  function look(pitch, yaw, fov) {
    cam.rotation.set(pitch, -yaw, 0, 'YXZ')
    cam.fov = fov
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  function walk(batch) {
    for (const [u, v, floor, yaw, arm, n] of batch) {
      const [a, b] = w.move(x, z, u - x, v - z)
      if (Math.hypot(a - u, b - v) > 1e-5 || Math.hypot(u - x, v - z) > 0.15)
        throw Error('Blocked or discontinuous step ' + [steps, x, z, u, v, a, b])
      look(0.035, yaw, phone ? 77 : 64)
      const signal = road.signals[arm]
      let waited = 0
      while (
        (signal && (!signal.greenMan || signal.walkDuration - signal.elapsed < n * dt + 0.15)) ||
        life.blocks(x, z, a, b) ||
        life.visitor.inWay(x, z, a, b)
      ) {
        if (++waited * dt > 128) throw Error('Traffic did not clear ' + [x, z, arm])
        advance(dt)
      }
      if (signal) signals.push({ arm, waitSeconds: Math.round(waited * dt * 10) / 10 })
      else blocked += waited
      x = a
      z = b
      steps++
      w.walker.set(x, floor, z)
      cam.position.set(x, floor + 1.61, z)
      cam.updateMatrixWorld()
      advance(dt)
    }
  }
  function settle() {
    advance(0)
    return (
      !w.detail.stats().pending &&
      fronts.texture.loaded.value === 1 &&
      optician.status !== 'loading' &&
      [...fronts.rows, ...studies.stores.values()].every((r) => r.status !== 'loading')
    )
  }
  function render({ id, yaw, capture }) {
    if (id === 'gosaro' || id === 'return') look(...pose)
    else if (yaw !== undefined) look(0.075, yaw, phone ? 92 : 64)
    // Finish both temporal fades after the last decode, even on a cold start.
    for (let j = 0; j < 14; j++) advance(dt)
    const draws = new Set(),
      saved = new Map()
    gpu.info.reset()
    gpu.shadowMap.needsUpdate = true
    const frame = gpu.info.render.frame
    const pixels = new Uint8Array(size[0] * size[1] * 4)
    // Observe the main pass only. A prefetched or mirror-only building
    // cannot satisfy the simultaneous drawing check.
    for (const [name, root] of current)
      root.traverseVisible((obj) => {
        if (!obj.isMesh) return
        const previous = obj.onBeforeRender
        saved.set(obj, previous)
        obj.onBeforeRender = function (...args) {
          if (args[2] === cam) draws.add(name)
          return previous.apply(this, args)
        }
      })
    const begin = performance.now()
    let reflected
    try {
      mirror(gpu, cam, 10000 + time)
      reflected = gpu.info.render.frame !== frame
      gpu.render(scene, cam)
      gl.readPixels(0, 0, ...size, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    } finally {
      for (const [obj, fn] of saved) obj.onBeforeRender = fn
    }
    const renderReadMs = Math.round(performance.now() - begin)
    let low = Infinity,
      high = -Infinity
    for (let i = 0; i < pixels.length; i += 4 * 101) {
      const light = pixels[i] + pixels[i + 1] + pixels[i + 2]
      low = Math.min(low, light)
      high = Math.max(high, light)
    }
    const { calls, triangles } = gpu.info.render
    if (
      gl.isContextLost() ||
      gl.getError() !== gl.NO_ERROR ||
      !calls ||
      !triangles ||
      high - low < 10 ||
      !w.clear(x, z) ||
      reflected !== (sky === 'rain') ||
      w.minute !== minute ||
      w.detail.stats().pending
    )
      throw Error('Invalid frame ' + [id, x, z, calls, triangles, low, high, reflected, w.minute])
    return {
      x,
      z,
      yaw: -cam.rotation.y,
      calls,
      triangles,
      reflected,
      renderReadMs,
      ...gpu.info.memory,
      programs: gpu.info.programs.length,
      geometryBytes: window.sceneStorage(scene).bytes,
      loaded: [...current.keys()].sort(),
      drawn: [...draws].sort(),
      jpeg: capture ? gpu.domElement.toDataURL('image/jpeg', 0.9).split(',')[1] : undefined,
    }
  }
  // Keep the surrounding sky fixed. Inspect the actual roller group, the
  // shop's power and the neighbouring store with different service hours.
  function hours() {
    const shop = fronts.rows.findIndex((r) => r.site.name === 'passage')
    const other = fronts.rows.findIndex((r) => r.site.name === 'bic')
    const roller = current.get('passage')?.getObjectByName('roller/passage')
    if (!roller?.children.length || fronts.states[shop].x !== 1 || fronts.states[other].x !== 1)
      throw Error('Shop or shutter absent')
    const rows = []
    try {
      for (const [at, power, nearby] of [
        [660, 0, 1],
        [663, 0.5, 1],
        [666, 1, 1],
        [1374, 1, 0],
        [1377, 0.5, 0],
        [1380, 0, 0],
      ]) {
        w.minute = at
        w.frame(time, 0)
        const state = [at, fronts.states[shop].y, fronts.states[other].y, roller.visible, roller.scale.y]
        if (
          state[1] !== power ||
          state[2] !== nearby ||
          state[3] !== power < 1 ||
          state[4] !== Math.max(0.001, 1 - power)
        )
          throw Error('Shutter ' + state)
        rows.push(state)
      }
    } finally {
      w.minute = minute
      w.frame(time, 0)
    }
    return rows
  }
  window.west = {
    walk,
    settle,
    render,
    hours,
    stats: () => ({ visits, steps, signals, blockedSeconds: Math.round(blocked * dt) }),
  }
  return { size, startupMs: Math.round(window.gameLoaded), pose }
}

function checkFrame(row, mobile) {
  for (const site of sites) {
    const { load, unload } = frontRange(mobile, site.distant, site.name)
    const distance = streetDistance(site, row.x, row.z)
    const facing = streetExposure(site, row.x, row.z)
    const loaded = row.loaded.includes(site.name)
    const label = row.id + ' ' + site.name
    // The hysteresis band can legitimately contain different buildings on
    // the return journey. Assert only unambiguous load and release criteria.
    if (distance < load && facing > -10) assert.ok(loaded, 'Missing ' + label)
    if (distance > unload || facing < -17) assert.ok(!loaded, 'Retained ' + label)
  }
  const expected = {
    corner: ['katsu', 'notoya'],
    exit11: ['donut', 'sandwich'],
    cafe: ['cafe'],
    owndays: ['owndays'],
    passage: ['passage'],
    c7: ['tower'],
  }
  for (const name of expected[row.id] ?? [])
    assert.ok(row.drawn.includes(name), row.id + ' did not draw ' + name + ': ' + row.drawn)
}

async function run(browser, profile, sky) {
  const key = profile + '-' + sky
  const phone = profile.startsWith('phone'),
    lite = profile.endsWith('lite')
  const minute = clocks[sky]
  const { p, errors, assets } = await shopPage(browser, {
    base,
    phone,
    lite,
    sky,
    clock: formatMinute(minute),
    season: 'autumn',
    seed: 1616,
    view: null,
    spot: 'gosaro',
    traffic: true,
    people: true,
    viewport: phone ? { width: 390, height: 844 } : { width: 920, height: 560 },
  })
  const report = { version, profile, sky, minute, frames: [], hours: [] }
  let phase = 'boot'
  const setup = (reload) =>
    p.evaluate(install, { start, crossings, dt: cadence, phone, lite, minute, sky, reload })
  async function frame(direction, { id, yaw, metres = 0 }) {
    phase = direction + '-' + id
    const time = Date.now()
    await p.waitForFunction(() => window.west.settle(), null, { polling: 65, timeout: 90000 })
    const settleMs = Date.now() - time
    const { jpeg, ...data } = await p.evaluate((args) => window.west.render(args), {
      id,
      yaw,
      capture: !!out,
    })
    const row = { direction, id, metres: Math.round(metres), settleMs, ...data }
    report.frames.push(row)
    if (out) await writeFile(join(out, key + '-' + phase + '.jpg'), Buffer.from(jpeg, 'base64'))
    assert.deepEqual(errors, [])
    checkFrame(row, phone || lite)
    if (id === 'passage') report.hours.push(await p.evaluate(() => window.west.hours()))
    console.log(key, phase, row.metres + 'm', row.calls, row.triangles, row.drawn.join(','))
  }
  try {
    report.boot = await setup(false)
    await frame('boot', { id: 'gosaro' })
    for (const [direction, route] of Object.entries(routes)) {
      for (const stop of route) {
        phase = direction + '-' + stop.id
        // Yield to network responses and GLB decoding during the walk.
        for (let i = 0; i < stop.steps.length; i += 40)
          await p.evaluate((s) => window.west.walk(s), stop.steps.slice(i, i + 40))
        await frame(direction, stop)
      }
    }
    report.walk = await p.evaluate(() => window.west.stats())
    const sections = Object.values(routes).flat()
    const expectedSteps = sections.flatMap((s) => s.steps)
    assert.equal(report.walk.steps, expectedSteps.length)
    assert.deepEqual(
      report.walk.signals.map((s) => s.arm),
      expectedSteps.map((s) => s[4]).filter((arm) => arm >= 0),
    )
    for (const name of ['passage', 'azalea', 'donut', 'owndays', 'cafe']) {
      const counts = report.walk.visits[name]
      assert.ok(counts?.loads >= 2 && counts.releases >= 1, 'No revisit ' + name)
    }
    phase = 'reload'
    const firstLoad = assets.length
    await p.reload()
    await p.waitForFunction(
      () => !!(window.shop && window.loop && document.querySelector('#boot[hidden]')),
    )
    report.reload = await setup(true)
    await frame('reload', { id: 'gosaro' })
    assert.deepEqual(report.reload.pose, report.boot.pose)
    assert.deepEqual(report.frames.at(-1).loaded, report.frames[0].loaded)
    const transfers = (list) => ({
      files: list.length,
      bytes: list.reduce((sum, a) => sum + a.bytes, 0),
      glbs: list.filter((a) => a.path.endsWith('.glb')).length,
    })
    report.transfers = {
      throughWalk: transfers(assets.slice(0, firstLoad)),
      reload: transfers(assets.slice(firstLoad)),
    }
    assert.ok(report.transfers.reload.glbs > 0)
    const max = (fn) => Math.max(...report.frames.map(fn))
    report.summary = {
      key,
      version,
      metres: Math.round(routes.out.at(-1).metres + routes.back.at(-1).metres),
      steps: report.walk.steps,
      signals: report.walk.signals.length,
      frames: report.frames.length,
      maxLoaded: max((r) => r.loaded.length),
      maxDrawn: max((r) => r.drawn.length),
      maxCalls: max((r) => r.calls),
      maxTriangles: max((r) => r.triangles),
      maxGeometryBytes: max((r) => r.geometryBytes),
      reloadMs: report.reload.startupMs,
    }
    console.log('PASS', JSON.stringify(report.summary))
  } catch (error) {
    report.failure = { phase, message: String(error), errors }
    throw new Error(key + ' ' + phase + ' ' + error, { cause: error })
  } finally {
    await p.close()
    if (out) await writeFile(join(out, key + '.json'), JSON.stringify(report, null, 2) + '\n')
  }
}
const browser = process.env.WEBKIT_EXECUTABLE_PATH
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
  : await chromium.launch({
      executablePath: process.env.CHROME || '/usr/bin/chromium',
      args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
    })
try {
  for (const profile of profiles) for (const sky of skies) await run(browser, profile, sky)
} finally {
  await browser.close()
}
