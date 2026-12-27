import { BusinessDay } from '../src/daylight.ts'
import { front, gameDoor } from '../src/nishiike.ts'
import { storefront } from '../src/shops/lettering.ts'
import { arcade } from '../src/shops/arcade.ts'
import * as T from 'three'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Bounds } from '../src/bounds.ts'
import { esolaLight } from '../src/shops/esola.ts'
import { metroDoor } from '../src/shops/metroMarket.ts'
import { shopDoor } from '../src/southWalk.ts'
import { blocks } from '../src/blocks.ts'
import { laneNames } from '../src/shops/lane.ts'
import { shopKeys } from '../src/shops/street.ts'
import { detailScale } from '../src/shops/mesh.ts'
import { northSites } from '../src/shops/northSites.ts'
import { southSites } from '../src/shops/southSites.ts'
import { workers, shiftWalk } from '../src/shops/staff.ts'
import { spots, shots, adjacent, spotKey, start } from '../src/shots.ts'

const first = shots.length + 1
test('通りの直通リンクと巡回は実景写真の6地点と独立', () => {
  for (const [n, slug] of shopKeys.entries()) {
    const i = first + n
    assert.equal(spotKey(i), slug)
    assert.equal(spotKey(adjacent(i, 1)), shopKeys[(n + 1) % shopKeys.length])
    assert.equal(spotKey(adjacent(i, -1)), shopKeys[(n + shopKeys.length - 1) % shopKeys.length])
    assert.deepEqual(start('https://local.test/?spot=' + slug + '&sky=rain&compare=1'), {
      i,
      third: false,
      compare: false,
      weather: 'rain',
    })
  }
  assert.equal(adjacent(shots.length, 1), 0)
  assert.equal(adjacent(shots.length, -1), shots.length - 1)
  assert.equal(adjacent(0, -1), shots.length - 1)
})
test('距離を離すと小物から連続的に省略する', () => {
  for (const mobile of [false, true]) {
    let previous = [1, 1]
    for (let d = 0; d <= 51; d += 0.2) {
      const scale = [1, 2].map((t) => detailScale(d, mobile, t))
      assert.ok(scale[0] >= scale[1])
      for (let k = 0; k < 2; k++) {
        assert.ok(scale[k] <= previous[k] && previous[k] - scale[k] < 0.05)
        if (d < 13) assert.equal(scale[k], 1)
        if (d >= 50) assert.equal(scale[k], 0)
      }
      previous = scale
    }
  }
})
function checkShopRow(w, camera, steps, sites) {
  const atlas = new Set()
  let triangles = 0
  const advance = (minute) => {
    w.business.step(minute, 18)
    for (const update of steps) update(0, 0.016)
  }
  for (const { key, door, worker } of sites) {
    const i = start('https://local.test/?spot=' + key).i
    assert.equal(spotKey(i), key)
    const { x, z } = spots[i]
    camera.position.set(x, 1.61, z)
    advance(12 * 60)
    const group = w.scene.getObjectByName('shop/' + key)
    const shutter = w.scene.getObjectByName('shutter/' + key)
    assert.ok(Math.hypot(x - group.position.x, z - group.position.z) < 6, key)
    assert.ok(!w.clear(group.position.x, group.position.z), key)
    assert.equal(group.children.filter((m) => m.visible).length, 4, key)
    for (const m of group.children) {
      assert.ok(m.geometry.index.count > 0)
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
      triangles += m.geometry.index.count / 3
    }
    atlas.add(group.children[0].material.map)
    assert.equal(shutter.material.map, group.children[0].material.map)
    assert.equal(shutter.userData.coverage, 0, key)
    assert.deepEqual(
      workers.find(([k]) => k === key),
      [key, ...worker],
    )
    const walk = shiftWalk(key, group, worker[0], worker[1], w, () => true)
    const exit = walk(0.408, false, 1, 0.016).pos
    assert.ok(w.clear(exit.x, exit.z, 0.36), key)
    assert.ok(Math.abs(group.worldToLocal(exit.clone()).x - door) < 0.01, key)
    // Even if the exit is in view for the whole shift, the worker must be
    // able to follow the pavement in either direction and return to the door.
    const threshold = exit.clone()
    let last = threshold
    for (let j = 0; j < 100; j++) {
      const p = Math.max(0.408 - j / 240, 0)
      const { pos, alpha } = walk(p, false, j / 20, 0.05)
      assert.equal(alpha, 1, key)
      assert.ok(w.clear(pos.x, pos.z, 0.28), key)
      assert.ok(pos.distanceTo(last) < 0.12, key)
      last = pos.clone()
    }
    assert.ok(threshold.distanceTo(last) > 2, key)
    for (let j = 0; j < 100; j++) {
      const p = Math.max(0.408 - (99 - j) / 240, 0)
      const { pos, alpha } = walk(p, true, j / 20, 0.05)
      assert.equal(alpha, 1, key)
      assert.ok(pos.distanceTo(last) < 0.12, key)
      last = pos.clone()
    }
    assert.ok(threshold.distanceTo(last) < 0.01, key)
    advance(23 * 60 + 15)
    assert.equal(shutter.userData.coverage, ['tsukemen', 'tantan'].includes(key) ? 0 : 1, key)
    advance(3 * 60)
    assert.equal(shutter.userData.coverage, 1, key)
  }
  assert.equal(atlas.size, 1)
  assert.equal([...atlas][0].image.width, w.mobile ? 1024 : 2048)
  return triangles
}
test('エソラの点灯は豆乳専科、鮮芋仙、サロン・服飾の順。消灯は漸進する', () => {
  assert.equal(esolaLight('soya', 480), 1)
  assert.ok(esolaLight('meet', 480) < 0.2)
  assert.equal(esolaLight('meet', 600), 1)
  for (const room of ['salon', 'clothing']) {
    assert.ok(esolaLight(room, 600) < 0.2)
    assert.equal(esolaLight(room, 630), 1)
    assert.equal(esolaLight(room, 1265), 1)
    assert.ok(esolaLight(room, 1295) < 1 && esolaLight(room, 1295) > esolaLight(room, 1300))
  }
  assert.ok(esolaLight('soya', 1265) < 1 && esolaLight('soya', 1265) > esolaLight('soya', 1270))
})

function checkEsola(w) {
  // Collision follows the glass, the planter and the lower stair wall,
  // leaving the passage beneath the glass roof clear.
  assert.ok(!w.clear(39.9, 38))
  assert.ok(!w.clear(41.4, 46.12))
  for (let i = 0; i <= 50; i++)
    assert.ok(
      w.clear(shopDoor[0] + ((40.915 - shopDoor[0]) * i) / 50, 41.78 + (0.017 * i) / 50, 0.4),
    )
  w.scene.updateMatrixWorld(true)
  const fronts = w.scene.children.filter((x) => x.name === 'Esola / street')
  const mats = new Set()
  for (const group of fronts)
    group.traverse((o) => {
      if (o.isMesh && o.name.startsWith('Esola / ')) mats.add(o.material)
    })
  assert.equal(mats.size, 6)
  for (const name of ['soya', 'meet', 'salon', 'clothing', 'hall'])
    assert.ok(w.scene.getObjectByName('Esola / ' + name))
  for (const t of [0.17, 0.45, 0.81, 0.95]) {
    const x = 44.19 + t * (48.03 - 44.19),
      z = 52.09 + t * (51.7 - 52.09)
    for (const y of [4.1, 4.4, 4.7]) {
      const ray = new T.Raycaster(new T.Vector3(x, y, z + 1), new T.Vector3(0, 0, -1), 0, 1.01)
      assert.ok(ray.intersectObjects(fronts, true).length, 'エソラ南西角の庇と上階の間')
    }
  }
}
function checkRelocatedShops(w, city) {
  const origins = ['taiyaki', 'capsule'].map(
    (key) => w.scene.getObjectByName('shop/' + key).position,
  )
  assert.ok(origins[0].distanceTo(origins[1]) > 14)

  const asphalt = new Bounds()
  for (const { type, p } of city.roads) if (type.startsWith('車')) asphalt.polygon(p)
  // Four bays previously generated by the flat shop branch in v1.2.21.
  for (const [key, id, bay] of [
    ['cycles', '51ffeb23', 0],
    ['tantan', '51ffeb23', 1],
    ['taiyaki', 'c8b7bd1b', 0],
    ['capsule', 'c8b7bd1b', 2],
  ]) {
    const { edge, door, pavement } = southSites.find((s) => s.key === key)
    assert.deepEqual(edge, [id, id === '51ffeb23' ? -70.91 : -39.87, bay])
    const shop = w.scene.getObjectByName('shop/' + key)
    const { x, z, yaw } = spots.find((_, i) => spotKey(i) === key)
    const local = shop.worldToLocal(new T.Vector3(x, 0, z))
    assert.ok(local.z > 4 && Math.abs(local.x) < 0.02, key)
    assert.ok(Math.cos(yaw + shop.rotation.y) > 0.999, key)
    const exit = shop.localToWorld(new T.Vector3(door, 0, 1.12))
    // Walk from the fixed view to the door and along both staff routes.
    for (const [[a, b], [c, d]] of [
      [
        [x, z],
        [exit.x, exit.z],
      ],
      pavement,
    ]) {
      const steps = Math.ceil(Math.hypot(c - a, d - b) * 10)
      for (let i = 0; i <= steps; i++) {
        const u = a + ((c - a) * i) / steps
        const v = b + ((d - b) * i) / steps
        assert.ok(w.clear(u, v, 0.35) && asphalt.clear(u, v, 0.35), key)
      }
    }
    // Check the actual room against its parcel, including the oblique
    // corner behind the bike shop. Exterior trim stays on the street side.
    const lot = new Bounds()
    lot.polygon(city.buildings.find((b) => b.id.slice(5, 13) === id).p)
    const p = new T.Vector3()
    for (const mesh of shop.children) {
      const vertices = mesh.geometry.attributes.position
      for (let i = 0; i < vertices.count; i++) {
        if (vertices.getZ(i) > -0.15) continue
        p.fromBufferAttribute(vertices, i).applyMatrix4(shop.matrixWorld)
        assert.ok(!lot.clear(p.x, p.z, 0.001), key)
      }
    }
  }
}
test('実際の建物から34軒生成し、移設4店の歩道・外形、雨の在庫と10店の勤務を確認', (t) => {
  // Use the production geometry. Only canvas lettering is omitted in this test.
  const ctx = new Proxy(
    {
      createLinearGradient: () => ({ addColorStop() {} }),
      measureText: (s) => ({ width: s.length * 15 }),
    },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    delete globalThis.document
  })
  const city = JSON.parse(readFileSync('public/city.json', 'utf8'))
  let desktop = 0,
    northDesktop = 0,
    southDesktop = 0
  for (const mobile of [false, true]) {
    const steps = [],
      lights = []
    const w = Object.assign(new Bounds(), {
      mobile,
      scene: new T.Scene(),
      walker: new T.Vector3(),
      business: new BusinessDay(),
      gameApproach: [false, false],
      gamePlay: 0,
      tick: (f) => steps.push(f),
      light: (f) => lights.push(f),
    })
    const camera = new T.PerspectiveCamera()
    blocks(w, city, camera)
    checkEsola(w)
    // The paired bays come from each PLATEAU edge. Require an unbroken
    // retail frontage and a clear pavement even at the exact mid-point.
    for (const [l, r, a, b] of [
      ['tea', 'sushi', [43.17, -50.43], [43.52, -39.75]],
      ['izakaya', 'mart', [43.13, -39.43], [43.29, -24.66]],
    ]) {
      const pair = [l, r].map((key) => w.scene.getObjectByName('shop/' + key))
      const span = Math.hypot(b[0] - a[0], b[1] - a[1])
      for (const [i, shop] of pair.entries()) {
        assert.ok(Math.abs(shop.userData.frontageWidth - span / 2) < 0.00001)
        for (const sign of [-1, 1]) {
          const u = (i + (sign + 1) / 2) / 2
          const edge = shop.localToWorld(new T.Vector3((sign * span) / 4, 0, 0))
          assert.ok(
            Math.hypot(edge.x - (a[0] + (b[0] - a[0]) * u), edge.z - (a[1] + (b[1] - a[1]) * u)) <
              0.00001,
          )
        }
        assert.ok(!w.clear(shop.position.x, shop.position.z))
      }
      if (l === 'tea') {
        assert.equal(pair[0].position.y, pair[1].position.y)
        // The entrance straddles the cadastral seam. The last fixed panel
        // on the left must end underneath the jamb owned by the right half.
        const fixed = pair[0].children[1].geometry.attributes.position
        let glassEnd = -Infinity
        for (let j = 0; j < fixed.count; j++) {
          if (Math.abs(fixed.getZ(j) - 0.042) > 0.00001 || fixed.getY(j) > 2.5) continue
          const point = pair[0].localToWorld(new T.Vector3().fromBufferAttribute(fixed, j))
          glassEnd = Math.max(glassEnd, pair[1].worldToLocal(point).x)
        }
        assert.ok(Math.abs(glassEnd - (metroDoor - 1.057)) < 1e-5)
        const jamb = pair[1].children[0].geometry.attributes.position
        const join = []
        for (let j = 0; j < jamb.count; j++) {
          if (
            Math.abs(jamb.getY(j) - 2.3555) < 1e-5 &&
            Math.abs(jamb.getZ(j) - 0.1165) < 1e-5 &&
            jamb.getX(j) < metroDoor
          )
            join.push(jamb.getX(j))
        }
        assert.ok(Math.abs(Math.min(...join) - glassEnd) < 0.001)
        assert.ok(Math.max(...join) - glassEnd > 0.055)
      }
      for (let j = 0; j <= 60; j++) {
        const pt = pair[0].localToWorld(new T.Vector3(span * (j / 60 - 0.25), 0, 1.73))
        assert.ok(w.clear(pt.x, pt.z, 0.31), l + ' pavement ' + j)
      }
    }
    const street = w.scene.children.filter((m) => m.name.startsWith('shop/'))
    assert.deepEqual(
      street.map((o) => o.name.slice(5)).sort(),
      [
        ...shopKeys,
        ...laneNames,
        ...arcade,
        ...storefront.map(([k]) => k),
        ...northSites.map(({ key }) => key),
        ...southSites.map(({ key }) => key),
        'restaurant',
        'produce',
        'tea',
        'sushi',
        'soba',
      ].sort(),
    )
    assert.equal(w.scene.userData.frontage.models, 34)

    assert.ok(w.scene.getObjectByName('First Nishiike / 1F'))
    assert.equal(w.scene.userData.frontage.unassigned, 0)
    assert.equal(w.scene.userData.frontage.fronts, 23)
    assert.equal(w.scene.userData.frontage.addresses, 31)
    assert.equal(
      Object.values(w.scene.userData.services).reduce((a, b) => a + b, 0),
      78,
    )
    assert.equal(spots.length, 175)
    checkRelocatedShops(w, city)
    for (const p of spots.slice(59)) assert.ok(w.clear(p.x, p.z), p.name)
    const frame = (x) => {
      camera.position.set(x, 1.61, -29)
      for (const update of steps) update(0, 0.016)
    }
    frame(39)
    let triangles = 0
    for (const [index, slug] of shopKeys.entries()) {
      const place = spots[first + index],
        group = w.scene.getObjectByName('shop/' + slug)
      camera.position.z = place.z
      steps.forEach((f) => f(1, 0.016))
      assert.ok(w.clear(place.x, place.z), slug)
      assert.ok(w.move(place.x, place.z, 12, 0)[0] < group.position.x + 0.22)
      assert.equal(group.children.filter((m) => m.visible).length, 4)
      for (const mesh of group.children) triangles += mesh.geometry.index.count / 3
    }
    if (mobile) assert.ok(triangles < desktop)
    else desktop = triangles
    assert.ok(Math.abs(w.move(40, -38, 0, 19)[1] + 19) < 0.01)
    assert.equal(w.clear(42.47, -22.02), false)
    const goods = w.scene.getObjectByName('shop/mart').children[2].geometry
    for (const rainy of [false, true, false]) {
      lights.forEach((f) => f(true, rainy))
      assert.equal(goods.drawRange.count < goods.index.count, rainy)
    }
    frame(-79)
    for (const group of street) assert.equal(group.children.filter((m) => m.visible).length, 2)
    // Closing may be delayed by a person inside or crossing the threshold.
    const closeAt = (d) => {
      const [x, z] = front(gameDoor, d)
      w.walker.set(x, 0, z)
      w.business.step(0, 18)
      frame(x)
      return w.gameShutter
    }
    assert.equal(closeAt(-1), 0)
    assert.equal(closeAt(0.37), 0)
    const crack = closeAt(1)
    assert.ok(crack > 0 && crack < 0.01)
    for (let j = 0; j < 180; j++) closeAt(2)
    assert.equal(closeAt(0.37), 1)
    const north = checkShopRow(w, camera, steps, northSites)
    const south = checkShopRow(w, camera, steps, southSites)
    if (mobile) {
      assert.ok(north < northDesktop)
      assert.ok(south < southDesktop)
    } else {
      northDesktop = north
      southDesktop = south
    }
    t.diagnostic(
      (mobile ? 'Mobile' : 'PC') +
        ' 6店の最大三角形数 ' +
        triangles +
        ' 北の5店 ' +
        north +
        ' 移設4店と光映カメラ ' +
        south,
    )
  }
})
