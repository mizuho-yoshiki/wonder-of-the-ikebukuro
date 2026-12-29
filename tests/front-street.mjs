// Exercise the local production bundle. Only the intercepted HTML/JS response
// exposes scene state, never a public debug route. Use npm run test:fronts.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { retailStop, retailPose } from '../src/shops/retailViews.ts'
import { elevation } from '../src/pavement.ts'

const chrome = await chromium.launch({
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
  ['pepper', 'civic'],
  ['outdoor', 'westpark'],
]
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
          f.rows.find((r) => r.site.name === 'grill').status === 'fallback' && f.texture.loaded.value === 1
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
    for (const [id, name] of cases) {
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
        const until = name === 'stone' ? 1050 : name === 'civic' ? 1020 : 0
        if (until) {
          for (const [offset, expected] of [[-6, 1], [-3, 0.5], [0, 0]]) {
            w.minute = until + offset
            w.frame(3.5, 0.05)
            if (f.states[ix].y !== expected) throw Error(name + ' closing at ' + w.minute)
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
      assert.ok(check.draws > 0 && check.plate && check.clear && check.valid, JSON.stringify(check))
      grouped += check.indexedGroups
      rejected += check.excluded
      const shut = ['stone', 'civic'].includes(name)
      const allNight = ['family', 'wics', 'strix'].includes(name)
      assert.equal(check.share, 1)
      assert.equal(check.power, shut ? 0 : 1, id + ' at 17:34')
      assert.equal(check.latePower, allNight ? 1 : 0, id + ' at 02:50')
      // Every shop has an animated group, even where there are no blinds.
      // Assert both its state and which shops actually have moving geometry.
      assert.equal(check.shutterDown, shut, id + ' shutter state at 17:34')
      assert.equal(check.lateShutterDown, !allNight, id + ' shutter state at 02:50')
      assert.equal(check.hasShutter, ['print', 'supper', 'media', 'passage'].includes(name), id)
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
        const mem = () => [gpu.info.memory.geometries, gpu.info.memory.textures, gpu.info.programs.length]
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
        cam.position.set(-184, 1.61, -224)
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
    assert.ok(reclaimed[1].after[2] <= reclaimed[0].after[2], 'shader count grew after identical unloads')
    const fetched = new Set(assets.filter((a) => loadPath.test(a.path)).map((a) => a.path))
    assert.ok(fetched.size >= cases.length && fetched.size < 31, [...fetched].join(' '))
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
