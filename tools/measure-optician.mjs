// Run from the project root after a release build. See workbench/owndays.
// Measure each camera in a fresh browser context, including a first load.
// One pixel is read back for timing. These are not display refresh rates.
import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { shopPage, shopPoses } from './shop-page.mjs'

const base = process.env.BASE || 'dist'
const version = JSON.parse(await readFile(join(base, 'version.json'), 'utf8')).version
const old = process.env.ORIGINAL === '1'
const trial = version !== '1.5.1' && !old
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
const result = {
  version,
  shop: trial ? 'blender' : 'original',
  browser: browser.version(),
  samples: [],
}
try {
  for (const phone of [false, true]) {
    for (const view of ['corner', 'close']) {
      const { p, assets, errors } = await shopPage(browser, { phone, base, view, old })
      if (trial)
        await p.waitForFunction(
          () => window.shop.scene.getObjectByName('bel/model')?.visible,
          null,
          { polling: 100, timeout: 40000 },
        )
      const row = await p.evaluate(() => {
        const { gpu, cam, scene, world } = window.shop
        const ready = Math.round(performance.now())
        const warm = window.step(2)
        const frames = []
        for (let i = 0; i < 6; i++) {
          const [ms] = window.step(1)
          const { calls, triangles } = gpu.info.render
          frames.push({ ms, calls, triangles })
        }
        const { bytes, geometries } = window.sceneStorage(scene)
        const model = scene.getObjectByName('bel/model')
        const shopBytes = model ? window.sceneStorage(model).bytes : 0
        const pose = [cam.position.x, cam.position.z, -cam.rotation.y, cam.rotation.x, cam.fov].map(
          (v) => +v.toFixed(5),
        )
        const { textures } = gpu.info.memory
        return {
          pose,
          pixels: [gpu.domElement.width, gpu.domElement.height],
          compact: world.mobile,
          minute: world.minute,
          bootMs: Math.round(window.gameLoaded),
          probeReadyMs: ready,
          warm,
          frames,
          bytes,
          geometries,
          textures,
          shopBytes,
        }
      })
      const expected = shopPoses[view].slice()
      if (phone && view === 'corner') expected[4] = 77
      assert.deepEqual(row.pose, expected)
      assert.equal(row.compact, phone)
      assert.equal(!!row.shopBytes, trial)
      assert.ok(row.bootMs > 0)
      assert.deepEqual(errors, [])
      row.inputBytes = assets.reduce((s, a) => s + a.bytes, 0)
      row.shopAssets = assets
        .filter((a) => /owndays-|opticianGallery-|belStreet-/.test(a.path))
        .map((a) => a.bytes)
        .sort((a, b) => b - a)
      assert.equal(row.shopAssets.length, trial ? 3 : 0)
      result.samples.push({ phone, view, ...row })
      console.log(
        version,
        phone ? '390' : '1200',
        view,
        'startup',
        row.bootMs,
        'probe',
        row.probeReadyMs,
        'geometry',
        row.bytes,
        'frames',
        row.frames.map((f) => f.ms).join(','),
      )
      await p.close()
      if (process.env.RESULTS)
        await writeFile(process.env.RESULTS, JSON.stringify(result, null, 2) + '\n')
    }
  }
} finally {
  await browser.close()
}
if (!process.env.RESULTS) console.log(JSON.stringify(result, null, 2))
