// Compare two full Blender cafes in one street, clock and renderer.
// Instrumentation is limited to the intercepted local build in shop-page.mjs.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { cafePoints, studyPose } from '../src/shops/studyViews.ts'
import { cafeVersions } from '../src/shops/study.ts'
import { preset } from '../src/timetable.ts'

const argv = process.argv.slice(2)
const phone = argv.includes('--phone')
const lite = argv.includes('--lite')
const people = argv.includes('--people')
const hud = argv.includes('--hud')
const select = argv.filter((arg) => !arg.startsWith('--'))
const points = select.length
  ? select.map((id) => cafePoints.find((pt) => pt.stop.id === id))
  : cafePoints
const skies = process.env.SKIES?.split(',') ?? ['day', 'dusk', 'night', 'rain']
const season = process.env.SEASON ?? 'autumn'
const folder = process.env.OUTPUT ?? '.dev/cafe-pair'
const results = []
const prefix = [
  phone ? 'phone' : 'pc',
  lite ? 'lite' : 'normal',
  season,
  ...(people ? ['guests'] : []),
  ...(hud ? ['hud'] : []),
].join('-')
assert(points.length && points.every(Boolean), 'unknown cafe view')
await mkdir(folder, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
})
try {
  const { p, assets, errors } = await shopPage(browser, {
    view: null,
    retail: points[0].stop.id,
    spot: points[0].stop.spot,
    atelier: 'counter',
    phone,
    lite,
    people,
    sky: skies[0],
    season,
    seed: 162,
    viewport: phone
      ? { width: 390, height: 844 }
      : argv.includes('--print')
        ? { width: 1200, height: 750 }
        : { width: 920, height: 560 },
    deviceScaleFactor: 1,
  })
  p.on('console', (msg) => {
    if (msg.type() === 'warning' && !msg.text().includes('ReadPixels'))
      console.log(msg.text().slice(0, 210))
  })
  await p.evaluate(async () => {
    await document.fonts.ready
    window.simulate = () => {
      const g = window.shop.gpu,
        render = g.render
      g.render = () => {}
      try {
        window.step()
      } finally {
        g.render = render
      }
    }
    window.simulate()
  })
  await p.waitForFunction(
    () =>
      ['ready', 'fallback'].includes(window.shop.studies.counter?.status) &&
      ['ready', 'fallback'].includes(window.shop.studies.stores.get('cafe')?.status),
    null,
    { polling: 80, timeout: 90000 },
  )
  assert.deepEqual(errors, [])
  assert.equal(await p.locator('#atelier option').count(), cafePoints.length)
  if (!hud) await p.addStyleTag({ content: '#hud,#toast,#shade{display:none!important}' })
  for (const { stop } of points) {
    const id = stop.id
    await p.evaluate((id) => {
      const picker = document.querySelector('#atelier select')
      picker.value = id
      picker.dispatchEvent(new Event('change'))
      window.simulate()
    }, id)
    const pose = studyPose(stop, phone)
    for (const sky of skies) {
      await p.evaluate((sky) => {
        document.querySelector('[data-time="' + sky + '"]').click()
        const w = window.shop.world
        w.business.step(w.minute, 12)
        window.simulate()
      }, sky)
      let before
      for (const mode of cafeVersions) {
        const row = await p.evaluate((mode) => {
          document.querySelector('[data-model="' + mode + '"]').click()
          const { scene, cam, world, gpu, studies } = window.shop
          const baseline = studies.stores.get('cafe'),
            pilot = studies.counter
          const record = mode === 'current' ? baseline : pilot
          const model = record.gallery?.scene
          gpu.shadowMap.needsUpdate = true
          gpu.info.reset()
          const frame = gpu.info.render.frame
          window.mirrorClock = (window.mirrorClock ?? 1000) + 1
          window.shop.mirror(gpu, cam, window.mirrorClock)
          const reflected = gpu.info.render.frame !== frame
          // Verify submissions to the player camera. Shadow and reflection
          // passes alone do not imply that the building is on screen.
          const previous = new Map()
          let targetDraws = 0
          model?.traverse((o) => {
            if (!o.isMesh) return
            const old = o.onBeforeRender
            previous.set(o, old)
            o.onBeforeRender = function (...args) {
              if (args[2] === cam) targetDraws++
              return old.apply(this, args)
            }
          })
          try {
            gpu.render(scene, cam)
          } finally {
            for (const [o, old] of previous) o.onBeforeRender = old
          }
          const gl = gpu.getContext()
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
          const { x, y, z } = cam.position
          return {
            pose: { x, y, z, yaw: -cam.rotation.y, pitch: cam.rotation.x, fov: cam.fov },
            conditions: {
              minute: world.minute,
              wet: world.wetness,
              light: world.illumination,
              size: [gl.drawingBufferWidth, gl.drawingBufferHeight],
              reflected,
              season: world.season,
              door: baseline.site.opening.userData.aperture,
            },
            model:
              model?.visible &&
              !baseline.site.original.visible &&
              !(mode === 'current' ? pilot : baseline).gallery?.scene.visible &&
              document.querySelector('#cafePair [aria-pressed=true]')?.dataset.model === mode &&
              new URLSearchParams(location.search).get('atelier') === mode,
            clear: world.clear(x, z, 0.255),
            targetDraws,
            context: !gl.isContextLost(),
            phone: matchMedia('(pointer:coarse)').matches || innerWidth < 700,
            mobileWorld: world.mobile,
            sessionLoadMs: Math.round(record.loadMs),
            calls: gpu.info.render.calls,
            triangles: gpu.info.render.triangles,
            geometries: gpu.info.memory.geometries,
            textures: gpu.info.memory.textures,
            frame: gpu.domElement.toDataURL('image/png').split(',')[1],
          }
        }, mode)
        const name = [prefix, sky, id, mode].join('-')
        const { frame, ...data } = row
        await writeFile(join(folder, name + '.png'), Buffer.from(frame, 'base64'))
        if (hud) await p.screenshot({ path: join(folder, name + '-ui.png') })
        assert.deepEqual(errors, [])
        assert.equal(row.model, true, name + ' wrong shop')
        assert.equal(row.clear, true, name + ' blocked')
        assert(row.targetDraws > 0, name + ' absent from camera')
        assert.equal(row.context, true, name + ' lost context')
        assert.equal(row.phone, phone, name + ' profile')
        assert.equal(row.mobileWorld, phone || lite, name + ' scene budget')
        for (const key of ['x', 'z', 'yaw', 'pitch', 'fov'])
          assert(
            Math.abs(row.pose[key] - pose[key]) < 0.00001,
            name + ' ' + key + ' ' + row.pose[key] + ' vs ' + pose[key],
          )
        assert.equal(row.conditions.minute, preset[sky])
        assert.equal(row.conditions.season, season)
        assert.equal(row.conditions.reflected, sky === 'rain', name + ' reflection')
        const state = [row.pose, row.conditions]
        if (before) assert.deepEqual(state, before, name + ' state changed')
        before = state
        results.push({ lite, sky, id, mode, ...data })
      }
    }
    console.log('PASS', id, skies.length, 'pairs')
  }
  assert.deepEqual(errors, [])
  for (const name of ['cafeStudy', 'cafeCounter'])
    assert.equal(assets.filter((a) => a.path.includes(name + '-')).length, 1)
  await writeFile(join(folder, prefix + '.json'), JSON.stringify({ results }, null, 2) + '\n')
} finally {
  await browser.close()
}
