import { dayPaths } from '../src/errand.ts'
import { workers } from '../src/shops/staff.ts'
import { finish, outerGlass } from '../src/westFinish.ts'
import { walks, directionLink } from '../design/walks.mjs'
import { booth } from '../src/square.ts'
import {
  stationPath,
  stationWalk,
  stationCrossing,
  plazaWalk,
  localEntry,
  atStation,
  stationAt,
  west,
  sideLane,
  facade,
} from '../src/west.ts'
import { journeys } from '../src/passages.ts'
import { spots, spotKey, nearby, shots } from '../src/shots.ts'
import { front, gameEntries } from '../src/nishiike.ts'
import { ribs, warning } from '../src/tactile.ts'
// Repeatable input/logic pass against the production build. No test code is shipped.
// Use --render to include actual draws. The default skips pixels but runs camera,
// collision, UI and shader setup. No project or account data is sent over the network.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import { extname } from 'node:path'
const draw = process.argv.includes('--render')
const out = process.env.OUT || '../scratch/ike/checks'
if (draw) await mkdir(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
async function check(mobile) {
  const mode = mobile ? 'phone' : 'pc'
  const page = await browser.newPage({
    hasTouch: mobile,
    isMobile: mobile,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1200, height: 800 },
  })
  page.setDefaultTimeout(240000)
  const errors = []
  page.setDefaultTimeout(300000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 400))
  })
  await page.route('**/*', async (r) => {
    const url = new URL(r.request().url())
    if (url.origin !== 'https://game.invalid') return r.abort()
    const path = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
    let body = await readFile((process.env.BASE || 'dist') + '/' + path)
    // Observe only in the test server response. WebGL discards unused uniforms on some GPUs.
    if (path.startsWith('assets/index-') && path.endsWith('.js')) {
      body = body
        .toString()
        .replace(/([\w$]+)\.frame\([\w$]+,[\w$]+\),/g, '$&window.cityWorld=$1,')
        .replace(
          /([\w$]+)\.updateProjectionMatrix\(\),\1\.updateMatrixWorld\(\)(?=})/g,
          '$&,window.eye=$1.position.toArray(),window.look=[-$1.rotation.y,$1.rotation.x]',
        )
    }
    await r.fulfill({
      body,
      contentType: {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'text/javascript',
        '.json': 'application/json',
        '.jpg': 'image/jpeg',
        '.webp': 'image/webp',
        '.glb': 'model/gltf-binary',
        '.svg': 'image/svg+xml',
      }[extname(path)],
    })
  })
  await page.addInitScript((draw) => {
    const proto = WebGL2RenderingContext.prototype
    window.skip = !draw
    for (const k of [
      'drawArrays',
      'drawElements',
      'drawElementsInstanced',
      'drawArraysInstanced',
      'clear',
    ]) {
      const native = proto[k]
      proto[k] = function (...a) {
        if (!window.skip) return native.apply(this, a)
      }
    }
    const raf = requestAnimationFrame
    window.requestAnimationFrame = (cb) => {
      if (
        !window.loop &&
        document.querySelector('#load')?.value === 9 &&
        cb.toString().includes('.render(')
      )
        window.loop = cb
      return cb === window.loop ? 1 : raf(cb)
    }
    window.advance = (n = 1) => {
      window.ms ??= performance.now()
      for (let j = 0; j < n; j++) {
        window.skip = !draw || j < n - 1
        window.loop((window.ms += 55))
      }
      return window.eye
    }
  }, draw)
  const step = (n = 1) => page.evaluate((n) => window.advance(n), n)
  const click = async (q) =>
    page.locator(q).evaluate((el) => {
      if (!el.offsetWidth) throw Error('hidden ' + el.id)
      el.click()
    })
  const snap = async (name) => {
    if (draw) await page.screenshot({ path: out + '/' + mode + '-' + name + '.jpg', quality: 92 })
  }
  await page.goto('https://game.invalid/')
  await page.waitForSelector('#boot[hidden]', { state: 'attached' })
  await page.waitForFunction(() => !!window.loop)
  const start = await step(2)
  assert.ok(start && Math.abs(start[0] - shots[0].x) < 0.01, JSON.stringify([start, errors]))
  await snap('1')
  const obstructed = await page.evaluate(
    ({ lines, warning }) => {
      const w = window.cityWorld
      const failed = warning.filter((p) => !w.clear(...p, 0.5))
      for (const [x, z, u, v] of lines) {
        const n = Math.ceil(Math.hypot(u - x, v - z) * 10)
        for (let i = 0; i <= n; i++) {
          const a = x + ((u - x) * i) / n,
            b = z + ((v - z) * i) / n
          if (!w.clear(a, b, 0.4)) failed.push([a, b])
        }
      }
      return failed.slice(0, 5)
    },
    { lines: [...ribs()], warning },
  )
  assert.deepEqual(obstructed, [])
  // A single malformed primitive can break frustum culling for its entire batch.
  const malformed = await page.evaluate(() => {
    const seen = new Set()
    const failed = []
    window.cityWorld.scene.traverse((o) => {
      const a = o.geometry?.attributes.position?.array
      if (!a || seen.has(a)) return
      seen.add(a)
      if (!a.every(Number.isFinite)) failed.push(o.name || o.parent?.name || 'vertices: ' + a.length / 3)
    })
    return failed
  })
  assert.deepEqual(malformed, [])
  // Check the attribute on the compiled game meshes, including rotated
  // panes. Inner windows must stay transparent when the lift car moves.
  const materials = await page.evaluate(
    ({ finish, outerGlass, booth }) => {
      const scene = window.cityWorld.scene
      const surfaces = (id) => scene.getObjectByName(id).geometry.attributes.surface.array
      const { position: pos, surface } = scene.getObjectByName('square/glass').geometry.attributes
      let roof = false,
        wall = false
      for (let i = 0; i < surface.count; i++) {
        if (surface.getX(i) !== outerGlass) continue
        if (Math.abs(pos.getX(i) - booth.u) > 1.7 || Math.abs(pos.getZ(i) - booth.d) > 2.7)
          return 'outside lift'
        if (pos.getY(i) > 3.6 && Math.abs(pos.getZ(i) - booth.d) > 2.6) roof = true
        if (pos.getY(i) < 1) wall = true
      }
      if (!wall || !roof) return 'missing outer pane'
      for (const name of ['square/lift-pane', 'square/car-glass']) {
        if (surfaces(name).includes(outerGlass)) return name
      }
      const facade = surfaces('station/front')
      if (!facade.includes(finish.pane) || !facade.includes(finish.jr)) return 'JR and windows'
      if (!surfaces('station/lettering').includes(finish.name)) return 'Tobu sign'
      if (!surfaces('station/tower').includes(finish.curtain)) return 'Tobu tower'
    },
    { finish, outerGlass, booth },
  )
  assert.equal(materials, undefined)
  // Inspect live static geometry, including every prop registered in the
  // renderer. A sideways slide or a fallback landing is a failed route.
  const obstruction = await page.evaluate((branches) => {
    for (const [branch, path] of Object.entries(branches)) {
      for (let i = 1; i < path.length; i++) {
        const [x, z] = path[i - 1]
        const dx = path[i][0] - x,
          dz = path[i][1] - z
        const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.08))
        for (let j = 0; j <= n; j++) {
          const a = x + (dx * j) / n,
            b = z + (dz * j) / n
          if (!window.cityWorld.clear(a, b, 0.33)) return { branch, i, a, b }
        }
      }
    }
  }, dayPaths())
  assert.equal(obstruction, undefined)
  const block = await page.evaluate((routes) => {
    const w = window.cityWorld
    for (const [i, { path }] of routes.entries()) {
      for (let j = 1; j < path.length; j++) {
        for (const [a, b] of [
          [path[j - 1], path[j]],
          [path[j], path[j - 1]],
        ]) {
          const end = w.move(...a, b[0] - a[0], b[1] - a[1])
          if (!w.clear(...a) || Math.hypot(end[0] - b[0], end[1] - b[1]) > 0.001)
            return { i, j, a, b, end }
        }
      }
    }
  }, walks)
  if (block) {
    const r = walks[block.i]
    assert.fail(
      r.title +
        ' 区間 ' +
        block.j +
        ' ' +
        JSON.stringify(block.end) +
        ' ' +
        directionLink(r.spot, block.a, block.b),
    )
  }
  console.log(
    mode,
    'walk checks',
    walks.length,
    walks.reduce((n, r) => n + r.path.length - 1, 0),
  )
  const residents = () =>
    page.evaluate(() => {
      const world = window.cityWorld
      const layer = world.scene.getObjectByName('residents')
      const walkers = layer.children.filter((a) => a.name.startsWith('walker/'))
      const staff = layer.children.filter((a) => a.name.startsWith('staff/'))
      const a = walkers[0],
        b = walkers[1]
      return {
        count: walkers.length,
        staff: staff.length,
        counters: staff.map((a) => a.name.slice(6)).sort(),
        models: world.scene.userData.frontage.models,
        axles: [0, 1].every((i) => !!world.scene.getObjectByName('bus/axle/' + i)),
        bays: world.scene.userData.services,
        together:
          a.position.distanceTo(b.position) < 2 &&
          Math.sin(a.rotation.y) < -0.65 &&
          Math.sin(b.rotation.y) > 0.65,
        visible: layer.visible,
        valid: walkers.every(
          (a) =>
            world.clear(a.position.x, a.position.z) && Math.hypot(a.position.x, a.position.z) > 5.48,
        ),
        litter: world.scene.getObjectByName('Trees / litter').geometry.drawRange.count,
        leaves: world.scene.getObjectByName('Zelkova / crowns').geometry.drawRange.count,
      }
    })
  const initial = await residents()
  assert.equal(initial.count, mobile ? 27 : 37)
  // Retired shop links now lead to the actual premises. Do not leave orphan staff behind.
  const counters = [...workers.map(([name]) => name), 'cafe', 'desk'].sort()
  assert.deepEqual(initial.counters, counters)
  for (const name of ['cycles', 'tantan', 'taiyaki', 'capsule', 'curry', 'bouquet'])
    assert.ok(!initial.counters.includes(name))
  assert.equal(initial.staff, counters.length)
  assert.equal(initial.models, 28)
  assert.ok(initial.axles)
  for (const type of ['wall', 'plant', 'drinks', 'bins']) assert.ok(initial.bays[type] > 0, type)
  assert.ok(initial.valid)
  await step(83)
  assert.ok((await residents()).together, 'meeting at the fountain')
  await snap('meeting')
  // The optional performance graph also uses an SVG. Check each control
  // individually so the graph cannot disguise a missing icon.
  const controls = page.locator('#hud [data-icon]')
  assert.equal(await controls.count(), 13)
  assert.ok(
    await controls.evaluateAll((nodes) =>
      nodes.every((n) => n.querySelectorAll(':scope > svg').length === 1),
    ),
  )
  assert.equal(await page.locator('#meter svg #meterChart').count(), 1)
  assert.ok(await page.locator('#meter').isHidden())
  async function swipe() {
    const view = () => page.evaluate(() => window.look)
    const [yaw, pitch] = await view()
    const x = mobile ? 180 : 450,
      y = 360
    const touch = mobile ? await page.context().newCDPSession(page) : null
    const send = (type, x, y) =>
      touch.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 2 }],
      })
    if (touch) await send('touchStart', x, y)
    else {
      await page.mouse.move(x, y)
      await page.mouse.down()
    }
    if (touch) await send('touchMove', x + 78, y - 73)
    else await page.mouse.move(x + 78, y - 73)
    await step()
    const [right, up] = await view()
    assert.ok(right > yaw + 0.1 && up > pitch + 0.05, 'スワイプの向きが逆です')
    if (touch) {
      await send('touchMove', x, y)
      await send('touchEnd')
      await touch.detach()
    } else {
      await page.mouse.move(x, y)
      await page.mouse.up()
    }
    await step()
    const [left, down] = await view()
    assert.ok(Math.abs(left - yaw) < 0.02 && Math.abs(down - pitch) < 0.02)
  }
  await swipe()
  if (mobile) {
    const stick = await page.locator('#joystick').boundingBox()
    await page.mouse.move(stick.x + stick.width / 2, stick.y + 4)
    await page.mouse.down()
  } else await page.keyboard.down('w')
  const end = await step(25)
  if (mobile) await page.mouse.up()
  else await page.keyboard.up('w')
  const moved = Math.hypot(start[0] - end[0], start[2] - end[2])
  assert.ok(moved > 1.8 && moved < 3.3, 'walk ' + moved)
  const stable = await step(13)
  await click('#view')
  const third = await step(12)
  assert.ok(Math.hypot(third[0] - stable[0], third[2] - stable[2]) > 1.5)
  await snap('third')
  await swipe()
  await page.keyboard.press('v')
  await step(6)
  await click('[data-time=rain]')
  await step()
  await snap('rain')
  const before = await step()
  await click('#compare')
  await step()
  await page.evaluate(async () => {
    const r = document.querySelector('#slider')
    r.value = 76
    r.dispatchEvent(new Event('input'))
    await document.querySelector('#real').decode()
  })
  assert.equal((await residents()).visible, false)
  assert.equal(await page.locator('#frame').evaluate((el) => el.style.getPropertyValue('--part')), '76%')
  await snap('compare')
  await click('#back')
  const after = await step()
  assert.ok(Math.hypot(before[0] - after[0], before[2] - after[2]) < 0.02)
  assert.equal(await page.locator('[data-time=rain]').getAttribute('aria-pressed'), 'true')
  const climate = () =>
    page.evaluate(() => {
      const w = window.cityWorld
      return [w.minute, w.precipitation, w.wetness, new URL(location.href).searchParams.get('sky')]
    })
  await click('[data-time=after]')
  await step()
  assert.deepEqual(await climate(), [1275, 0, 0.68, 'after'])
  await click('#compare')
  await step()
  await click('#back')
  await step()
  assert.deepEqual(await climate(), [1275, 0, 0.68, 'after'])
  for (const [button, rain, water, sky] of [
    ['groundRain', 1, 1, 'rain'],
    ['groundDamp', 0, 0.68, 'after'],
    ['groundDry', 0, 0, 'dusk'],
  ]) {
    await click('#how')
    await page.locator('#gameTime').fill('17:42')
    await click('#' + button)
    await step()
    assert.deepEqual(await climate(), [1062, rain, water, sky])
  }
  await click('#how')
  await click('#drying')
  await step(60)
  const drying = await climate()
  assert.ok(drying[1] === 0 && drying[2] < 1 && drying[2] > 0.9)
  await click('[data-time=rain]')
  await step()
  assert.deepEqual(await climate(), [1275, 1, 1, 'rain'])
  const angles = new Set()
  for (let i = 0; i < 6; i++) {
    await click('#gallery')
    await click('[data-place="' + i + '"]')
    const p = await step()
    angles.add(p.map((x) => x.toFixed(2)).join(','))
    assert.deepEqual(errors, [])
    assert.equal(await page.locator('#number').textContent(), '0' + (i + 1))
    if (i > 0) await snap(String(i + 1))
  }
  assert.equal(angles.size, 6)
  await click('#next')
  await step()
  assert.equal(await page.locator('#number').textContent(), '01')
  await click('#gallery')
  await click('[data-place="6"]')
  const cafe = await step()
  assert.ok(Math.hypot(cafe[0] - 16.05, cafe[2] - 2.18) < 0.05)
  assert.equal(new URL(page.url()).searchParams.get('spot'), 'cafe')
  assert.equal(await page.locator('#compare').isVisible(), false)
  await page.keyboard.press('c')
  assert.equal(await page.locator('#split').isVisible(), false)
  await snap('cafe')
  await click('#prev')
  assert.equal(await page.locator('#number').textContent(), '06')
  assert.equal(await page.locator('#compare').isVisible(), true)
  await click('[data-time=rain]')
  await click('#gallery')
  const listed = await page
    .locator('.stops button')
    .evaluateAll((nodes) => nodes.map((n) => Number(n.dataset.place)).sort((a, b) => a - b))
  assert.deepEqual(
    listed,
    nearby.map((_, i) => shots.length + i),
  )
  await click('[data-place="7"]')
  for (const name of ['izakaya', 'mart', 'ramen', 'gyoza', 'rice', 'flowers']) {
    await step()
    const q = new URL(page.url()).searchParams
    assert.equal(q.get('spot'), name)
    assert.equal(q.get('sky'), 'rain')
    assert.equal(await page.locator('#compare').isVisible(), false)
    await snap(name)
    await click('#next')
  }
  const izakaya = await step()
  assert.ok(Math.abs(izakaya[2] + 35.9) < 0.03)
  if (mobile) {
    await click('#dash')
    const stick = await page.locator('#joystick').boundingBox()
    await page.mouse.move(stick.x + stick.width - 4, stick.y + stick.height / 2)
    await page.mouse.down()
  } else {
    await page.keyboard.down('Shift')
    await page.keyboard.down('d')
  }
  const ramen = await step(55)
  if (mobile) {
    await page.mouse.up()
    await click('#dash')
  } else {
    await page.keyboard.up('d')
    await page.keyboard.up('Shift')
  }
  const distance = ramen[2] - izakaya[2]
  assert.ok(distance > 14 && distance < 15, 'frontage ' + distance)
  assert.ok(Math.abs(ramen[0] - izakaya[0]) < 1.1)
  await click('#prev')
  assert.equal(new URL(page.url()).searchParams.get('spot'), 'flowers')
  await click('#gallery')
  await click('[data-place="0"]')
  assert.equal(await page.locator('#compare').isVisible(), true)
  assert.ok((await residents()).valid)
  await click('#gallery')
  await click('[data-place="13"]')
  assert.equal(new URL(page.url()).searchParams.get('spot'), 'meet')
  await click('#how')
  await click('#population')
  await step()
  assert.equal((await residents()).visible, false)
  await click('#how')
  await click('#population')
  await click('#how')
  await click('#morning')
  await step()
  assert.equal(new URL(page.url()).searchParams.get('sky'), 'morning')
  assert.ok((await residents()).visible)
  await click('#how')
  await page.locator('#season').selectOption('winter')
  const winter = await residents()
  await click('#how')
  await page.locator('#season').selectOption('autumn')
  const autumn = await residents()
  assert.ok(winter.leaves < autumn.leaves)
  assert.ok(winter.litter > 0 && winter.litter < autumn.litter)
  await click('#how')
  await click('#cycle')
  assert.equal(new URL(page.url()).searchParams.get('cycle'), '1')
  await step(3)
  await click('[data-time=rain]')
  assert.equal(new URL(page.url()).searchParams.get('cycle'), null)
  assert.equal(new URL(page.url()).searchParams.get('season'), 'autumn')
  console.log(mode, 'people', initial.count, 'staff', initial.staff, 'shops', distance.toFixed(2), 'm')
  await click('#gallery')
  assert.equal(await page.locator('.plan [data-pin]').count(), 11)
  assert.ok((await page.locator('.locator').textContent()).includes('現在地'))
  const mapFits = async () => {
    const result = await page.evaluate(() => {
      const map = document.querySelector('.plan svg')
      const frame = map.getBoundingClientRect(),
        dots = Array.from(map.querySelectorAll('path[stroke="#ffdea5"]'))
      const pins = Array.from(document.querySelectorAll('.plan button')).map((b) =>
        b.getBoundingClientRect(),
      )
      const errors = []
      const arrow = map.querySelector('g[transform] circle[fill="#172832"]').getBoundingClientRect()
      const outside = (b) =>
        b.left < frame.left || b.top < frame.top || b.right > frame.right || b.bottom > frame.bottom
      if (outside(arrow)) errors.push('arrow')
      pins.forEach((box, i) => {
        const p = dots[i].getPointAtLength(0).matrixTransform(map.getScreenCTM())
        if (
          outside(box) ||
          Math.abs(p.x - box.x - box.width * 0.5) > 1 ||
          Math.abs(p.y - box.y - box.height * 0.5) > 1
        )
          errors.push('line' + i)
        for (const other of [...pins.slice(0, i), arrow])
          if (
            box.right > other.left &&
            box.left < other.right &&
            box.top < other.bottom &&
            box.bottom > other.top
          )
            errors.push('overlap' + i)
      })
      return errors
    })
    assert.deepEqual(result, [])
  }
  await mapFits()
  await snap('map')
  await click('[data-pin="' + spots.findIndex((_, i) => spotKey(i) === 'gosaro') + '"]')
  await step()
  assert.equal(new URL(page.url()).searchParams.get('spot'), 'gosaro')
  await click('#gallery')
  await mapFits()
  assert.match(await page.locator('.locator').textContent(), /池袋西口五差路/)
  await snap('gosaro-map')
  await click('[data-pin="' + spots.findIndex((_, i) => spotKey(i) === 'futamata') + '"]')
  await step()
  assert.equal(new URL(page.url()).searchParams.get('spot'), 'futamata')
  await click('#gallery')
  await mapFits()
  assert.match(await page.locator('.locator').textContent(), /池袋二又交番前/)
  await snap('futamata-map')
  await click('[data-pin="14"]')
  await step()
  assert.equal(new URL(page.url()).searchParams.get('spot'), 'atrium')
  const district = await page.evaluate(
    ({ walk, routes, pointsToCheck, piers }) => {
      const w = window.cityWorld,
        points = [],
        failed = []
      function travel(name, list) {
        for (let j = 1; j < list.length; j++) {
          const [x, z] = list[j - 1],
            q = list[j]
          const p = w.move(x, z, q[0] - x, q[1] - z)
          if (!w.clear(x, z) || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.025)
            failed.push({ name, x, z, q, p })
        }
      }
      const a = Math.atan2(303, 122),
        c = Math.cos(a),
        s = Math.sin(a)
      const hall = (u, v) => [-41.88 - c * u - s * v, -11.97 + s * u - c * v]
      const bar = (x, z) => [
        x * Math.cos(0.13) - z * Math.sin(0.13),
        x * Math.sin(0.13) + z * Math.cos(0.13),
      ]
      travel('park / west gate', walk)
      for (const { core, edge } of piers) {
        if (core.some((p) => w.clear(...p, 0.02)) || edge.some((p) => !w.clear(...p, 0.02)))
          failed.push({ name: 'pillar footprint', core, edge })
      }
      travel('west gate / park', [...walk].reverse())
      routes.forEach((line, i) => travel('commuter' + i, line))
      for (const s of pointsToCheck) if (!w.clear(s.x, s.z)) failed.push(s.name)
      travel('foyer', [hall(4.77, -1.9), hall(4.77, 4.77), hall(-1.9, 4.77)])
      travel('cafe', [
        bar(17, -4.67),
        bar(19.5, -4.67),
        bar(19.68, -3.09),
        bar(19.68, 3.67),
        bar(19.62, 4.22),
      ])
      travel('alley', [
        [39, -14.9],
        [49, -14.9],
        [66, -15.72],
        [88, -16.78],
      ])
      const rotary = w.scene.getObjectByName('station/rotary')
      if (!rotary?.geometry.attributes.position.array.every(Number.isFinite))
        failed.push('rotary geometry')
      const source = w.scene.getObjectByName('Atrium / 1F')
      const pos = source.geometry.attributes.position
      for (let k = 0; k < pos.count; k++) {
        const roof = 6.58 + (31.27 - 6.58) * Math.min(1, (pos.getX(k) + pos.getZ(k)) / 41.5)
        if (pos.getY(k) > 30 && pos.getY(k) > roof + 0.01) {
          failed.push({ name: 'atrium ceiling outside glass roof', height: pos.getY(k), roof })
          break
        }
      }
      return { failed, vertices: pos.count, points }
    },
    {
      walk: [...stationWalk, ...stationPath],
      piers: facade.pillars.flatMap((u, i) =>
        (i ? [facade.frontRow, facade.rearRow] : [facade.frontRow]).map((d) => ({
          core: [-0.67, 0.67].map((dx) => stationAt(u + dx, d)),
          edge: [-0.82, 0.82].map((dx) => stationAt(u + dx, d)),
        })),
      ),
      routes: [
        [
          [gameEntries[0], 7],
          [gameEntries[0], -1.45],
          [-2.96, -1.69],
          [-2.96, -6.63],
          [0.55, -6.63],
          [0.55, -1.55],
          [gameEntries[1], -1.55],
          [gameEntries[1], 7],
        ].map(([u, d]) => front(u, d)),
        ...journeys.map((q) => q.pts),
        ...[-0.36, 0, 0.36].map((offset) => [3, -11, 3].map((d) => stationAt(sideLane + offset, d))),
        [
          stationAt(booth.u, 9.96),
          stationAt(booth.u, 13),
          west(33.97, 13),
          plazaWalk[1],
          plazaWalk[0],
          stationCrossing[1],
        ],
        [stationAt(19.65, 13), west(18.13, 16.65), west(18.13, 23.05), west(27.9, 23.22)],
        [west(0.41, 20.4), west(0.41, 23.35), west(-9.1, 23.35)],
        [west(33.97, 13), west(33.97, 29.15), west(36.88, 30.66), west(36.88, 31.27), west(25.6, 49.24)],
        [
          stationAt(19.78, 16),
          stationAt(19.78, -12.35),
          stationAt(19.78, -8.88),
          stationAt(12.32, -8.88),
          stationAt(8, -8.88),
          stationAt(8, -9.8),
          stationAt(8, -8.88),
          stationAt(12.4, -8.88),
        ],
      ],
      pointsToCheck: spots,
    },
  )
  assert.ok(district.vertices > 1000)
  assert.deepEqual(district.failed, [])
  for (const label of [
    'atrium',
    'gallery',
    'counter',
    'window',
    'alley',
    'bus',
    'charcoal',
    'records',
    'noodles',
    'books',
    'crossing',
    'sushi',
    'produce',
    'soba',
    'service',
    'station',
    'lights',
    'porch',
    'rotary',
    'avenue',
    'towest',
    'skewers',
    'wok',
    'patisserie',
    'pottery',
    'pharmacy',
    'curry',
    'steps',
    'concourse',
    'forecourt',
    'landing',
    'roastery',
    'coffeebar',
    'takeout',
    'westexit',
    'square',
    'lift',
    'hope',
    'owls',
    'beds',
    'viewplaza',
    'jrfront',
    'plazafront',
    'taxi',
    'parking',
    'zebra',
    'westview',
    'panorama',
    'cycle-north',
    'cycle-south',
    'piers',
    'rotaryapproach',
    'appointment',
    'taito',
    'games',
    'prizes',
    'rush',
    'commute',
    'lunch',
    'curtain',
    'music',
    'owndays',
    'arcadestairs',
    'awning',
    'narrow',
    'busroof',
    'parkedge',
    'busmap',
    'boarding',
    'waiting',
    'junction',
    'barber',
    'parlor',
    'bouquet',
    'tsukemen',
    'guitar',
    'taxiline',
    'ringwalk',
    'westpark',
    'cycles',
    'taiyaki',
    'film',
    'tantan',
    'capsule',
    'islandflowers',
    'parkfold',
    'parkchain',
    'parkgate',
    'parkcafe',
    'parkbench',
    'parkwing',
    'parkback',
    'parkwall',
    'parkpath',
    'parkterrace',
    'parkgreen',
    'parkavenue',
    'metroroute',
    'marketlane',
    'streetshop',
    'parkreturn',
    'gamewalk',
    'gatewalk',
    'arcadereturn',
    'glasssteps',
    'peace',
    'parkdoors',
    'backstage',
    'plazaseat',
    'plazalamp',
    'roofback',
    'annex',
    'annexcorner',
    'annexdoor',
    'southfork',
    'cyclereturn',
    'southwall',
    'southback',
    'clockbell',
    'clockwalk',
    'clocklane',
    'esolasky',
    'clockturn',
    'northrow',
    'yakitori',
    'shinto',
    'northeaves',
    'northstop',
    'northwalk',
    'northbend',
    'northway',
    'esola',
    'geigeki',
    'windlobby',
    'playbills',
    'belgaube',
    'marquise',
    'eastwing',
    'wingreturn',
    'foyerout',
    'atriumview',
    'hallleft',
    'hallright',
    'wellside',
    'westdoors',
    'westwalk',
    'eaststeps',
    'eastlane',
    'gateout',
    'gatefront',
    'plazainfo',
    'liftarch',
    'plantwalk',
    'cabstand',
    'rampview',
    'plazareturn',
    'plazatower',
    'liftfork',
    'crossreturn',
    'taxiend',
    'taxinorth',
    'passagefront',
    'gosaro',
    'it-tower',
    'seims',
    'excelsior',
    'mizuki',
    'azalea-west',
    'yokocho',
    'kaneko',
    'c1b',
    'futamata',
    'rikkyo',
    'it-west',
  ]) {
    await step(2)
    assert.equal(new URL(page.url()).searchParams.get('spot'), label)
    assert.equal(
      await page.locator('#compare').isVisible(),
      ['station', 'lights', 'concourse', 'owls', 'parkgate', 'parkcafe'].includes(label),
    )
    if (label === 'steps') {
      const top = await step(2)
      await page.keyboard.down('w')
      const half = await step(83)
      const base = await step(77)
      await page.keyboard.up('w')
      assert.ok(top[1] - half[1] > 1.4 && top[1] - half[1] < 2.9, JSON.stringify([top, half]))
      assert.ok(Math.abs(top[1] - base[1] - 4.29) < 0.02, JSON.stringify([top, base]))
      await page.keyboard.down('s')
      const back = await step(176)
      await page.keyboard.up('s')
      assert.ok(Math.abs(back[1] - top[1]) < 0.01, JSON.stringify(back))
      // Take the adjacent up escalator back without holding a movement key.
      await page.keyboard.press('r')
      await step(2)
      async function walk(key, frames) {
        await page.keyboard.down(key)
        await step(frames)
        await page.keyboard.up(key)
        const [x, , z] = await step(11)
        return localEntry(x, z)
      }
      const [, d] = await walk('w', 160)
      const [u, at] = await walk('s', Math.round((-16.66 - d) / 0.12375))
      const [lane, landing] = await walk('a', Math.round((u + 0.86) / 0.12375))
      assert.ok(Math.abs(lane + 0.86) < 0.25, JSON.stringify([u, d, at, lane, landing]))
      const [rider, near] = await walk('s', 16)
      assert.ok(near > -15.62 && near < -14.5, JSON.stringify([rider, near]))
      const middle = await step(151)
      const finish = await step(205)
      assert.ok(middle[1] > base[1] + 1 && middle[1] < top[1] - 1)
      assert.ok(Math.abs(finish[1] - top[1]) < 0.02, JSON.stringify(finish))
    }
    if (label === 'lift' || label === 'hope') {
      const top = await step(2)
      const fromStairs = label === 'hope'
      const push = async (frames) => {
        await page.keyboard.down('w')
        const last = await step(frames)
        await page.keyboard.up('w')
        return last
      }
      if (fromStairs) {
        const mid = await push(74)
        assert.ok(mid[1] < top[1] - 1.6 && mid[1] > top[1] - 3, JSON.stringify(mid))
        const bottom = await push(72)
        assert.ok(Math.abs(top[1] - bottom[1] - 4.29) < 0.02, JSON.stringify(bottom))
      }
      // At B1 the car first travels down to collect us.
      await push(fromStairs ? 129 : 46)
      const entered = await step(9)
      assert.ok(await page.locator('#lift').isVisible(), JSON.stringify(entered))
      if (mobile) await page.locator('#lift').tap()
      else await page.keyboard.press('e')
      const during = await push(31)
      assert.ok(
        Math.abs(entered[1] - during[1]) > 0.3 &&
          Math.hypot(...atStation(during[0], during[2]).map((n, i) => n - [booth.u, booth.d][i])) <
            0.125,
        JSON.stringify([entered, during]),
      )
      const arrival = await step(56)
      assert.ok(
        Math.abs(arrival[1] - entered[1] - (fromStairs ? 4.29 : -4.29)) < 0.01,
        JSON.stringify(arrival),
      )
      const exited = await push(42)
      assert.ok(!(await page.locator('#lift').isVisible()))
      const [outU, outD] = atStation(exited[0], exited[2])
      assert.ok(fromStairs ? outD > 10.4 : outU < 20.3, JSON.stringify(exited))
      if (!fromStairs) {
        const street = await push(156)
        assert.ok(Math.abs(top[1] - street[1]) < 0.01, JSON.stringify(street))
      }
      await page.keyboard.press('r')
      await step(4)
    }
    if (label.startsWith('cycle-')) {
      const start = await step(2)
      await page.keyboard.down('w')
      const bottom = await step(142)
      await page.keyboard.up('w')
      await page.keyboard.down('s')
      const back = await step(168)
      await page.keyboard.up('s')
      assert.ok(
        start[1] - bottom[1] > 2.3 && Math.abs(start[1] - back[1]) < 0.1,
        JSON.stringify([label, start, bottom, back]),
      )
    }
    if (label === 'panorama') {
      const sky = await step(2)
      await page.keyboard.down('w')
      const midway = await step(9)
      await page.keyboard.up('w')
      const curb = await step(27)
      assert.ok(
        sky[1] > 15 && midway[1] > curb[1] + 1 && midway[1] < sky[1] - 1 && curb[1] < 2,
        JSON.stringify([sky, midway, curb]),
      )
    }
    if (label === 'viewplaza') {
      await click('[data-time=day]')
      await page.keyboard.down('w')
      const entered = await step(57)
      await page.keyboard.up('w')
      assert.ok(atStation(entered[0], entered[2])[1] < -1.8, JSON.stringify(entered))
      await click('#how')
      await page.locator('#gameTime').fill('20:15')
      await click('#applyTime')
      await step(14)
      await page.keyboard.down('s')
      const out = await step(39)
      await page.keyboard.up('s')
      assert.ok(atStation(out[0], out[2])[1] > 0)
      await step(14)
      await page.keyboard.down('w')
      const closed = await step(44)
      await page.keyboard.up('w')
      assert.ok(atStation(closed[0], closed[2])[1] >= -1.045)
      await click('[data-time=day]')
      await page.keyboard.press('r')
    }
    if (label === 'roastery') {
      await click('[data-time=day]')
      const [startX, , startZ] = await step(2)
      const distance = atStation(startX, startZ)[0] - 9.25
      await page.keyboard.down('w')
      const entered = await step(Math.round(distance / 0.12375))
      await page.keyboard.up('w')
      const [u, d] = atStation(entered[0], entered[2])
      assert.ok(u < 10.6 && Math.abs(d + 8.88) < 0.6, JSON.stringify([u, d]))
      await click('#how')
      await page.locator('#gameTime').fill('23:15')
      await click('#applyTime')
      await step(14)
      await page.keyboard.down('s')
      const outside = await step(34)
      await page.keyboard.up('s')
      assert.ok(
        atStation(outside[0], outside[2])[0] > 11.4,
        JSON.stringify(atStation(outside[0], outside[2])),
      )
      await step(10)
      await page.keyboard.down('w')
      const locked = await step(38)
      await page.keyboard.up('w')
      assert.ok(atStation(locked[0], locked[2])[0] >= 11.1)
      await click('[data-time=day]')
    }
    await snap(label)
    await click('#next')
  }
  await step()
  assert.equal(new URL(page.url()).searchParams.get('spot'), 'atrium')
  await click('#how')
  await click('#audio')
  await page.waitForFunction(
    () => document.querySelector('#toast').textContent.includes('環境音をオン'),
    null,
    { polling: 75, timeout: 10000 },
  )
  await step(4)
  await click('#how')
  assert.equal(await page.locator('#audio').getAttribute('aria-pressed'), 'true')
  await click('#audio')
  await step(2)
  await click('#how')
  await click('#quality')
  await click('#how')
  await click('#hide')
  await page.keyboard.press('h')
  assert.equal(await page.locator('#hud').isVisible(), true)
  // Change the actual UI, then inspect only the production render graph.
  await click('#how')
  await click('#tryShops')
  await step(2)
  assert.equal(new URL(page.url()).searchParams.get('spot'), 'books')
  const visible = (name) => page.evaluate((k) => window.cityWorld.scene.getObjectByName(k).visible, name)
  assert.ok(await visible('shop/books'))
  await click('#how')
  await click('#detail')
  await step()
  assert.ok(!(await visible('shop/books')) && (await visible('front/flat/books')))
  await click('#how')
  await click('#detail')
  const clock = async (value) => {
    await click('#how')
    await page.locator('#gameTime').fill(value)
    await click('#applyTime')
    await step(25)
  }
  await clock('03:15')
  const locks = await page.evaluate(() => {
    const w = window.cityWorld
    const signs = w.scene.children.filter((n) => n.name.startsWith('closed/'))
    const p = w.walker.clone(),
      m = w.minute
    const verify = (time) => {
      w.minute = time
      return signs.map((sign) => {
        w.walker.copy(sign.position)
        w.walker.x += Math.sin(sign.rotation.y) * 0.55
        w.walker.z += Math.cos(sign.rotation.y) * 0.55
        for (let i = 0; i < 16; i++) w.frame(0, 0.05)
        return [sign.visible, sign.userData.aperture]
      })
    }
    const locked = verify(195),
      available = verify(660)
    w.walker.copy(p)
    w.minute = m
    return { locked, available }
  })
  assert.deepEqual(locks.locked, [
    [true, 0],
    [true, 0],
    [true, 0],
  ])
  assert.deepEqual(locks.available, [
    [false, 1],
    [false, 1],
    [false, 1],
  ])
  await step(232)
  for (const key of ['books', 'ramen', 'izakaya', 'cafe', 'bakery'])
    assert.ok(await visible('shutter/' + key), key)
  assert.ok(await visible('shop/mart'))
  assert.ok(!(await visible('staff/ramen')))
  await click('#how')
  await click('#jetTest')
  await step(26)
  assert.ok(await visible('fountain/jets'))
  await clock('19:51')
  assert.ok(!(await visible('fountain/jets')))
  assert.ok(!(await visible('fountain/spray')))
  await clock('08:00')
  assert.ok(await visible('fountain/jets'))
  await click('#how')
  await page.locator('#season').selectOption('winter')
  await step(41)
  assert.ok(!(await visible('fountain/jets')))
  await click('#how')
  await page.locator('#season').selectOption('summer')
  await clock('12:16')
  await step(25)
  assert.equal(await page.evaluate(() => window.cityWorld.flood), 1)
  assert.ok(await visible('fountain/spray'))
  assert.ok(
    await page.evaluate(() =>
      window.cityWorld.residents.children.every((obj) => {
        let valid = true
        obj.traverse((m) => {
          if (m.isSkinnedMesh && !m.geometry.attributes.position.array.every(Number.isFinite))
            valid = false
        })
        return valid
      }),
    ),
  )
  await click('#how')
  await click('#closeDemo')
  await step(4)
  assert.equal(new URL(page.url()).searchParams.get('spot'), 'records')
  const state = () =>
    page.evaluate(() => {
      const w = window.cityWorld
      return {
        minute: w.minute,
        coverage: w.scene.getObjectByName('shutter/records').userData.coverage,
        staff: w.scene.getObjectByName('staff/records').visible,
        light: w.business.light('records'),
      }
    })
  assert.deepEqual(await state(), { minute: 1260, coverage: 0, staff: true, light: 1 })
  // Accelerate the same business clock, then sample the rendered scene.
  await page.evaluate(() => window.cityWorld.business.step(1260, 6))
  await step(1)
  assert.deepEqual(await state(), { minute: 1260, coverage: 0, staff: true, light: 0 })
  await page.evaluate(() => window.cityWorld.business.step(1260, 3))
  await step(1)
  const mid = await state()
  assert.ok(mid.coverage > 0 && mid.coverage < 1)
  await click('#how')
  await click('#openDemo')
  await step(1)
  assert.equal((await state()).coverage, 1)
  await page.evaluate(() => window.cityWorld.business.step(540, 12))
  await step(1)
  assert.deepEqual(await state(), { minute: 540, coverage: 0, staff: true, light: 1 })
  const wheelAngles = () =>
    page.evaluate(() =>
      [0, 1].map((i) => window.cityWorld.scene.getObjectByName('bus/axle/' + i).rotation.z),
    )
  const axles = await wheelAngles()
  assert.ok(axles[0] === axles[1] && axles[0] !== 0)
  // Test both replays, including the second cut made with the building already shut.
  for (const key of ['cafe', 'desk']) {
    await click('#how')
    await click(key === 'desk' ? '#hallExit' : '#cafeExit')
    await step(2)
    const staff = () =>
      page.evaluate((key) => {
        const w = window.cityWorld
        const p = w.scene.getObjectByName('staff/' + key)
        return [w.minute, p.visible, p.position.x, p.position.z, p.userData.departing]
      }, key)
    const before = await staff()
    assert.deepEqual(before.slice(0, 2), [1319, true])
    await step(144)
    const after = await staff()
    assert.deepEqual(after.slice(0, 2), [1320, true])
    assert.equal(after[4], key)
    assert.ok(Math.hypot(after[2] - before[2], after[3] - before[3]) > 1.1)
  }
  await click('#gallery')
  await click('[data-pin="29"]')
  await step(4)
  await click('#compare')
  for (const ref of ['042', '029', '050', '040', '019', '020', '021']) {
    await step(2)
    await page.evaluate(() => document.getElementById('real').decode())
    assert.ok((await page.locator('#real').getAttribute('src')).endsWith('/' + ref + '.jpg'))
    if (ref === '019' || ref === '020') assert.ok(await visible('Park / winter tree lights'))
    await click('#nextShot')
  }
  await click('#back')
  await click('#gallery')
  await click('[data-photo][data-place="30"]')
  await step(24)
  assert.equal(new URL(page.url()).searchParams.get('season'), 'winter')
  assert.ok(await visible('station/december'))
  assert.ok(
    await page.evaluate(() =>
      window.cityWorld.residents.children.some((p) => p.name.startsWith('passenger/') && p.visible),
    ),
  )
  await click('[data-time=day]')
  await step(18)
  assert.ok(!(await visible('station/december')))
  assert.ok(!(await visible('Park / winter tree lights')))
  for (const wet of [false, true]) {
    await click('#how')
    await click(wet ? '#visitWet' : '#visitDry')
    const stage = async (frames) => {
      await step(frames)
      return page.evaluate(() => window.cityWorld.scene.getObjectByName('walker/11').userData.visit)
    }
    assert.equal(await stage(183), 'chat')
    assert.equal(await stage(wet ? 393 : 490), 'order')
    assert.equal(await stage(362), 'home')
    assert.equal(await stage(430), 'done')
  }
  for (const wet of [false, true]) {
    await click('#how')
    await click(wet ? '#gameRain' : '#gameDusk')
    const visit = async (frames) => {
      await step(frames)
      return page.evaluate(() => {
        const w = window.cityWorld,
          guests = [0, 1].map((i) => w.scene.getObjectByName('arcade/guest/' + i))
        return {
          phase: guests[0].userData.activity,
          occupied: w.gameOccupied,
          claw: w.gamePlay,
          closed: w.gameShutter,
          clear: guests.every((g) => g.visible && w.clear(g.position.x, g.position.z, 0.28)),
        }
      })
    }
    const meet = await visit(190)
    assert.ok(meet.clear && meet.phase === 'talk')
    const playing = await visit(204)
    assert.ok(playing.clear && playing.occupied && playing.claw > 0 && playing.closed === 0)
    if (wet) {
      await click('#how')
      await page.locator('#gameTime').fill('00:01')
      await click('#applyTime')
      const leaving = await visit(30)
      assert.ok(leaving.occupied && leaving.phase === 'home' && leaving.closed === 0)
      assert.equal((await visit(300)).closed, 1)
    }
    const returned = await visit(552)
    assert.ok(returned.clear && !returned.occupied && returned.phase === 'street')
  }
  // Re-enter each observation point through the same menu as a player.
  const sampleCrowd = () =>
    page.evaluate(() => {
      const w = window.cityWorld
      const active = (name) =>
        w.residents.children.filter((a) => a.visible && a.name.startsWith(name + '/'))
      const station = active('passenger'),
        audience = active('audience')
      const count = (dir) => station.filter((a) => a.userData.flow === dir).length
      return {
        minute: w.minute,
        in: count('in'),
        out: count('out'),
        total: station.length,
        meeting: station.filter(
          (p) => ['passenger/0', 'passenger/1'].includes(p.name) && !p.userData.moving,
        ).length,
        flow: audience.map((a) => a.userData.flow),
        progress: audience.reduce((s, a) => s + a.userData.progress, 0),
        open: w.scene.children.filter((a) => a.name === 'closed/desk' && a.userData.aperture > 0.3)
          .length,
      }
    })
  async function scene(n, frames = 58) {
    await click('#how')
    await click('[data-scene="' + n + '"]')
    await step(frames)
    return sampleCrowd()
  }
  const am = await scene(0),
    pm = await scene(1),
    lunch = await scene(2, 116),
    late = await scene(3)
  console.log(mode, 'station morning/evening/lunch/night', am.total, pm.total, lunch.total, late.total)
  assert.ok(am.in > am.out && pm.in < pm.out, JSON.stringify([am, pm]))
  assert.ok(Math.min(am.total, pm.total) > lunch.total && lunch.total > late.total)
  assert.equal(lunch.meeting, 2)
  for (const id of [4, 5]) {
    const a = await scene(id, 30)
    assert.equal(a.minute, id === 4 ? 1120 : 1265)
    assert.ok(a.flow.length >= (mobile ? 8 : 14), JSON.stringify(a))
    assert.ok(a.flow.every((f) => f === (id === 4 ? 'arriving' : 'leaving')))
    await step(54)
    const b = await sampleCrowd()
    assert.ok(Math.max(a.open, b.open) >= 2, JSON.stringify([a, b]))
    assert.ok((b.progress - a.progress) * (id === 4 ? -1 : 1) > 7)
  }
  await click('#gallery')
  await click('[data-place="75"]')
  await step(10)
  assert.ok((await visible('bel/park')) && (await visible('bel/station')))
  await click('#gallery')
  await click('[data-place="76"]')
  await step(6)
  const altitude = () => page.evaluate(() => window.cityWorld.walker.y)
  const streetY = await altitude()
  await page.keyboard.down('w')
  await step(134)
  await page.keyboard.up('w')
  assert.ok((await altitude()) < streetY - 3.1)
  await page.keyboard.down('s')
  await step(167)
  await page.keyboard.up('s')
  assert.ok(Math.abs((await altitude()) - streetY) < 0.08)
  // Check the visible rigs in the real street, including the interval when
  // the runner is sliding and the ribs are only part-way down.
  async function rainyPlace(name) {
    await click('#gallery')
    await click('[data-place="' + spots.findIndex((s, i) => spotKey(i) === name) + '"]')
  }
  const rainState = (who, samples = 1, stride = 1) =>
    page.evaluate(
      ({ who, samples, stride }) => {
        const roots = who.map((id) => window.cityWorld.scene.getObjectByName('walker/' + id))
        return Array.from({ length: samples }, () => {
          window.advance(stride)
          return roots.map((r) => ({
            open: r.userData.umbrella,
            carry: r.userData.carry,
            wait: r.userData.rainPause,
            moving: r.userData.moving,
            shoulder: r.userData.shoulder,
            x: r.position.x,
            z: r.position.z,
            visible: r.visible,
          }))
        })
      },
      { who, samples, stride },
    )
  await rainyPlace('awning')
  await step(32)
  const stop = await rainState([54, 12], 52, 2)
  const [[toShop]] = stop,
    [resting, friend] = stop.at(-1)
  assert.ok(toShop.visible && toShop.open === 1 && toShop.moving && !toShop.wait, JSON.stringify(toShop))
  assert.ok(stop.some(([a]) => a.open > 0 && a.open < 1))
  assert.ok(
    resting.wait && resting.open === 0 && resting.carry === 1 && !resting.moving && friend.wait,
    JSON.stringify(stop.at(-1)),
  )
  const [[back, waiting]] = await rainState([54, 12], 1, 157)
  assert.ok(
    back.open === 1 && !back.wait && back.moving && waiting.wait,
    JSON.stringify([back, waiting]),
  )
  await click('[data-time=night]')
  const [[dry]] = await rainState([12], 1, 43)
  assert.ok(!dry.wait && dry.moving, JSON.stringify(dry))
  await rainyPlace('narrow')
  // Other walkers can already be using the narrow lane when this scene
  // starts. Include the time spent yielding, and check the entire encounter.
  const alley = await rainState([28, 31, 52], 85, 2)
  const gap = Math.min(...alley.map(([a, b]) => Math.hypot(a.x - b.x, a.z - b.z)))
  const passed = alley.findIndex(([a, b]) => a.x > b.x)
  console.log(mode, 'alley passing sample', passed, 'closest', gap)
  assert.ok(
    alley[0][0].x < alley[0][1].x && alley.at(-1)[0].x > alley.at(-1)[1].x,
    JSON.stringify(alley.filter((_, i) => i % 14 === 0).map((row) => row.map((r) => [r.x, r.z]))),
  )
  assert.ok(
    alley.some(([a, b, c]) => c.wait && Math.max(Math.abs(a.shoulder), Math.abs(b.shoulder)) > 0.08),
  )
  assert.ok(gap > 0.55, gap)
  const rims = await page.evaluate(() => {
    const roots = window.cityWorld.residents.children.filter((r) => r.name.startsWith('walker/'))
    let min = Infinity,
      sampled = 0
    for (let k = 0; k < 115; k++) {
      window.advance(2)
      const open = roots.filter(
        (r) =>
          r.visible && r.userData.umbrella > 0.96 && r.position.distanceTo(window.cityWorld.walker) < 18,
      )
      const centers = open.map((r) =>
        r.getObjectByName('umbrella/ribs').localToWorld(r.position.clone().set(0, 0.742, 0)),
      )
      for (let i = 0; i < centers.length; i++)
        for (let j = i + 1; j < centers.length; j++) {
          const a = centers[i],
            b = centers[j]
          if (Math.abs(a.y - b.y) > 0.32) continue
          const d = Math.hypot(a.x - b.x, a.z - b.z)
          if (d < 3) sampled++
          min = Math.min(min, d)
        }
    }
    return { min, sampled }
  })
  assert.ok(rims.sampled > 0 && rims.min > 0.98, JSON.stringify(rims))
  console.log(mode, 'rainy alley rim distance', rims)
  await rainyPlace('busroof')
  const [[bus]] = await rainState([27], 1, 145)
  assert.ok(bus.wait && bus.open === 0 && bus.carry === 1 && !bus.moving, JSON.stringify(bus))
  const [[onward]] = await rainState([27], 1, 202)
  assert.ok(!onward.wait && onward.open > 0.4, JSON.stringify(onward))
  console.log(mode, 'rain and passing', gap.toFixed(2), 'm')
  await rainyPlace('busmap')
  const reading = await page.evaluate(() => {
    const r = window.cityWorld.scene.getObjectByName('walker/59')
    window.advance(121)
    const atBoard = r.visible && r.userData.reading && !r.userData.moving
    window.advance(117)
    return { atBoard, leaving: r.userData.moving && !r.userData.reading }
  })
  assert.deepEqual(reading, { atBoard: true, leaving: true })
  await rainyPlace('boarding')
  const service = await page.evaluate(() => {
    const scene = window.cityWorld.scene
    const bus = scene.getObjectByName('traffic/bus')
    const riders = scene.getObjectByName('residents').children.filter((c) => c.name.startsWith('rider/'))
    let arriving = false,
      open = false,
      left = false,
      unsafe = false
    const on = new Set(),
      off = new Set()
    for (let j = 0; j < 85; j++) {
      window.advance(4)
      const { speed, front, middle } = bus.userData
      if (!open && speed > 0) arriving = true
      if (front > 0.98 && middle > 0.98) open = true
      if (speed > 0 && (front || middle)) unsafe = true
      if (open && speed > 0) left = true
      for (const p of riders)
        if (p.visible) {
          if (p.userData.phase === 'alighting') off.add(p.name)
          if (p.userData.phase === 'boarding') on.add(p.name)
        }
    }
    return { arriving, open, left, unsafe, on: on.size, off: off.size }
  })
  assert.deepEqual(service, {
    arriving: true,
    open: true,
    left: true,
    unsafe: false,
    on: mobile ? 2 : 3,
    off: mobile ? 2 : 3,
  })
  console.log(mode, 'bus service', service)
  await rainyPlace('taxiline')
  const pickups = await page.evaluate(() => {
    const w = window.cityWorld
    const cars = w.scene.getObjectByName('traffic').children.filter((c) => c.userData.rank != null)
    const guests = w.residents.children.filter((c) => c.name.startsWith('fare/'))
    const start = cars[1].userData.distance
    const boarding = new Set(),
      seated = new Set(),
      doors = new Set()
    let unsafe = false
    for (let k = 0; k < 91; k++) {
      window.advance(4)
      for (const c of cars) {
        const { open, speed, rank } = c.userData
        if (open && speed > 0) unsafe = true
        if (open > 0.99 && c.getObjectByName('taxi/track').position.x > 0.9) doors.add(rank)
      }
      for (const r of guests)
        if (r.visible) {
          const { phase, sitting, umbrella, cab } = r.userData
          if (phase === 'boarding') {
            boarding.add(r.name)
            if (umbrella > 0.1 || cars[cab].userData.open < 0.99) unsafe = true
          }
          if (phase === 'riding' && sitting === 1 && cars[cab].userData.occupied) seated.add(r.name)
          if (phase === 'waiting' && !w.clear(r.position.x, r.position.z, 0.3)) unsafe = true
        }
    }
    return {
      doors: [...doors],
      boarding: [...boarding],
      seated: [...seated],
      advanced: cars[1].userData.distance - start > 6.4,
      unsafe,
    }
  })
  assert.deepEqual(pickups, {
    doors: [0, 1],
    boarding: ['fare/0', 'fare/1'],
    seated: ['fare/0', 'fare/1'],
    advanced: true,
    unsafe: false,
  })
  console.log(mode, 'taxi pickups', pickups)
  await rainyPlace('parkchain')
  const overlook = await step(3)
  assert.ok(Math.abs(overlook[0] - 32.02) < 0.02)
  await page.keyboard.down('w')
  await step(66)
  await page.keyboard.up('w')
  await step(14)
  const initialPose = await page.evaluate(() => [...window.eye, ...window.look])
  assert.ok(initialPose[0] < 29.9)
  // Exercise the selectable field as well as the Clipboard API.
  await page.evaluate((fallback) => {
    Object.defineProperty(navigator, 'clipboard', {
      value: fallback
        ? undefined
        : {
            writeText: async (url) => {
              window.link = url
            },
          },
    })
  }, mobile)
  await click('#how')
  await click('#copyPlace')
  const link = mobile
    ? await page.locator('#placeURL').inputValue()
    : await page.evaluate(() => window.link)
  assert.ok(new URL(link).searchParams.has('here'))
  await page.goto(link)
  await page.waitForSelector('#boot[hidden]', { state: 'attached' })
  await page.waitForFunction(() => !!window.loop)
  await step(3)
  const restoredPose = await page.evaluate(() => [...window.eye, ...window.look])
  assert.ok(
    restoredPose.every((v, j) => Math.abs(v - initialPose[j]) < 0.002),
    JSON.stringify({ initialPose, restoredPose }),
  )
  console.log(mode, 'copied viewpoint restored', link)
  {
    // Use the same camera and controls as a player. Do not move the
    // original walker while watching the editor's journey.
    const dayState = () =>
      page.evaluate(() => {
        const w = window.cityWorld,
          r = w.scene.getObjectByName('day/editor')
        const b = document.querySelector('#journal').getBoundingClientRect()
        return {
          visible: r.visible && w.residents.visible,
          stage: r.userData.activity,
          open: r.userData.umbrella ?? 0,
          minute: w.minute,
          posed: r.position.toArray(),
          eye: window.eye,
          fits: b.left >= 0 && b.right <= window.innerWidth && b.bottom <= window.innerHeight,
          note: document.querySelector('#dayNote').innerText,
        }
      })
    const watch = async (part) => {
      await click('#how')
      await click('[data-trip="' + part + '"]')
      await step(3)
      const state = await dayState()
      assert.ok(state.visible && state.fits, JSON.stringify(state))
    }
    await watch('work')
    await page.mouse.move(310, 104)
    await page.mouse.down()
    await page.mouse.move(48, 104)
    await page.mouse.up()
    await step(38)
    const work = await dayState()
    assert.equal(work.stage, 'work')
    assert.ok(work.visible && work.minute === 724, JSON.stringify(work))
    await click('#dayClose')
    await step(2)
    await watch('rain')
    const meet = async () => {
      // A person may have to give way on the narrow terrace.
      for (let i = 0; i < 44; i++) {
        await step(18)
        if ((await dayState()).stage === 'chat') {
          await step(42)
          return dayState()
        }
      }
      throw Error('The pair never met')
    }
    const rainDay = await meet()
    assert.ok(
      rainDay.visible && rainDay.note.includes('雨') && rainDay.open < 0.12,
      JSON.stringify(rainDay),
    )
    await click('#dayRain')
    const sun = await meet()
    assert.ok(sun.visible && sun.posed[0] < 10.5 && sun.open < 0.12, JSON.stringify(sun))
    await page.keyboard.press('Escape')
    await step(4)
    await watch('late')
    await step(215)
    const late = await dayState()
    assert.equal(late.minute, 1320)
    assert.equal(late.stage, 'closed')
    await click('#dayNext')
    await step(2)
    assert.equal((await dayState()).minute, 1320)
    assert.equal((await dayState()).stage, 'queue')
    await step(165)
    const boarding = await dayState()
    assert.ok(boarding.visible && boarding.stage === 'boarding', JSON.stringify(boarding))
    await step(107)
    const onBus = await dayState()
    assert.equal(onBus.stage, 'riding')
    assert.ok(onBus.visible && onBus.posed[1] > 0.34)
    await click('#dayClose')
    await step(4)
    const afterDay = await page.evaluate(() => [...window.eye, ...window.look])
    assert.ok(
      afterDay.every((v, j) => Math.abs(restoredPose[j] - v) < 0.002),
      JSON.stringify({ afterDay, restoredPose }),
    )
    assert.ok(!new URL(page.url()).searchParams.has('journey'))
    console.log(
      mode,
      'journey',
      work.stage,
      rainDay.note,
      sun.note,
      late.note,
      boarding.stage,
      onBus.stage,
      'returned',
    )
  }
  assert.deepEqual(errors, [])
  assert.equal(await page.evaluate(() => localStorage.length), 0)
  console.log('PASS', mode, 'walk', moved.toFixed(2), 'm', ...angles)
  await page.close()
}
try {
  for (const m of [false, true]) if (!process.argv.includes(m ? '--pc' : '--mobile')) await check(m)
} finally {
  await browser.close()
}
