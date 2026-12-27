// Off-line light probes. Game scenery only, without people, HUD, vehicles
// or the frontages being captured. A missing map never blocks a doorway.
import { chromium } from 'playwright'
import { shopPage } from '../../tools/shop-page.mjs'
import { shopProbes, westProbes } from '../../src/shops/shopProbes.ts'
import { writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const west = process.argv.includes('--west')
const size = west ? 192 : 256
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
})
try {
  const { p, errors } = await shopPage(browser, {
    sky: 'day',
    viewport: { width: 960, height: 640 },
    old: true,
  })
  const data = await p.evaluate(
    ({ size, cameras }) => {
      const { scene, gpu, cam, world } = window.shop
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
          world.detail.update(x, z)
          scene.traverse((o) => {
            if (/^(traffic|walker|passenger|fare|rider|bus|taxi|shop|shutter)\//.test(o.name))
              o.visible = false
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
        }
      }
      return atlas.toDataURL('image/webp', 0.82)
    },
    { size, cameras: west ? westProbes : shopProbes },
  )
  assert.deepEqual(errors, [])
  assert.match(data, /^data:image\/webp;base64,/)
  const folder = 'workbench/shopkit/output'
  await mkdir(folder, { recursive: true })
  await writeFile(
    folder + (west ? '/westStreet.webp' : '/shopStreet.webp'),
    Buffer.from(data.split(',')[1], 'base64'),
  )
} finally {
  await browser.close()
}
