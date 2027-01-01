import * as T from 'three'
import { cartography } from '../src/guide.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import city from '../public/city.json' with { type: 'json' }
import { Bounds, edgeDistance } from '../src/bounds.ts'
import {
  avenueStairs,
  stairBounds,
  cheek,
  stepRise,
  stepRun,
  sill,
  stationArms,
  stationVehicleHead,
  busArm,
  diagonal,
  avenueCrossings,
  avenueCut,
} from '../src/avenuePlan.ts'
import { avenueRows, ribs, warning, landingYaw, hopeTurns, tactile } from '../src/tactile.ts'
import { extraRoof } from '../src/shelterRoofs.ts'
import { network, signalPost, signal, crossings } from '../src/traffic/network.ts'
import { runs } from '../src/traffic/rails.ts'
import { hopeBounds, hopeFixture, hopePaving } from '../src/owlSites.ts'
import { retailPose, retailViews } from '../src/shops/retailViews.ts'
import { decorateHope } from '../src/owlWalk.ts'
import { avenueFlight } from '../src/avenue.ts'
import { Batch } from '../src/shops/mesh.ts'
import { elevation } from '../src/pavement.ts'
import { approachBounds } from '../src/approachLayout.ts'
import { crosswalks } from '../src/crosswalks.ts'

test('地図が新しい横断帯と階段の間口・現在地を区別する', () => {
  const map = cartography({ buildings: [], roads: [] })
  for (const gate of avenueStairs) {
    const html = map(...gate.outside, 0)
    assert.ok(html.includes('現在地　池袋駅　' + gate.code + '番出口前'))
    assert.ok(html.includes('>' + gate.code + '</text>'))
    for (const [[x, z], [u, v]] of avenueCrossings)
      assert.ok(html.includes('M' + x + ' ' + z + ' L' + u + ' ' + v + '"'))
  }
})

test('斜めの進入路でも対向する車体の四隅に余裕がある', () => {
  const gap = (a, b) => {
    const dx = a.p.x - b.p.x,
      dz = a.p.z - b.p.z
    const span = (c, u, v) =>
      (Math.abs(u * c.dir.x + v * c.dir.z) * c.l + Math.abs(u * c.dir.z - v * c.dir.x) * c.width) * 0.5
    const axis = (x, z) => Math.abs(dx * x + dz * z) - span(a, x, z) - span(b, x, z)
    return Math.max(
      axis(a.dir.x, a.dir.z),
      axis(-a.dir.z, a.dir.x),
      axis(b.dir.x, b.dir.z),
      axis(-b.dir.z, b.dir.x),
    )
  }
  for (const mobile of [false, true]) {
    const w = network(mobile)
    const through = w.cars.filter((c) => c.track.stops.some((s) => s.g.i === 3))
    const inLane = through.filter((c) => c.track === through[0].track)
    const outLane = through.filter((c) => c.track !== through[0].track)
    let meets = 0,
      closest = Infinity
    for (let i = 0; i < 3000; i++) {
      w.step(0.068)
      for (const a of inLane) {
        if (a.p.z < -111 || a.p.z > -69) continue
        for (const b of outLane)
          if (Math.abs(a.p.z - b.p.z) < 6 && Math.abs(a.p.x - b.p.x) < 6) {
            meets++
            closest = Math.min(closest, gap(a, b))
          }
      }
    }
    assert.ok(meets > 40 && closest > 0.2, [mobile, meets, closest].join(','))
  }
})

test('駅前の三方向の進入車だけに灯器を向け、左折して出た先に逆向きの赤を出さない', () => {
  for (const i of [3, 5, busArm, diagonal]) {
    const g = signal(i)
    const ends = [0, 1].filter((k) => stationVehicleHead(i, k))
    assert.equal(ends.length, i === diagonal ? 0 : 1)
    for (const k of ends) {
      const [x, z] = signalPost(g, k),
        sign = k === 0 ? 1 : -1
      const fx = -sign * g.dz,
        fz = sign * g.dx
      // The mast must face away from the middle of the junction. The
      // construction in signals.ts aligns the mast's +X with the crossing.
      assert.ok((55 - x) * fx + (-87 - z) * fz < -6, [i, k])
    }
  }
})
test('共有柱には上下2面の歩行者灯と車道側だけの車灯。両順序でも柱は1本', async () => {
  const original = globalThis.document
  const ctx = new Proxy(
    {
      createLinearGradient: () => ({ addColorStop() {} }),
      measureText: (s) => ({ width: 15 * s.length }),
    },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    const { install } = await import('../src/traffic/signals.ts')
    for (const order of [
      [3, busArm],
      [busArm, 3],
    ]) {
      const w = Object.assign(new Bounds(), {
        scene: new T.Scene(),
        mobile: order[0] === 3,
        tick() {},
        light() {},
      })
      for (const i of order) install(w, signal(i))()
      const [x, z] = signalPost(signal(3), 0)
      assert.equal(w.discs.filter((p) => p.x === x && p.z === z).length, 1)
      const both = w.scene.children.filter((p) => p.position.x === x && p.position.z === z)
      assert.equal(both.length, 2)
      const heads = both.flatMap((p) => p.children)
      assert.equal(heads.filter((p) => p.geometry.type === 'CircleGeometry').length, 3)
      const panels = heads
        .filter((p) => p.geometry.type === 'PlaneGeometry')
        .sort((a, b) => a.position.y - b.position.y)
      assert.equal(panels.length, 2)
      assert.ok(panels[1].position.y - panels[0].position.y > 0.778)
      assert.ok(panels[1].position.y + 0.389 < 4.576 - 0.23)
    }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
})

const road = new Bounds(),
  fixed = new Bounds(),
  barriers = new Bounds()
for (const { type, p } of city.roads) if (type.startsWith('車')) road.polygon(p)
for (const a of avenueStairs) {
  stairBounds(fixed, a)
  hopeBounds(barriers, a)
}
for (const i of crossings.keys())
  for (let side = 0; side < 2; side++) barriers.disc(...signalPost(signal(i), side), 0.129)
for (const [[x, z], [u, v]] of runs)
  barriers.box(
    (x + u) * 0.5,
    (z + v) * 0.5,
    Math.hypot(x - u, z - v) + 0.09,
    0.114,
    Math.atan2(z - v, u - x),
  )
approachBounds(barriers)
test('店巡りで12番裏のフクロウや階段際の灯具・電話に入らない', () => {
  const fixtures = new Bounds()
  for (const a of avenueStairs) {
    stairBounds(fixtures, a)
    hopeBounds(fixtures, a)
  }
  for (const view of retailViews) {
    for (const portrait of [false, true]) {
      const { x, z } = retailPose(view, portrait)
      assert.ok(fixtures.clear(x, z, 0.255), view.id)
    }
  }
})
for (const { head: a, tiles } of avenueRows) {
  test('池袋駅' + a.code + ' 地理データの短辺、上屋、段差、雨粒、足止めを同じ軸で確認', () => {
    const p = city.buildings.find((b) => b.id.slice(5, 13) === a.parcel).p
    assert.ok(avenueCut.includes(a.x.toFixed(4)))
    for (const q of p) {
      const [u, d] = a.local(...q)
      assert.ok(Math.abs(Math.abs(u) - a.width / 2) < 0.017)
      assert.ok(Math.min(Math.abs(d), Math.abs(d - a.run)) < 0.021)
    }
    assert.ok(extraRoof(...a.at(0, a.run / 2)))
    assert.ok(!extraRoof(...a.outside))
    assert.ok(edgeDistance(...a.outside) > 0.5, a.code)
    assert.equal(tiles[Math.floor(tiles.length / 2)], a.outside)
    for (const q of tiles) {
      assert.ok(warning.includes(q))
      assert.equal(landingYaw(q), a.yaw)
      assert.ok(
        road.clear(...q, 0.31) && fixed.clear(...q, 0.28) && barriers.clear(...q, 0.31),
        q.join(','),
      )
    }
    assert.ok(!fixed.clear(...a.at(0, sill)))
    for (let d = 0.26; d < a.run - 0.26; d += 0.16)
      for (const side of [-1, 1]) {
        const q = a.at(side * (a.width / 2 - 0.125), d)
        assert.ok(edgeDistance(...q) > 0.1 && barriers.clear(...q, 0.1), 'post ' + q)
      }
    for (const mobile of [false, true]) {
      const b = new Batch(0, mobile)
      const print = []
      const sign = b.sign.bind(b)
      b.sign = (...args) => {
        print.push(args)
        sign(...args)
      }
      avenueFlight(b, a, a.height - elevation(a.x, a.z))
      assert.equal(print.length, Number(a.code) < 10 ? 4 : 3)
      assert.ok(print.filter(([, x, y, z]) => y > 1.9 && z > -1).length === 2)
      const steps = new Set()
      for (let j = 0; j < b.position.length; j += 3) {
        const [x, y, z] = b.position.slice(j, j + 3)
        if (Math.abs(x) > a.width / 2 - cheek + 0.005 || y >= -0.101 || z < -a.run + 0.98) continue
        const i = Math.round(-y / stepRise)
        if (Math.abs(i * stepRise + y) < 1e-5 && Math.abs(-z - sill - i * stepRun) < 1e-5) steps.add(i)
      }
      for (let i = 1; i <= 18; i++) assert.ok(steps.has(i), 'missing tread ' + i)
    }
  })
}
test('10の角灯は車道側、11の電話と12のふくろうは南側の背面で歩道上に収まる', () => {
  for (const a of avenueStairs.slice(2)) {
    const f = hopeFixture(a)
    assert.equal(f.type, { 10: 'lamp', 11: 'phones', 12: 'owl' }[a.code])
    if (a.code === '10') assert.ok(f.x > 1 && f.d < 0 && a.c > 0)
    else assert.ok(f.d > a.run + f.l / 2 && a.c < 0)
    assert.ok(!barriers.clear(...a.at(f.x, f.d), 0.02))
    for (let i = -1; i <= 1; i += 0.25)
      for (let j = -1; j <= 1; j += 0.25) {
        const pos = a.at(f.x + i * f.w * 0.5, f.d + j * f.l * 0.5)
        assert.ok(road.clear(...pos, 0.035) && fixed.clear(...pos, 0.035), a.code + ' ' + pos)
      }
    for (const mobile of [false, true]) {
      const b = new Batch(0, mobile)
      decorateHope(b, a)
      assert.ok(b.position.length > 420)
      for (let j = 0; j < b.position.length; j += 3) {
        const [x, y, z] = b.position.slice(j, j + 3)
        assert.ok(Number.isFinite(x + y + z))
        if (y > 0.03 && y < 1.75)
          assert.ok(Math.abs(x - f.x) < f.w * 0.5 + 0.117 && Math.abs(z + f.d) < f.l * 0.5 + 0.117, [
            a.code,
            x,
            y,
            z,
          ])
      }
    }
  }
  const gate = avenueStairs[4]
  // Lock the boundary to the street side of the frontage.
  for (const q of [
    [0, -3],
    [5.82, 7.5],
    [4.34, -0.73],
    [0, -0.73],
  ])
    assert.ok(edgeDistance(...gate.at(...q)) > 0)
  for (const q of [
    [0, -3.41],
    [-2.36, 1.63],
    [7, 0],
  ])
    assert.ok(edgeDistance(...gate.at(...q)) < 0)
  for (const { path, width } of hopePaving)
    for (let j = 1; j < path.length; j++)
      for (let t = 0; t <= 1; t += 0.025) {
        const pos = path[j].map((v, i) => v * t + path[j - 1][i] * (1 - t))
        assert.ok(fixed.clear(...pos, width / 2) && road.clear(...pos, width / 2), pos.join(','))
      }
})
test('10番出口の点字列は煉瓦台の店側で直角に曲がり階段の中央へ', () => {
  const { head, tiles } = avenueRows[2]
  const line = tactile.find((row) => row[0] === hopeTurns[0])
  assert.equal(line.length, 3)
  assert.equal(line[2], head.outside)
  const [[a, b], [c, d], [u, v]] = line.map((q) => head.local(...q))
  assert.ok(a < c && d < v && Math.abs(b - d) < 1e-6 && Math.abs(u - c) < 1e-6)
  assert.ok(warning.includes(line[1]))
  for (const p of tiles) assert.ok(barriers.clear(...p, 0.56), String(p))
  for (let j = 1; j < line.length; j++) {
    const [x, z] = line[j - 1],
      [y, w] = line[j]
    for (let i = 0; i <= 100; i++) {
      const p = [x + ((y - x) * i) / 100, z + ((w - z) * i) / 100]
      assert.ok(road.clear(...p, 0.5) && fixed.clear(...p, 0.5) && barriers.clear(...p, 0.5), String(p))
    }
  }
})

test('ビックカメラ側、駅前の斜め横断。白線と縁石・誘導路の間を柵が塞がない', () => {
  const marks = crosswalks(city.roads, crossings)
  for (const [i, pair] of avenueCrossings.entries()) {
    assert.equal(crossings[busArm + i], pair)
    assert.ok(marks.filter((m) => m.i === busArm + i && m.depth > 1).length >= 18)
    for (const q of pair) {
      assert.ok(warning.includes(q))
      assert.ok(fixed.clear(...q, 0.35) && barriers.clear(...q, 0.35) && road.clear(...q, 0.32))
    }
    const [a, b] = pair
    for (let t = 0; t <= 1; t += 0.01)
      for (const offset of [-0.79, 0, 0.79]) {
        const { dx, dz } = signal(busArm + i)
        const q = [(1 - t) * a[0] + t * b[0] - dz * offset, (1 - t) * a[1] + t * b[1] + dx * offset]
        assert.ok(barriers.clear(...q, 0.263) && fixed.clear(...q, 0.263), q.join(','))
      }
  }
  for (const [x, z, u, v] of ribs()) {
    if (x < 29 || z > -78 || x > 85) continue
    for (let i = 0; i <= 60; i++) {
      const q = [x + ((u - x) * i) / 60, z + ((v - z) * i) / 60]
      assert.ok(fixed.clear(...q, 0.242) && barriers.clear(...q, 0.242), q.join(','))
    }
  }
})
test('駅前の4方向は同じ青。斜めの途中に止まらず、停車中の車が出てから歩行者青に変わる', () => {
  for (const mobile of [true, false]) {
    const w = network(mobile)
    const gates = w.signals.filter((g) => stationArms(g.i))
    assert.deepEqual(
      gates.map((g) => g.i),
      [3, 5, busArm, diagonal],
    )
    const lanes = [...new Set(w.cars.map((c) => c.track))].filter((r) =>
      r.stops.some((s) => s.g.i === diagonal),
    )
    assert.equal(lanes.length, 3)
    assert.deepEqual(
      lanes
        .map((r) => r.stops.filter(({ g }) => stationArms(g.i)).map(({ g }) => g.i))
        .sort((a, b) => a[0] - b[0]),
      [
        [3, diagonal, 5],
        [5, diagonal, 3],
        [busArm, diagonal, 5],
      ],
    )
    for (const r of lanes) {
      const [entry, cross, exit] = r.stops.filter(({ g }) => stationArms(g.i))
      assert.equal(cross.g.i, diagonal)
      assert.equal(r.paired.get(entry), exit)
      assert.ok(!r.paired.has(cross))
    }
    const car = w.cars.find((c) => c.track.stops.some((s) => s.g.i === busArm))
    const stop = car.track.stops.find((s) => s.g.i === 5)
    // Hold the last car across the far stop plane beyond the diagonal.
    const hold = stop.s - car.l * 0.5 - 3.24
    for (let j = 0; j < 520; j++) {
      car.s = hold
      car.v = 0
      car.locate()
      w.step(0.068)
      assert.ok(gates.every((g) => !g.walk))
    }
    assert.ok(gates.every((g) => g.lamp === 2))
    const released = car.travel - car.s
    let green = 0
    const check = w.walkers.filter((a) => a.g.i === busArm || a.g.i === diagonal)
    for (let j = 0; j < 1730; j++) {
      w.step(0.068)
      assert.ok(gates.every((g) => g.walk === gates[0].walk && g.greenMan === gates[0].greenMan))
      if (gates[0].walk) {
        if (green++ === 0) assert.ok(car.travel - released > stop.s + car.l / 2 + 3.6)
      }
      for (const a of check) {
        assert.ok(fixed.clear(a.x, a.z) && barriers.clear(a.x, a.z), [a.g.i, a.x, a.z].join(','))
        if (!a.active) assert.ok(road.clear(a.x, a.z, 0.215))
      }
    }
    assert.ok(green > 100 && check.every((a) => a.laps >= 1))
  }
})
test('10・11番間の柵は階段の車道側の袖壁に食い込まず、両背面の間に残る', () => {
  const [ten, eleven] = avenueStairs.slice(2)
  let metres = 0
  const closest = [Infinity, Infinity]
  for (const [a, b, type] of runs) {
    if (type !== 'pipe') continue
    const length = Math.hypot(a[0] - b[0], a[1] - b[1])
    const steps = Math.ceil(length / 0.08)
    for (let i = 0; i <= steps; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / steps
      const z = a[1] + ((b[1] - a[1]) * i) / steps
      for (const stair of [ten, eleven]) {
        const [u, d] = stair.local(x, z)
        if (d >= 0 && d <= stair.run)
          assert.ok(Math.abs(u) > stair.width / 2 + 0.04, [stair.code, x, z].join(','))
      }
      const [u, d] = ten.local(x, z)
      if (i && Math.abs(u - ten.width / 2) < 0.22 && d > ten.run && eleven.local(x, z)[1] > eleven.run)
        metres += length / steps
      for (const [k, stair] of [ten, eleven].entries()) {
        const [across, depth] = stair.local(x, z)
        const gap = Math.hypot(Math.max(0, Math.abs(across) - stair.width / 2), depth - stair.run)
        closest[k] = Math.min(closest[k], gap)
      }
    }
  }
  assert.ok(metres > 7.5, String(metres))
  assert.ok(closest[0] > 2 && closest[0] < 2.5, String(closest))
  assert.ok(closest[1] > 0.55 && closest[1] < 0.78, String(closest))
})
