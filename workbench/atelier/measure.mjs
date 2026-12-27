// Fresh contexts, local production build, one synchronized read after every
// normal simulation/render tick. Do not use the result as a hardware FPS claim.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { shopPage } from '../../tools/shop-page.mjs'
import { studyPoint } from '../../src/shops/studyViews.ts'

const requested = process.argv.slice(2).filter((k) => !k.startsWith('--'))
const places = requested.length ? requested : ['terrace', 'medfront', 'izakaya-1', 'pair']
const quick = process.argv.includes('--quick')
const output = process.env.OUTPUT ?? 'workbench/atelier/output/timing'
const samples = quick ? 1 : 6
const { version } = JSON.parse(
  await readFile(join(process.env.BASE || 'dist', 'version.json'), 'utf8'),
)
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'],
})
const devices = process.argv.includes('--pc')
  ? [false]
  : process.argv.includes('--phone')
    ? [true]
    : [false, true]
const qualities = process.argv.includes('--lite')
  ? [true]
  : process.argv.includes('--normal')
    ? [false]
    : [false, true]
const modes = quick ? ['finish'] : ['old', 'form', 'finish']
const pair = [13, -17.5, 1.93, 0.04, 98]
const filename = (key, phone, lite, mode) =>
  [key, phone ? 'phone' : 'pc', lite ? 'lite' : 'normal', mode].join('_')
await mkdir(output, { recursive: true })
try {
  for (const phone of devices)
    for (const lite of qualities)
      for (const key of places) {
        const multi = key === 'pair'
        const point = studyPoint(multi ? 'terrace' : key)
        const names = multi ? ['cafe', 'izakaya'] : [point.name]
        const viewport = phone
          ? multi
            ? { width: 844, height: 390 }
            : { width: 390, height: 844 }
          : { width: 1200, height: 750 }
        let pose
        for (const mode of modes) {
          const id = filename(key, phone, lite, mode)
          const { p, assets, errors } = await shopPage(browser, {
            phone,
            lite,
            viewport,
            view: multi ? 'pair' : null,
            pose: multi ? pair : undefined,
            spot: point.stop.spot,
            retail: point.stop.id,
            atelier: mode,
            sky: 'dusk',
            people: false,
          })
          try {
            const bootMs = await p.evaluate(() => Math.round(performance.now()))
            if (multi) {
              const info = await p.evaluate(([x, z]) => {
                const { world, cam } = window.shop
                return { x: cam.position.x, z: cam.position.z, clear: world.clear(x, z, 0.255) }
              }, pair)
              assert.ok(
                Math.hypot(info.x - pair[0], info.z - pair[1]) < 0.0001 && info.clear,
                JSON.stringify(info),
              )
            }
            if (mode !== 'old') {
              await p.waitForFunction(
                (keys) => keys.every((k) => window.shop.studies.stores.get(k)?.status === 'ready'),
                names,
                { polling: 80 },
              )
            }
            const row = await p.evaluate(
              ({ mode, names, samples, quick }) => {
                const { scene, cam, world, gpu, studies } = window.shop
                const readyMs = Math.round(performance.now())
                studies.select(mode)
                const targets = names.map((k) => studies.stores.get(k))
                const draws = {}
                const watched = new Map()
                for (const r of targets) {
                  const name = r.site.name
                  const root = mode === 'old' ? r.site.original : r.gallery.scene
                  draws[name] = 0
                  root.traverse((o) => {
                    if (!o.isMesh) return
                    const before = o.onBeforeRender
                    watched.set(o, before)
                    o.onBeforeRender = function (...args) {
                      if (args[2] === cam) draws[name]++
                      return before.apply(this, args)
                    }
                  })
                }
                const splashMs = Math.round(window.gameLoaded)
                const warm = window.step(1)
                const firstDrawMs = Math.round(performance.now())
                if (!quick) warm.push(...window.step(1))
                for (const [mesh, restore] of watched) mesh.onBeforeRender = restore
                const frames = []
                for (let i = 0; i < samples; i++) {
                  const [ms] = window.step()
                  const { calls, triangles } = gpu.info.render
                  frames.push({ ms, calls, triangles })
                }
                const mean = (key) => frames.reduce((s, f) => s + f[key], 0) / frames.length
                const active = [...studies.stores.values()].filter((r) => r.gallery)
                const loaded = active.map((r) => ({
                  name: r.site.name,
                  distance: +r.distance.toFixed(2),
                  visible: r.gallery.scene.visible,
                  loadMs: Math.round(r.loadMs),
                  bytes: window.sceneStorage(r.gallery.scene).bytes,
                }))
                const { bytes, geometries } = window.sceneStorage(scene)
                const { width, height } = gpu.domElement
                const pose = [
                  cam.position.x,
                  cam.position.y,
                  cam.position.z,
                  -cam.rotation.y,
                  cam.rotation.x,
                  cam.fov,
                  world.minute,
                  world.wetness,
                ].map((n) => +n.toFixed(5))
                return {
                  pose,
                  readyMs,
                  splashMs,
                  firstDrawMs,
                  width,
                  height,
                  mobile: world.mobile,
                  warm,
                  loaded,
                  draws,
                  frames,
                  ms: +mean('ms').toFixed(2),
                  fps: +(1000 / mean('ms')).toFixed(4),
                  calls: Math.round(mean('calls')),
                  triangles: Math.round(mean('triangles')),
                  bytes,
                  geometries,
                  textures: gpu.info.memory.textures,
                  // Chromium-only diagnostic. A single snapshot, including the test
                  // harness. Do not add to geometry bytes (shared buffers overlap).
                  heapBytes: performance.memory?.usedJSHeapSize ?? null,
                }
              },
              { mode, names, samples, quick },
            )
            const result = {
              id,
              mode,
              key,
              phone,
              lite,
              version,
              browser: browser.version(),
              bootMs,
              ...row,
              transfer: assets.filter((a) => /Study-|ringStreet-/.test(a.path)),
              errors,
            }
            console.log(
              id,
              row.width,
              row.height,
              row.fps,
              row.calls,
              row.triangles,
              row.bytes,
              JSON.stringify(row.draws),
              row.loaded.map((i) => i.name + ' ' + i.loadMs + 'ms').join(' '),
            )
            await writeFile(join(output, id + '.json'), JSON.stringify(result, null, 2))
            assert(row.splashMs > 0 && row.splashMs <= row.firstDrawMs)
            assert(row.firstDrawMs >= row.readyMs)
            if (mode === 'old') assert.equal(result.transfer.length, 0)
            if (multi) {
              await p.addStyleTag({ content: '#hud,#toast{display:none!important}' })
              await p.screenshot({ path: join(output, id + '.jpg'), quality: 94 })
            }
            assert.deepEqual(errors, [])
            if (!pose) pose = row.pose
            assert.deepEqual(row.pose, pose)
            assert.equal(row.pose[6], 1054)
            for (const name of names)
              assert.ok(row.draws[name] > 0, 'No main camera draws for ' + name)
          } finally {
            await p.close()
          }
        }
      }
} finally {
  await browser.close()
}
