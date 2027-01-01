// BASE=dist CHROME=/usr/bin/chromium node tests/station-resume.mjs
// Use WEBKIT_EXECUTABLE_PATH or --webkit to run the same checks with WebKit.
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { retailLabel, retailPose, retailStop, retailViews } from '../src/shops/retailViews.ts'
import { spots, start } from '../src/shots.ts'
import { readMinute } from '../src/timetable.ts'
import { stationAt } from '../src/west.ts'

const views = [false, true].flatMap((portrait) =>
  retailViews.map((view) => {
    const { x, z } = retailPose(view, portrait)
    return { id: view.id, portrait, x, z }
  }),
)
const browser =
  process.env.WEBKIT_EXECUTABLE_PATH || process.argv.includes('--webkit')
    ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
    : await chromium.launch({
        executablePath: process.env.CHROME || '/usr/bin/chromium',
        args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
      })
try {
  console.log(browser.browserType().name(), browser.version())
  const obstructions = []
  for (const [phone, retail, inside, clock, sky, spot, outside] of [
    [false, 'order', stationAt(9.25, -8.88), '22:00', 'rain', 'roastery', stationAt(16.68, -9.22)],
    [true, 'tobuwest', stationAt(-2.33, -2.9), '19:00', 'night', 'viewplaza', stationAt(-2.33, 4.713)],
  ]) {
    const pose = [...inside, 1.1, -0.05, 63]
    const { p, errors } = await shopPage(browser, {
      phone,
      viewport: phone ? { width: 390, height: 844 } : { width: 840, height: 525 },
      spot: retailStop(retail).spot,
      retail,
      pose,
      sky: sky === 'rain' ? 'rain' : 'dusk',
      clock: '18:45',
    })
    try {
      const label = phone ? 'phone' : 'pc'
      const blocked = await p.evaluate(
        (views) => views.filter(({ x, z }) => !window.shop.world.clear(x, z)),
        views,
      )
      if (blocked.length) {
        obstructions.push({ label, blocked })
        console.error(label, JSON.stringify(blocked))
      } else console.log('PASS', label, 'world.clear', retailViews.length, '× 2')
      // Start inside during trading hours. Change the time without walking out
      // and use the game's own copy action, including the old tour destination.
      const before = await p.evaluate(() => {
        const { cam } = window.shop
        return [cam.position.x, cam.position.z, -cam.rotation.y, cam.rotation.x, cam.fov]
      })
      assert.ok(
        before.every((v, i) => Math.abs(v - pose[i]) < 1e-5),
        JSON.stringify(before),
      )
      const link = await p.evaluate((clock) => {
        const get = (id) => document.getElementById(id)
        let copied
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: async (text) => (copied = text) },
        })
        get('how').click()
        get('gameTime').value = clock
        get('applyTime').click()
        get('how').click()
        get('copyPlace').click()
        return copied
      }, clock)
      const saved = new URL(link).searchParams
      assert.equal(saved.get('retail'), retail)
      assert.equal(saved.get('at'), clock)
      assert.equal(saved.get('sky'), sky)
      assert.deepEqual(
        saved.get('here').split(',').map(Number),
        pose.map((v) => Number(v.toFixed(5))),
      )

      await p.goto(link)
      await p.waitForSelector('#boot[hidden]', { state: 'attached' })
      const state = await p.evaluate(() => {
        const { world, cam } = window.shop
        const { x, z } = world.walker
        return {
          at: [x, z, cam.position.x, cam.position.z],
          clear: world.clear(x, z),
          minute: world.minute,
          wet: world.wetness > 0,
          title: document.getElementById('name').textContent,
          tourHidden: document.getElementById('retailTour').hidden,
          notice: document.getElementById('toast').textContent,
        }
      })
      assert.deepEqual(errors, [])
      const current = new URL(p.url()).searchParams
      assert.equal(current.get('spot'), spot)
      for (const key of ['retail', 'here', 'shopview', 'atelier']) assert.ok(!current.has(key), key)
      for (const key of ['sky', 'at', 'season']) assert.equal(current.get(key), saved.get(key), key)
      assert.equal(state.minute, readMinute(clock))
      assert.equal(state.wet, sky === 'rain')
      assert.equal(state.title, spots[start(p.url()).i].name)
      assert.match(state.notice, /店先に移動/)
      assert.ok(state.tourHidden && state.clear)
      assert.ok(
        state.at.every((v, i) => Math.abs(v - outside[i % 2]) < 1e-5),
        JSON.stringify(state),
      )
      console.log('PASS', label, retail, '→', spot, clock, sky)

      // Exercise the public menu after the redirect, not just the offline camera.
      for (const id of ['spice', 'iced', 'escalators']) {
        const view = retailStop(id)
        for (const square of [false, true]) {
          if (square) await p.setViewportSize({ width: 620, height: 620 })
          await p.waitForFunction(() => Math.abs(window.shop.cam.aspect - innerWidth / innerHeight) < 1e-6)
          const expected = retailPose(view, phone && !square, square ? 1 : phone ? 390 / 844 : 1.6)
          const current = await p.evaluate((id) => {
            document.getElementById('how').click()
            document.getElementById('retailOpen').click()
            const buttons = [...document.querySelectorAll('[data-retail]')]
            buttons.find((b) => b.dataset.retail === id).click()
            window.step(1)
            const { world, cam } = window.shop
            const range = document.querySelector('#retailTour [aria-pressed=true]')
            return {
              count: buttons.length,
              label: range.textContent,
              clear: world.clear(cam.position.x, cam.position.z, 0.255),
              pose: [cam.position.x, cam.position.z, -cam.rotation.y, cam.rotation.x, cam.fov],
            }
          }, id)
          const { x, z, yaw, pitch, fov } = expected
          assert.equal(current.count, retailViews.length)
          assert.equal(current.label, retailLabel(view.store, view.range))
          assert.ok(current.clear)
          assert.ok(
            current.pose.every((v, i) => Math.abs(v - [x, z, yaw, pitch, fov][i]) < 1e-5),
            JSON.stringify({ id, square, current, expected }),
          )
          if (square && process.env.SQUARE_DIR) {
            // Menu jumps may still show the fallback while nearby models decode.
            await p.waitForFunction(
              () => {
                const { world, fronts, studies, optician } = window.shop
                world.detail.update(world.walker.x, world.walker.z)
                world.frame(2, 0)
                return (
                  !world.detail.stats().pending &&
                  optician.status !== 'loading' &&
                  fronts.texture.loaded.value === 1 &&
                  [...studies.stores.values(), ...fronts.rows].every((r) => r.status !== 'loading')
                )
              },
              null,
              { timeout: 90000, polling: 110 },
            )
            const image = await p.evaluate(() => {
              const { world, gpu } = window.shop
              for (let i = 0; i < 12; i++) world.frame(2 + i / 12, 1 / 12)
              window.step(1)
              return gpu.domElement.toDataURL('image/jpeg', 0.92).split(',')[1]
            })
            await writeFile(join(process.env.SQUARE_DIR, label + '-' + id + '.jpg'), Buffer.from(image, 'base64'))
          }
          if (square)
            await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 840, height: 525 })
        }
      }
      assert.deepEqual(errors, [])
      console.log('PASS', label, 'station, tower and square lens')
    } finally {
      await p.close()
    }
  }
  assert.deepEqual(obstructions, [])
} finally {
  await browser.close()
}
