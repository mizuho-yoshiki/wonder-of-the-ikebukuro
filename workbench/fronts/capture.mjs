// Local-only travel through the v1.5.7 retail cameras. Works against a previous
// production bundle even if those tour links did not exist in that build yet.
import assert from 'node:assert/strict'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { shopPage } from '../../tools/shop-page.mjs'
import { retailViews, retailPose } from '../../src/shops/retailViews.ts'
import { elevation } from '../../src/pavement.ts'
import { catalogue } from '../../design/retail.mjs'

const { env } = process
const phone = env.PHONE === '1',
  lite = env.LITE === '1'
const viewport = phone ? { width: 390, height: 754 } : { width: 920, height: 560 }
const sky = env.SKY || 'dusk',
  clock = env.CLOCK || '17:34',
  season = env.SEASON || 'autumn'
const base = env.BASE || 'dist'
const { version } = JSON.parse(await readFile(join(base, 'version.json'), 'utf8'))
const output =
  env.OUTPUT ||
  join('workbench/fronts/output', version, sky + (phone ? '-phone' : '') + (lite ? '-lite' : ''))
const from = retailViews.findIndex((v) => v.id === 'donut')
const to = retailViews.findIndex((v) => v.id === 'fm-chilled')
assert(from >= 0 && to > from)
const tour = retailViews.slice(from, to + 1)
const poses = new Map(tour.map((v) => [v.id, Object.values(retailPose(v, phone))]))
if (env.ADDRESSES === '1')
  for (const { key, here, building } of catalogue()) if (building && here) poses.set(key, here)
const targets = process.argv.slice(2)
await mkdir(output, { recursive: true })
const browser = await chromium.launch({
  executablePath: env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
try {
  const { p, errors } = await shopPage(browser, {
    base,
    phone,
    lite,
    viewport,
    view: null,
    spot: 'guitar',
    people: false,
    sky,
    clock,
    season,
  })
  await p.addStyleTag({ content: '#hud,#toast,#shade,#retailTour{display:none!important}' })
  const results = []
  for (const id of targets.length ? targets : poses.keys()) {
    assert(poses.has(id), id)
    const pose = poses.get(id)
    const [x, z] = pose
    await p.evaluate(
      ({ pose: [x, z, yaw, pitch, fov], y }) => {
        const { cam, world } = window.shop
        cam.position.set(x, y, z)
        cam.rotation.set(pitch, -yaw, 0, 'YXZ')
        cam.fov = fov
        cam.updateProjectionMatrix()
        cam.updateMatrixWorld()
        world.walker.set(x, y, z)
        for (let i = 0; i < 50; i++) {
          world.detail.update(x, z)
          if (!world.detail.stats().pending) break
        }
        world.frame(2, 0.067)
      },
      { pose, y: elevation(x, z) + 1.61 },
    )
    await p.waitForFunction(
      () => {
        const { world: w, fronts: f } = window.shop
        w.frame(2, 0.068)
        return (
          !f ||
          (f.texture.loaded.value === 1 &&
            !f.rows.some((r) => r.status === 'loading' || (r.model && r.weight < 1)))
        )
      },
      null,
      { polling: 60 },
    )
    const result = await p.evaluate(
      (inspect) => {
        const { gpu, cam, scene, world: w, fronts: f, mirror } = window.shop
        const gl = gpu.getContext()
        const draw = (check) => {
          gpu.shadowMap.needsUpdate = true
          gpu.info.reset()
          window.mirrorClock = (window.mirrorClock ?? 1000) + 1
          mirror(gpu, cam, window.mirrorClock)
          gpu.render(scene, cam)
          const width = check ? gl.drawingBufferWidth : 1,
            height = check ? gl.drawingBufferHeight : 1
          const pixels = new Uint8Array(width * height * 4)
          gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
          const { calls, triangles } = gpu.info.render
          return { pixels, stats: { calls, triangles } }
        }
        let visibility
        if (inspect && f) {
          // Disable just the shop boxes, retaining distance thresholds, hidden
          // rollers, resolution and the same clock. Verify the complete framebuffer.
          const hidden = []
          f.rows.forEach(({ model }, i) => {
            if (!model?.scene.visible) return
            model.scene.traverse((o) => {
              if (o.isMesh && !o.visible) hidden.push(o)
            })
            const { x: share, y: power } = f.states[i]
            model.update(w, cam, gpu.domElement.height, share, power, 1 - power)
          })
          const before = draw(true)
          for (const o of hidden) o.visible = false
          const after = draw(true)
          let different = 0
          for (let i = 0; i < after.pixels.length; i += 4)
            if (
              before.pixels[i] !== after.pixels[i] ||
              before.pixels[i + 1] !== after.pixels[i + 1] ||
              before.pixels[i + 2] !== after.pixels[i + 2]
            )
              different++
          visibility = { before: before.stats, after: after.stats, different }
        } else draw(false)
        return {
          visibility,
          clear: w.clear(cam.position.x, cam.position.z, 0.255),
          minute: w.minute,
          light: w.illumination,
          wetness: w.wetness,
          loaded: f?.rows.filter((r) => r.model?.scene.visible).map((r) => r.site.name),
          failed: f?.rows.filter((r) => r.status === 'fallback').map((r) => r.site.name),
        }
      },
      env.CHECK_BOXES?.split(',').includes(id) ?? false,
    )
    if (result.visibility) {
      console.log(id, JSON.stringify(result.visibility))
      assert.equal(result.visibility.different, 0, id)
    }
    assert.deepEqual(errors, [])
    assert.deepEqual(result.failed || [], [])
    assert(result.clear, id)
    results.push({ id, pose, ...result })
    await p.screenshot({ path: join(output, id + '.jpg'), quality: 95 })
    console.log(version, id, result.loaded?.length ?? 0)
  }
  await writeFile(
    join(output, 'views.json'),
    JSON.stringify({ version, phone, lite, viewport, sky, clock, season, results }, null, 2) + '\n',
  )
} finally {
  await browser.close()
}
