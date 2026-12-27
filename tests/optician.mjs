// Run after building. Exercise the actual hashed, compressed GLB in a browser.
// No external requests, backdoor flags or changes to the shipped application.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { shopPage, shopPoses } from '../tools/shop-page.mjs'
import { spots } from '../src/shots.ts'
import { frameStyles } from '../src/shops/opticianGallery.ts'

const chromiumOptions = {
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
}
const browser = await chromium.launch(chromiumOptions)
const out = process.env.OUT
if (out) await mkdir(out, { recursive: true })
const step = (p) => p.evaluate(() => window.step(1))
const ready = (p) =>
  p.waitForFunction(() => window.shop.scene.getObjectByName('bel/model')?.visible === true, null, {
    polling: 125,
    timeout: 40000,
  })
async function read(p) {
  return p.evaluate((styles) => {
    const { cam, scene } = window.shop
    const named = (key) => scene.getObjectByName('bel/' + key)
    const slices = ['station', 'corner', 'park'].map((key) => {
      const o = named(key)
      const { start, count } = o.geometry.drawRange
      const upper = o.userData.upperStart
      const index = o.geometry.index
      let floors = 0
      for (let i = upper; i < index.count; i++)
        if (o.geometry.attributes.position.getY(index.getX(i)) > 31.8) floors++
      return [start, Math.min(count, index.count), upper, index.count, floors]
    })
    let frames = 0,
      tags = 0
    named('model')?.traverseVisible((o) => {
      if (styles.includes(o.material?.name)) frames += o.count
      if (o.material?.name === 'Slip') tags += o.count
    })
    return {
      pose: [cam.position.x, cam.position.z, -cam.rotation.y, cam.rotation.x, cam.fov].map(
        (x) => +x.toFixed(5),
      ),
      height: cam.position.y,
      slices,
      present: !!named('model'),
      visible: named('model')?.visible ?? false,
      stock: { frames, tags },
      old: new URL(location.href).searchParams.get('eyewear') === 'old',
      time: window.shop.world.minute,
    }
  }, frameStyles)
}
async function photograph(p, name) {
  if (!out) return
  await p.screenshot({ path: join(out, name + '.jpg'), quality: 94, type: 'jpeg' })
}
function check(obj, trial) {
  assert.equal(obj.visible, trial)
  for (const [start, count, upper, full, floors] of obj.slices) {
    assert.ok(upper > 0 && upper < full && floors > 0)
    assert.equal(start, trial ? upper : 0)
    assert.equal(start + count, full)
  }
}
async function menu(p, which) {
  await p.locator('#how').click()
  await p.locator('#' + which).click()
}
async function normal(phone) {
  const label = phone ? 'phone' : 'pc'
  const { p, errors, assets } = await shopPage(browser, { phone, old: true, comparison: true })
  const corner = shopPoses.corner.slice()
  if (phone) corner[4] = 77
  const first = await read(p)
  console.log(label, 'first', first.pose, first.height)
  assert.deepEqual(first.pose, corner)
  assert.ok(first.old)
  check(first, false)
  assert.ok(
    !first.present && !assets.some((a) => /owndays-|opticianGallery-|belStreet-/.test(a.path)),
  )
  await photograph(p, label + '-old')
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (link) => {
          window.savedShopLink = link
        },
      },
    })
  })
  await menu(p, 'copyPlace')
  const shared = new URL(await p.evaluate(() => window.savedShopLink))
  assert.equal(shared.searchParams.get('shopview'), 'corner')
  assert.equal(shared.searchParams.get('eyewear'), 'old')
  assert.equal(shared.searchParams.has('here'), false)
  await p.locator('#close').click()
  assert.equal(await p.locator('#shopOld').getAttribute('aria-pressed'), 'true')
  await p.locator('#shopNew').click()
  await step(p)
  await ready(p)
  await step(p)
  const trial = await read(p)
  check(trial, true)
  assert.ok(!trial.old && trial.stock.tags === 0)
  assert.ok(phone ? trial.stock.frames < 50 : trial.stock.frames > 100)
  assert.equal(trial.time, first.time)
  assert.deepEqual(trial.pose, corner)
  await photograph(p, label + '-new')
  assert.equal(await p.locator('#shopNew').getAttribute('aria-pressed'), 'true')
  if (phone) {
    for (const [width, height, angle] of [
      [844, 390, shopPoses.corner[4]],
      [390, 844, corner[4]],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForFunction(
        (aspect) => Math.abs(window.shop.cam.aspect - aspect) < 0.001,
        width / height,
        { polling: 100, timeout: 12000 },
      )
      const rotated = await read(p)
      assert.deepEqual(rotated.pose, [...corner.slice(0, 4), angle])
      check(rotated, true)
    }
  }
  await p.locator('#shopOld').click()
  check(await read(p), false)
  await p.keyboard.press('b')
  check(await read(p), true)
  await p.locator('[data-shop-pose="west"]').click()
  await step(p)
  const west = await read(p)
  const target = shopPoses.west.slice()
  if (phone) target[4] = 91
  assert.deepEqual(west.pose, target)
  assert.ok(west.stock.frames > 100)
  await photograph(p, label + '-west')
  await p.locator('#view').click()
  await menu(p, 'seeFrames')
  await step(p)
  const windowView = await read(p)
  console.log(label, 'window', windowView.pose, windowView.height)
  assert.deepEqual(windowView.pose, shopPoses.close)
  assert.ok(windowView.stock.frames > 100 && windowView.stock.tags > 100)
  await photograph(p, label + '-window')
  await p.locator('#how').click()
  await p.keyboard.press('b')
  assert.ok((await read(p)).visible)
  await p.locator('#toggleFrames').click()
  const old = await read(p)
  assert.ok(old.old)
  check(old, false)
  assert.deepEqual(old.pose, shopPoses.close)
  await menu(p, 'toggleFrames')
  await menu(p, 'seeCorner')
  await step(p)
  const back = await read(p)
  check(back, true)
  assert.deepEqual(back.pose, corner)
  assert.deepEqual(back.stock, trial.stock)
  for (let i = 0; i < 2; i++) {
    await p.locator('#gallery').click()
    const destination = spots.findIndex((s) => s.ref === '042')
    await p
      .locator('[data-place="' + destination + '"]')
      .first()
      .click()
    await step(p)
    const away = await read(p)
    assert.ok(await p.locator('#shopCompare').isHidden())
    assert.ok(!away.present, 'leaving the block should free the model')
    check(away, false)
    await menu(p, 'seeFrames')
    await step(p)
    await ready(p)
    await step(p)
    const returned = await read(p)
    check(returned, true)
    assert.deepEqual(returned.stock, windowView.stock)
    assert.deepEqual(returned.pose, shopPoses.close)
    assert.equal(
      await p.evaluate(
        () => window.shop.scene.children.filter((o) => o.name === 'bel/model').length,
      ),
      1,
    )
  }
  assert.deepEqual(errors, [])
  console.log(label, 'two departures, reload and B/menu OK')
  await p.close()
}
async function showcase() {
  const { p, errors } = await shopPage(browser, {
    phone: true,
    sky: 'day',
    view: 'showcase',
    viewport: { width: 591, height: 979 },
  })
  await ready(p)
  await step(p)
  const report = await read(p)
  console.log('station-side sill and tray', report.pose, report.height, report.stock)
  assert.deepEqual(report.pose, shopPoses.showcase)
  assert.ok(report.stock.frames > 90 && report.stock.tags > 90)
  check(report, true)
  await photograph(p, 'station-sill')
  assert.deepEqual(errors, [])
  await p.close()
}
async function denseScreen() {
  const { p, errors } = await shopPage(browser, {
    phone: true,
    view: 'corner',
    deviceScaleFactor: 3,
    comparison: true,
  })
  await ready(p)
  const samples = []
  for (const mode of ['standard', 'reduced', 'restored']) {
    if (mode !== 'standard') await menu(p, 'quality')
    await step(p)
    const { pose, stock } = await read(p)
    const [width, height, triangles] = await p.evaluate(() => {
      const { gpu } = window.shop
      return [gpu.domElement.width, gpu.domElement.height, gpu.info.render.triangles]
    })
    console.log('phone DPR 3', mode, width, height, triangles, stock)
    samples.push({ pose, stock, width, height })
    if (mode !== 'restored') await photograph(p, 'dense-' + mode)
  }
  const [standard, reduced, restored] = samples
  assert.deepEqual(restored, standard)
  assert.deepEqual(reduced.pose, standard.pose)
  assert.ok(standard.width > 390 && standard.width * standard.height <= 880000)
  assert.ok(reduced.height < standard.height)
  assert.ok(reduced.stock.frames < standard.stock.frames)
  assert.deepEqual(errors, [])
  await p.close()
}
async function failed() {
  let hits = 0
  // Other stores can preload at this position. Only fail and count
  // requests for the lens shop, independent of the network order.
  const { p, errors, assets } = await shopPage(browser, {
    fail: (path) => path.startsWith('assets/owndays-') && ++hits === 1,
    view: 'door',
    comparison: true,
    sky: 'rain',
    clock: '19:44',
  })
  await p.waitForFunction(
    () =>
      performance
        .getEntriesByType('resource')
        .some((e) => e.name.includes('/owndays-') && e.name.endsWith('.glb')),
    null,
    { polling: 100, timeout: 30000 },
  )
  await p.waitForFunction(
    () => performance.getEntriesByType('resource').some((e) => e.name.includes('belStreet-')),
    null,
    { polling: 100, timeout: 30000 },
  )
  await step(p)
  check(await read(p), false)
  assert.deepEqual((await read(p)).pose, shopPoses.door)
  assert.equal(await p.locator('#shopNew').textContent(), '再読込')
  await p.locator('#how').click()
  assert.match(await p.locator('#toggleFrames').innerText(), /再読込/)
  await p.locator('#toggleFrames').click()
  await ready(p)
  await step(p)
  check(await read(p), true)
  assert.deepEqual((await read(p)).pose, shopPoses.door)
  assert.equal(await p.locator('#shopNew').getAttribute('aria-pressed'), 'true')
  await photograph(p, 'entrance-after-retry')
  assert.equal(hits, 2)
  assert.equal(assets.filter((a) => a.path.startsWith('assets/owndays-')).length, 1)
  assert.deepEqual(errors, [])
  console.log('503 → old geometry → single retry OK')
  await p.close()
}
try {
  await showcase()
  await normal(true)
  await normal(false)
  await failed()
  await denseScreen()
} finally {
  await browser.close()
}
