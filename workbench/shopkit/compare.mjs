// Reopen the actual share URL in each build; never set the camera after
// launch. Only local assets are served. Timings include software raster work
// and readback and are not estimates for a phone's GPU.
import { chromium } from 'playwright'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { retailViews, retailPose } from '../../src/shops/retailViews.ts'
import { trading, readMinute } from '../../src/timetable.ts'
import { insideGame } from '../../src/nishiike.ts'
import { shopPage } from '../../tools/shop-page.mjs'
import { join } from 'node:path'
const phone = process.env.PHONE === '1'
const cameras = {
  ...Object.fromEntries(retailViews.map((v) => [v.id, [v.spot, Object.values(retailPose(v, phone))]])),
  play: ['prizes', [68.44319, -55.55146, -2.786, -0.121, 65]],
  deck: ['prizes', [67.01029, -53.35201, 2.179, -0.451, 59]],
  toy: ['prizes', [66.80878, -52.31344, 1.40644, -0.189, 63]],
  r: ['ramen', [41.75, -21.41, 1.62187, -0.16752, 53]],
  crate: ['izakaya', [41.5, -33.29, 1.59, -0.51, 43]],
  mini: ['mart', [41.53, -30.1, 1.21, -0.13, 46]],
}
const base = process.env.BASE || 'dist'
const version = JSON.parse(await readFile(join(base, 'version.json'), 'utf8')).version
const sky = process.env.SKY || 'dusk'
const clock = process.env.AT ?? { day: '13:05', dusk: '17:34', rain: '19:44', night: '03:10' }[sky]
const viewport = phone ? { width: 390, height: 844 } : { width: 1080, height: 675 }
const folder = process.env.OUT || 'workbench/shopkit/output/' + version
const selected = process.argv.slice(2)
const samples = Number(process.env.SAMPLES || 1)
assert.ok(Number.isInteger(samples) && samples > 0 && samples <= 10)
await mkdir(folder, { recursive: true })
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
})
try {
  for (const view of selected.length ? selected : Object.keys(cameras)) {
    assert.ok(Object.hasOwn(cameras, view), view)
    const [spot, pose] = cameras[view]
    const minute = readMinute(clock)
    assert.ok(Number.isFinite(minute), 'invalid comparison clock')
    if (insideGame(pose[0], pose[1]) && !trading('game', minute)) {
      console.log('SKIP', view, clock, 'game floor closed')
      continue
    }
    const { p, errors, assets, launchQuery } = await shopPage(b, {
      base,
      phone,
      viewport,
      view,
      pose,
      spot,
      sky,
      clock,
    })
    const path = join(folder, (phone ? 'compact-' : '') + sky + '-' + view)
    if (spot === 'owndays')
      await p.waitForFunction(() => window.shop.scene.getObjectByName('bel/model')?.visible, null, {
        polling: 150,
        timeout: 60000,
      })
    await p.addStyleTag({ content: '#hud,#toast,#shade,#shopCompare{display:none!important}' })
    await p.evaluate(async () => {
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(resolve))
      window.step(1)
    })
    const stats = await p.evaluate((n) => {
      const { world, cam, gpu, scene } = window.shop
      const times = window.step(n)
      const shops = []
      scene.traverseVisible((m) => {
        if (m.isMesh && m.parent?.userData.frontageWidth !== undefined && m.geometry.index?.count)
          shops.push(m.parent.name)
      })
      return {
        at: [cam.position.x, cam.position.z, cam.position.y],
        yaw: -cam.rotation.y,
        pitch: cam.rotation.x,
        fov: cam.fov,
        mobile: world.mobile,
        minute: world.minute,
        calls: gpu.info.render.calls,
        triangles: gpu.info.render.triangles,
        activeShopLayers: shops.length,
        frames: times,
      }
    }, samples)
    await p.screenshot({ path: path + '.jpg', quality: 95 })
    const report = { version, viewport, link: launchQuery, resources: assets.length, ...stats }
    console.log(view, JSON.stringify(report))
    await writeFile(path + '.json', JSON.stringify(report, null, 2) + '\n')
    assert.deepEqual(errors, [])
    assert.equal(stats.mobile, phone)
    assert.ok(stats.calls > 0 && stats.triangles > 2000)
    assert.ok(
      Math.hypot(stats.at[0] - pose[0], stats.at[1] - pose[1]) < 0.006,
      'blocked camera ' + view,
    )
    assert.ok(
      Math.abs(stats.yaw - pose[2]) < 0.001 && Math.abs(stats.pitch - pose[3]) < 0.001,
      'unexpected direction ' + view,
    )
    assert.ok(Math.abs(stats.fov - pose[4]) < 0.1, 'unexpected FOV ' + view)
    await p.close()
  }
} finally {
  await b.close()
}
