import { install } from './west-probe.mjs'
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
