// Exercise the local production bundle. Only the intercepted HTML/JS response
// exposes scene state, never a public debug route. Use npm run test:fronts.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { retailStop, retailPose } from '../src/shops/retailViews.ts'
import { elevation } from '../src/pavement.ts'
import { frontLayout } from '../src/shops/frontSites.ts'
import { frontRange, streetDistance, streetExposure } from '../src/shops/frontStreet.ts'
import city from '../public/city.json' with { type: 'json' }

const { sites } = frontLayout(city.buildings)

const chrome = process.env.WEBKIT_EXECUTABLE_PATH
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
  : await chromium.launch({
      executablePath: process.env.CHROME || '/usr/bin/chromium',
      args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
    })
const loadPath = /\/f_(\w+)-[^/]+\.glb$/
const cases = [
  ['kogumaya', 'grill'],
  ['fm-chilled', 'family'],
  ['topping', 'sandwich'],
  ['hearth', 'supper'],
  ['reception', 'stretch'],
  ['printdoor', 'print'],
  ['donut', 'donut'],
  ['discs', 'media'],
  ['boxlunch', 'passage'],
  ['au', 'azalea'],
  ['regal', 'center'],
  ['croissant', 'tower'],
  ['seims-case', 'wics'],
  ['espresso', 'sugiyama'],
  ['bankglass', 'sumitomo'],
  ['showstone', 'stone'],
  ['hotelcorner', 'strix'],
  ['archway', 'strix'],
  ['docomo-door', 'kishino'],
  ['green-tea', 'kaneko'],
  ['ramen-door', 'sato'],
  ['c1b-stairs', 'superhotel'],
  ['desserts', 'veloce'],
  ['police-box', 'koban'],
  ['curry-shop', 'ezawa'],
  ['fuku-door', 'fukushin'],
  ['buta-door', 'yajima'],
  ['bookcase', 'rikkyo'],
  ['dining-door', 'campus'],
  ['satchels', 'kandaya'],
  ['it-west-door', 'tower'],
  ['pepper', 'civic'],
  ['outdoor', 'westpark'],
  ['uqmobile', 'goko'],
  ['katsustreet', 'katsu'],
  ['katentry', 'katsu'],
]
// Check both faces of 39 Building and the UQ entrance, which share
// a public walking route but have no dedicated stops in the shop carousel.
const streetPoses = new Map([
  ['police-box', [-185.23, -173.03, -1.255, 0.052, 61, 82]],
  ['uqmobile', [18.58359, -120.96235, 0.48983, 0.0575, 59, 92]],
  ['katentry', [46.30501, -111.58239, 0.04279, -0.08646, 43, 72]],
  ['katsustreet', [34.05846, -118.48045, 1.53079, 0.08058, 67, 92]],
])
async function walk(phone) {
  let count = 0
  const { p, errors, assets } = await shopPage(chrome, {
    phone,
    lite: phone,
    view: null,
    spot: null,
    retail: 'kogumaya',
    sky: phone ? 'rain' : 'dusk',
    clock: '17:34',
    people: false,
    viewport: phone ? { width: 390, height: 754 } : { width: 928, height: 556 },
    fail: (path) => loadPath.exec(path)?.[1] === 'grill' && ++count === 1,
  })
  try {
    const poseOf = (id) => {
      const street = streetPoses.get(id)
      if (street) {
        const [x, z, yaw, pitch, fov, portrait] = street
        return { x, z, y: elevation(x, z) + 1.61, yaw, pitch, fov: phone ? portrait : fov }
      }
      const pose = retailPose(retailStop(id), phone)
      return { ...pose, y: elevation(pose.x, pose.z) + 1.61 }
    }
    const k = poseOf('kogumaya')
    const boot = await p.evaluate(() => {
      const { cam, world: w } = window.shop
      return { x: cam.position.x, z: cam.position.z, lite: w.mobile, fov: cam.fov, wet: w.wetness }
    })
    assert.ok(Math.hypot(boot.x - k.x, boot.z - k.z) < 0.004, JSON.stringify(boot))
    assert.equal(boot.lite, phone)
    if (phone) assert.ok(boot.wet > 0)
    await p.waitForFunction(
      () => {
        const { fronts: f } = window.shop
        return (
          f.rows.find((r) => r.site.name === 'grill').status === 'fallback' &&
          f.texture.loaded.value === 1
        )
      },
      null,
      { polling: 60 },
    )
    const fallback = await p.evaluate(() => {
      const { fronts: f, scene, cam, gpu } = window.shop
      gpu.render(scene, cam)
      const row = f.rows.findIndex((r) => r.site.name === 'grill')
      return {
        visible: scene.getObjectByName('street/distant').visible,
        share: f.states[row].x,
        attached: !!f.rows[row].model,
      }
    })
    assert.deepEqual(fallback, { visible: true, share: 0, attached: false })
    assert.equal(count, 1)
    await p.evaluate(() => {
      const { world: w } = window.shop
      for (let i = 0; i < 90; i++) w.frame(2, 0.063)
    })
    let grouped = 0
    let rejected = 0
    const expectedAtStop = new Set()
    for (const [id, name] of cases) {
      // Compare the live loader with the radii in the source plan at each
      // pose. A correct trip total can hide early loads and late arrivals.
      const { x, z } = poseOf(id)
      for (const site of sites) {
        const { load, unload } = frontRange(phone, site.distant, site.name)
        const distance = streetDistance(site, x, z)
        const front = streetExposure(site, x, z)
        if (distance < load && front > -10) expectedAtStop.add(site.name)
        if (distance > unload || front < -17) expectedAtStop.delete(site.name)
      }
      await p.evaluate(({ x, y, z, yaw, pitch, fov }) => {
        const { world: w, cam } = window.shop
        cam.position.set(x, y, z)
        cam.rotation.set(pitch, -yaw, 0, 'YXZ')
        cam.fov = fov
        cam.updateProjectionMatrix()
        cam.updateMatrixWorld()
        w.walker.set(x, y, z)
        w.minute = 1054
        for (let i = 0; i < 42; i++) {
          w.detail.update(x, z)
          if (!w.detail.stats().pending) break
        }
        w.frame(3, 0.06)
      }, poseOf(id))
      await p.waitForFunction(
        () => {
          const { fronts: f, world: w } = window.shop
          w.frame(3, 0.067)
          return !f.rows.some((r) => r.status === 'loading' || (r.model && r.weight < 1))
        },
        null,
        { polling: 80 },
      )
      const check = await p.evaluate((name) => {
        const { fronts: f, world: w, scene, cam, gpu } = window.shop
        const ix = f.rows.findIndex((r) => r.site.name === name)
        const model = f.rows[ix].model
        if (!model) throw Error(name + ' ' + f.rows[ix].status)
        const roller = model.scene.getObjectByName('roller/' + name)
        const plane = scene.getObjectByName('street/distant')
        const loaded = f.rows.filter((r) => r.model)
        const attached = scene.children.filter(
          (o) => o.name.startsWith('street/') && o.name !== 'street/distant',
        )
        const valid = loaded.every((r) => r.model.scene.parent === scene)
        let draws = 0
        let indexedGroups = 0
        let excluded = 0
        const clean = []
        model.scene.traverse((o) => {
          if (!o.isMesh) return
          if (Array.isArray(o.material)) {
            const g = o.geometry
            if (o.castShadow || !g.index) throw Error('invalid opaque batch: ' + o.name)
            if (o.visible !== (g.groups.length !== 0)) throw Error('empty batch shown: ' + o.name)
            excluded += g.index.count - g.groups.reduce((n, part) => n + part.count, 0)
          }
          const prev = o.onBeforeRender
          o.onBeforeRender = function (...args) {
            if (args[2] === cam) {
              draws++
              if (Array.isArray(o.material)) {
                if (!o.geometry.groups.includes(args[5])) throw Error('missing render group: ' + o.name)
                indexedGroups++
              }
            }
            return prev.apply(this, args)
          }
          clean.push(() => (o.onBeforeRender = prev))
        })
        gpu.info.reset()
        gpu.render(scene, cam)
        const gl = gpu.getContext()
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
        clean.forEach((restore) => restore())
        const state = {
          draws,
          indexedGroups,
          excluded,
          share: f.states[ix].x,
          power: f.states[ix].y,
          loaded: loaded.length,
          buildings: loaded.map((r) => r.site.name).sort(),
          valid: valid && attached.length === loaded.length,
          clear: w.clear(cam.position.x, cam.position.z, 0.255),
          hasShutter: !!roller.children.length,
          shutterDown: roller.visible,
          latePower: -1,
          lateShutterDown: false,
          plate: plane.visible,
          loadFailed: f.rows.filter((r) => r.status === 'fallback').map((r) => r.site.name),
          calls: gpu.info.render.calls,
          triangles: gpu.info.render.triangles,
          error: gl.getError(),
        }
        // Office service ends at 17:00 and the stone showroom at 17:30.
        // Verify the entire six-minute dimming interval, not just 17:34.
        const until = {
          fukushin: 120,
          yajima: 120,
          kaneko: 1110,
          sato: 180,
          veloce: 1350,
          kandaya: 1080,
          stone: 1050,
          civic: 1020,
          goko: 1140,
          katsu: 1380,
        }[name]
        if (until) {
          for (const [offset, expected] of [
            [-6, 1],
            [-3, 0.5],
            [0, 0],
          ]) {
            w.minute = until + offset
            w.frame(3.5, 0.05)
            if (f.states[ix].y !== expected) throw Error(name + ' closing at ' + w.minute)
            if (name === 'fukushin' || name === 'yajima') {
              // Three minutes before closing, each slat is halfway into
              // the hood. Raising it must leave the lintel in place.
              const height = Math.max(0.001, 1 - expected)
              if (roller.visible !== expected < 1 || Math.abs(roller.scale.y - height) > 1e-6)
                throw Error(name + ' shutter at ' + w.minute)
              if (expected === 1) {
                if (roller.position.y < 2 || roller.position.y > 3) throw Error(name + ' lintel')
                state.head = roller.position.y
              }
              if (Math.abs(roller.position.y - state.head * expected) > 1e-6)
                throw Error(name + ' shutter travel at ' + w.minute)
            }
          }
        }
        if (name === 'rikkyo') {
          const lower = model.scene.getObjectByName('roller/aitori')
          if (!lower?.children.length) throw Error('Missing bar shutter')
          for (const [at, clinic, bar] of [
            [980, false, true],
            [1054, false, false],
            [1220, true, false],
            [1390, true, true],
          ]) {
            w.minute = at
            w.frame(3.8, 0.05)
            if (roller.visible !== clinic || lower.visible !== bar) throw Error('Rikkyo shutters ' + at)
          }
        }
        w.minute = 170
        w.frame(4, 0.05)
        state.latePower = f.states[ix].y
        state.lateShutterDown = roller.visible
        if (roller.children.length) gpu.render(scene, cam)
        return state
      }, name)
      console.log(phone ? 'lite' : 'normal', id, check.draws, check.calls, check.triangles)
      assert.deepEqual(errors, [])
      assert.equal(check.error, 0)
      assert.deepEqual(check.loadFailed, [])
      assert.deepEqual(check.buildings, [...expectedAtStop].sort(), id + ' loaded buildings')
      assert.ok(check.draws > 0 && check.plate && check.clear && check.valid, JSON.stringify(check))
      grouped += check.indexedGroups
      rejected += check.excluded
      const shut = ['stone', 'civic'].includes(name)
      const allNight = ['family', 'wics', 'strix', 'superhotel', 'koban'].includes(name)
      assert.equal(check.share, 1)
      assert.equal(check.power, shut ? 0 : 1, id + ' at 17:34')
      assert.equal(check.latePower, allNight || name === 'sato' ? 1 : 0, id + ' at 02:50')
      // Every shop has an animated group, even where there are no blinds.
      // Assert both its state and which shops actually have moving geometry.
      assert.equal(check.shutterDown, shut, id + ' shutter state at 17:34')
      assert.equal(check.lateShutterDown, !allNight, id + ' shutter state at 02:50')
      assert.equal(
        check.hasShutter,
        [
          'print',
          'supper',
          'media',
          'passage',
          'kaneko',
          'sato',
          'rikkyo',
          'fukushin',
          'yajima',
        ].includes(name),
        id,
      )
      if (id === 'kogumaya') assert.equal(count, 2)
    }
    // Walk back twice into the same loaded area after unloading it. The GLB
    // format can assign one material per primitive or an array to a batch.
    console.log('actual batch draws / excluded indices', grouped, rejected)
    assert.ok(grouped > 0 && rejected > 0)
    const last = poseOf('fm-chilled')
    const reclaimed = []
    for (let lap = 0; lap < 2; lap++) {
      await p.evaluate(({ x, y, z, yaw, pitch, fov }) => {
        const { cam, world: w } = window.shop
        cam.position.set(x, y, z)
        cam.rotation.set(pitch, -yaw, 0, 'YXZ')
        cam.fov = fov
        cam.updateProjectionMatrix()
        cam.updateMatrixWorld()
        w.walker.set(x, y, z)
        w.frame(5, 0.06)
      }, last)
      await p.waitForFunction(
        () => {
          const { fronts: f, world: w } = window.shop
          w.frame(5, 0.061)
          return (
            f.rows.some((r) => r.site.name === 'family' && r.model) &&
            !f.rows.some((r) => r.status === 'loading' || (r.model && r.weight < 1))
          )
        },
        null,
        { polling: 80, timeout: 120000 },
      )
      const unloaded = await p.evaluate(() => {
        const { cam, world: w, fronts: f, gpu, scene } = window.shop
        gpu.render(scene, cam)
        const mem = () => [
          gpu.info.memory.geometries,
          gpu.info.memory.textures,
          gpu.info.programs.length,
        ]
        const before = mem()
        const objects = f.rows.filter((r) => r.model).map((r) => r.model.scene)
        const mats = new Set(),
          geo = new Set(),
          images = new Set()
        const watch = (set, target) => {
          if (!target || set.has(target)) return
          set.add(target)
          target.addEventListener('dispose', () => set.delete(target))
        }
        for (const o of objects)
          o.traverse((obj) => {
            if (!obj.material) return
            for (const material of [obj.material].flat()) {
              watch(mats, material)
              watch(images, material.map)
            }
            watch(geo, obj.geometry)
          })
        let atlas = true
        f.texture.map.value.addEventListener('dispose', () => (atlas = false))
        // Move beyond all frontage hysteresis ranges in a single tick.
        cam.position.set(-268, 1.61, -294)
        w.frame(5, 0.05)
        return {
          before,
          after: mem(),
          atlas,
          detached: objects.every((o) => !o.parent),
          on: f.rows.filter((r) => r.model).length,
          geo: geo.size,
          mats: mats.size,
          images: images.size,
        }
      })
      const { before, after, ...remaining } = unloaded
      assert.deepEqual(remaining, { atlas: true, detached: true, on: 0, geo: 0, mats: 0, images: 0 })
      assert.ok(after[0] < before[0] && after[1] < before[1], JSON.stringify(unloaded))
      reclaimed.push({ before, after })
    }
    console.log('GPU geometries, textures, programs before/after unload', JSON.stringify(reclaimed))
    assert.deepEqual(errors, [])
    assert.ok(
      reclaimed[1].after[2] <= reclaimed[0].after[2],
      'shader count grew after identical unloads',
    )
    const fetched = new Set(assets.filter((a) => loadPath.test(a.path)).map((a) => a.path))
    // Both profiles prefetch the four side street
    // addresses, including when the door itself is around the corner.
    // Confirm the actual boundary rather than only limiting the file count.
    const remote = new Set(['noodle', 'steps', 'hotel', 'arcade', 'lodge', 'offices', 'delivery'])
    const names = await p.evaluate(() => window.shop.fronts.rows.map((r) => r.site.name))
    assert.equal(names.length, 52)
    const expected = names.filter((key) => !remote.has(key)).sort()
    assert.equal(expected.length, 45)
    assert.deepEqual([...fetched].map((path) => loadPath.exec(path)[1]).sort(), expected)
    assert.equal(assets.filter((a) => a.path.includes('frontStreet-')).length, 1)
    assert.deepEqual(errors, [])
    console.log('retry and release OK', fetched.size, 'unique files in', cases.length, 'stops')
  } finally {
    await p.close()
  }
}
try {
  if (!process.argv.includes('--pc')) await walk(true)
  if (!process.argv.includes('--phone')) await walk(false)
} finally {
  await chrome.close()
}
