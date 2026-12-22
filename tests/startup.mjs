// Serve only the production bundle. Use Chromium's real context for every
// successful draw. Rejections below affect only this isolated test page.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const launch = (...args) =>
  chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/chromium',
    args: ['--disable-dev-shm-usage', ...args],
  })

async function check(browser, mode) {
  const viewport = { width: 800, height: 480 }
  const page = await browser.newPage({ viewport })
  page.setDefaultTimeout(180000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  let maps = 0
  let loads = 0
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== 'https://game.invalid') return route.abort()
    if (url.pathname === '/') loads++
    if (url.pathname === '/city.json') {
      maps++
      if (mode === 'data') return route.fulfill({ body: '<html></html>' })
      if (mode === 'network') return route.fulfill({ status: 503 })
    }
    await route.fulfill({ path: 'dist' + (url.pathname === '/' ? '/index.html' : url.pathname) })
  })
  await page.addInitScript((mode) => {
    const original = HTMLCanvasElement.prototype.getContext
    window.requests = []
    HTMLCanvasElement.prototype.getContext = function (type, attrs) {
      if (type !== 'webgl2' || this.id !== 'city') return original.apply(this, arguments)
      window.requests.push(attrs?.powerPreference ?? 'auto')
      if (mode === 'manual' && !window.recovered) return null
      if (mode === 'delayed' && window.requests.length <= 2) return null
      const gl = original.apply(this, arguments)
      if (mode === 'renderer' && gl && window.requests.length === 1) {
        const get = gl.getContextAttributes.bind(gl)
        let count = 0
        gl.getContextAttributes = () => {
          if (++count === 2) throw new Error('Renderer init test')
          return get()
        }
      }
      return gl
    }
  }, mode)
  const url = 'https://game.invalid/?spot=taxiend&sky=day' + (mode === 'lite' ? '&lite=1' : '')
  await page.goto(url)
  const wait = () =>
    page.waitForFunction(
      () => document.querySelector('#boot').hidden || !!document.querySelector('#status button'),
    )
  await wait()
  const status = page.locator('#status')
  const requests = () => page.evaluate(() => window.requests)
  if (mode === 'disabled' || mode === 'manual') {
    assert.equal(maps, 0)
    assert.match(await status.innerText(), /WebGL 2/)
    assert.equal((await requests()).length, 4)
    const button = status.getByRole('button', { name: '軽量設定で再試行' })
    assert.ok(await button.isVisible())
    if (mode === 'disabled') {
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [568, 320],
        [1200, 800],
      ]) {
        await page.setViewportSize({ width, height })
        const box = await status.boundingBox()
        assert.ok(box.x >= 0 && box.x + box.width <= width)
        assert.ok(box.y >= 0 && box.y + box.height <= height)
      }
    } else {
      await page.evaluate(() => (window.recovered = true))
      await button.press('Enter')
      await wait()
    }
  }
  if (mode === 'network' || mode === 'data') {
    assert.equal(maps, 1)
    assert.match(await status.innerText(), mode === 'network' ? /MAP/ : /DATA/)
    assert.doesNotMatch(await status.innerText(), /WebGL/)
  } else if (mode !== 'disabled') {
    assert.ok(await page.locator('#boot').isHidden(), await status.textContent())
    assert.equal(await page.locator('#load').evaluate((el) => el.value), 10)
    assert.equal(maps, 1)
    assert.equal(
      await page.locator('#city').evaluate((el) => el.width),
      Math.floor(viewport.width * 0.68),
    )
    if (mode === 'lite') assert.deepEqual(await requests(), ['default'])
    if (mode === 'delayed')
      assert.deepEqual(await requests(), ['high-performance', 'default', 'auto'])
    if (mode === 'renderer') assert.deepEqual(await requests(), ['high-performance', 'default'])
    if (mode === 'manual') assert.equal((await requests()).length, 5)
  }
  assert.equal(loads, 1)
  assert.equal(page.url(), url)
  assert.deepEqual(errors, [])
  console.log('PASS', mode, await requests())
  await page.close()
}

const disabled = await launch('--disable-webgl')
try {
  await check(disabled, 'disabled')
} finally {
  await disabled.close()
}
const browser = await launch()
try {
  for (const mode of ['network', 'data', 'manual', 'delayed', 'renderer', 'lite'])
    await check(browser, mode)
} finally {
  await browser.close()
}
