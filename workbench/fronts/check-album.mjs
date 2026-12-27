// Check the self-contained 1.5.7 comparison without contacting the public game.
import { readFileSync as read, mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { retailFronts } from '../../src/shops/retailViews.ts'
import assert from 'node:assert/strict'
const output = 'workbench/fronts/output/album'
mkdirSync(output, { recursive: true })
const test = read('design/views/1.5.7.html')
const start = retailFronts.findIndex((f) => f.views[0][0] === 'donut')
const items = retailFronts.slice(start, start + 9)
const url = 'https://album.invalid/'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage'],
})
try {
  for (const width of [1220, 390, 320]) {
    const p = await b.newPage({
      viewport: { width, height: width === 1220 ? 930 : 800 },
      isMobile: width < 500,
      hasTouch: width < 500,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(String(e)))
    await p.route('**/*', (route) => {
      if (route.request().url() === url)
        return route.fulfill({ body: test, contentType: 'text/html;charset=utf-8' })
      errors.push(route.request().url())
      return route.abort()
    })
    await p.goto(url + '#topping.mobile')
    assert.equal(await p.locator('#place').inputValue(), '3')
    await p.locator('#next').click()
    assert.equal(await p.locator('#place').inputValue(), '4')
    const image = async () => {
      const d = await p.evaluate(async () => {
        await Promise.all(Array.from(document.images, (im) => im.decode()))
        const play = new URL(document.getElementById('play').href),
          newer = document.getElementById('latest'),
          old = document.getElementById('previous')
        const box = newer.getBoundingClientRect()
        return {
          link: play.origin,
          id: play.searchParams.get('retail'),
          cut: document.getElementById('bar').hidden,
          query: play.search,
          wd: document.documentElement.scrollWidth,
          hash: location.hash,
          different: newer.src !== old.src,
          dimensions: Array.from(document.images, (im) => [im.naturalWidth, im.naturalHeight]),
          aspect: box.width / box.height,
        }
      })
      assert.equal(d.link, 'https://wonder-of-the-ikebukuro.vercel.app')
      assert(d.wd <= width, JSON.stringify(d))
      assert(d.different, d.id)
      const [w, h] = d.dimensions[0]
      assert(Math.abs(w / h - d.aspect) < 0.01)
      return d
    }
    await p.locator('#onlyNew').click()
    assert((await image()).cut)
    await p.locator('#onlyOld').click()
    assert((await image()).cut)
    await p.locator('#both').click()
    assert(!(await image()).cut)
    await p.locator('#position').focus()
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.locator('#position').inputValue(), '51')
    let count = 0
    for (const i of width === 1220 ? items.keys() : [0, 1, 5, 8]) {
      await p.locator('#place').selectOption(String(i))
      for (const j of width === 1220 ? [0, 1, 2] : [0]) {
        await p.locator('#poses button').nth(j).click()
        for (const k of width === 1220 ? [0, 1, 2, 3] : [0, 3]) {
          await p.locator('#skies button').nth(k).click()
          const d = await image()
          const id = items[i].views[j][0]
          assert.equal(d.id, id)
          const params = new URLSearchParams(d.query)
          assert.equal(params.get('at'), ['17:34', '12:20', '23:35', '19:25'][k])
          assert.equal(params.get('sky'), ['dusk', 'day', 'night', 'rain'][k])
          assert.equal(params.get('season'), 'autumn')
          assert.equal(params.get('people'), 'off')
          assert.equal(params.has('lite'), k === 3)
          assert.equal(d.hash, '#' + id + '.' + ['dusk', 'noon', 'late', 'mobile'][k])
          assert.deepEqual(d.dimensions, Array(2).fill(k === 3 ? [390, 754] : [920, 560]))
          if (
            (width === 1220 && i === 0 && j === 0 && k === 0) ||
            (width === 390 && i === 1 && k === 3) ||
            (width === 320 && i === 8 && j === 0 && k === 0)
          )
            await p.screenshot({ path: output + '/panel' + width + '.jpg', quality: 92, fullPage: true })
          count++
        }
      }
    }
    assert.deepEqual(errors, [])
    console.log(width, count, 'passed, no external requests')
    await p.close()
  }
} finally {
  await b.close()
}
