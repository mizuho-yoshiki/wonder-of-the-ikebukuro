// Render the same frame twice in a local production bundle. Between renders
// restore the hidden layers only. This must not change a single colour byte.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { elevation } from '../src/pavement.ts'
import { shopPage } from '../tools/shop-page.mjs'
import { retailPose, retailStop } from '../src/shops/retailViews.ts'

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
try {
  for (const phone of [false, true]) {
    const places = ['family', 'martdoor', 'fm-chilled', 'iron', 'koyashi']
    const poses = places.map((id) => retailPose(retailStop(id), phone))
    const { p, errors } = await shopPage(browser, {
      phone,
      lite: phone,
      people: false,
      seed: 157,
      spot: 'service',
      view: 'here',
      pose: Object.values(poses[0]),
      sky: 'dusk',
      clock: '17:34',
      season: 'autumn',
      viewport: phone ? { width: 390, height: 754 } : { width: 920, height: 560 },
    })
    try {
      await p.waitForFunction(
        () => {
          const { world: w, cam, fronts: f } = window.shop
          w.detail.update(cam.position.x, cam.position.z)
          w.frame(0, 0.063)
          return (
            f.rows.find((r) => r.site.name === 'family')?.status === 'ready' &&
            !w.detail.stats().pending &&
            !f.rows.some((r) => r.status === 'loading')
          )
        },
        null,
        { polling: 75, timeout: 120000 },
      )
      for (const [i, pose] of poses.entries()) {
        // Move between districts without making the duration of a mesh
        // decode part of the camera result. Finish all active fades.
        await p.evaluate(
          ({ x, z, yaw, pitch, fov, y }) => {
            const { world: w, cam } = window.shop
            cam.position.set(x, y, z)
            cam.rotation.set(pitch, -yaw, 0, 'YXZ')
            cam.fov = fov
            cam.updateProjectionMatrix()
            cam.updateMatrixWorld()
            w.walker.set(x, 0, z)
          },
          { ...pose, y: 1.61 + elevation(pose.x, pose.z) },
        )
        await p.waitForFunction(
          () => {
            const { world: w, cam, fronts: f } = window.shop
            w.detail.update(cam.position.x, cam.position.z)
            w.frame(1, 0.066)
            return (
              !w.detail.stats().pending &&
              !f.rows.some((r) => r.status === 'loading' || (r.model && r.weight < 1))
            )
          },
          null,
          { polling: 80, timeout: 120000 },
        )
        const test = await p.evaluate(
          ({ x, z, site }) => {
            const { world: w, cam, scene, gpu, mirror, fronts: f } = window.shop
            const k = f.rows.findIndex((r) => r.site.name === site)
            for (let i = 0; i < 12; i++) {
              w.detail.update(x, z)
              w.frame(1 + i / 16, 1 / 16)
            }
            const gl = gpu.getContext()
            const hidden = () => {
              const list = []
              scene.traverse((o) => {
                if (o.isMesh && o.layers.mask === 0) list.push(o)
              })
              return list
            }
            const read = () => {
              gpu.info.reset()
              gpu.render(scene, cam)
              const pixels = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4)
              gl.readPixels(
                0,
                0,
                gl.drawingBufferWidth,
                gl.drawingBufferHeight,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                pixels,
              )
              const { calls, triangles } = gpu.info.render
              return { calls, triangles, pixels }
            }
            // Finish the shadow-map pass before counting the primary camera.
            gpu.render(scene, cam)
            const share = f.states[k].x,
              skip = hidden()
            const fast = read()
            for (const mesh of skip) mesh.layers.enable(0)
            const full = read()
            let bytes = 0
            for (let j = 0; j < full.pixels.length; j++) if (full.pixels[j] !== fast.pixels[j]) bytes++
            w.frame(2, 0)
            const again = hidden().length
            w.wetness = 0.9
            w.frame(2, 0)
            const rain = hidden().length
            let wetBytes = 0,
              wetCalls = 0,
              reflectedObjects = 0,
              cpuMedianMicros = 0
            if (site === 'center') {
              // Capture the complete composite twice. Both frames must
              // render the pavement again, even with a stationary eye.
              const walls = []
              scene.traverseVisible((o) => {
                if (o.isMesh && !o.layers.isEnabled(0)) walls.push(o)
              })
              reflectedObjects = walls.length
              const frame = gpu.info.render.frame
              mirror(gpu, cam, 1001)
              if (gpu.info.render.frame === frame) throw Error('Missing mirror pass')
              const partial = read()
              for (const mesh of walls) mesh.layers.set(0)
              const next = gpu.info.render.frame
              mirror(gpu, cam, 1002)
              if (gpu.info.render.frame === next) throw Error('Missing second mirror pass')
              const all = read()
              wetCalls = all.calls - partial.calls
              for (let j = 0; j < all.pixels.length; j++)
                if (all.pixels[j] !== partial.pixels[j]) wetBytes++
              // The pass moves hidden meshes onto the reflection-only
              // layer. Identify its live callback by that effect, avoiding
              // an extra runtime hook and excluding GPU/other city work.
              if (!walls.length) throw Error('No partition candidates')
              const update = w.steps.find((step) => {
                step(2, 0)
                return !walls[0].layers.isEnabled(0)
              })
              if (!update || !walls.every((m) => !m.layers.isEnabled(0)))
                throw Error('Partition pass not isolated')
              for (let k = 0; k < 64; k++) update(2, 0)
              const samples = []
              for (let n = 0; n < 9; n++) {
                const start = performance.now()
                for (let k = 0; k < 64; k++) update(2, 0)
                samples.push(((performance.now() - start) * 1000) / 64)
              }
              cpuMedianMicros = Math.round(samples.sort((a, b) => a - b)[4])
              for (const mesh of walls) mesh.layers.set(0)
            }
            w.wetness = 0
            return {
              share,
              objects: skip.length,
              again,
              rain,
              wetBytes,
              wetCalls,
              reflectedObjects,
              cpuMedianMicros,
              bytes,
              savedCalls: full.calls - fast.calls,
              savedTriangles: full.triangles - fast.triangles,
            }
          },
          { ...pose, site: i < 3 ? 'family' : 'center' },
        )
        assert.equal(test.share, 1)
        assert.ok(test.objects > 0)
        assert.equal(test.again, test.objects)
        assert.equal(test.rain, 0)
        if (i >= 3) {
          assert.equal(test.wetBytes, 0)
          assert.ok(test.wetCalls > 0 && test.reflectedObjects > 0)
        }
        assert.equal(test.bytes, 0)
        assert.ok(test.savedCalls > 0 && test.savedTriangles > 0)
        assert.deepEqual(errors, [])
        console.log('PASS', phone ? 'phone' : 'pc', places[i], JSON.stringify(test))
      }
    } finally {
      await p.close()
    }
  }
} finally {
  await browser.close()
}
