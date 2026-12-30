// Verify the production buttons and history entry across full reloads.
// An intercepted, local response only. Never touch a real clipboard.
// Controlled draws in these UI checks do not measure device performance.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { rows } from '../src/trial/walk.ts'

const directory = process.env.OUT
if (directory) await mkdir(directory, { recursive: true })
const useWebKit = process.argv.includes('--webkit')
const targets = process.argv.slice(2).filter((arg) => arg !== '--webkit')
const suite = {
  blind: { phone: true, lite: true, measure: true, trial: 'blind', sky: 'rain' },
  free: { phone: true, trial: 'repeat', viewport: { width: 320, height: 568 } },
  switch: {
    phone: false,
    trial: 'A',
    measure: true,
    viewport: { width: 940, height: 554 },
    // An old trial must retain its own room and starting place even if
    // its link also has a newer café comparison or a saved street camera.
    atelier: 'counter',
    retail: 'serve',
    view: 'here',
    pose: [19.05781, 5.11443, 1.7008, -0.265, 64],
  },
  night: { phone: true, trial: 'B', clock: '22:10', lite: true, viewport: { width: 568, height: 320 } },
  murmur: { phone: true, trial: 'C', lite: true, fail: (path) => path.includes('/cafeMurmur-') },
  atlas: { phone: true, trial: 'D', lite: true, fail: (path) => path.includes('/cafeLight-') },
  reflection: { phone: true, trial: 'A', lite: true, fail: (path) => path.includes('/ringStreet-') },
}
async function run(id, opts) {
  const { p, errors, assets } = await shopPage(browser, {
    view: null,
    spot: null,
    people: true,
    traffic: true,
    sky: 'day',
    season: 'autumn',
    seed: 206,
    ...opts,
  })
  const el = (action) => p.locator('[data-do="' + action + '"]:visible')
  const click = async (act) => {
    await el(act).click()
    await p.waitForFunction(() => !window.cafeWalk?.pending, null, { polling: 75 })
  }
  const check = async () => {
    assert.deepEqual(errors, [])
    const over = await p.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          '#cwCard,#cwBand,#cwDock,#cwCard .cwrow,#cwCard .cwscale,#cwCard .cwOptions',
        ),
      )
        .filter(
          (q) =>
            q.getClientRects().length &&
            (q.scrollWidth > q.clientWidth + 2 ||
              (q.getBoundingClientRect().bottom > innerHeight + 1 && !q.closest('#cwCard'))),
        )
        .map((q) => [q.id || q.className, q.scrollWidth, q.clientWidth]),
    )
    assert.deepEqual(over, [])
    const selected = await p
      .locator('.cwkeys [aria-pressed=true]:visible')
      .evaluateAll((buttons) => buttons.map((b) => getComputedStyle(b).backgroundColor))
    for (const color of selected)
      assert.equal(color, 'rgb(255, 218, 146)', 'active condition has a visible background')
  }
  async function shot(name) {
    if (directory) await p.screenshot({ path: directory + '/' + id + '-' + name + '.jpg', quality: 94 })
    await check()
  }
  const loaded = () =>
    p.waitForFunction(
      () => window.shop && window.loop && window.cafeWalk?.ready && document.getElementById('boot')?.hidden,
      null,
      { polling: 75 },
    )
  const reload = async (action) => {
    await Promise.all([p.waitForEvent('load'), el(action).click()])
    await loaded()
  }
  const pose = () =>
    p.evaluate(() => {
      const { cam, scene, world: w } = window.shop,
        s = window.cafeWalk
      const pos = (name) => scene.getObjectByName(name).position.toArray()
      return {
        tick: s.tick,
        pose: [...cam.position.toArray(), ...cam.quaternion.toArray()],
        door: scene.getObjectByName('closed/cafe').userData.aperture,
        guest: pos('walker/11'),
        minute: w.minute,
      }
    })
  try {
    if (id === 'murmur') {
      await loaded()
      await click('sound')
      assert.match(await p.innerText('#cwNotice'), /音を準備できません/)
      assert.equal(await p.evaluate(() => window.cafeWalk.running), false)
      assert.equal(await p.evaluate(() => window.cafeWalk.voice), false)
      await click('silent')
      assert.ok(await p.evaluate(() => window.cafeWalk.running && !window.cafeWalk.voice))
      await check()
      console.log(id, 'audio unavailable, explicit silent start')
      return
    }
    if (opts.fail) {
      assert.match(await p.innerText('#cwTitle'), /準備ができません/)
      assert.ok(await el('retry').isVisible())
      assert.equal(await p.evaluate(() => window.cafeWalk.ready), false)
      assert.equal(await el('sound').count(), 0)
      assert.equal(await p.evaluate(() => history.state?.cafeWalk?.entries?.length ?? 0), 0)
      assert.ok(!errors.some((x) => /Shader Error|TypeError|ReferenceError|uncaught/i.test(x)), errors.join())
      console.log(id, 'load failed as intended, no results')
      return
    }
    await loaded()
    await shot('start')
    if (id === 'night') {
      assert.match(await p.innerText('#cwCard'), /閉店中/)
      assert.equal(await el('guide').count(), 0)
      await click('silent')
      await click('tune')
      await shot('outside')
      assert.equal(await p.locator('[data-do^=at-]:visible').count(), 3)
      await p.locator('#cwCard summary').first().click()
      await reload('sky-night')
      assert.match(await p.innerText('#cwCard'), /19:44/)
      assert.ok(await el('guide').isVisible())
    } else if (id === 'switch') {
      assert.ok(!assets.some((a) => a.path.includes('/cafeLight-')))
      assert.ok(assets.some((a) => a.path.includes('/cafeStudy-')))
      assert.ok(!assets.some((a) => a.path.includes('/cafeCounter-')))
      assert.equal(await p.evaluate(() => window.shop.studies.mode), 'finish')
      assert.equal(await p.evaluate(() => window.shop.world.pavedCafe), false)
      assert.ok(
        await p.evaluate(([x, z]) => {
          const { position } = window.shop.cam
          return Math.hypot(position.x - x, position.z - z) > 1
        }, opts.pose),
      )
      await click('silent')
      await p.evaluate(() => {
        window.step()
        while (window.cafeWalk.tick < 48.5 * 60) window.walkTick(1 / 60)
      })
      await click('pause')
      await p.evaluate(() => window.step())
      const a = await pose()
      await shot('freeze')
      assert.equal(a.tick, 2910)
      const cup = () =>
        p.evaluate(() => window.shop.scene.getObjectByName('cafe/takeaway').position.toArray())
      const initial = await cup()
      const carried = []
      for (const c of ['B', 'D', 'C', 'A', 'D']) {
        await p.locator('#cwDock [data-cond=' + c + ']').click()
        await p.waitForFunction((c) => window.cafeWalk.condition === c && !window.cafeWalk.pending, c, {
          polling: 75,
        })
        await p.evaluate(() => window.step())
        assert.deepEqual(await pose(), a, 'a frozen switch advanced the world')
        if (c === 'D' || c === 'C') carried.push(await cup())
        else assert.deepEqual(await cup(), initial)
        assert.equal(new URL(p.url()).searchParams.get('trial'), c)
      }
      assert.deepEqual(carried[0], carried[1])
      assert.deepEqual(carried[1], carried[2])
      assert.notDeepEqual(carried[0], initial)
      assert.equal(assets.filter((a) => a.path.includes('/cafeLight-')).length, 1)
      await shot('paired')
      await click('pause')
      await click('voice')
      await p.evaluate(() => window.step())
      assert.ok(await p.evaluate(() => window.cafeWalk.voice))
      await click('voice')
      await click('walk')
      assert.ok(await p.evaluate(() => !window.cafeWalk.guided && window.cafeWalk.running))
      await p.keyboard.press('Escape')
      await shot('locations')
      assert.equal(await p.locator('[data-do^=at-]:visible').count(), 8)
      await click('at-terrace')
      const before = await pose()
      await p.keyboard.down('w')
      await p.evaluate(() => {
        for (let i = 0; i < 24; i++) window.walkTick(1 / 60)
      })
      await p.keyboard.up('w')
      const after = await pose()
      assert.ok(Math.hypot(...[0, 2].map((i) => after.pose[i] - before.pose[i])) > 0.2)
      await click('tune')
      await p.setViewportSize({ width: 320, height: 568 })
      await shot('narrow')
    } else {
      const auto = id === 'blind',
        count = auto ? 4 : 2
      const seq = await p.evaluate(() => window.cafeWalk.series)
      assert.ok(auto ? rows.includes(seq) : seq === 'AA')
      if (!auto) await click('free')
      for (let j = 0; j < count; j++) {
        const info = await p.evaluate(() => [
          window.cafeWalk.index,
          window.cafeWalk.series,
          window.cafeWalk.tick,
          window.cafeWalk.guided,
        ])
        assert.deepEqual(info, [j, seq, 0, auto])
        assert.equal(await p.locator('[data-cond]').count(), 0)
        assert.doesNotMatch(await p.innerText('#cafeWalk'), /光と影|基準|人の動き|両方/)
        if (j) assert.equal(await p.locator('#cwCard summary').count(), 0)
        if (auto && !j) {
          assert.equal(
            await p.evaluate(() => history.state.cafeWalk.row),
            await p.evaluate(() => window.cafeWalk.card.row),
          )
        }
        if (!auto && !j) {
          await p.evaluate(() => {
            const resume = AudioContext.prototype.resume
            AudioContext.prototype.resume = function () {
              AudioContext.prototype.resume = resume
              return new Promise((resolve) => {
                window.releaseStart = resolve
              })
            }
          })
          await click('sound')
          assert.equal(await el('silent').isEnabled(), true)
          assert.equal(await p.evaluate(() => window.cafeWalk.running), false)
        }
        await click(auto ? 'sound' : 'silent')
        if (!auto && !j) {
          await p.evaluate(() => window.releaseStart())
          assert.equal(await p.evaluate(() => window.cafeWalk.voice), false)
        }
        await p.waitForFunction(() => window.cafeWalk.running, null, { polling: 75 })
        assert.equal(await p.locator('#cwDock').isVisible(), !auto)
        assert.equal(await p.locator('#joystick').isVisible(), !auto)
        if (!j) {
          await shot('active')
          await click('pause')
          await shot('pause')
          await click('resume')
        }
        if (auto) {
          await p.waitForFunction(() => window.cafeWalk.sound.awake, null, { polling: 75 })
          // Run real pedestrian & door logic for the whole visit. No sleep,
          // no changes to the completion flag or the stored card.
          const n = await p.evaluate(() => {
            const s = window.cafeWalk
            // Capture a real interval even when fast-forwarding, including
            // a stalled draw. The simulation must not skip a service cue.
            window.step()
            const before = s.tick
            window.time += 300
            window.step()
            if (s.tick - before !== 6) throw Error('stalled frame did not run six fixed steps')
            while (!s.ended && s.tick < 6000) window.walkTick(1 / 60)
            s.dirty = true
            window.step()
            return s.tick
          })
          assert.ok(n >= 4500 && n < 5100)
        } else {
          const before = await pose()
          const box = await p.locator('#joystick').boundingBox()
          await p.mouse.move(box.x + box.width / 2, box.y + box.height * 0.1)
          await p.mouse.down()
          await p.evaluate(() => {
            for (let k = 0; k < 18; k++) window.walkTick(1 / 60)
          })
          await p.mouse.up()
          const after = await pose()
          assert.ok(Math.hypot(...[0, 2].map((i) => after.pose[i] - before.pose[i])) > 0.1)
          await click('rate')
        }
        assert.equal(await p.locator('form:visible').count(), 1)
        assert.equal(await p.locator('[name=choice]').count(), j + 1 === count ? count + 1 : 0)
        for (let i = 0; i < 4; i++)
          if (auto || i !== 2) await p.locator('[name=q' + i + '][value="' + (2 + j) + '"] + span').click()
        if (j + 1 === count) await p.locator('[name=choice][value="2"] + span').click()
        await p.locator('#cwCard textarea').fill(j === 0 ? '<b>hello</b>' : '水盤からテラス ' + j)
        if (j === 0 || j + 1 === count) await shot('questions' + j)
        if (j + 1 !== count) await reload('save')
        else await click('save')
        console.log(id, j + 1, 'saved')
      }
      await shot('result')
      assert.match(await p.innerText('#cwTitle'), /散策の記録/)
      assert.equal(await p.locator('#cwNotes b').count(), 0)
      assert.match(await p.innerText('#cwNotes'), /<b>hello<\/b>/)
      assert.equal(await p.evaluate(() => history.state.cafeWalk.choice), 2)
      await p.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          value: {
            writeText: async (v) => {
              window.sampleCopy = v
            },
          },
        })
      })
      await click('copy')
      const sample = await p.evaluate(() => window.sampleCopy)
      assert.match(sample, /もう一度歩きたい回　2回目/)
      assert.ok(!sample.includes('http'))
      await p.locator('#cwCard summary').last().click()
      await click('export')
      const data = await p.evaluate(() => JSON.parse(window.sampleCopy))
      assert.equal(data.rounds.length, count)
      assert.equal(data.rounds.map((q) => q.condition).join(''), seq)
      assert.equal(data.choice, 2)
      if (auto) {
        assert.deepEqual(data.flags, [])
        assert.equal(data.contrasts.length, 4)
        assert.ok(data.rounds.every((q) => q.stats.audio?.pcmBytes > 0))
      } else {
        assert.ok(data.flags.includes('自由散策') && data.flags.includes('消音または音の中断'))
        assert.equal(data.contrasts, undefined)
        assert.equal(data.rounds[1].scores[2], null)
      }
      await reload('reset')
      assert.equal(await p.evaluate(() => window.cafeWalk.index), 0)
      if (auto) assert.notEqual(await p.evaluate(() => window.cafeWalk.series), seq)
      assert.ok(!/hello|水盤から/.test(p.url()))
      await check()
    }
    console.log(id, 'OK')
  } finally {
    await p.close()
  }
}

for (const target of targets) assert.ok(Object.hasOwn(suite, target), 'unknown case: ' + target)
const browser = useWebKit
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
  : await chromium.launch({
      executablePath: process.env.CHROME || '/usr/bin/chromium',
      args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
    })
try {
  console.log(useWebKit ? 'WebKit' : 'Chromium', browser.version())
  for (const [id, opts] of Object.entries(suite)) {
    if (!targets.length || targets.includes(id)) await run(id, opts)
  }
} finally {
  await browser.close()
}
