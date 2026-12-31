// Compare complete, unmodified local builds in a single browser per run.
// Keep season construction, opening hours, reflections and the camera real.
// Decode models while the clock stands still. Never navigate to a live site.
import assert from 'node:assert/strict'
import { mkdir, readFile, statfs, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../shop-page.mjs'
import { elevation } from '../../src/pavement.ts'
import { floorHeight } from '../../src/district.ts'
import { allPoints, studyPose } from '../../src/shops/studyViews.ts'
import { retailPose, retailStop } from '../../src/shops/retailViews.ts'
import { preset, formatMinute } from '../../src/timetable.ts'

const env = process.env,
  base = env.BASE || 'dist',
  output = env.OUTPUT || '.dev/blocks'
const version = JSON.parse(await readFile(join(base, 'version.json'), 'utf8')).version
const cameras = env.POSES ? JSON.parse(await readFile(env.POSES, 'utf8')) : {}
const ids = process.argv.slice(2)
const list = (key, def) => (env[key] || def).split(',')
assert(ids.length && new Set(ids).size === ids.length && ids.every((x) => /^[a-z0-9_-]+$/.test(x)))
function position(id, phone) {
  const view = cameras[id]
  if (view) return (phone && view.portrait) || view.pose
  const trial = allPoints.find((p) => p.stop.id === id)
  const { x, z, yaw, pitch, fov } = trial
    ? studyPose(trial.stop, phone)
    : retailPose(retailStop(id), phone)
  return [x, z, yaw, pitch, fov]
}
const browser = env.WEBKIT_EXECUTABLE_PATH
  ? await webkit.launch({ executablePath: env.WEBKIT_EXECUTABLE_PATH })
  : await chromium.launch({
      executablePath: env.CHROME || '/usr/bin/chromium',
      args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
    })
const skies = list('SKIES', 'day,dusk,night,rain')
async function run(profile, season) {
  const phone = profile.startsWith('phone'),
    lite = profile.endsWith('lite')
  const prefix = profile + '-' + season
  const pos = ids.map((id) => position(id, phone))
  assert(pos.every((a) => a.length === 5 && a.every(Number.isFinite)))
  const start = Date.now()
  const viewport = phone ? { width: 390, height: 844 } : { width: 920, height: 560 }
  const { p, errors, assets } = await shopPage(browser, {
    base,
    phone,
    lite,
    viewport,
    pose: pos[0],
    spot: 'guitar',
    sky: skies[0],
    clock: env.CLOCK || formatMinute(preset[skies[0]]),
    season,
    people: env.PEOPLE === '1',
    seed: 164,
  })
  p.setDefaultTimeout(90000)
  try {
    const rows = []
    await p.evaluate(async () => {
      await document.fonts.ready
      const { fronts, studies, optician } = window.shop
      if (!fronts?.rows.length || !studies?.stores.size || !optician) throw Error('missing street hooks')
    })
    for (const [k, id] of ids.entries()) {
      if (env.IKE_CAPTURE_RESERVE_MIB) {
        const { bavail, bsize } = await statfs(output)
        assert(bavail * bsize >= (Number(env.IKE_CAPTURE_RESERVE_MIB) + 16) * 1048576,
          '容量が不足したため撮影を停止しました。途中の出力を保持します。')
      }
      const [x, z] = pos[k]
      const h = elevation(x, z) + floorHeight(x, z)
      await p.evaluate(
        ({ pose: [x, z, yaw, pitch, fov], h, eye }) => {
          const { cam, world: w } = window.shop
          cam.position.set(x, h + eye, z)
          cam.rotation.set(pitch, -yaw, 0, 'YXZ')
          cam.fov = fov
          cam.updateProjectionMatrix()
          cam.updateMatrixWorld()
          w.walker.set(x, h, z)
          for (let i = 0; i < 120; i++) {
            w.detail.update(x, z)
            if (!w.detail.stats().pending) break
          }
          w.frame(2, 0)
        },
        { pose: pos[k], h, eye: cameras[id]?.height ?? 1.61 },
      )
      await p.waitForFunction(
        () => {
          const { world, studies, fronts, optician } = window.shop
          world.frame(2, 0)
          return (
            optician.status !== 'loading' &&
            fronts.texture.loaded.value === 1 &&
            ![...studies.stores.values(), ...fronts.rows].some((r) => r.status === 'loading')
          )
        },
        null,
        { timeout: 90000, polling: 110 },
      )
      for (const [j, sky] of skies.entries()) {
        const name = prefix + '-' + sky + '-' + id
        const { data, ...row } = await p.evaluate(
          ({ sky, stamp, clock, target }) => {
            const { scene, cam, world: w, gpu, mirror, studies, fronts, optician } = window.shop
            if (!clock) document.querySelector('[data-time="' + sky + '"]').click()
            w.business.step(w.minute, 15)
            for (let i = 0; i < 12; i++) w.frame(2 + i / 12, 1 / 12)
            const gl = gpu.getContext()
            gpu.shadowMap.needsUpdate = true
            gpu.info.reset()
            const n = gpu.info.render.frame
            mirror(gpu, cam, stamp)
            const reflection = gpu.info.render.frame !== n
            let draws = 0
            const prev = new Map()
            if (target)
              for (const root of scene.getObjectsByProperty('name', target))
                root.traverseVisible((o) => {
                  if (!o.isMesh || prev.has(o)) return
                  const cb = o.onBeforeRender
                  prev.set(o, cb)
                  o.onBeforeRender = function (...args) {
                    if (args[2] === cam) draws++
                    return cb.apply(this, args)
                  }
                })
            try {
              gpu.render(scene, cam)
            } finally {
              for (const [o, f] of prev) o.onBeforeRender = f
            }
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
            const data = gpu.domElement.toDataURL('image/png').split(',')[1]
            const { calls, triangles } = gpu.info.render
            const { textures, geometries } = gpu.info.memory
            const { x, y, z } = cam.position
            const bad = [...studies.stores.values(), ...fronts.rows]
              .filter((r) => ['loading', 'fallback', 'error'].includes(r.status))
              .map((r) => r.site.name)
            if (['loading', 'fallback', 'error'].includes(optician.status)) bad.push('optician')
            return {
              data,
              bad,
              reflection,
              season: w.season,
              minute: w.minute,
              wet: w.wetness,
              mobile: w.mobile,
              clear: w.clear(x, z, 0.255),
              pending: w.detail.stats().pending,
              context: !gl.isContextLost(),
              size: [gl.drawingBufferWidth, gl.drawingBufferHeight],
              calls,
              triangles,
              geometries,
              textures,
              draws,
              target,
              pose: [x, z, -cam.rotation.y, cam.rotation.x, cam.fov],
              eye: y,
            }
          },
          { sky, stamp: 1001 + k * skies.length + j, clock: env.CLOCK, target: cameras[id]?.target },
        )
        const warn = []
        if (!row.clear) warn.push('blocked')
        if (row.target && !row.draws) warn.push('not drawn')
        if (row.bad.length || row.pending) warn.push('offline or pending')
        if (!row.context || !row.calls || !row.triangles) warn.push('renderer')
        if (
          row.season !== season ||
          formatMinute(row.minute) !== (env.CLOCK || formatMinute(preset[sky])) ||
          (sky === 'rain') !== row.wet > 0 ||
          row.reflection !== (sky === 'rain')
        )
          warn.push('weather')
        if (!row.pose.every((v, i) => Math.abs(v - pos[k][i]) < 1e-5)) warn.push('pose')
        if (
          row.mobile !== (phone || lite) ||
          !row.size.every(
            (v, i) => v === Math.floor((i ? viewport.height : viewport.width) * (lite ? 0.68 : 1)),
          )
        )
          warn.push('profile')
        if (warn.length) console.log('CHECK', name, warn, row.bad)
        await writeFile(join(output, name + '.png'), Buffer.from(data, 'base64'))
        rows.push({ name, version, profile, season, sky, id, ...row, warn })
        assert.deepEqual(errors, [])
      }
      if (k === 0 || k % 5 === 4)
        console.log(id, rows.length, Math.round((Date.now() - start) / 1000) + 's')
    }
    await writeFile(
      join(output, prefix + '.json'),
      JSON.stringify({ version, rows, assets: assets.map((a) => a.path) }),
    )
    console.log('PASS', prefix, rows.length, Math.round((Date.now() - start) / 1000) + 's')
    if (rows.some((r) => r.warn.length)) process.exitCode = 1
  } finally {
    await p.close()
  }
}
await mkdir(output, { recursive: true })
try {
  for (const season of list('SEASONS', 'autumn,winter,spring,summer'))
    for (const profile of list('PROFILES', 'pc-normal,phone-normal,pc-lite,phone-lite'))
      await run(profile, season)
} finally {
  await browser.close()
}
