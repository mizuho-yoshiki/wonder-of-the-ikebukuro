// Exercise the built page unchanged. No route interception, clock injection,
// screenshot, GPU readback or forced requestAnimationFrame cadence here.
import { preview } from 'vite'
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { rows } from '../src/trial/walk.ts'
import { trialCost } from './dev/trial-cost.mjs'

const flag = (key) => process.argv.includes('--' + key)
const smoke = flag('smoke'),
  phone = flag('phone'),
  lite = flag('lite')
const sky = ['rain', 'dusk', 'night'].find(flag) ?? 'day'
const directory = process.env.OUT || '.dev/visits/' + Date.now()
await mkdir(directory, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false }, logLevel: 'error' })
let browser
try {
  const address = server.httpServer.address()
  const url = 'http://127.0.0.1:' + address.port
  browser = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/chromium',
    headless: !flag('headed'),
    args: smoke ? ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] : [],
  })
  const viewport = smoke
    ? { width: 360, height: 400 }
    : phone
      ? { width: 390, height: 844 }
      : { width: 1280, height: 720 }
  const result = { smoke, sky, phone, lite, viewport, tracks: { cold: {}, warm: {} } }
  let output
  async function visit(p, trial, pass, i) {
    const query = new URLSearchParams({ trial, sky, season: 'autumn', seed: '206', measure: '1' })
    if (lite) query.set('lite', '1')
    await p.goto(url + '/?' + query, { waitUntil: 'domcontentloaded' })
    const btn = (name) => p.locator('[data-do="' + name + '"]:visible')
    await btn('sound').waitFor()
    const software = await p.evaluate(() => {
      const gl = document.querySelector('#game canvas').getContext('webgl2')
      const ext = gl?.getExtension('WEBGL_debug_renderer_info')
      if (!ext) return null
      return /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
    })
    if (!smoke && software !== false) throw Error('GPUを確認できません。--smoke のみ実行できます。')
    await btn('guide').click()
    await btn('sound').click()
    await btn('tune').waitFor()
    if (smoke) {
      await p.waitForFunction(() => document.getElementById('cwTime')?.textContent?.endsWith('0:01'), null, {
        polling: 250,
      })
      await btn('tune').click()
    } else {
      await p.getByRole('heading', { name: '公園に戻りました' }).waitFor({ timeout: 240000 })
    }
    await p.locator('summary:visible').last().click()
    // Keep the diagnostic copy in this isolated test tab. Never touch the
    // system clipboard. Install only after the visit has finished.
    await p.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (value) => {
            window.reportCopy = value
          },
        },
      }),
    )
    await btn('copyStats').click()
    const payload = await p.evaluate(() => JSON.parse(window.reportCopy))
    assert.equal(payload.condition, trial)
    assert.ok(payload.guided && payload.sound)
    const s = payload.stats
    const spec = JSON.stringify([
      payload.version,
      payload.session,
      s.buffer,
      s.viewport,
      s.audio.sampleRate,
      software,
    ])
    output ??= spec
    assert.equal(spec, output, 'mixed output settings')
    assert.ok(s.frames > 0 && s.profile.frames >= s.frames && !s.audio.interrupted)
    const log = { ...payload, software }
    await writeFile(directory + '/' + pass + '-' + trial + i + '.json', JSON.stringify(log))
    ;(result.tracks[pass][trial] ??= []).push(s)
    console.log(pass, trial + i, s.buffer, smoke ? s.frames + ' draws observed' : 'p95 ' + s.p95 + ' ms')
  }
  async function pair(key, i) {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 1,
      isMobile: phone,
      hasTouch: phone,
    })
    const p = await context.newPage()
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(smoke ? 240000 : 90000)
    try {
      await visit(p, key, 'cold', i)
      await p.goto('about:blank')
      await visit(p, key, 'warm', i)
      assert.deepEqual(errors, [])
    } finally {
      await context.close()
    }
  }
  function compare() {
    return Object.fromEntries(
      Object.entries(result.tracks).map(([pass, all]) => [
        pass,
        Object.fromEntries(['B', 'C', 'D'].map((k) => [k, trialCost(all.A, all[k])])),
      ]),
    )
  }
  if (smoke) await pair('D', 1)
  else {
    for (let i = 0; i < 3; i++) for (const key of rows[i]) await pair(key, i + 1)
    for (const i of [4, 5]) await pair('A', i)
    const preliminary = Object.values(compare())
    const again = ['B', 'C', 'D'].filter((k) => preliminary.some((set) => set[k].result === 'repeat'))
    if (again.length) {
      for (const i of [4, 5]) {
        const order = ['A', ...again]
        for (const k of i === 4 ? order : order.reverse()) await pair(k, i + (k === 'A' ? 2 : 0))
      }
    }
    result.costs = compare()
    for (const [pass, checks] of Object.entries(result.costs))
      console.log(
        pass,
        Object.entries(checks)
          .map(([k, v]) => k + ' ' + v.result)
          .join(', '),
      )
  }
  await writeFile(directory + '/report.json', JSON.stringify(result))
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}
