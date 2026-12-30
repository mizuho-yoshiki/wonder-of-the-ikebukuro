// Real controls in the intercepted production build. Freeze only GPU draws
// during navigation; tests/cafe-pair.mjs covers the unmodified render paths.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { cafePoints } from '../src/shops/studyViews.ts'

const browser = process.argv.includes('--webkit')
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
  : await chromium.launch({
      executablePath: process.env.CHROME || '/usr/bin/chromium',
      args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
    })
try {
  console.log(browser.browserType().name(), browser.version())
  const phoneOnly = process.argv.includes('--phone')
  for (const phone of phoneOnly ? [true] : [false, true]) {
    let attempts = 0
    const { p, errors, assets } = await shopPage(browser, {
      view: null,
      retail: 'serve',
      atelier: 'counter',
      spot: 'cafe',
      sky: 'day',
      phone,
      viewport: phone ? { width: 375, height: 812 } : { width: 1100, height: 680 },
      seed: 162,
      people: true,
      fail(path) {
        return /cafeCounter-/.test(path) && !attempts++
      },
    })
    try {
      p.setDefaultTimeout(50000)
      const click = async (locator) => {
        const b = p.locator(locator)
        await b.waitFor({ state: 'visible' })
        await b.scrollIntoViewIfNeeded()
        assert(
          await b.evaluate((el) => {
            const box = el.getBoundingClientRect()
            return el.contains(
              document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
            )
          }),
          'unreachable ' + locator,
        )
        if (phone) await b.tap()
        else await b.click()
      }
      await p.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: async (text) => (window.copied = text) },
        })
        window.simulate = (n = 1) => {
          const g = window.shop.gpu,
            draw = g.render
          g.render = () => {}
          try {
            window.step(n)
          } finally {
            g.render = draw
          }
        }
        window.simulate()
      })
      const state = () =>
        p.evaluate(() => {
          window.simulate()
          const { cam, world, studies, gpu } = window.shop
          const el = document.getElementById('atelier')
          const current = studies.stores.get('cafe')
          return {
            pose: [...cam.position.toArray(), cam.rotation.x, cam.rotation.y, cam.fov],
            day: [world.minute, world.wetness, world.season],
            size: gpu.domElement.width,
            inside: current.gallery?.scene.visible,
            counter: studies.counter.gallery?.scene.visible,
            original: current.site.original.visible,
            mode: studies.mode,
            sky: world.illumination,
            value: el.querySelector('select').value,
            numbers: document.querySelector('#refTotal').textContent,
            feedback: el.querySelector('output').innerText,
            pair: !document.querySelector('#cafePair').hidden,
            trio: !document.querySelector('#shopTrio').hidden,
            visible: !el.hidden,
            mounted: !!studies.counter.gallery,
            street: current === studies.counter,
            distance: studies.counter.distance,
            mobile: world.mobile,
            rooms: world.scene.children.filter((child) =>
              ['study/cafe', 'study/cafeCounter'].includes(child.name),
            ).length,
          }
        })
      // Camera smoothing ends within machine epsilon. Reject drift over a
      // nanometre / nanodegree after independent frames, including a resize.
      const samePose = (a, b) =>
        assert(
          a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-9),
          'camera changed: ' + JSON.stringify([a, b]),
        )
      const select = (mode) => click('#cafePair [data-model="' + mode + '"]')
      await p.waitForFunction(
        () =>
          window.shop.studies.stores.get('cafe').status === 'ready' &&
          window.shop.studies.counter.status === 'fallback',
      )
      const fallback = await state()
      assert(fallback.inside && !fallback.original && !fallback.counter)
      assert.match(fallback.feedback, /取得失敗・旧版/)
      assert.equal(fallback.numbers, String(cafePoints.length))
      assert(fallback.pair && !fallback.trio)
      await select('counter')
      await p.waitForFunction(() => window.shop.studies.counter.status === 'ready')
      const before = await state()
      assert(before.counter && !before.inside && !before.original)
      assert.equal(attempts, 2)
      assert.deepEqual(before.pose, fallback.pose)
      // Real walk first. A model change must not return to the bookmark.
      await p.keyboard.down('KeyW')
      await p.evaluate(() => window.simulate(3))
      await p.keyboard.up('KeyW')
      await p.evaluate(() => window.simulate(96))
      const moved = await state()
      assert.notDeepEqual(moved.pose, before.pose)
      await select('current')
      const changed = await state()
      assert(changed.inside && !changed.counter && !changed.original)
      samePose(changed.pose, moved.pose)
      assert.deepEqual(changed.day, moved.day)
      await click('#atelierQuality')
      const lite = await state()
      assert.notEqual(changed.size, lite.size)
      samePose(lite.pose, moved.pose)
      await click('#how')
      await p.locator('#copyPlace').click()
      const href = new URL(await p.evaluate(() => window.copied))
      for (const [k, v] of Object.entries({ atelier: 'current', retail: 'serve', at: '12:04' }))
        assert.equal(href.searchParams.get(k), v)
      assert(href.searchParams.has('here'))
      await p.evaluate(() => document.querySelector('dialog[open]').close())
      await click('#atelier [data-home]')
      assert.deepEqual((await state()).pose, before.pose)
      await click('#prev')
      assert.equal((await state()).value, 'terrace')
      await click('#next')
      assert.equal((await state()).value, 'serve')
      await p.locator('#atelier select').selectOption('coldcase')
      assert.equal((await state()).value, 'coldcase')
      await click('[data-time=rain]')
      const rainy = await state()
      await select('counter')
      const rainAgain = await state()
      assert.deepEqual(rainy.pose, rainAgain.pose)
      assert.deepEqual(rainy.day, rainAgain.day)
      if (phone) {
        await p.setViewportSize({ width: 812, height: 375 })
        await select('current')
        assert.equal((await state()).mode, 'current')
        await p.setViewportSize({ width: 375, height: 812 })
      }
      await click('#how')
      await click('[data-atelier=terrace]')
      const old = await state()
      assert(old.visible && !old.mounted && !old.pair && old.trio)
      assert.equal(old.mode, 'finish')
      assert.equal(await p.locator('#atelier option').count(), 21)
      await click('#shopTrio [data-model=form]')
      await click('#how')
      await click('[data-cafe=seats]')
      assert.equal((await state()).mode, phone ? 'current' : 'counter')
      await click('#how')
      await click('[data-atelier=terrace]')
      assert.equal((await state()).mode, 'form')
      await click('#how')
      await click('[data-cafe=seats]')
      if (phone) await select('counter')
      await p.waitForFunction(() => window.shop.studies.counter.status === 'ready')
      const seat = await state()
      assert(seat.visible && seat.pair && !seat.trio && seat.counter && !seat.inside)
      assert.equal(seat.value, 'seats')
      await click('#atelier [data-leave]')
      const walk = await state()
      assert(!walk.visible && walk.street && walk.counter && !walk.original)
      assert.equal(walk.rooms, 1)
      assert.deepEqual(walk.pose, seat.pose)
      assert.equal(walk.mode, undefined)
      assert(!new URL(p.url()).searchParams.has('atelier'))
      assert.equal(assets.filter((a) => a.path.includes('cafeStudy-')).length, 1)
      assert.equal(assets.filter((a) => a.path.includes('ringStreet-')).length, 1)
      // The dusk shortcut must also leave the comparison, even from a
      // camera that exists only there, and resume the 53-stop arrow keys.
      for (const [start, stop, next] of [
        ['[data-cafe=serve]', 'order', 'pils'],
        ['[data-atelier=terrace]', 'terrace', 'brewery'],
      ]) {
        await click('#how')
        await click(start)
        if (stop === 'order') await select('current')
        await click('#how')
        await click('#retailOpen')
        await click('#tourDusk')
        const view = await state()
        assert(!view.visible && view.street)
        assert.equal(view.day[0], 1054)
        const url = new URL(p.url())
        assert(!url.searchParams.has('atelier'))
        assert.equal(url.searchParams.get('retail'), stop)
        await click('#next')
        assert.equal(new URL(p.url()).searchParams.get('retail'), next)
      }
      // These two tour stops once shared ids with the café. Leaving a
      // comparison must land in the other shop, also on a portrait phone.
      for (const id of ['bottles', 'takeout']) {
        await click('#how')
        await click('[data-cafe=serve]')
        await state()
        await p.waitForFunction(() => window.shop.studies.counter.status === 'ready')
        await click('#how')
        await click('#retailOpen')
        await click('[data-retail="' + id + '"]')
        const next = await state()
        // The café is now part of the street. At 'bottles' it can be
        // invisible but inside the desktop retention radius.
        assert(!next.visible && next.street && !next.counter)
        assert.equal(next.mounted, next.distance <= (next.mobile ? 55 : 65))
        assert.equal(next.rooms, Number(next.mounted))
        const url = new URL(p.url())
        assert.equal(url.searchParams.get('retail'), id)
        assert(!url.searchParams.has('atelier'))
        assert(Math.hypot(next.pose[0] - 20, next.pose[2]) > 25, 'wrong shop')
      }
      assert.deepEqual(errors, [])
      console.log(
        'PASS',
        phone ? 'touch + rotation' : 'desktop',
        '503, retry, walk, QA switch, deep link, rain, nav, 21-stop comparison, eviction',
      )
    } finally {
      await p.close()
    }
  }
  // Real cold launches, including a copied free camera and an unrelated
  // station bookmark with a leftover café flag. No interaction between tabs.
  const pose = cafePoints.find((p) => p.stop.id === 'nuts').stop.pose
  // A step to the right of the case, away from every preset. Leaving a
  // stale comparison must still apply the bookmark after closing the panel.
  const saved = { view: 'here', pose: [19.05781, 5.11443, 1.7008, -0.265, 64] }
  for (const [label, options, expected] of [
    ['after hours', { retail: 'serve', clock: '22:10' }, 'terrace'],
    ['explicit station', { spot: 'station' }, null],
    ['stale finish', { atelier: 'finish', retail: 'serve' }, null],
    ['street bookmark', { ...saved, spot: null, atelier: null }, null],
    ['stale finish with bookmark', { ...saved, atelier: 'finish' }, null],
    [
      'left jamb',
      {
        retail: 'serve',
        view: 'here',
        pose: [18.4 * Math.cos(-0.185), 18.4 * Math.sin(-0.185), 2.9, -0.47, 63],
      },
      'serve',
    ],
    [
      'free camera',
      {
        retail: 'serve',
        view: 'here',
        pose: [pose.x, pose.z, pose.yaw + 0.13, pose.pitch, pose.fov],
      },
      'serve',
    ],
  ]) {
    const { p, errors, assets } = await shopPage(browser, {
      view: null,
      phone: phoneOnly,
      spot: 'counter',
      sky: 'day',
      clock: '12:04',
      atelier: 'counter',
      seed: 162,
      ...options,
    })
    try {
      const actual = new URL(p.url()).searchParams
      assert.equal(actual.get('retail'), expected, label)
      assert.equal(actual.get('atelier'), expected ? 'counter' : null, label)
      if (!expected && options.spot !== 'station') {
        if (options.spot !== null) assert.equal(actual.get('spot'), 'counter')
        assert(await p.locator('#atelier').isHidden())
        await p.waitForFunction(() => window.shop.studies.counter.status === 'ready')
        assert.equal(await p.evaluate(() => window.shop.studies.mode), undefined)
        assert(!assets.some(({ path }) => path.includes('cafeStudy-')))
      } else if (!expected) {
        assert.equal(actual.get('spot'), 'station')
        assert.equal(
          assets.some(({ path }) => /cafe(Counter|Study)-/.test(path)),
          false,
        )
      } else {
        assert.equal(await p.locator('#atelier select').inputValue(), expected)
        await p.waitForFunction(() => window.shop.studies.counter.status === 'ready')
      }
      if (options.pose) {
        const eye = await p.evaluate(() => {
          const { cam } = window.shop
          return [cam.position.x, cam.position.z, -cam.rotation.y, cam.rotation.x, cam.fov]
        })
        assert(
          eye.every((v, i) => Math.abs(v - options.pose[i]) < 1e-4),
          'restored pose ' + JSON.stringify([options.pose, eye]),
        )
        // At the very edge the old deck stops before the approach.
        // Both modes still need an identical eye height on the way in.
        if (label === 'left jamb') {
          await p.waitForFunction(() => window.shop.studies.stores.get('cafe').status === 'ready')
          for (const mode of ['counter', 'current', 'counter']) {
            await p.locator('#cafePair [data-model="' + mode + '"]').click()
            const height = await p.evaluate(() => {
              window.step()
              return window.shop.cam.position.y
            })
            assert(Math.abs(height - 1.676) < 1e-4, mode + ' eye height ' + height)
          }
        }
      }
      assert.deepEqual(errors, [])
      console.log('PASS', label)
    } finally {
      await p.close()
    }
  }
} finally {
  await browser.close()
}
