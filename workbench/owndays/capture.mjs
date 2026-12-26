// Render four outward-facing 90 degree probes in daylight and after dusk.
// They are in-game views with moving vehicles and people hidden. No real
// photos are sampled. Use the legacy shop to avoid feedback on regeneration.
import { chromium } from 'playwright'
import { shopPage } from '../../tools/shop-page.mjs'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const size = 288
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage'],
})
try {
  const { p, errors } = await shopPage(browser, {
    base: process.env.BASE || 'dist',
    sky: 'day',
    viewport: { width: 960, height: 640 },
    old: true,
  })
  const data = await p.evaluate((size) => {
    const { scene, gpu, cam } = window.shop
    const outputs = document.createElement('canvas')
    outputs.width = size * 4
    outputs.height = size * 2
    const ctx = outputs.getContext('2d')
    gpu.setPixelRatio(1)
    gpu.setSize(size, size, false)
    const lens = cam.clone()
    lens.aspect = 1
    lens.fov = 90
    lens.updateProjectionMatrix()
    // Station and park facing windows. Each pair covers a hemisphere at
    // pavement level. Camera direction matches the projection in the shader.
    const sides = [
      [51, 1.58, -62.41, 0.06513],
      [44.93, 1.58, -58.42, -0.90895],
    ]
    for (const [row, sky] of ['day', 'night'].entries()) {
      document.querySelector('[data-time=' + sky + ']').click()
      window.step(1)
      scene.traverse((o) => {
        if (/^(traffic|walker|passenger|fare|rider|bus|taxi)\//.test(o.name)) o.visible = false
      })
      for (const [panel, [x, y, z, normal]] of sides.entries())
        for (const dx of [0, 1]) {
          lens.position.set(x, y, z)
          lens.rotation.set(0, -normal - ((dx - 0.5) * Math.PI) / 2, 0, 'YXZ')
          gpu.render(scene, lens)
          ctx.drawImage(gpu.domElement, (2 * panel + dx) * size, row * size)
        }
    }
    return outputs.toDataURL('image/webp', 0.84)
  }, size)
  assert.deepEqual(errors, [])
  assert.match(data, /^data:image\/webp;base64,/)
  await writeFile('src/models/belStreet.webp', Buffer.from(data.split(',')[1], 'base64'))
} finally {
  await browser.close()
}
