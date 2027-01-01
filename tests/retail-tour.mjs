// Browser coverage for all shop stops. Game renders in the actual
// framebuffer, with no dependence on an external site.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium, webkit } from 'playwright'
import city from '../public/city.json' with { type: 'json' }
import { frontLayout } from '../src/shops/frontSites.ts'
import { frontRange } from '../src/shops/frontStreet.ts'
import { shopPage } from '../tools/shop-page.mjs'
import {
  retailViews,
  retailFronts,
  retailPose,
  otherShop,
  ranges,
  retailLabel,
  retailStop,
} from '../src/shops/retailViews.ts'
import { shopPoint } from '../src/shops/drugPlan.ts'
import { bar, hall } from '../src/district.ts'
import { cafeWest, cafeEast, cafeFork } from '../src/southWalk.ts'
import { clockAxis } from '../src/clockWalk.ts'
import { gameEntries, front } from '../src/nishiike.ts'

// Follow the centreline of each open aisle on the full map. World.move
// also catches unrelated scenery or a second, uncut building footprint.
// Follow the signed crossing from the park to the shop pavement,
// then walk through the lane. Enter the theatre from its lobby.
const at = (id) => {
  const { x, z } = retailStop(id).pose
  return [x, z]
}
const parkWalks = [
  [
    at('library'),
    bar(19.65, 3.67),
    at('order'),
    bar(19.66, -1.45),
    bar(19.66, -4.72),
    bar(17.31, -4.72),
    bar(15.64, -4.52),
    [16.05, 2.18],
  ],
  [
    [16.05, 2.18],
    bar(16.05, 5.78),
    [15.34, 10.18],
    [18.12, 14.96],
    [23.66, 24.06],
    cafeWest,
    cafeEast,
    cafeFork,
    [38.88, 8.96],
    [40, -10.3],
    [40, -15.37],
  ],
  [
    [40, -15.37],
    [50, -15.37],
    [60, -15.61],
    [70, -15.93],
    [80, -16.14],
  ],
  [
    [40, -15.37],
    [40, -22],
    [39, -32],
    [39, -36],
  ],
  clockAxis,
  [
    at('pils'),
    at('brasserie'),
    hall(9.56, 31.69),
    hall(11, 30.1),
    hall(15.71, 26.6),
    hall(15.75, 21.83),
    hall(14, 17.98),
    hall(11, 12),
    hall(7, 7),
  ],
]

const paths = [
  ...parkWalks.flatMap((path) => path.slice(1).map((to, i) => [path[i], to])),
  ...[-2.492, -0.299, 2.099].map((x) => [shopPoint(x, 1.61), shopPoint(x, 0.385)]),
  [shopPoint(-3.86, 0.54), shopPoint(3.86, 0.54)],
  ...gameEntries.map((gate) => [front(gate, 1.847), front(gate, -7.254)]),
]
const { sites } = frontLayout(city.buildings)
const browser = process.env.WEBKIT_EXECUTABLE_PATH
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
  : await chromium.launch({
      executablePath: process.env.CHROME || '/usr/bin/chromium',
      args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
    })
const out = process.env.OUT
if (out) await mkdir(out, { recursive: true })
// Keep the lens fixed on the same case and advance just the observer used
// for detail selection. This makes one-frame changes measurable independently
// of perspective, road traffic, window reflections and walking motion.
async function checkDetail(p, label) {
  const bands = await p.evaluate((capture) => {
    const { world, cam, gpu, scene } = window.shop
    const model = scene.getObjectByName('prize/showcases').parent
    const gl = gpu.getContext()
    const w = 480,
      h = 300
    gpu.setPixelRatio(1)
    gpu.setSize(w, h, false)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    function frame(d) {
      world.walker.set(model.position.x + d, 1.8, model.position.z)
      world.detail.update(world.walker.x, world.walker.z)
      world.frame(1, 0)
      gpu.render(model, cam)
      const bytes = new Uint8Array(w * h * 4)
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
      return { bytes, src: capture ? gpu.domElement.toDataURL('image/jpeg', 0.95) : '' }
    }
    function changed(a, b) {
      let count = 0
      for (let i = 0; i < a.bytes.length; i += 4) {
        const delta =
          Math.abs(a.bytes[i] - b.bytes[i]) +
          Math.abs(a.bytes[i + 1] - b.bytes[i + 1]) +
          Math.abs(a.bytes[i + 2] - b.bytes[i + 2])
        if (delta > 12) count++
      }
      return count
    }
    return (world.mobile ? [21, 42] : [25, 50]).map((end) => {
      const [near, mid, last, far] = [0.66, 0.83, 0.9998, 1.0002].map((f) => frame(f * end))
      return {
        end,
        early: changed(near, mid),
        late: changed(mid, far),
        total: changed(near, far),
        cut: changed(last, far),
        shots: [near.src, mid.src, far.src],
      }
    })
  }, Boolean(out))
  for (const { end, early, late, total, cut, shots } of bands) {
    console.log(label, 'detail', end, { early, late, total, cut })
    if (out)
      for (const [i, image] of shots.entries())
        await writeFile(
          out + '/' + label + '-detail-' + end + '-' + i + '.jpg',
          Buffer.from(image.split(',')[1], 'base64'),
        )
    assert.ok(total > 100 && early > total * 0.2 && late > total * 0.2, 'no intermediate fade at ' + end)
    assert.ok(cut < Math.max(4, total * 0.005), 'abrupt disappearance at ' + end)
  }
}
async function tour(phone) {
  const lite = phone && process.argv.includes('--lite')
  const label = phone ? (lite ? 'phone-lite' : 'phone') : 'pc'
  const viewport = phone ? { width: 390, height: 844 } : { width: 1008, height: 630 }
  const { p, errors } = await shopPage(browser, {
    phone,
    lite,
    viewport,
    view: null,
    spot: null,
    retail: 'claw',
    sky: 'dusk',
    clock: '17:34',
  })
  // Catch an unreachable camera before starting the whole tour.
  const blocked = await p.evaluate(
    (stops) =>
      stops.filter(({ pose }) => !window.shop.world.clear(pose.x, pose.z, 0.255)).map((x) => x.id),
    retailViews,
  )
  assert.deepEqual(blocked, [], label + ' obstructed view')
  if (out && !phone) {
    // Use the actual footprints, including signboards outside the shops.
    const lane = await p.evaluate(() => {
      const { lots, discs } = window.shop.world
      return {
        lots: lots.filter((b) => b.x0 < 80 && b.x1 > 52 && b.z0 < -12 && b.z1 > -22).map((b) => b.p),
        discs: discs
          .filter((b) => b.x > 53 && b.x < 80 && b.z < -12 && b.z > -24)
          .map((b) => [b.x, b.z, b.r]),
      }
    })
    assert.ok(lane.lots.length >= 10, 'missing street geometry')
    await writeFile(out + '/lane.json', JSON.stringify(lane))
  }
  const streetBands = Object.fromEntries(
    sites.map((s) => [s.name, frontRange(phone, s.distant, s.name)]),
  )
  p.on('console', (m) => {
    if (m.type() === 'warning' && m.text().startsWith('街路の遠景モデルを維持'))
      console.warn(label, m.text().split('\n')[0])
  })
  const snap = async (key) => {
    // The opening frame is measured separately. An empty request queue
    // can also mean that a transfer timed out and is waiting for retry.
    // Keep advancing the real loader in this paused browser. Check the
    // arrival of the materials, which takes longer than the depth fade.
    const ready = await p.waitForFunction(
      ({ bands, eyewear }) => {
        const { world, cam, fronts, studies, optician } = window.shop
        const { x, z } = cam.position
        world.detail.update(x, z)
        world.frame(2, 0.064)
        if (world.detail.stats().pending || fronts.texture.develop.value < 1) return false
        if (optician.status === 'loading') return false
        if (optician.status === 'fallback') throw Error('Missing optician model')
        if (eyewear) {
          // OWNDAYS may already report ready during the handover. The old
          // mesh must still draw the upper floors, but none of the windows.
          const named = (side) => window.shop.scene.getObjectByName('bel/' + side)
          if (!named('model')?.visible) return false
          for (const name of ['station', 'corner', 'park']) {
            const side = named(name)
            if (side.geometry.drawRange.start !== side.userData.upperStart) return false
          }
        }
        for (const r of studies.stores.values()) {
          if (r.status === 'loading' || (r.gallery && r.entered < 1)) return false
          if (r.status === 'fallback') throw Error('Missing model ' + r.site.name)
        }
        return fronts.rows.every((r, i) => {
          if (r.status === 'loading' || (r.model && (r.weight < 1 || r.arrival < 1))) return false
          const range = bands[r.site.name]
          if (r.exposure <= -10 || r.distance >= range.load) return true
          if (r.status !== 'ready' || !r.model) return false
          if (r.exposure < 0 || r.distance > range.full) return true
          return r.model.scene.visible && r.detail === 1 && fronts.states[i].x === 1
        })
      },
      { bands: streetBands, eyewear: retailViews.some((v) => v.id === key && v.spot === 'owndays') },
      { polling: 80, timeout: 120000 },
    )
    await ready.dispose()
    assert.deepEqual(errors, [], label + ' ' + key)
    if (!out) return
    await p.evaluate(() => window.step(1))
    await p.screenshot({ path: out + '/' + label + '-' + key + '.jpg', quality: 93 })
  }
  const click = async (key) => p.locator(key).click({ timeout: 30000 })
  // The first tour visits detail shots. The second tour reaches the
  // wider shots whose position can also change on a rotated screen.
  const rotations = new Set(
    phone
      ? [
          'seven',
          'table',
          'cosme',
          'close',
          'handbags',
          'soymilk',
          'order',
          'pils',
          'onigiri',
          'charcoalgrill',
          'bream',
          'croissant',
          'shoes',
          'showstone',
          'seims-case',
          'outdoor',
          'exit1b',
          'teke',
          'wine',
          'latte',
          'green',
          'galley',
          'handset',
        ]
      : [],
  )
  async function check(stop, minute = 1054) {
    const { id, store, range, title } = stop
    const pose = retailPose(stop, phone)
    const state = await p.evaluate(() => {
      window.step(1)
      const { world, cam, gpu } = window.shop
      const tour = document.querySelector('#retailTour')
      return {
        query: location.search,
        mobile: world.mobile,
        pixels: [gpu.domElement.width, gpu.domElement.height],
        at: [cam.position.x, cam.position.z, -cam.rotation.y, cam.rotation.x, cam.fov],
        name: document.querySelector('#name').textContent,
        click: tour.querySelector('[aria-pressed="true"]')?.textContent,
        exposed: Array.from(tour.querySelectorAll('button')).every((b) => {
          const r = b.getBoundingClientRect()
          return (
            r.left >= 0 &&
            r.right <= innerWidth &&
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b
          )
        }),
        current: document.querySelector('#number').textContent,
        time: world.minute,
        calls: gpu.info.render.calls,
        triangles: gpu.info.render.triangles,
        inside: world.clear(cam.position.x, cam.position.z, 0.255),
      }
    })
    const params = new URLSearchParams(state.query)
    assert.equal(params.get('retail'), id)
    assert.equal(params.get('spot'), stop.spot)
    assert.equal(state.mobile, phone)
    assert.deepEqual(
      state.pixels,
      [viewport.width, viewport.height].map((n) => Math.floor(n * (lite ? 0.68 : 1))),
      label + ' ' + id,
    )
    assert.equal(state.name, title)
    assert.equal(state.click, retailLabel(store, range))
    assert.ok(state.exposed, 'tour controls obscured ' + label + ' ' + id)
    assert.equal(Number(state.current), store + 1)
    assert.ok(state.inside, 'obstacle ' + id)
    assert.equal(state.time, minute)
    assert.ok(state.calls > 0 && state.triangles > 5000)
    assert.ok(
      state.at.every((v, i) => Math.abs(v - Object.values(pose)[i]) < 0.001),
      id + ' ' + state.at,
    )
    assert.deepEqual(errors, [])
    console.log(label, id, state.calls, state.triangles)
    await snap(id)
    if (!rotations.delete(id)) return
    for (const size of [{ width: 844, height: 390 }, viewport]) {
      await p.setViewportSize(size)
      await p.waitForFunction(
        (aspect) => Math.abs(window.shop.cam.aspect - aspect) < 0.0001,
        size.width / size.height,
        { polling: 80 },
      )
      // shopPage pauses requestAnimationFrame. Let the camera apply the
      // public preset before checking all five coordinates of the lens.
      const at = await p.evaluate(() => {
        window.step(1)
        const { cam } = window.shop
        return [cam.position.x, cam.position.z, -cam.rotation.y, cam.rotation.x, cam.fov]
      })
      const { x, z, yaw, pitch, fov } = retailPose(stop, size.height > size.width)
      const expected = [x, z, yaw, pitch, fov]
      assert.ok(
        at.every((v, i) => Math.abs(v - expected[i]) < 0.001),
        JSON.stringify({ id, size, at, expected }),
      )
    }
  }
  let stop = retailStop('claw')
  await check(stop)
  const errorsInMetres = await p.evaluate((routes) => {
    const w = window.shop.world
    return routes.map(([[x, z], [toX, toZ]]) => {
      if (!w.clear(x, z)) return Infinity
      const end = w.move(x, z, toX - x, toZ - z)
      const back = w.move(...end, x - end[0], z - end[1])
      return Math.max(Math.hypot(end[0] - toX, end[1] - toZ), Math.hypot(back[0] - x, back[1] - z))
    })
  }, paths)
  assert.ok(
    errorsInMetres.every((d) => d < 0.001),
    'obstructed approach ' + label + ' ' + errorsInMetres,
  )
  // Try the gaps themselves using the shipping world, not just the plan.
  const barriers = [-2.492, -0.299, 2.099].map((x) => [shopPoint(x, 1.15), shopPoint(x, -2.4)])
  assert.ok(
    await p.evaluate((routes) => {
      const w = window.shop.world
      return routes.every(([[x, z], [u, v]]) => {
        if (!w.clear(x, z) || w.clear(u, v)) return false
        const [a, b] = w.move(x, z, u - x, v - z)
        const depth = ((a - x) * (u - x) + (b - z) * (v - z)) / Math.hypot(u - x, v - z)
        return depth > 0.7 && depth < 0.9 && w.clear(a, b)
      })
    }, barriers),
    label + ' entered drugstore',
  )
  for (let n = 0; n < retailFronts.length; n++) {
    await click('#next')
    stop = otherShop(stop, 1)
    await check(stop)
  }
  await click('#prev')
  await check(otherShop(stop, -1))
  await click('#how')
  const title = `西口の店を巡る（${retailFronts.length}か所）`
  assert.equal(await p.locator('#retailOpen').textContent(), title + '　→')
  await click('#retailOpen')
  assert.equal(await p.locator('#sheetTitle').textContent(), title)
  assert.equal(await p.locator('[data-retail]').count(), retailViews.length)
  assert.ok(await p.locator('#contents').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await snap('list')
  await click('[data-area="wok"]')
  assert.equal(await p.evaluate(() => document.activeElement.dataset.retail), 'wok')
  await click('[data-retail="medfront"]')
  await check(retailStop('medfront'))
  await click('[data-retail-range="0"]')
  await check(retailStop('drug'))
  await click('[data-time="rain"]')
  await click('[data-retail-range="2"]')
  assert.equal(new URL(p.url()).searchParams.get('sky'), 'rain')
  await p.evaluate(() => window.step(1))
  await snap('rain')
  await click('#leaveTour')
  assert.equal(new URL(p.url()).searchParams.has('retail'), false)
  assert.equal(await p.locator('#retailTour').isVisible(), false)
  await click('#how')
  await click('#retailOpen')
  await click('#tourDusk')
  await check(retailStop('corner'))
  // Walk every exterior and entrance with the same public controls.
  for (let n = 0; n < retailFronts.length; n++) {
    const range = n % 2
    await click('[data-retail-range="' + range + '"]')
    await check(retailViews[n * ranges.length + range])
    await click('[data-retail-range="' + (1 - range) + '"]')
    await check(retailViews[n * ranges.length + 1 - range])
    await click('#next')
  }
  assert.deepEqual([...rotations], [], 'missed rotation checks')
  await p.close()
  const closed = await shopPage(browser, {
    phone,
    lite,
    viewport,
    view: null,
    spot: 'prizes',
    retail: 'claw',
    sky: 'night',
    clock: '03:10',
  })
  assert.equal(new URL(closed.p.url()).searchParams.get('retail'), 'arcade')
  assert.equal(await closed.p.evaluate(() => window.shop.world.gameShutter), 1)
  assert.match(await closed.p.locator('#toast').textContent(), /閉店中.*店先/)
  for (const [range, expected] of [
    [0, 'taito'],
    [1, 'arcade'],
    [2, 'arcade'],
  ]) {
    await closed.p.locator('[data-retail-range="' + range + '"]').click()
    assert.equal(new URL(closed.p.url()).searchParams.get('retail'), expected)
    assert.equal(
      await closed.p.locator('#retailTour [aria-pressed=true]').textContent(),
      retailLabel(retailStop(expected).store, retailStop(expected).range),
    )
    assert.equal(
      await closed.p.evaluate(() => {
        window.step(1)
        return window.shop.world.gameShutter
      }),
      1,
    )
  }
  await closed.p.locator('#next').click()
  assert.equal(new URL(closed.p.url()).searchParams.get('retail'), 'cosme')
  await closed.p.locator('#prev').click()
  for (const [requested, actual] of [
    ['library', 'terrace'],
    ['order', 'terrace'],
    ['brasserie', 'brewery'],
    ['pils', 'brewery'],
  ]) {
    await closed.p.locator('#how').click()
    await closed.p.locator('#retailOpen').click()
    await closed.p.locator('[data-area="terrace"]').click()
    await closed.p.locator('[data-retail="' + requested + '"]').click()
    const uri = new URL(closed.p.url())
    assert.equal(uri.searchParams.get('retail'), actual)
    assert.equal(uri.searchParams.has('here'), false)
    assert.match(await closed.p.locator('#toast').textContent(), /閉[店館]中/)
  }
  await closed.p.locator('#next').click()
  assert.equal(new URL(closed.p.url()).searchParams.get('retail'), 'stall')
  await closed.p.locator('#how').click()
  await closed.p.locator('#retailOpen').click()
  await closed.p.locator('[data-retail="claw"]').click()
  await closed.p.locator('#how').click()
  await closed.p.locator('#retailOpen').click()
  assert.match(await closed.p.locator('#contents').textContent(), /閉店中/)
  await closed.p.locator('#tourDusk').click()
  assert.equal(new URL(closed.p.url()).searchParams.get('retail'), 'claw')
  assert.equal(
    await closed.p.evaluate(() => {
      window.step(1)
      return window.shop.world.gameShutter
    }),
    0,
  )
  await checkDetail(closed.p, label)
  assert.deepEqual(closed.errors, [])
  await closed.p.close()
  // Copied views can retain the shop ID after the user has walked away.
  // The actual position, not that ID, determines whether the door is locked.
  if (!phone) {
    for (const [id, here, actual] of [
      ['claw', 'taito', 'claw'],
      ['table', 'claw', 'arcade'],
    ]) {
      const saved = await shopPage(browser, {
        phone,
        viewport,
        view: here,
        pose: Object.values(retailStop(here).pose),
        spot: retailStop(id).spot,
        retail: id,
        sky: 'night',
        clock: '03:10',
      })
      const at = await saved.p.evaluate(() => [window.shop.cam.position.x, window.shop.cam.position.z])
      const expected = retailStop(actual === 'arcade' ? actual : here).pose
      assert.equal(new URL(saved.p.url()).searchParams.get('retail'), actual)
      assert.ok(Math.hypot(at[0] - expected.x, at[1] - expected.z) < 0.001)
      assert.deepEqual(saved.errors, [])
      await saved.p.close()
    }
  }
  console.log('PASS', label, 'retail walk, range, menu, rain and locked door')
}
try {
  for (const phone of [false, true])
    if (!process.argv.includes(phone ? '--pc' : '--mobile')) await tour(phone)
} finally {
  await browser.close()
}
