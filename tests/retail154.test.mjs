import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { World } from '../src/world.ts'
import { Bounds } from '../src/bounds.ts'
import { spots, spotKey } from '../src/shots.ts'
import { network } from '../src/traffic/network.ts'
import { placeLink, readPose } from '../src/placeLink.ts'
import {
  retailFronts,
  retailViews,
  ranges,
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
import { gameInterior } from '../src/shops/gameInterior.ts'
import { capsuleIsland } from '../src/shops/capsules.ts'
import { stockList, offer, sleeve, price } from '../src/shops/packaging.ts'
import { metroMarket, metroDoor } from '../src/shops/metroMarket.ts'
import { elevation } from '../src/pavement.ts'

const city = JSON.parse(readFileSync('public/city.json', 'utf8'))
const street = new Bounds()
const roadway = new Bounds()
for (const { type, p } of city.roads) {
  if (type === '歩道部') street.polygon(p)
  if (type.startsWith('車道')) roadway.polygon(p)
}
test('店巡りは5業態×3距離。屋外の撮影位置は車道と車両の軌跡を外す', () => {
  assert.equal(retailFronts.length, 5)
  assert.equal(new Set(retailViews.map((v) => v.id)).size, 15)
  assert.equal(retailViews.length, 15)
  const points = []
  const tracks = new Set(network(false).cars.map((car) => car.track))
  for (const track of tracks)
    for (let d = 0; d < track.length; d += 0.1)
      points.push(track.spline.getPointAt(d / track.length))
  for (const stop of retailViews) {
    const { x, z } = stop.pose
    assert.equal(insideGame(x, z), stop.id === 'claw', stop.id)
    assert.ok(roadway.clear(x, z, 0.08), stop.id)
    // The counter is on the private strip just behind the public paving.
    if (!['claw', 'table'].includes(stop.id)) assert.ok(!street.clear(x, z, 0), stop.id)
    for (const p of points) assert.ok(Math.hypot(x - p.x, z - (p.z ?? p.y)) > 2.35, stop.id)
    assert.ok(
      spots.some((_, i) => spotKey(i) === stop.spot),
      stop.id,
    )
    let current = stop
    for (let i = 0; i < 5; i++) {
      const next = otherShop(current, 1)
      assert.equal(otherShop(next, -1), current)
      assert.equal(stop.range, next.range)
      current = next
    }
    assert.equal(current, stop)
    const menu = retailMenu(stop)
    assert.equal((menu.match(/data-retail=/g) || []).length, 15)
    assert.equal((menu.match(/aria-pressed="true"/g) || []).length, 1)
    assert.ok(menu.includes(stop.title + 'の' + ranges[stop.range]))
  }
  assert.ok(!retailMenu().includes('閉店中'))
  assert.ok(retailMenu(undefined, true).includes('閉店中'))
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
    for (const phone of [false, true]) {
      const pose = retailPose(stop, phone)
      assert.ok(pose.fov >= 16 && pose.fov <= 98)
      const values = { ...settings, spot: stop.spot, retail: stop.id, pose }
      const q = new URL(placeLink(base, values)).searchParams
      assert.equal(retailStop(q.get('retail')), stop)
      assert.equal(q.get('at'), '17:34')
      assert.ok(!q.has('here') && !q.has('irrelevant'))
      const turn = { ...pose, yaw: pose.yaw + 0.07, fov: pose.fov - 1 }
      const q2 = new URL(placeLink(base, { ...values, pose: turn })).searchParams
      const copy = readPose(q2.get('here'), () => true)
      for (const k of Object.keys(turn)) assert.ok(Math.abs(copy[k] - turn[k]) < 0.00001)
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
      assert.deepEqual(rig.phase.toArray(), [0.35, w.business.light('pharmacy'), 0.87, 0])
      // At the window even the pump heads must clear both the next
      // shelf and the lower light under the cap. Exclude the front prices
      // and the hanging signs in the back of the room.
      if (i !== 1) {
        const pos = g.children[3].geometry.attributes.position
        const top = Array(5).fill(0)
        for (let j = 0; j < pos.count; j++) {
          const z = pos.getZ(j),
            y = pos.getY(j)
          if (z < -0.39 || z > -0.133 || y < 0.274) continue
          const r = Math.floor((y - 0.274 + 0.0001) / 0.329)
          if (r >= top.length) continue
          top[r] = Math.max(top[r], y - 0.274 - r * 0.329)
        }
        for (const [row, h] of top.entries())
          assert.ok(h >= 0.14 && h < (row === 4 ? 0.233 : 0.272), [i, row, h].join(' / '))
      }
      count += validateGroup(g)
      detail.push(...g.children.slice(2))
    }
    assert.ok(count > 26000 && count < (mobile ? 40000 : 50000), String(count))
    assert.equal(detail.length, 5)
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
    for (const { rig } of bays) assert.equal(rig.phase.y, w.business.light('pharmacy'))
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
        assert.ok(
          Math.abs(p.x - gameDoor) <= 0.77 && Math.abs(p.z + 4.03) <= 1.465,
          JSON.stringify(p),
        )
      }
    }
    for (const sign of [-1, 1]) {
      for (let d = -1; d >= -7; d -= 0.1)
        assert.ok(w.clear(...front(gameDoor + 1.67 * sign, d), 0.33))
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
