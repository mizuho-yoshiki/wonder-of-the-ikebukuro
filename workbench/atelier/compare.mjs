// Local build only. Each set switches the live controls without reloading.
// The timing runs live in measure.mjs.
import { chromium } from 'playwright'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { shopPage } from '../../tools/shop-page.mjs'
import { studyPoint, allPoints, studyPose } from '../../src/shops/studyViews.ts'
import { preset } from '../../src/timetable.ts'
import { versions } from '../../src/shops/study.ts'

const lots = JSON.parse(await readFile(new URL('./survey.json', import.meta.url), 'utf8'))
const phone = process.argv.includes('--phone')
const lite = process.argv.includes('--lite')
const ui = process.argv.includes('--ui')
const ids = process.argv.slice(2).filter((k) => !k.startsWith('--'))
const points = ids.length ? ids.map((k) => studyPoint(k)) : allPoints
const modes = process.argv.includes('--final') ? ['finish'] : versions
const skies = process.argv.includes('--lights') ? ['day', 'dusk', 'night', 'rain'] : ['dusk']
const folder = process.env.OUTPUT ?? 'workbench/atelier/output/comparison'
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
    atelier: modes[0],
    phone,
    lite,
    viewport: phone ? { width: 390, height: 844 } : { width: 1200, height: 750 },
    deviceScaleFactor: 1,
    sky: 'dusk',
    season: 'autumn',
    people: false,
  })
  console.log('ready', errors)
  p.on('console', (msg) => {
    if (msg.type() === 'warning' && !msg.text().includes('ReadPixels'))
      console.log(msg.text().slice(0, 330))
  })
  await p.evaluate(async () => {
    await document.fonts.ready
    window.beforeCapture = () => {
      // Run real transitions without submitting redundant intermediate frames
      // to software rasterization. The measured runs use the normal render loop.
      const g = window.shop.gpu,
        draw = g.render
      g.render = () => {}
      try {
        window.step()
      } finally {
        g.render = draw
      }
    }
  })
  assert.equal(await p.locator('#atelier select option').count(), allPoints.length)
  if (modes[0] === 'old') assert(!assets.some((a) => a.path.includes('Study-')))
  if (!ui) await p.addStyleTag({ content: '#hud,#toast,#shade{display:none!important}' })
  for (const { stop, name } of points) {
    const id = stop.id
    const pose = studyPose(stop, phone)
    await p.evaluate((id) => {
      const picker = document.querySelector('#atelier select')
      picker.value = id
      picker.dispatchEvent(new Event('change'))
      window.beforeCapture()
    }, id)
    for (const sky of skies) {
      await p.evaluate((sky) => {
        document.querySelector('[data-time="' + sky + '"]').click()
        const w = window.shop.world
        w.business.step(w.minute, 12)
        window.beforeCapture()
      }, sky)
      let baseline
      for (const mode of modes) {
        await p.evaluate(
          (mode) => document.querySelector('[data-model="' + mode + '"]').click(),
          mode,
        )
        if (mode !== 'old') {
          const near = Object.keys(lots).filter(
            (k) =>
              Math.hypot(pose.x - lots[k].origin[0], pose.z - lots[k].origin[2]) <
              (phone || lite ? 43 : 53),
          )
          await p.waitForFunction(
            (keys) => keys.every((k) => window.shop.scene.getObjectByName('study/' + k)),
            near,
            { polling: 80 },
          )
          await p.evaluate(
            (mode) => document.querySelector('[data-model="' + mode + '"]').click(),
            mode,
          )
        }
        const row = await p.evaluate(
          ({ name, mode }) => {
            const { world, gpu, scene, cam } = window.shop
            const el = document.querySelector('#atelier')
            const original = scene.getObjectByName(
              name === 'izakaya' ? 'shop/izakaya' : 'original/' + name,
            )
            const model = scene.getObjectByName('study/' + name)
            const canvas = gpu.domElement
            // Lock animation time, too. A/B frames have the same camera, weather and minute.
            // The setup skipped GPU work. Refresh the shadow cache for this
            // variant and run the actual reflection pass, including its clip
            // plane. Advance only the cadence clock; animation stays frozen.
            gpu.shadowMap.needsUpdate = true
            gpu.info.reset()
            const frame = gpu.info.render.frame
            window.mirrorClock = (window.mirrorClock ?? 1000) + 1
            window.shop.mirror(gpu, cam, window.mirrorClock)
            const reflected = gpu.info.render.frame !== frame
            gpu.render(scene, cam)
            const gl = gpu.getContext()
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
            const { x, y, z } = cam.position
            return {
              x,
              y,
              z,
              yaw: -cam.rotation.y,
              pitch: cam.rotation.x,
              fov: cam.fov,
              reflected,
              minute: world.minute,
              wet: world.wetness,
              sky: world.illumination,
              canvas: [canvas.width, canvas.height],
              modeOK:
                !el.hidden &&
                el.querySelector('[aria-pressed=true]')?.dataset.model === mode &&
                !!original?.visible === (mode === 'old') &&
                !!model?.visible === (mode !== 'old'),
              clear: world.clear(x, z, 0.255),
              link: location.search,
              calls: gpu.info.render.calls,
              triangles: gpu.info.render.triangles,
              visible: scene.children
                .filter((c) => c.visible && c.name.startsWith('study/'))
                .map((c) => c.name),
            }
          },
          { name, mode },
        )
        const prefix = [phone ? 'phone' : 'pc', lite ? 'lite' : 'normal', id, sky, mode].join('_')
        console.log(
          prefix,
          row.calls,
          row.triangles,
          row.clear ? 'clear' : 'BLOCKED',
          row.modeOK ? 'OK' : 'WRONG MODE',
        )
        await p.screenshot({ path: join(folder, prefix + '.jpg'), quality: 94 })
        await writeFile(join(folder, prefix + '.json'), JSON.stringify(row, null, 2))
        assert.deepEqual(errors, [])
        assert.equal(row.reflected, sky === 'rain', prefix + ' mirror pass')
        assert.equal(row.modeOK, true)
        assert.equal(row.clear, true, id)
        const { x, y, z, yaw, pitch, fov, minute, wet, sky: light, canvas } = row
        for (const k of ['x', 'z', 'yaw', 'pitch', 'fov'])
          assert(
            Math.abs(row[k] - pose[k]) < 0.00001,
            id + ' ' + k + ' ' + row[k] + ' vs ' + pose[k],
          )
        assert.equal(minute, preset[sky])
        const current = { x, y, z, yaw, pitch, fov, minute, wet, light, canvas }
        if (!baseline) baseline = current
        assert.deepEqual(current, baseline)
        assert.equal(new URLSearchParams(row.link).get('atelier'), mode)
      }
    }
  }
  console.log('verified', points.length * skies.length * modes.length, 'frames')
} finally {
  await browser.close()
}
