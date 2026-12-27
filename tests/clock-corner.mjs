// WebGL regression at the shared corner opposite Tobu Annex. Use the
// public URL camera, not a scene from the standard sightseeing gallery.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'

const pose = [35.26598, 49.63513, -1.94471, 0.07704, 77]
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
try {
  for (const phone of [false, true]) {
    const { p, errors } = await shopPage(browser, {
      phone,
      view: 'clock',
      pose,
      spot: 'station',
      viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      sky: 'dusk',
      season: 'winter',
      clock: '17:34',
    })
    const data = await p.evaluate(() => {
      window.step(1)
      const { gpu, world, cam, scene } = window.shop
      const body = scene.getObjectByName('Service wall/Clock')
      const dial = scene.getObjectByName('Service wall/Dials')
      const gl = gpu.getContext()
      const at = [cam.position.x, cam.position.z, -cam.rotation.y, cam.rotation.x, cam.fov]
      const time = world.minute
      const frame = () => {
        gpu.render(scene, cam)
        const project = (x, y, z) => {
          const q = body.localToWorld(cam.position.clone().set(x, y, z)).project(cam)
          return [
            Math.floor(((1 + q.x) * gl.drawingBufferWidth) / 2),
            Math.floor(((1 + q.y) * gl.drawingBufferHeight) / 2),
          ]
        }
        // Sample neighbourhoods on the actual meshes. A dark image can
        // still have a white dial. An average over the whole frame would
        // miss a blackened pole and tiled planter.
        function median(x, y, z, r) {
          const [u, v] = project(x, y, z)
          const side = 1 + 2 * r
          const bytes = new Uint8Array(side * side * 4)
          gl.readPixels(u - r, v - r, side, side, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
          const channels = [0, 1, 2].map((k) => bytes.filter((_, j) => j % 4 === k).sort())
          return channels.map((ch) => ch[ch.length >> 1])
        }
        return {
          pillar: median(0, 2.27, 0, 2),
          planter: median(1.94, 0.19, 0.5, 3),
          foliage: median(2.17, 0.688, 0.219, 6),
          version: dial?.material.map.version,
        }
      }
      const initial = frame()
      // Exercise a forward and a backward motion of the dial, keeping
      // identical exterior lighting. The canvas should update both times.
      const move = (minute) => {
        world.minute = minute
        world.frame(window.time / 1000, 0)
        return frame()
      }
      return { time, at, samples: [initial, move(1055), move(1054)] }
    })
    console.log(phone ? 'phone' : 'pc', JSON.stringify(data))
    assert.deepEqual(errors, [])
    assert.equal(data.time, 1054)
    assert.ok(data.at.every((n, i) => Math.abs(n - pose[i]) < 1e-5))
    for (const [i, sample] of data.samples.entries()) {
      // Allow changes to the palette and exposure. The regression
      // drove all three channels down to almost zero.
      assert.ok(sample.pillar[1] > 18, 'dark clock support')
      assert.ok(sample.planter[1] > 18, 'dark tiled planter')
      const [r, g, b] = sample.foliage
      assert.ok(g > 10 && g > b && g > r, 'missing winter foliage')
      if (i) assert.ok(sample.version > data.samples[i - 1].version, 'stalled clock hands')
    }
    await p.close()
    console.log('PASS', phone ? 'phone' : 'pc', 'clock, planter and winter foliage')
  }
} finally {
  await browser.close()
}
