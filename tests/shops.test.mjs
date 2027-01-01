import { BusinessDay } from '../src/daylight.ts'
import { front, gameDoor } from '../src/nishiike.ts'
import { lettering, storefront, waste } from '../src/shops/lettering.ts'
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
import { printFlight, sobaFlight, teppenFlight } from '../src/junctionAccess.ts'
import { laneNames } from '../src/shops/lane.ts'
import { shopKeys } from '../src/shops/street.ts'
import { collection } from '../src/shops/collection.ts'
import { StreetDetail } from '../src/streetDetail.ts'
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
function checkServiceLabels(w) {
  // Exercise the actual service LOD policy and fixture material. Labels
  // must be present even if all optional near-detail cells are unloaded.
  const shell = w.scene.getObjectByName('Service wall/fixtures')
  assert.equal(shell.material.map, lettering(w))
  const { position, uv } = shell.geometry.attributes
  const [x, y, width, height] = waste(2)
  const paper = []
  const rest = new Set()
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i) * 2048
    const v = (1 - uv.getY(i)) * 1024
    const key = [position.getX(i), position.getY(i), position.getZ(i)].join(',')
    if (x <= u && u <= x + width && y <= v && v <= y + height) paper.push(key)
    else rest.add(key)
  }
  assert.ok(paper.length && paper.length % 12 === 0)
  for (const key of paper) assert.ok(rest.has(key), 'シール頂点が常設の袋の折り目に接していない')
}

test('集積所の袋と事業系のシールは隙間なくつながり、折り目の全周に有効なUVを持つ', () => {
  for (const mobile of [false, true])
    for (const seed of [0, 1, 2]) {
      const bags = new StreetDetail(mobile, (_, size) => Math.max(...size) < 0.32)
      collection(bags, 0, seed)
      const uv = Float32Array.from(bags.uv)
      const vertex = (i) => bags.position.slice(3 * i, 3 * i + 3).join(',')
      const directed = new Set()
      const [x, y, width, height] = waste(2)
      let paper = 0
      for (let j = 0; j < bags.indices.length; j += 3) {
        const tri = bags.indices.slice(j, j + 3)
        const [a, b, c] = tri.map((k) => 2 * k)
        const du = (uv[b] - uv[a]) * (uv[c + 1] - uv[a + 1])
        const dv = (uv[c] - uv[a]) * (uv[b + 1] - uv[a + 1])
        assert.ok(Math.abs(du - dv) > 1e-10, `bag ${seed} face ${j / 3}`)
        const printed = [a, b, c].filter((k) => {
          const u = 2048 * uv[k]
          const v = 1024 * (1 - uv[k + 1])
          return x <= u && u <= x + width && y <= v && v <= y + height
        })
        assert.ok(!printed.length || printed.length === 3)
        if (printed.length) {
          assert.ok(du > dv, 'シールの印刷が左右反転していない')
          paper++
        }
        // Join seams by actual position, not the distinct UV vertex ids.
        for (let k = 0; k < 3; k++) {
          const key = [vertex(tri[k]), vertex(tri[(k + 1) % 3])].join('|')
          assert.ok(!directed.has(key))
          directed.add(key)
        }
      }
      assert.equal(paper, 8)
      for (const edge of directed) assert.ok(directed.has(edge.split('|').reverse().join('|')))
    }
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
    assert.equal(shutter.userData.coverage, key === 'tsukemen' ? 0 : 1, key)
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
    assert.ok(w.clear(shopDoor[0] + ((40.915 - shopDoor[0]) * i) / 50, 41.78 + (0.017 * i) / 50, 0.4))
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
  // The two fictional tenants have been retired. Both old links still
  // arrive on the pavement outside the actual West Center Building.
  const sites = ['taiyaki', 'capsule'].map((id) => {
    assert.equal(w.scene.getObjectByName('shop/' + id), undefined)
    return spots.find((_, i) => spotKey(i) === id)
  })
  assert.ok(Math.hypot(sites[0].x - sites[1].x, sites[0].z - sites[1].z) > 9)
  const asphalt = new Bounds()
  for (const { type, p } of city.roads) if (type.startsWith('車')) asphalt.polygon(p)
  // The public entrances replace the bicycle and noodle shops. Keep the
  // old links accessible and check the west approach to the revolving door.
  const [west, park] = ['cycles', 'tantan'].map((key) => {
    assert.equal(w.scene.getObjectByName('shop/' + key), undefined)
    const pos = spots.find((_, i) => spotKey(i) === key)
    assert.ok(w.clear(pos.x, pos.z, 0.38) && asphalt.clear(pos.x, pos.z, 0.38), key)
    return pos
  })
  assert.ok(Math.hypot(west.x - park.x, west.z - park.z) > 38)
  for (let j = 0; j < 31; j++) {
    const x = west.x + Math.sin(west.yaw) * j * 0.1,
      z = west.z - Math.cos(west.yaw) * j * 0.1
    assert.ok(w.clear(x, z, 0.35) && asphalt.clear(x, z, 0.35), '都税事務所 ' + j)
  }
  assert.ok(!w.clear(-70.95, -86.68, 0.35))
}
test('実際の建物から28軒生成し、都税事務所の接近・旧リンク、雨の在庫と9店の勤務を確認', (t) => {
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
    checkServiceLabels(w)
    // Constant UVs on even one eave can form opaque black stripes with
    // anisotropic filtering, especially when looking up from a corner.
    // The test world has no distance manager. All deferred returns are
    // built into the near and far shells by edge(), so include both.
    let horizontal = 0
    for (const m of w.scene.children) {
      if (!m.name.startsWith('西池袋・')) continue
      const {
        index,
        attributes: { position: p, uv },
      } = m.geometry
      for (let i = 0; i < index.count; i += 3) {
        const a = index.getX(i),
          b = index.getX(i + 1),
          c = index.getX(i + 2)
        if (p.getY(a) !== p.getY(b) || p.getY(a) !== p.getY(c)) continue
        const area =
          (p.getX(b) - p.getX(a)) * (p.getZ(c) - p.getZ(a)) -
          (p.getX(c) - p.getX(a)) * (p.getZ(b) - p.getZ(a))
        if (Math.abs(area) < 1e-6) continue
        const du = (uv.getX(b) - uv.getX(a)) * (uv.getY(c) - uv.getY(a))
        const dv = (uv.getX(c) - uv.getX(a)) * (uv.getY(b) - uv.getY(a))
        assert.ok(
          Number.isFinite(du - dv) && Math.abs(du - dv) > 1e-16,
          '庇・屋上のUV ' + m.name + ' ' + i,
        )
        for (const k of [a, b, c]) {
          const u = uv.getX(k) * 2048
          const v = (1 - uv.getY(k)) * 2048
          assert.ok(
            u >= 1994 && u <= 2002 && v >= 2024 && v <= 2032,
            '無地タイルの内側に収める ' + [u, v],
          )
        }
        horizontal++
      }
    }
    assert.ok(horizontal > 0)
    // The pavement shader removes a rectangle inside each blocked lot.
    // Its threshold, far landing and edges must remain inaccessible, even
    // when walking into the door with a large single frame displacement.
    for (const [flight, apron] of [
      [sobaFlight, 1.321],
      [printFlight, 2.384],
      [teppenFlight, 1.094],
    ]) {
      for (const side of [-0.47, 0, 0.47]) {
        const u = side * flight.width
        // Teppen is visible from the alley, beyond the north walking limit.
        const start = flight === teppenFlight ? [35.993, -145.935] : flight.at(u, -apron - 1.04)
        assert.ok(w.clear(...start), flight.code + ' pavement ' + side)
        for (const depth of [0, 0.05, flight.run * 0.5, flight.run - 0.005]) {
          assert.ok(!w.clear(...flight.at(u, depth), 0.01), flight.code + ' ' + [u, depth])
        }
        const end = flight.at(u, flight.run)
        const pos = w.move(...start, end[0] - start[0], end[1] - start[1])
        assert.ok(flight.local(...pos)[1] <= -apron, flight.code + ' collision ' + side)
      }
    }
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
    assert.equal(w.scene.userData.frontage.models, 28)

    assert.ok(w.scene.getObjectByName('First Nishiike / 1F'))
    assert.equal(w.scene.userData.frontage.unassigned, 0)
    assert.equal(w.scene.userData.frontage.fronts, 52)
    assert.equal(w.scene.userData.frontage.addresses, 73)
    assert.equal(
      Object.values(w.scene.userData.services).reduce((a, b) => a + b, 0),
      // All three former service panels on the 21.10 m northern face of
      // ef883f98 are part of the two retail frontages (separate south edge).
      // The four alley frontages replace eight generic service panels.
      // Oura's western return now has its own ticket machine and entrance.
      // Goko replaces the three bays behind stop 91 and one around
      // the corner. The two fitted shops farther up the lane remain.
      // 39 Building replaces both service panels: restaurant and B1 return.
      43,
    )
    assert.equal(spots.length, 188)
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
        ' 光映カメラ ' +
        south,
    )
  }
})
