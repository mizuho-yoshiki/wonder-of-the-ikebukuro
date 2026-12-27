// Off-line light probes. Game scenery only, without people, HUD, vehicles
// or the frontages being captured. A missing map never blocks a doorway.
import { chromium } from 'playwright'
import { shopPage } from '../../tools/shop-page.mjs'
import {
  shopProbes,
  ringProbes,
  westProbes,
  foodProbes,
  foodKeys,
} from '../../src/shops/shopProbes.ts'
import { writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const ring = process.argv.includes('--ring')
const west = process.argv.includes('--west')
const food = process.argv.includes('--food')
const size = food ? 144 : west ? 192 : 256
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
})
try {
  const { p, errors } = await shopPage(browser, {
    sky: 'day',
    viewport: { width: 960, height: 640 },
    old: true,
    atelier: 'old',
  })
  const data = await p.evaluate(
    ({ size, cameras, keys }) => {
      const { scene, gpu, cam, world } = window.shop
      // Avoid feedback if a previous version of the same reflection
      // already exists. Keep the opposite shops lit for the narrow lanes.
      if (keys)
        scene.traverse((o) => {
          const m = o.material
          if (!m?.uniforms?.mapped) return
          // A material seen during startup may already hold the shared
          // 'loaded' uniform. Detach it without clearing the shared flag.
          m.onBeforeCompile = () => {}
          m.uniforms.mapped = { value: 0 }
          m.uniforms.probeMap = { value: null }
          m.needsUpdate = true
        })
      const atlas = document.createElement('canvas')
      atlas.width = 4 * size
      atlas.height = cameras.length * size
      const ctx = atlas.getContext('2d')
      gpu.setPixelRatio(1)
      gpu.setSize(size, size, false)
      const lens = cam.clone()
      lens.aspect = 1
      lens.fov = 90
      lens.updateProjectionMatrix()
      assertEven(cameras.length)
      function assertEven(n) {
        if (n % 2) throw Error('The atlas stores two camera positions per row')
      }
      for (const [light, sky] of ['day', 'night'].entries()) {
        document.querySelector('[data-time=' + sky + ']').click()
        window.step(1)
        for (const [id, [x, z, yaw]] of cameras.entries()) {
          const hidden = []
          world.detail.update(x, z)
          if (keys) {
            world.walker.set(x, 1.58, z)
            world.frame(window.time / 1000, 0)
          }
          scene.traverse((o) => {
            const shop =
              keys && (keys[id] === 'belgaube' ? 'BELG AUBE / dining room' : 'shop/' + keys[id])
            const target = keys
              ? o.name === shop || o.name === 'shutter/' + keys[id]
              : /^(shop|shutter)\//.test(o.name)
            if (
              o.visible &&
              (target || /^(traffic|walker|passenger|fare|rider|bus|taxi)\//.test(o.name))
            ) {
              hidden.push(o)
              o.visible = false
            }
          })
          lens.position.set(x, 1.58, z)
          for (const side of [0, 1]) {
            lens.rotation.set(0, -yaw - ((side - 0.5) * Math.PI) / 2, 0, 'YXZ')
            gpu.render(scene, lens)
            ctx.drawImage(
              gpu.domElement,
              (2 * (id % 2) + side) * size,
              (Math.floor(id / 2) + (light * cameras.length) / 2) * size,
            )
          }
          for (const o of hidden) o.visible = true
        }
      }
      return atlas.toDataURL('image/webp', 0.82)
    },
    {
      size,
      keys: food ? foodKeys : null,
      cameras: ring ? ringProbes : food ? foodProbes : west ? westProbes : shopProbes,
    },
  )
  assert.deepEqual(errors, [])
  assert.match(data, /^data:image\/webp;base64,/)
  const folder = 'workbench/shopkit/output'
  await mkdir(folder, { recursive: true })
  await writeFile(
    folder +
      (ring
        ? '/ringStreet.webp'
        : food
          ? '/foodStreet.webp'
          : west
            ? '/westStreet.webp'
            : '/shopStreet.webp'),
    Buffer.from(data.split(',')[1], 'base64'),
  )
} finally {
  await browser.close()
}
