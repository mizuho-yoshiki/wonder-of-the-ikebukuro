// Keep the old camera poses even if the previous bundle had no shop tour
// links for the streets yet. Run after building dist. See README.md.
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { shopPage } from '../../tools/shop-page.mjs'
import { retailPose, retailStop } from '../../src/shops/retailViews.ts'

const output = process.env.OUTPUT || 'workbench/fronts/output/timing'
const runs = process.argv.slice(2)
const ids = runs.length ? runs : ['donut', 'kogumaya', 'subway-west', 'family', 'bento']
const samples = Number(process.env.SAMPLES || 5)
assert(Number.isInteger(samples) && samples > 0 && samples <= 60)
const current = process.env.BASE || 'dist'
const before = process.env.PREVIOUS
const runsByVersion = await Promise.all(
  [before, current].filter(Boolean).map(async (base) => {
    const { version } = JSON.parse(await readFile(join(base, 'version.json'), 'utf8'))
    return { base, version }
  }),
)
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'],
})
const result = {
  chromium: browser.version(),
  renderer: 'WebGL 2, SwiftShader, synchronous readback',
  sky: 'dusk',
  season: 'autumn',
  clock: '17:34',
  people: false,
  samples,
  rows: [],
}
try {
  await mkdir(output, { recursive: true })
  for (const phone of [false, true])
    for (const id of ids) {
      const stop = retailStop(id)
      assert(stop, id)
      let previousPose
      for (const { version, base } of runsByVersion) {
        const pose = Object.values(retailPose(stop, phone))
        const { p, assets, errors } = await shopPage(browser, {
          base,
          phone,
          lite: phone,
          spot: stop.spot,
          view: 'here',
          pose,
          sky: result.sky,
          season: result.season,
          clock: result.clock,
          people: result.people,
          viewport: phone ? { width: 390, height: 754 } : { width: 920, height: 560 },
        })
        try {
          // Complete the same detail queues with no extra rendered frames. No network
          // or server latency here, so boot and request times are only local readings.
          const boot = await p.evaluate(() => Math.round(window.gameLoaded))
          await p.waitForFunction(
            () => {
              const { fronts: f, world: w, cam } = window.shop
              const { x, z } = cam.position
              w.detail.update(x, z)
              w.frame(0, 0.064)
              return (
                !w.detail.stats().pending &&
                (!f ||
                  (f.texture.loaded.value === 1 &&
                    !f.rows.some(
                      (r) =>
                        r.status === 'loading' ||
                        r.status === 'fallback' ||
                        (r.model && r.weight < 1),
                    )))
              )
            },
            null,
            { polling: 40 },
          )
          const row = await p.evaluate((n) => {
            const { gpu, scene, cam, world, fronts } = window.shop
            const ready = Math.round(performance.now())
            const loaded = (fronts?.rows || [])
              .filter((r) => r.model)
              .map((r) => ({
                name: r.site.name,
                meshBytes: window.sceneStorage(r.model.scene).bytes,
                loadMs: Math.round(r.loadMs),
              }))
            const drawn = new Map()
            for (const r of fronts?.rows || [])
              r.model?.scene.traverse((o) => {
                if (!o.isMesh) return
                const prev = o.onBeforeRender
                o.onBeforeRender = function (...args) {
                  if (args[2] === cam) drawn.set(r.site.name, (drawn.get(r.site.name) || 0) + 1)
                  return prev.apply(this, args)
                }
              })
            const warm = window.step(2)
            const first = Math.round(performance.now() - warm[1])
            drawn.clear()
            const frames = []
            for (let i = 0; i < n; i++) {
              const [ms] = window.step()
              const { calls, triangles } = gpu.info.render
              frames.push({ ms, calls, triangles })
            }
            const mean = (k) => frames.reduce((sum, f) => sum + f[k], 0) / n
            const { width, height } = gpu.domElement
            const { bytes, geometries } = window.sceneStorage(scene)
            const { x, y, z } = cam.position
            return {
              pose: [
                x,
                y,
                z,
                -cam.rotation.y,
                cam.rotation.x,
                cam.fov,
                world.minute,
                world.wetness,
              ].map((t) => +t.toFixed(4)),
              width,
              height,
              lite: world.mobile,
              ready,
              first,
              warm,
              frames,
              loaded,
              mainShopCalls: Object.fromEntries([...drawn].map(([name, v]) => [name, v / n])),
              ms: +mean('ms').toFixed(2),
              fps: +(1000 / mean('ms')).toFixed(4),
              calls: Math.round(mean('calls')),
              triangles: Math.round(mean('triangles')),
              meshBytes: bytes,
              geometries,
              gpuTextures: gpu.info.memory.textures,
              jsHeap: performance.memory?.usedJSHeapSize,
            }
          }, samples)
          assert.deepEqual(errors, [])
          assert.equal(row.lite, phone)
          assert.equal(row.pose[6], 1054)
          assert.ok(
            Math.hypot(row.pose[0] - pose[0], row.pose[2] - pose[1]) < 0.002,
            JSON.stringify(row.pose),
          )
          if (previousPose) assert.deepEqual(row.pose, previousPose)
          previousPose = row.pose
          if (base === current)
            assert.ok(row.loaded.length && Object.keys(row.mainShopCalls).length, id)
          const bytes = (pattern) =>
            assets.reduce((sum, r) => (pattern.test(r.path) ? sum + r.bytes : sum), 0)
          result.rows.push({
            version,
            id,
            phone,
            boot,
            ...row,
            sourceBytes: bytes(/./),
            streetBytes: bytes(/\/(?:f_\w+-[\w-]+\.glb|frontStreet-[\w-]+\.webp)$/),
          })
          await writeFile(join(output, 'measure.json'), JSON.stringify(result, null, 2) + '\n')
          console.log(
            version,
            id,
            phone ? 'phone' : 'pc',
            row.calls,
            row.triangles,
            row.ms,
            Object.keys(row.mainShopCalls).join(','),
          )
        } finally {
          await p.close()
        }
      }
    }
} finally {
  await browser.close()
}
