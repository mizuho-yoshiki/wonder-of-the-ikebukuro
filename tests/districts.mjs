// Imported only by the local test runner. The normal walk test covers the
// public routes. Here we deliberately traverse the same boundaries repeatedly.
import assert from 'node:assert/strict'
import { spots, spotKey } from '../src/shots.ts'
import { addresses } from '../src/shops/frontSites.ts'

const circuit = ['parkfold', 'geigeki', 'narrow', 'mart', 'gatefront', 'crossreturn', 'annex']
const places = circuit.map((key) => {
  const n = spots.findIndex((_, j) => spotKey(j) === key)
  assert.ok(n >= 0, key)
  return n
})

export async function checkDistricts(page, phone) {
  const profile = phone ? 'compact' : 'desktop'
  const walk = await page.evaluate((buildingCount) => {
    const { cityWorld: w, gpu, camera } = window
    const find = (name) => w.scene.getObjectByName(name)
    const check = (ok, msg) => {
      if (!ok) throw Error(msg)
    }
    const ground = find('Ground / mapped approaches')
    const station = find('station/front')
    const shells = [
      ground,
      station,
      find('station/rotary'),
      find('station/tower'),
      find('station/north'),
      find('Atrium / 1F'),
      find('square/street'),
      find('square/glass'),
      find('West exit / guardrails'),
    ]
    const shops = w.scene.children.filter((o) => o.name.startsWith('shop/'))
    const walkers = find('residents').children.filter((o) => o.name.startsWith('walker/'))
    const coach = find('traffic/bus')
    const crowd = find('residents'),
      road = find('traffic')
    check(walkers.length && coach, 'missing residents or bus')
    // The preserved bouquet and curry links now point to Katsuya and
    // McDonald's. Neither may restore the old fictional shop group.
    const expected = [
      'bottles',
      'books',
      'bakery',
      'gyoza',
      'ramen',
      'pottery',
      'tea',
      'sushi',
      'parlor',
      'produce',
      'flowers',
      'pharmacy',
      'izakaya',
      'mart',
      'tsukemen',
      'guitar',
      'barber',
      'rice',
      'charcoal',
      'records',
      'noodles',
      'soba',
      'skewers',
      'wok',
      'film',
      'restaurant',
      'patisserie',
    ]
    const tenants = new Set(shops.map((o) => o.name.slice(5)))
    for (const key of ['taiyaki', 'capsule', 'cycles', 'tantan', 'bouquet', 'curry'])
      check(!tenants.has(key), 'retired shop ' + key)
    for (const key of expected) check(tenants.has(key), 'missing shop ' + key)
    check(shops.length === expected.length, 'duplicate or unexpected shop ' + [...tenants].join(','))
    // The permanent proxy must include every surveyed street building.
    const street = find('street/distant')
    const fronts = street?.geometry?.getAttribute('front')
    check(fronts && fronts.count === street.geometry.attributes.position.count, 'missing street faces')
    const ids = new Set()
    for (let i = 0; i < fronts.count; i++) ids.add(fronts.getX(i))
    for (let i = 0; i < buildingCount; i++) check(ids.has(i), 'missing street building ' + i)
    check(ids.size === buildingCount && street.castShadow, 'invalid street shell')
    const permanent = [...shells, street, ...shops.map((o) => o.children[0])]
    const saved = permanent.map((m) => m.geometry)
    const masks = [w.discs.length, w.lots.length]
    const position = coach.position.clone()
    const previous = walkers.map((m) => m.position.clone())
    const key = (code, down) =>
      window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }))
    const render = gpu.render.bind(gpu)
    let frames = 0,
      mirrors = 0
    // Execute the same game loop; skip scene traversal on interior frames.
    // At checkpoints submit to Three to exercise GPU registration, culling
    // and disposal. Raster timings are measured in the separate measure run.
    let submit = true
    gpu.render = (s, c) => {
      if (c !== camera) mirrors++
      if (submit) render(s, c)
    }
    // Track every generated layer by its identity and actual dispose event.
    // A missing dispose or a placeholder masquerading as a loaded layer fails
    // here, even if another actor happens to change LOD on the same frame.
    const owned = new Set()
    const disposed = (event) => check(owned.delete(event.target), 'released twice')
    function watch() {
      for (const cell of w.detail.cells.values())
        for (const band of cell.values()) {
          for (const { mesh } of band.layers) {
            const g = mesh.geometry
            if (!g.attributes.position || owned.has(g)) continue
            owned.add(g)
            g.addEventListener('dispose', disposed)
          }
        }
      check(owned.size === w.detail.stats().loaded, 'leaked or missing buffers')
    }
    watch()
    const step = (draw = false) => {
      frames++
      submit = draw
      window.advance(1)
      watch()
      if (draw) check(gpu.info.render.calls > 0 && gpu.info.render.triangles > 10000, 'empty frame')
    }
    const validate = () => {
      const status = w.detail.stats()
      check(
        permanent.every(
          (mesh, j) => mesh.geometry === saved[j] && mesh.parent && mesh.geometry.attributes.position,
        ),
        'replaced shell',
      )
      check(w.lots.length === masks[1] && w.discs.length === masks[0], 'new collision shapes')
      check(find('square/street').visible && find('square/glass').visible, 'missing plaza')
      check(
        find('residents') === crowd && find('traffic') === road && find('traffic/bus') === coach,
        'restart',
      )
      check(
        status.loaded > 0 && status.loaded < status.total && status.freed <= status.built,
        JSON.stringify(status),
      )
      for (const cell of w.detail.cells.values())
        for (const band of cell.values()) {
          if (band.distance <= band.radius) check(band.count === band.layers.length, 'hole on entering')
          if (band.distance >= band.radius + 20) check(band.count === 0, 'old layer retained')
          for (const { mesh } of band.layers)
            if (mesh.visible) {
              const g = mesh.geometry
              check(
                g.attributes.position && g.boundingSphere && Number.isFinite(g.boundingSphere.radius),
                'visible placeholder ' + mesh.name,
              )
              if (Number.isFinite(g.drawRange.count)) {
                check(
                  g.drawRange.count <= g.index.count && g.drawRange.count % 3 === 0,
                  'invalid draw range',
                )
                if (mesh.name.startsWith('Facade returns/'))
                  check(g.drawRange.count % 24 === 0, 'partial return')
              }
            }
        }
      return status
    }
    check(
      Math.abs(w.walker.x - 26) < 0.05 && Math.abs(w.walker.z + 34.5) < 0.05,
      'wrong start ' + w.walker.toArray(),
    )
    const startMinute = w.minute,
      startLight = w.illumination
    let walking = 0,
      bus = 0,
      actors = 0,
      crossed = 0,
      water = false,
      dry = false,
      earlier = false
    let last = w.walker.x
    // During a walk (unlike a jump) the 8 m approach should have fully
    // prepared each incoming band by the frame before it is needed.
    const previousBands = new Map()
    let prepared = 0
    function approaches() {
      for (const cell of w.detail.cells.values())
        for (const band of cell.values()) {
          const before = previousBands.get(band)
          const inside = band.distance <= band.radius
          if (before && !before.inside && inside && frames > 32) {
            check(before.complete, 'late preparation at ' + band.layers[0].mesh.name)
            prepared++
          }
          previousBands.set(band, { inside, complete: band.count === band.layers.length })
        }
    }
    const start = validate()
    key('ShiftLeft', true)
    for (let turn = 0; turn < 6; turn++) {
      const west = turn % 2 === 0
      const button = west ? 'KeyW' : 'KeyS'
      key(button, true)
      let ticks = 0
      while (west ? w.walker.x > -20 : w.walker.x < 26) {
        step(frames % 24 === 0)
        approaches()
        const distance = Math.abs(w.walker.x - last)
        check(distance < 0.34, 'unphysical step ' + distance)
        if (last < 0 !== w.walker.x < 0) {
          crossed++
          validate()
        }
        walking += distance
        last = w.walker.x
        const shift = position.distanceTo(coach.position)
        check(shift < 2, 'discontinuous bus ' + shift)
        bus += shift
        position.copy(coach.position)
        for (let j = 0; j < walkers.length; j++) {
          const actor = walkers[j]
          const delta = previous[j].distanceTo(actor.position)
          if (actor.visible && delta > 0.004 && delta < 0.3) actors++
          previous[j].copy(actor.position)
        }
        if (w.precipitation < 0.001 && w.wetness > 0.4) water = true
        if (w.wetness < 0.001) dry = true
        if (w.minute < startMinute) earlier = true
        check(++ticks < 330, 'stuck ' + turn + ' ' + w.walker.toArray())
      }
      key(button, false)
      validate()
    }
    key('ShiftLeft', false)
    for (let k = 0; k < 105; k++) step(k % 36 === 0)
    dry ||= w.wetness < 0.001
    const end = validate()
    const panel = document.querySelector('#meter')
    const rect = panel.getBoundingClientRect()
    check(
      !panel.hidden &&
        rect.width > 10 &&
        rect.right <= innerWidth &&
        rect.left >= 0 &&
        rect.bottom < innerHeight,
      'meter bounds',
    )
    check(document.querySelector('#meterFps').textContent.includes('fps'), 'no meter')
    window.districtTest = { step, validate, disposed, mirrors: () => mirrors }
    return {
      start,
      end,
      frames,
      crossed,
      prepared,
      shops: shops.length,
      buildings: ids.size,
      metres: Math.round(walking),
      bus: Math.round(bus),
      actors,
      water,
      dry,
      earlier,
      lights: Math.abs(w.illumination - startLight) > 0.3,
    }
  }, addresses.length)
  console.log(profile, 'walk', JSON.stringify(walk))
  assert.equal(walk.crossed, 6)
  assert.ok(walk.prepared > 0)
  assert.ok(walk.metres > 265 && walk.bus > 30 && walk.actors > 200)
  assert.ok(walk.water && walk.dry && walk.earlier && walk.lights)
  assert.ok(walk.end.built > walk.start.built && walk.end.freed > walk.start.freed)

  const loops = await page.evaluate(
    ({ places }) => {
      const { cityWorld: w, gpu } = window
      const { step, validate, mirrors } = window.districtTest
      const choose = (n) => {
        document.querySelector('#gallery').click()
        document.querySelector('[data-place="' + n + '"]').click()
        document.querySelector('[data-time="rain"]').click()
      }
      const rounds = []
      for (let round = 0; round < 7; round++) {
        for (const index of places) {
          choose(index)
          const prior = mirrors()
          step(true)
          validate()
          if (mirrors() === prior) throw Error('stale reflection at ' + index)
          let i = 0
          while (w.detail.stats().pending && i++ < 100) step()
          if (w.detail.stats().pending) throw Error('unsettled preparation')
          step(true)
        }
        const d = validate()
        // Three registers geometries the first time an actor is drawn. That
        // can be many laps after the first visit. Compare its geometry count
        // with the number of still-attached, registered buffers in the scene.
        const live = new Set()
        w.scene.traverse((o) => {
          const g = o.geometry
          if (g?._listeners?.dispose?.some((fn) => fn !== window.districtTest.disposed)) live.add(g)
        })
        rounds.push({
          live: live.size,
          detached: gpu.info.memory.geometries - live.size,
          ...d,
          ...window.sceneStorage(w.scene),
          registered: gpu.info.memory.geometries,
          textures: gpu.info.memory.textures,
        })
      }
      return rounds
    },
    { places },
  )
  console.log(profile, 'circuit', JSON.stringify([loops[0], loops.at(-1)]))
  console.log(
    profile,
    'renderer',
    loops.map((r) => [r.registered, r.live, r.detached, r.textures].join('/')).join(' '),
  )
  for (const [i, s] of loops.entries()) {
    if (i < 2) continue
    assert.ok(s.freed > loops[i - 1].freed && s.built > loops[i - 1].built)
    for (const key of ['loaded', 'active', 'total', 'cells']) assert.equal(s[key], loops[1][key], key)
    // Tiny animated objects can differ. The final visit must still settle
    // within a bounded range of the second, after every scene is warm.
    assert.ok(s.bytes <= loops[1].bytes + 256 * 1024, 'buffers grow')
    assert.ok(s.live > 0 && s.detached === 0, 'unattached geometry registered with renderer')
  }
  const click = (selector) => page.locator(selector).evaluate((el) => el.click())
  await click('#how')
  const report = await page.locator('#meterReport').textContent()
  assert.match(report, /解放 .* 層/)
  assert.doesNotMatch(report, /undefined|NaN|https?:|\/workspace/)
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (v) => (window.result = v) },
    }),
  )
  await click('#meterCopy')
  assert.equal(await page.evaluate(() => window.result), report)
  await click('#meterReset')
  assert.equal(await page.locator('#meterFps').textContent(), '計測中')
  await page.evaluate(() => window.advance(10))
  const original = page.viewportSize()
  await page.setViewportSize({ width: original.height, height: original.width })
  await page.waitForFunction(() => document.querySelector('#meterFps').textContent === '計測中', null, {
    polling: 50,
    timeout: 5000,
  })
  await click('#how')
  await click('#meterToggle')
  assert.equal(new URL(page.url()).searchParams.get('stats'), null)
  assert.ok(await page.locator('#meter').isHidden())
  await click('#how')
  await click('#meterToggle')
  assert.equal(new URL(page.url()).searchParams.get('stats'), '1')
  console.log('PASS', profile, 'meter ok')
}
