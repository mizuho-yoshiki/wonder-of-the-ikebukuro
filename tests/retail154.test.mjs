import {
  outfitterLocal,
  outfitterCover,
  towerCanopy,
  annexCanopy,
  annexLocal,
} from '../src/shops/junctionSites.ts'
import { frontLayout } from '../src/shops/frontSites.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { World } from '../src/world.ts'
import { inCafe, inHall } from '../src/district.ts'
import { avenueStairs, stairBounds } from '../src/avenuePlan.ts'
import { Bounds } from '../src/bounds.ts'
import { spots, spotKey } from '../src/shots.ts'
import { network } from '../src/traffic/network.ts'
import { placeLink, readPose } from '../src/placeLink.ts'
import {
  retailFronts,
  retailViews,
  ranges,
  retailLabel,
  retailPose,
  retailStop,
  otherShop,
  retailMenu,
} from '../src/shops/retailViews.ts'
import {
  insideGame,
  gameDoor,
  aisles,
  rows,
  ox,
  oz,
  bearing,
  front,
  gameFixtures,
} from '../src/nishiike.ts'
import { Store, Batch, detailScale } from '../src/shops/mesh.ts'
import { pharmacyId, pharmacyEdge, drugstoreEdge, pharmacyShop } from '../src/shops/drugstore.ts'
import { west } from '../src/west.ts'
import {
  pharmacyCorners,
  pharmacyRear,
  drugCarts,
  shopPoint,
  pharmacyObstacles,
  atPharmacy,
  pharmacyStair,
} from '../src/shops/drugPlan.ts'
import { northFront } from '../src/northFront.ts'
import { gameInterior } from '../src/shops/gameInterior.ts'
import { capsuleIsland } from '../src/shops/capsules.ts'
import { stockList, offer, sleeve, price } from '../src/shops/packaging.ts'
import { metroMarket, metroDoor } from '../src/shops/metroMarket.ts'
import { elevation } from '../src/pavement.ts'

import { newFootways } from '../src/kanamePlan.ts'
const city = JSON.parse(readFileSync('public/city.json', 'utf8'))
const street = new Bounds()
const roadway = new Bounds()
for (const { type, p } of newFootways(city.roads)) {
  if (type === '歩道部') street.polygon(p)
  if (type.startsWith('車道')) roadway.polygon(p)
}
test('店巡りは68か所×3距離。広場・歩道・細街路を検査し、車両の軌跡を外す', () => {
  assert.equal(retailFronts.length, 68)
  assert.equal(new Set(retailViews.map((v) => v.id)).size, 204)
  assert.equal(retailViews.length, 204)
  const points = []
  const tracks = new Set(network(false).cars.map((car) => car.track))
  for (const track of tracks)
    for (let d = 0; d < track.length; d += 0.1) points.push(track.spline.getPointAt(d / track.length))
  for (const stop of retailViews) {
    const { x, z } = stop.pose
    assert.equal(insideGame(x, z), stop.id === 'claw', stop.id)
    // Several narrow lanes have no separate footway polygon. Limit these
    // exceptions to the named blocks and test the actual traffic below.
    const front = retailFronts[stop.store].views[0][0]
    if (['kogumaya', 'yakitori-lane'].includes(front)) {
      assert.ok(x > 41 && x < 66 && z > -143.26 && z < -137.79, stop.id)
    } else if (front === 'bento') {
      assert.ok(x > -16 && x < -10 && z > -103 && z < -97, stop.id)
    } else if (front === 'media') {
      assert.ok(x > 82 && x < 88 && z > 0.2 && z < 5.41, stop.id)
    } else if (front === 'family') {
      assert.ok(x > 79 && x < 89 && z > 19.62 && z < 24.45, stop.id)
    } else if (stop.id === 'reception') {
      assert.ok(x > -33.7 && x < -32 && z > -121 && z < -119 && roadway.clear(x, z, 0.09), stop.id)
    } else if (front === 'mimosa') {
      assert.ok(x > 55 && x < 59 && z > 3 && z < 7.4, stop.id)
    } else if (front === 'parlor' || front === 'tsukemen') {
      assert.ok(x > 34 && x < 39 && z > -129 && z < -122, stop.id)
    } else if (
      ['wok', 'skewers', 'charcoal', 'bakehouse', 'records', 'noodles', 'sakeya', 'soba'].includes(front)
    ) {
      assert.ok(x > 51 && x < 80 && z > -18.6 && z <= -14, stop.id)
    } else {
      assert.ok(roadway.clear(x, z, 0.08), stop.id)
      if (stop.spot === 'it-tower') {
        // The new forecourt extends inside the old construction plot.
        assert.ok(towerCanopy(x, z) || (x >= -98 && x <= -87 && z >= -148 && z <= -125), stop.id)
      } else if (stop.id === 'c1b-stairs') {
        // This public landing, like the tower, lies inside the new building.
        // Stop between the handrails, three steps back from the first riser.
        const [u, d] = annexLocal(x, z)
        assert.ok(annexCanopy(x, z) && u > 0.81 && u < 2.76 && d > 0.4 && d < 1.85, stop.id)
      } else if (front === 'it-office') {
        // West podium forecourt lies inside the former construction site.
        assert.ok(x > -160 && x < -154 && z < -155 && z > -166, stop.id)
      } else if (front === 'outdoor') {
        const [u, d] = outfitterLocal(x, z)
        assert.ok(u > 0.81 && u < 9.45, stop.id)
        if (stop.id === 'outdoor') assert.ok(!street.clear(x, z, 0))
        else assert.ok(outfitterCover(x, z) && d > 1 && d < 3, stop.id)
      } else if (stop.id === 'tantan') {
        // Looking over the curb from the north apron of Nishi-guchi Park.
        assert.ok(x >= -86 && x <= -63 && z >= -51 && z <= -38 && roadway.clear(x, z, 0.78), stop.id)
      } else if (stop.id === 'soymilk') {
        assert.ok(x > 42.2 && x < 43.09 && z > 44.35 && z < 46.16)
      } else if (front === 'terrace') {
        assert.equal(inCafe(x, z), stop.id !== 'terrace')
      } else if (front === 'brewery') {
        assert.equal(inHall(x, z), stop.id !== 'brewery')
      } else if (!['claw', 'table'].includes(stop.id)) assert.ok(!street.clear(x, z, 0), stop.id)
    }
    for (const p of points) assert.ok(Math.hypot(x - p.x, z - (p.z ?? p.y)) > 2.35, stop.id)
    assert.ok(
      spots.some((_, i) => spotKey(i) === stop.spot),
      stop.id,
    )
    let current = stop
    for (let i = 0; i < retailFronts.length; i++) {
      const next = otherShop(current, 1)
      assert.equal(otherShop(next, -1), current)
      assert.equal(stop.range, next.range)
      current = next
    }
    assert.equal(current, stop)
    const menu = retailMenu(stop)
    assert.equal((menu.match(/data-retail=/g) || []).length, 204)
    assert.equal((menu.match(/aria-pressed="true"/g) || []).length, 1)
    assert.ok(menu.includes(stop.title + 'の' + retailLabel(stop.store, stop.range)))
  }
  assert.ok(!retailMenu().includes('閉店中'))
  assert.ok(retailMenu(undefined, true).includes('閉店中'))
})
test('要町通りの地下の飲食店と地上の薬店・石材店を表示と読み上げで区別する', () => {
  for (const [id, title, label] of [
    ['seims', 'セイムスとてけてけ', '全景'],
    ['teke', 'セイムスとてけてけ', '地下口'],
    ['seims-case', 'セイムスとてけてけ', '陳列'],
    ['memorial', '須藤石材', '玄関'],
    ['showstone', '須藤石材', '見本'],
  ]) {
    const stop = retailStop(id)
    assert.equal(stop.title, title)
    assert.equal(retailLabel(stop.store, stop.range), label)
    assert.ok(retailMenu(stop).includes(`aria-label="${title}の${label}" data-retail="${id}"`))
  }
})
test('セイムスの陳列は縦横とも店頭の一対の棚を向き、搬入箱を中心にしない', () => {
  const stop = retailStop('seims-case')
  // Use the same street geometry as the Blender export. Vercel omits workbench/.
  const wics = frontLayout(city.buildings).sites.find((site) => site.name === 'wics')
  assert.ok(wics)
  const { l, r, width } = wics.faces[0]
  const [dx, dz] = r.map((p, i) => (p - l[i]) / width)
  for (const phone of [true, false]) {
    const { x, z, yaw, fov } = retailPose(stop, phone)
    const half = Math.atan((phone ? 390 / 844 : 1008 / 630) * Math.tan((fov * Math.PI) / 360))
    // First two pavement displays in workbench/fronts/gosaro_wics.py, section W04.
    for (const [u, d] of [
      [8.846, 0.342],
      [10.017, 0.417],
    ]) {
      const heading = Math.atan2(l[0] + u * dx + d * dz - x, z - (l[1] + u * dz - d * dx))
      assert.ok(Math.abs(heading - yaw) < half)
    }
  }
})
test('3距離の共有は縦横で再構図し、歩いた時だけ実座標を残す', () => {
  const base = 'https://game.invalid/?irrelevant=data#no'
  const settings = {
    sky: 'dusk',
    season: 'autumn',
    minute: 1054,
    people: false,
    third: false,
    detail: true,
  }
  for (const stop of retailViews) {
    for (const aspect of [0.5, 1, 1.6]) {
      const pose = retailPose(stop, aspect < 1, aspect)
      assert.ok(pose.fov >= 16 && pose.fov <= 98)
      const values = { ...settings, spot: stop.spot, retail: stop.id, pose, aspect }
      if (aspect === 1.6 && ['spice', 'iced'].includes(stop.id)) {
        const zoomed = { ...pose, fov: retailPose(stop, false, 1).fov }
        const custom = new URL(placeLink(base, { ...values, pose: zoomed })).searchParams
        assert.equal(readPose(custom.get('here'), () => true).fov, zoomed.fov)
      }
      const q = new URL(placeLink(base, values)).searchParams
      assert.equal(retailStop(q.get('retail')), stop)
      assert.equal(q.get('at'), '17:34')
      assert.ok(!q.has('here') && !q.has('irrelevant'))
      const turn = { ...pose, yaw: pose.yaw + 0.07, fov: pose.fov - 1 }
      const q2 = new URL(placeLink(base, { ...values, pose: turn })).searchParams
      const copy = readPose(q2.get('here'), () => true)
      for (const k of Object.keys(turn)) {
        // The first view of the sake shop turns across the ±π seam.
        const d = copy[k] - turn[k]
        assert.ok(Math.abs(k === 'yaw' ? Math.atan2(Math.sin(d), Math.cos(d)) : d) < 0.00001, stop.id)
      }
      for (const change of [{ retail: '<unknown>' }, { spot: 'park' }])
        assert.equal(
          new URL(placeLink(base, { ...values, ...change })).searchParams.has('retail'),
          false,
        )
    }
  }
})
test('商品・値札と販促カードは共用の印刷面で重ならない', () => {
  assert.equal(stockList.length, 36)
  const labels = [
    ...stockList.flatMap((_, i) => [sleeve(i), price(i)]),
    ...Array.from({ length: 8 }, (_, i) => offer(i)),
  ]
  for (const [i, [x, y, w, h]] of labels.entries()) {
    assert.ok(x >= 0 && y >= 0 && x + w <= 2048 && y + h <= 1024)
    for (const [u, v, a, b] of labels.slice(0, i))
      assert.ok(x + w <= u || u + a <= x || y + h <= v || v + b <= y)
  }
})

function validateGroup(g) {
  let count = 0
  g.traverse((obj) => {
    if (!obj.isMesh) return
    const geo = obj.geometry
    for (const a of Object.values(geo.attributes)) assert.ok(a.array.every(Number.isFinite))
    assert.ok(geo.index.count > 0)
    assert.ok(geo.index.array.every((i) => i < geo.attributes.position.count))
    count += geo.index.count / 3
  })
  return count
}
function usage(groups) {
  const buffers = new Set()
  let meshes = 0
  for (const g of groups)
    g.traverse((m) => {
      if (!m.isMesh || !m.geometry.index) return
      meshes++
      for (const a of [m.geometry.index, ...Object.values(m.geometry.attributes)])
        buffers.add(a.array.buffer)
    })
  return { meshes, bytes: [...buffers].reduce((a, b) => a + b.byteLength, 0) }
}
function move(w, x, z) {
  w.walker.set(x, 1.72, z)
  w.detail.update(x, z)
  w.frame(1, 0.02)
}
test('駅北側の薬局は実区画の表3面だけを置き換える。角、照明、細部の再読込を確認', (t) => {
  const { p } = city.buildings.find((b) => b.id.slice(5, 13) === pharmacyId)
  // Compare the three frontage datums and the rear return to the PLATEAU lot.
  // The front uses the west exit survey's 0.1 m grid, before the canopy offset.
  for (const [u, d] of pharmacyCorners) {
    const [x, z] = west(u, d)
    assert.ok(p.some(([a, b]) => Math.hypot(a - x, b - z) < 0.05))
  }
  for (const [x, z] of pharmacyRear) assert.ok(p.some(([a, b]) => a === x && b === z))
  assert.equal(p.filter((a, i) => drugstoreEdge(a, p[(i + 1) % p.length])).length, 3)
  for (const mobile of [false, true]) {
    const w = new World(mobile)
    const bays = pharmacyShop(w, new T.Texture())
    assert.equal(bays.length, 3)
    const { x, z } = retailStop('cosme').pose
    w.business.step(1054, 0)
    w.illumination = 0.35
    w.wetness = 0.87
    move(w, x, z)
    let joint
    let count = 0
    const detail = []
    for (const [i, { g, rig }] of bays.entries()) {
      const { width } = pharmacyEdge(i)
      if (joint) assert.ok(joint.distanceTo(g.localToWorld(new T.Vector3(width / 2, 0, 0))) < 1e-5)
      joint = g.localToWorld(new T.Vector3(-width / 2, 0, 0))
      assert.deepEqual(rig.phase.toArray(), [0.35, w.business.light('matsukiyo'), 0.87, 0])
      // No transparent pane is needed, even at the corner. Verify the solid
      // heads of the pumps on each cart, clear of the next board and rail.
      assert.equal(g.children.length, 3)
      assert.ok(g.children.every((m) => !m.material.transparent))
      for (const sign of [-1, 1]) {
        const [x, z] = shopPoint((sign * width) / 2, 0.45, i)
        const front = bays[0].g.position
        assert.equal(detailScale(Math.hypot(x - front.x, z - front.z), mobile, 2), 1)
      }
      if (i === 0) {
        const pos = g.children[2].geometry.attributes.position
        for (const [id, [cx, cw, h]] of drugCarts.entries()) {
          const top = 0.267 + (2 * (h - 0.267 - 0.551)) / (4 + (id % 2))
          let high = 0
          for (let j = 0; j < pos.count; j++) {
            const y = pos.getY(j) - top
            if (
              Math.abs(pos.getX(j) - cx) > cw * 0.5 - 0.035 ||
              pos.getZ(j) < -0.26 ||
              pos.getZ(j) > -0.11 ||
              y > 0.29
            )
              continue
            high = Math.max(y, high)
          }
          assert.ok(high > 0.21 && high < 0.29 - 0.049, [id, high].join(' / '))
        }
      }
      count += validateGroup(g)
      detail.push(...g.children.slice(1))
    }
    assert.ok(count > 26000 && count < (mobile ? 40000 : 50000), String(count))
    assert.equal(detail.length, 6)
    const full = usage(bays.map((b) => b.g))
    t.diagnostic(JSON.stringify({ shop: 'matsukiyo', mobile, triangles: count, ...full }))
    move(w, 0, 0)
    assert.ok(detail.every((m) => !m.geometry.index && !m.visible))
    const far = usage(bays.map((b) => b.g))
    assert.ok(far.bytes < full.bytes && far.meshes === full.meshes - detail.length)
    w.business.step(190, 0)
    move(w, x, z)
    assert.equal(
      bays.reduce((n, b) => n + validateGroup(b.g), 0),
      count,
    )
    for (const { rig } of bays) assert.equal(rig.phase.y, w.business.light('matsukiyo'))
  }
})
test('薬店の敷地と店頭の境界は地物の丸め、始点、向きに左右されない', () => {
  const { p } = city.buildings.find((b) => b.id.slice(5, 13) === pharmacyId)
  for (let start = 0; start < p.length; start++) {
    const outline = [...p.slice(start), ...p.slice(0, start)].map(([x, z]) => [x + 0.004, z - 0.005])
    for (const ring of [outline, outline.slice().reverse()]) {
      assert.equal(ring.filter((a, j) => drugstoreEdge(a, ring[(j + 1) % ring.length])).length, 3)
      const w = new Bounds()
      w.polygon(ring)
      pharmacyObstacles(w)
      for (const u of [-2.492, -0.299, 2.099]) {
        assert.ok(w.clear(...shopPoint(u, 0.37)))
        for (let v = -0.04; v > -4.58; v -= 0.052) assert.ok(!w.clear(...shopPoint(u, v), 0.01))
        const copy = [...shopPoint(u, -1.48), 0, 0, 55].join(',')
        assert.equal(
          readPose(copy, (x, z) => w.clear(x, z)),
          undefined,
        )
      }
    }
  }
})
test('マツキヨは3面の全幅で立ち止まる。正面の歩道と庇は維持する', () => {
  const w = new World(false)
  const { p } = city.buildings.find((b) => b.id.slice(5, 13) === pharmacyId)
  w.polygon(p)
  northFront(new Batch(0, false), w, city.buildings)
  for (const i of [0, 1, 2]) {
    const { width } = pharmacyEdge(i)
    for (let k = 0; k <= 120; k++) {
      const u = width * (k / 120 - 0.5)
      assert.ok(!w.clear(...shopPoint(u, 0, i), 0.01))
      assert.ok(!w.clear(...shopPoint(u, -0.34, i)))
      if (!i) {
        assert.ok(w.clear(...shopPoint(u, 0.445), 0.36), String(u))
        assert.ok(atPharmacy(...shopPoint(u * 0.99, 0.36), 0.402))
        assert.ok(!atPharmacy(...shopPoint(u, 0.6), 0.402))
      }
    }
  }
  for (const i of [0, 1]) {
    const edge = pharmacyEdge(i)
    const [x, z] = shopPoint(-edge.width / 2, 0, i)
    const yaw = (edge.yaw + pharmacyEdge(i + 1).yaw) / 2
    const mid = (d) => [x + Math.sin(yaw) * d, z + Math.cos(yaw) * d]
    assert.ok(atPharmacy(...mid(0.36), 0.402))
    assert.ok(!atPharmacy(...mid(0.49), 0.402))
    assert.ok(atPharmacy(...mid(1.41)))
  }
  for (const u of [-2.492, -0.299, 2.099]) {
    for (const a of [-0.78, -0.38, 0, 0.38, 0.78]) {
      const [x, z] = shopPoint(u - Math.tan(a), 1)
      const [x1, z1] = shopPoint(u + Math.tan(a), -1)
      assert.ok(w.clear(x, z))
      const pt = w.move(x, z, x1 - x, z1 - z)
      assert.ok(w.clear(...pt))
      assert.ok(atPharmacy(...pt, 0.435), String(pt))
    }
  }
})

// Inspect actual triangles in all three local frames, including the shelves
// behind the bevel. The building is intentionally solid to the player, so
// collision checks alone cannot tell whether a rack seals the staircase.
for (const mobile of [false, true])
  test((mobile ? '軽量' : '通常') + '　3列とも棚と階段前で行き止まりにならない', () => {
    const w = new World(mobile)
    const bays = pharmacyShop(w, new T.Texture())
    move(w, ...shopPoint(0, 0.88))
    bays[0].g.updateMatrixWorld()
    const toLocal = bays[0].g.matrixWorld.clone().invert()
    const clear = (l, r, near, far) =>
      new T.Box3(new T.Vector3(l, 0.105, -far), new T.Vector3(r, 2.005, -near))
    const { front, foot, width } = pharmacyStair
    const paths = [
      clear(-2.98, -2.0, 0, 4.69),
      clear(-0.98, 0.36, 0, 4.69),
      clear(1.43, 2.78, 0, 4.69),
      clear(-3.86, 3.86, 0.7, 2.03),
      clear(-3.86, 3.98, 4.065, front - 0.088),
      clear(foot + 0.04, 4.04, 4.1, front + width - 0.06),
    ]
    const { steps, rise, tread } = pharmacyStair
    // The body of the stairs is solid. Sweep 2.1 m of headroom above
    // every tread, spanning the space between the handrails.
    for (let step = 1; step <= steps + 1; step++) {
      const x = foot - step * tread,
        y = 0.061 + Math.min(step, steps) * rise
      const l = step > steps ? foot - steps * tread - 1.31 : x + 0.025
      paths.push(
        new T.Box3(
          new T.Vector3(l, y + 0.01, -front - width + 0.15),
          new T.Vector3(x + tread - 0.025, y + 2.11, -front - 0.07),
        ),
      )
    }
    const t = new T.Triangle()
    for (const { g } of bays) {
      g.updateMatrixWorld()
      const transform = toLocal.clone().multiply(g.matrixWorld)
      for (const m of g.children) {
        const p = m.geometry.attributes.position,
          ix = m.geometry.index.array
        for (let i = 0; i < ix.length; i += 3) {
          t.a.fromBufferAttribute(p, ix[i]).applyMatrix4(transform)
          t.b.fromBufferAttribute(p, ix[i + 1]).applyMatrix4(transform)
          t.c.fromBufferAttribute(p, ix[i + 2]).applyMatrix4(transform)
          for (const space of paths)
            if (space.intersectsTriangle(t)) assert.fail(g.name + ' ' + JSON.stringify({ space, t }))
        }
      }
    }
  })
const art = {
  tex: new T.Texture(),
  directory: [0, 0, 100, 100],
  ribbon: Array(25).fill([0, 0, 100, 24]),
  poster: Array(4).fill([0, 0, 100, 24]),
}
test('景品棚の昇降はレールとつながり、横移動の間は降下しない。閉店と遠距離で非表示', (t) => {
  for (const mobile of [false, true]) {
    const w = new World(mobile),
      g = new T.Group()
    g.position.set(ox, 0.232, oz)
    g.rotation.y = bearing
    const step = gameInterior(w, new Batch(0, mobile), art, g)
    const head = g.getObjectByName('prize/claw'),
      rod = g.getObjectByName('prize/shaft'),
      cases = g.getObjectByName('prize/showcases')
    move(w, ox, oz)
    head.geometry.computeBoundingBox()
    const bounds = head.geometry.boundingBox
    for (let i = 0; i <= 140; i++) {
      step(i * 0.05, 1)
      assert.ok(Math.abs(rod.scale.y + head.position.y - 1.966) < 1e-5)
      assert.equal(rod.position.distanceTo(head.position), 0)
      // The near rail dips just in front of the ears, not on the
      // rear carriage. It returns to the right-hand pocket at rest.
      assert.ok(Math.abs(head.position.x - aisles[0] - 0.211) < 1e-6)
      if (i === 0 || i === 140) assert.ok(Math.abs(rows[1] - head.position.z - 0.447) < 1e-6)
      if (head.position.y < 1.8369) assert.ok(Math.abs(head.position.z - rows[1]) < 1e-6)
      assert.ok(head.position.y + bounds.min.y >= 1.3)
      assert.ok(head.position.y + bounds.max.y < 1.966)
      for (const p of [bounds.min, bounds.max]) {
        assert.ok(Math.abs(head.position.z + p.z - rows[1]) < 0.76)
        assert.ok(Math.abs(head.position.x + p.x - aisles[0]) < 0.56)
      }
    }
    const count = validateGroup(g)
    const full = usage([g])
    t.diagnostic(JSON.stringify({ shop: 'taito', mobile, triangles: count, ...full }))
    assert.ok(count > 60000 && count < (mobile ? 80000 : 110000), String(count))
    const [goods, small] = cases.children.slice(2)
    const distance = mobile ? 42 : 50
    for (const [tier, limit] of [
      [1, distance],
      [2, distance / 2],
    ]) {
      assert.equal(detailScale(limit * 0.6, mobile, tier), 1)
      assert.ok(Math.abs(detailScale(limit * 0.83, mobile, tier) - 0.5) < 1e-6)
      assert.equal(detailScale(limit, mobile, tier), 0)
    }
    move(w, ox + distance * 0.65, oz)
    step(1, 1)
    assert.ok(goods.visible && !small.visible && head.visible)
    move(w, ox + 71, oz)
    step(1, 1)
    assert.ok(!head.visible && !rod.visible)
    assert.ok(!goods.geometry.index && !small.geometry.index)
    const far = usage([g])
    assert.ok(far.bytes < full.bytes && far.meshes === full.meshes - 2)
    move(w, ox, oz)
    w.gameShutter = 1
    step(1, 0)
    assert.ok(!cases.visible && !head.visible && !rod.visible)
    w.gameShutter = 0
    step(1, 1)
    assert.equal(validateGroup(g), count)
  }
})
test('カプセル売場は当たり判定の内側に収まり、左右の通路に出ない', () => {
  for (const mobile of [false, true]) {
    const w = new World(mobile),
      s = new Store(w, new T.Vector3(), 0, 8.4, 37)
    gameFixtures(w)
    for (const [i, u] of aisles.entries())
      assert.ok(!w.clear(...front(u + (i ? -1 : 1) * 0.767, rows[1]), 0.001))
    capsuleIsland(s, art)
    for (const b of [s.base, s.panes, s.goods, s.small]) {
      const geo = b.geometry()
      geo.computeBoundingBox()
      for (const p of [geo.boundingBox.min, geo.boundingBox.max]) {
        assert.ok(Math.abs(p.x - gameDoor) <= 0.77 && Math.abs(p.z + 4.03) <= 1.465, JSON.stringify(p))
      }
    }
    for (const sign of [-1, 1]) {
      for (let d = -1; d >= -7; d -= 0.1) assert.ok(w.clear(...front(gameDoor + 1.67 * sign, d), 0.33))
    }
  }
})
test('豊島会館は歩道勾配に沿って敷居を納め、入口・点字列を空けて旗と荷台を避ける', () => {
  const a = [43.17, -50.43],
    b = [43.52, -39.75],
    joint = a.map((x, i) => (x + b[i]) / 2)
  const yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]),
    width = Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.5
  for (const mobile of [false, true]) {
    const w = new World(mobile)
    for (const entry of [false, true]) {
      const p = entry ? b : a,
        center = new T.Vector3((p[0] + joint[0]) / 2, elevation(...joint), (p[1] + joint[1]) / 2)
      const s = new Store(w, center, yaw, width, entry ? 921 : 324)
      metroMarket(s, entry)
      const at = (u, d) => [
        center.x + u * Math.cos(yaw) + d * Math.sin(yaw),
        center.z - u * Math.sin(yaw) + d * Math.cos(yaw),
      ]
      const g = s.base.geometry()
      const pos = g.attributes.position
      const frontDepth = entry ? 0.961 : 0.706
      const lip = new Set()
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i),
          y = pos.getY(i),
          d = pos.getZ(i)
        if (Math.abs(d - frontDepth) > 1e-5 || g.attributes.normal.getY(i) < 0.95) continue
        const abovePavement = y + center.y - elevation(...at(u, d))
        assert.ok(abovePavement >= 0.0149 && abovePavement < 0.09, String(abovePavement))
        lip.add(u)
      }
      assert.equal(lip.size, 13)
      for (let x = -width / 2; x <= width / 2; x += 0.1) assert.ok(w.clear(...at(x, 1.73), 0.32))
      if (entry) {
        for (let d = 2; d > 0.41; d -= 0.05) assert.ok(w.clear(...at(metroDoor, d), 0.28))
        for (const [u, d] of [
          [width / 2 - 0.226, 0.729],
          [width / 2 - 0.7, 0.8],
          [1.332, 0.45],
        ])
          assert.ok(!w.clear(...at(u, d), 0.07))
      }
    }
  }
})

test('駅北の店先は歩道から看板の両端と入口を縦横とも画面に収める', () => {
  const { sites } = frontLayout(city.buildings)
  const stairwells = new Bounds()
  for (const stair of avenueStairs) stairBounds(stairwells, stair)
  // Model-local extents including the projecting sign and the door sill.
  // See workbench/fronts/notoya.py (east return) and donut.py (main face).
  for (const [id, name, edge, ends, depth, top, door] of [
    ['spice', 'notoya', 1, [0.25, 8.35], 0.34, 3.89, 2.9065],
    ['iced', 'donut', 0, [1.37, 5.63], 0.23, 3.49, 3.3915],
  ]) {
    const { l, r, width } = sites.find((s) => s.name === name).faces[edge]
    const [a, b] = r.map((v, i) => (v - l[i]) / width)
    for (const aspect of [390 / 844, 360 / 800, 1, 1.2, 4 / 3, 920 / 560]) {
      const { x, z, yaw, pitch, fov } = retailPose(retailStop(id), aspect < 1, aspect)
      assert.ok(!street.clear(x, z, 0) && roadway.clear(x, z, 0.255), id)
      assert.ok(stairwells.clear(x, z, 0.255), id)
      const cam = new T.PerspectiveCamera(fov, aspect, 0.1, 200)
      cam.rotation.set(pitch, -yaw, 0, 'YXZ')
      cam.position.set(x, 1.61, z)
      cam.updateMatrixWorld()
      for (const [u, d, h] of [
        [ends[0], depth, top],
        [ends[1], depth, top],
        // The upper letters and crown of the doughnut shop also enter the tall frame.
        ...(aspect < 1 && name === 'donut'
          ? [
              [0.89, 0.21, 3.07],
              [2.26, 0.2, 6.43],
              [7.18, 0.2, 5.8],
            ]
          : []),
        [door, name === 'donut' ? -0.254 : -0.125, 0],
      ]) {
        const p = new T.Vector3(l[0] + a * u - b * d, h, l[1] + b * u + a * d).project(cam)
        assert.ok(Math.abs(p.x) < 0.97 && Math.abs(p.y) < 0.96 && p.z < 1, [id, aspect, p.x, p.y])
      }
    }
  }
})

test('閉店中の案内と店巡りのボタンが同じ視点を指す', () => {
  const menu = retailMenu(undefined, true)
  const stop = retailStop('claw')
  assert.equal(retailLabel(stop.store, 2), '筐体')
  assert.ok(menu.includes('タイトーステーションの筐体'))
  assert.ok(menu.includes('閉店中のため「筐体」は店先に移動します。'))
})
