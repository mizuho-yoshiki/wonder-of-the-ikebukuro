// Offline production build. Drive real input before interrupting the GPU.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'

const web = process.env.WEBKIT_EXECUTABLE_PATH
const browser = web
  ? await webkit.launch({ executablePath: web })
  : await chromium.launch({
      executablePath: process.env.CHROME || '/usr/bin/chromium',
      args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
    })
try {
  const phone = process.env.PC !== '1'
  const { p, errors } = await shopPage(browser, {
    phone,
    spot: 'bouquet',
    view: null,
    sky: 'night',
    clock: '19:44',
    season: 'winter',
    deviceScaleFactor: phone ? 3 : 1,
    lite: process.env.LITE === '1',
    people: true,
  })
  const pose = () =>
    p.evaluate(() => {
      const { cam, world: w } = window.shop
      return [w.walker.x, w.walker.z, cam.rotation.y, cam.fov, w.minute, w.season]
    })
  const settled = () =>
    p.waitForFunction(
      () => {
        // Requests are scheduled in batches on world frames. Drain each batch
        // so the test never navigates mid-decode or mistakes an abort for a bad asset.
        const { fronts, studies, optician, world } = window.shop
        world.frame(0, 0)
        const rows = [...fronts.rows, ...studies.stores.values(), optician]
        if (rows.some((r) => r.status === 'fallback' || r.status === 'error'))
          throw Error('Missing shop')
        return fronts.texture.loaded.value === 1 && rows.every((r) => r.status !== 'loading')
      },
      null,
      { polling: 100, timeout: 60_000 },
    )
  await settled()
  const start = await pose()
  await p.keyboard.down('w')
  await p.evaluate(() => window.step(5))
  await p.keyboard.up('w')
  await p.evaluate(() => window.step())
  await settled()
  let moved = await pose()
  assert(Math.hypot(start[0] - moved[0], start[1] - moved[1]) > 0.1, JSON.stringify({ start, moved }))
  console.log('WALK', start, moved)
  const kind = process.env.MODE || 'context'
  const lose = async () => {
    assert(
      await p.evaluate(() => {
        window.ext = window.shop.gpu.getContext().getExtension('WEBGL_lose_context')
        window.ext?.loseContext()
        return !!window.ext
      }),
    )
    await p.waitForSelector('#boot.failed button')
    return p.locator('#status').innerText()
  }
  if (kind === 'context') {
    const notice = await lose()
    assert.match(notice, /復旧を待って/)
    await Promise.all([
      p.waitForEvent('framenavigated', { predicate: (f) => f === p.mainFrame() }),
      p.evaluate(() => window.ext.restoreContext()),
    ])
  } else {
    if (kind === 'interrupted')
      await p.evaluate(() => {
        // Simulate a lost page without its final save, not a device crash.
        window.time += 2400
        window.step()
        for (const type of ['pagehide', 'visibilitychange'])
          window.addEventListener(type, (e) => e.stopImmediatePropagation(), true)
      })
    await settled()
    moved = await pose()
    await p.reload()
  }
  await p.waitForFunction(() => window.loop && document.querySelector('#boot')?.hidden, null, {
    timeout: 90000,
    polling: 100,
  })
  await settled()
  const end = await pose()
  const diagnostics = await p.evaluate(() => {
    document.getElementById('how').click()
    const item = document.getElementById('walkDiagnostics')
    return [item.dataset.recovery, item.textContent.trim()]
  })
  console.log('RESUME', end, diagnostics)
  assert.equal(diagnostics[0], kind)
  for (const [i, value] of end.entries()) {
    if (typeof value === 'number') assert(Math.abs(moved[i] - value) < 1e-4, 'mismatch at ' + i)
    else assert.equal(value, moved[i])
  }
  if (kind === 'context') {
    // Force the next loss immediately. It must offer a manual retry.
    assert.match(await lose(), /自動再読み込みを停止/)
    await p.evaluate(() => window.ext.restoreContext())
    await p.waitForTimeout(500)
    assert(await p.locator('#boot.failed button').isVisible())
  }
  assert.deepEqual(errors, [])
  console.log('PASS', browser.browserType().name(), kind)
} finally {
  await browser.close()
}
