import { test } from 'node:test'
import assert from 'node:assert/strict'
import raw from '../public/city.json' with { type: 'json' }
import { newFootways } from '../src/kanamePlan.ts'
const city = { ...raw, roads: newFootways(raw.roads) }
import { Bounds, edgeDistance } from '../src/bounds.ts'
import {
  theatreApron,
  parkArms,
  linkedArm,
  junctionRibs,
  eastPavement,
  junctionCrossings,
  junctionMasts,
  fiveArms,
} from '../src/junctionPlan.ts'
import { corners, junctionRails } from '../src/junctionKerbs.ts'
import {
  escalators,
  shabuFlight,
  wicsFlight,
  junctionCut,
  hoods,
  parkStair,
  c9,
  liftSlats,
  liftFins,
  liftBridge,
  hasStairs,
  hoodDepth,
  hoodHeight,
  hoodEnd,
  hoodInset,
  shelteredEntrance,
  entranceShade,
  accessBounds,
} from '../src/junctionAccess.ts'
import {
  apronTrees,
  apronLamps,
  apronBeds,
  apronBounds,
  busEdge,
  wardPanel,
  courtLamps,
  courtPosts,
  courtTrees,
  junctionTrees,
  shinkoGarden,
  hedgeBounds,
  liftIvy,
} from '../src/junctionGarden.ts'
import {
  parkLot,
  atOutfitter,
  outfitterBounds,
  outfitterCover,
  outfitterShade,
  nearOutfitter,
  towerBounds,
  towerCanopy,
  civicCanopy,
  atTower,
  towerEdge,
  towerProps,
  superseded,
} from '../src/shops/junctionSites.ts'
import { crosswalks } from '../src/crosswalks.ts'
import { stripeRuns } from '../src/junctionStripes.ts'
import { crossings, network, signal } from '../src/traffic/network.ts'
import { fiveWay, fourWay } from '../src/traffic/junction.ts'
import { streetHours, tenantLights } from '../src/shops/frontHours.ts'
import { facadeOutline } from '../src/shops/junctionSites.ts'
import { addresses, clockwise, byLot, frontFixtures } from '../src/shops/frontSites.ts'
import { Vector4 } from 'three'

const walk = new Bounds(),
  road = new Bounds(),
  barriers = new Bounds()
for (const { type, p } of city.roads)
  if (type === '歩道部') walk.polygon(p)
  else if (type.startsWith('車')) road.polygon(p)
for (const { p, id } of city.buildings) {
  const lot = id.slice(5, 13)
  if (superseded.has(lot)) continue
  if (lot === parkLot) outfitterBounds(barriers, p)
  else barriers.polygon(facadeOutline(lot, clockwise(p)))
  const site = byLot.get(lot)
  if (site) frontFixtures(barriers, site, facadeOutline(lot, clockwise(p)))
}
accessBounds(barriers)
hedgeBounds(barriers)
towerBounds(barriers)
junctionRails(barriers)
apronBounds(barriers)
for (const p of junctionMasts.flat()) barriers.disc(...p, 0.13)
for (const [x, z] of [...junctionTrees, ...apronTrees]) barriers.disc(x, z, 0.61)
walk.polygon(theatreApron)
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
function sample(path, fn) {
  for (let j = 1; j < path.length; j++) {
    const p = path[j - 1],
      q = path[j]
    const n = Math.max(1, Math.ceil(gap(p, q) / 0.08))
    for (let i = 0; i <= n; i++) fn(p.map((v, k) => v + ((q[k] - v) * i) / n))
  }
}
test('西口五差路の歩道と横断口。誘導路を横切る樹木、車道、車止め、信号柱がない', () => {
  assert.deepEqual(
    new Set(corners.map((c) => c.id)),
    new Set(['c6', 'wics', 'strix', 'east', 'c9', 'c8', 'c7']),
  )
  for (const [j, path] of junctionRibs.entries())
    sample(path, ([x, z]) => {
      assert.ok(
        edgeDistance(x, z) > 0.26 &&
          road.clear(x, z, 0.42) &&
          !walk.clear(x, z, 0.001) &&
          barriers.clear(x, z, 0.42),
        j + ' ' + [x, z],
      )
    })
  const nodes = junctionRibs.flat()
  for (const p of [...junctionCrossings.flat(), ...[...hoods, c9].map((g) => g.outside)]) {
    assert.ok(
      nodes.some((q) => gap(p, q) < 0.01),
      p.join(','),
    )
  }
  for (const pair of junctionCrossings)
    sample(pair, (p) => assert.ok(barriers.clear(...p, 0.42), p.join(',')))
  // Accept at most 2 cm at the PLATEAU tile seam along C8. Check
  // asphalt clearance independently on both sides.
  // The collision index only contains the playable area. Keep testing the
  // rest of a rail even if one end continues beyond the walk boundary.
  for (const { lamps, fence } of corners) {
    for (const { at: p } of lamps)
      if (edgeDistance(...p) >= 0) assert.ok(!walk.clear(...p, 0) && road.clear(...p, 0.17), p.join(','))
    for (const { start, end } of fence)
      sample([start, end], (p) => {
        if (edgeDistance(...p) >= 0)
          assert.ok(!walk.clear(...p, 0.02) && road.clear(...p, 0.08), p.join(','))
      })
  }
})

import { Batch } from '../src/shops/mesh.ts'
import { shinkoScreen, streetFlight, streetVisor } from '../src/junctionGates.ts'

test('ガラス庇と上下の縁が4か所とも同じ楕円でつながり、高さが一定', () => {
  for (const gate of hoods) {
    const b = new Batch(0, false, true),
      glass = new Batch(0, false, true)
    streetVisor(b, glass, gate)
    const levels = [3.627 - 0.1025, 3.627 + 0.1025, 3.653 - 0.006, 3.653 + 0.006]
    const radius = gate.width / 2 - hoodInset
    const points = (batch) => {
      const pts = batch.position
      return Array.from({ length: pts.length / 3 }, (_, i) => pts.slice(i * 3, i * 3 + 3))
    }
    const coords = (x, z) => {
      const d = -z
      const v = Math.max(hoodEnd - d, d - (gate.run - hoodEnd))
      assert.ok(v >= -0.0001)
      return Math.hypot(x / radius, v / hoodDepth)
    }
    const verts = points(b)
    for (const [x, y, z] of verts) {
      assert.ok(
        levels.some((h) => Math.abs(h - y) < 0.0001),
        gate.code + ' height ' + y,
      )
      const r = coords(x, z)
      assert.ok(r > 0.929 && r < 1.071 && Math.abs(r - 1) > 0.026)
    }
    const pane = points(glass)
    for (const [x, y, z] of pane) {
      assert.ok(Math.abs(y - hoodHeight) < 0.0001)
      assert.ok(Math.abs(coords(x, z) - 1) < 0.0001)
      assert.ok(verts.some(([u, , v]) => Math.abs(Math.hypot(u - x, v - z) - 0.0715) < 0.0001))
    }
    assert.ok(pane.length >= 44)
  }
})

test('2aの全幅に固定階段。C8は右だけ、C6とC7は両側にエスカレーターのガラスと手すり', () => {
  for (const mobile of [true, false]) {
    for (const gate of hoods) {
      const stone = new Batch(0, mobile, true),
        glass = new Batch(0, mobile, true)
      streetFlight(stone, glass, new Batch(0, mobile, true), gate)
      const stance = new Set()
      let nosings = 0
      for (let j = 0; j < stone.position.length; j += 3) {
        const [x, y, z] = stone.position.slice(j, j + 3)
        if (Math.abs(x) < gate.width / 2 - 0.5 && -z < 3.7 && y > 0.168) stance.add(Math.sign(x))
        if (Math.abs(x) < gate.width * 0.5 - 0.27 && y < -0.104 && -z > 1 && -z < 6.8) nosings++
      }
      assert.ok(nosings > 60)
      if (gate === parkStair) {
        assert.equal(glass.position.length, 0)
        assert.equal(stance.size, 0)
      } else {
        assert.ok(glass.position.length > 0)
        assert.ok(stance.has(1))
        const left = glass.position.some((x, i) => i % 3 === 0 && x < -0.22)
        assert.equal(left, gate.code !== 'C8')
      }
    }
  }
})
test('C6・C7は両側にエスカレーター、C8は階段を併設。C9は昇降機。庇の端・開口・進入範囲を分離', () => {
  assert.deepEqual(
    escalators.map((s) => [s.code, hasStairs(s)]),
    [
      ['C6', false],
      ['C7', false],
      ['C8', true],
    ],
  )
  assert.ok(hasStairs(parkStair))
  assert.equal(c9.code, 'C9')
  assert.deepEqual(
    hoods.map((g) => g.code),
    ['C6', 'C7', 'C8', '2a'],
  )
  for (const gate of [...hoods, c9]) {
    const { at, width, run, local, outside } = gate
    assert.ok(barriers.clear(...outside))
    for (const u of [-width / 2 + 0.1, 0, width / 2 - 0.1]) {
      for (const d of [0.02, run / 2, run - 0.02]) {
        assert.ok(!barriers.clear(...at(u, d), 0))
        assert.ok(gap(local(...at(u, d)), [u, d]) < 1e-6)
        assert.ok(!walk.clear(...at(u, d), 0.005))
      }
    }
    const mid = at(0, run / 2)
    assert.ok(shelteredEntrance(...mid))
    assert.equal(shelteredEntrance(...outside), gate !== c9)
    assert.ok(!shelteredEntrance(...at(0, -1.22)))
    assert.ok(!shelteredEntrance(...at(width / 2 + 0.1, run / 2)))
  }
})

import { gateRows, landingYaw, warning } from '../src/tactile.ts'
test('2a階段とC6〜C8の両レーンの前に警告帯が連続する', () => {
  for (const { head, tiles } of gateRows) {
    assert.equal(tiles.length, head === parkStair ? 5 : 7)
    assert.equal(tiles[Math.floor(tiles.length / 2)], head.outside)
    for (const [i, p] of tiles.entries()) {
      assert.ok(warning.includes(p))
      assert.equal(landingYaw(p), head.yaw)
      if (i) assert.ok(Math.abs(gap(tiles[i - 1], p) - 0.55) < 0.0001)
      const [u, d] = head.local(...p)
      assert.ok(Math.abs(d + 0.73) < 0.0001 && Math.abs(u) + 0.275 <= head.width / 2 - 0.21)
      assert.ok(barriers.clear(...p, 0.29) && road.clear(...p, 0.31), head.code)
    }
  }
})
test('C9は格子・フィン・躯体の前で止まり、扉前の誘導タイルと外の警告板がつながる', () => {
  const wall = new Bounds()
  accessBounds(wall)
  for (const { u, d } of [...liftFins, ...liftSlats]) {
    const at = c9.at(u, d)
    const from = c9.at(u, -0.7)
    assert.ok(wall.clear(...from, 0.42))
    assert.ok(!wall.clear(...at, 0))
    assert.ok(gap(wall.move(...from, at[0] - from[0], at[1] - from[1]), at) > 0.17)
  }
  assert.ok(barriers.clear(...c9.outside, 0.57))
  assert.ok(gap(c9.at(0, -liftBridge - 0.275), c9.outside) < 0.001)
  assert.ok(shelteredEntrance(...c9.at(0, 0.67)))
  assert.ok(!shelteredEntrance(...c9.at(0, -liftBridge)))
})

test('C9の枝先は通路の頭上と扉の前を空ける', () => {
  // Extremes of the seeded jitter, including the longest trailing growth.
  for (const t of [0, 0.5, 1 - Number.EPSILON]) {
    let count = 0
    liftIvy(
      () => t,
      (x, y, z, span, angle, pitch) => {
        const low = y - span * 0.49 * Math.abs(Math.cos(pitch))
        assert.ok(low > 2.37)
        if (Math.abs(c9.local(x, z)[0]) < 1.16) assert.ok(low > 3.15)
        count++
      },
    )
    // Each of 115 shoots has two clusters, plus at least one on the 87 outer shoots.
    assert.ok(count >= 2 * 115 + 87)
  }
})
test('五差路と公園前の9方向の停止線は手前の左車線。白線の本数・ピッチと島で切れる範囲を圧縮後にも維持', () => {
  const marks = crosswalks(city.roads, crossings).filter((m) => linkedArm(m.i))
  const runs = stripeRuns(marks)
  assert.equal(runs.length, 18)
  const stopBars = marks.filter((m) => m.depth < 1)
  assert.equal(stopBars.length, 9)
  for (const stop of stopBars) {
    const middle = parkArms(stop.i) ? [-90.82, -79.86] : [-59.08, -161.547]
    const [[x, z], [u, v]] = crossings[stop.i]
    const m = [(x + u) / 2, (z + v) / 2]
    const q = [stop.x, stop.z]
    assert.ok(gap(q, middle) > gap(m, middle) + 2, JSON.stringify(stop))
    assert.ok(
      (q[0] - m[0]) * (middle[1] - m[1]) - (q[1] - m[1]) * (middle[0] - m[0]) > 0,
      JSON.stringify(stop),
    )
  }
  let at = 0
  for (const { first, pitch, count } of runs) {
    for (let i = 0; i < count; i++) {
      const m = marks[at++]
      assert.ok(
        gap(
          [first.x + Math.cos(first.angle) * pitch * i, first.z + Math.sin(first.angle) * pitch * i],
          [m.x, m.z],
        ) < 0.0001,
      )
      assert.equal(first.width, m.width)
      assert.equal(first.depth, m.depth)
    }
  }
  assert.equal(at, marks.length)
  const split = marks.filter((_, i) => i !== 4)
  assert.equal(stripeRuns(split).length, 19)
})

test('4車線で交差点ごとの入口と出口を分離。停止と進入の境目で赤中に車が滑り出さない', () => {
  for (const mobile of [true, false]) {
    const w = network(mobile)
    const tracks = [...new Set(w.cars.map((c) => c.track))].filter((t) =>
      t.stops.some((s) => fiveArms(s.g.i)),
    )
    assert.deepEqual(
      tracks.map((t) => t.stops.map(({ g }) => g.i)),
      [
        [17, 6, 9, 15, 16, 5],
        [7, 10, 12, 13],
        [13, 12, 10, 7],
        [13, 12, 10, 6, 17, 17], // Painted stop bar and opposite zebra
      ],
    )
    assert.ok(w.queue.every((person) => person.g === w.signals[4]))
    // Even when the next red signal stops a car immediately, the
    // rear bumper must clear the preceding junction's exit and margin.
    for (const t of tracks)
      for (const exit of t.paired.values()) {
        const next = t.stops.find((stop) => stop.s > exit.s)
        if (!next) continue
        const length = Math.max(...w.cars.filter((c) => c.track === t).map((c) => c.l))
        assert.ok(next.s - exit.s > 4.51 + length + 3.6, `${exit.g.i}→${next.g.i}`)
      }
    // Put a fast approaching vehicle just upstream of an initially red
    // stop line, using a single long frame to stress the stopping clamp.
    const car = w.cars.find((c) => c.track === tracks[1]),
      bar = car.track.stops[0]
    car.s = bar.s - car.l / 2 - 4.53
    car.v = 13
    for (let i = 0; i < 19; i++) {
      w.step(0.1)
      assert.notEqual(bar.g.lamp, 0)
      assert.ok(bar.s - car.l / 2 - car.s >= 4.51 - 1e-7)
    }
    // Step through several full rotations. Nothing may pass the entry
    // plane on red, and a green pedestrian phase needs an empty junction.
    const cars = w.cars.filter((c) => tracks.includes(c.track))
    let released = 0
    const passed = new Set()
    for (let i = 0; i < 2160; i++) {
      const prior = cars.map((c) => c.s)
      w.step(i % 2 ? 0.067 : 0.103)
      for (const [n, c] of cars.entries()) {
        for (const match of [fiveArms, parkArms]) {
          const [start, exit] = c.track.stops.filter(({ g }) => match(g.i))
          if (!start) continue
          assert.ok(exit && c.track.paired.get(start) === exit)
          const entry = start.s - c.l / 2 - 4.44
          if (prior[n] <= entry && c.s > entry) {
            assert.equal(start.g.lamp, 0)
            released++
            passed.add(start.g.i)
          }
          if (c.s > entry && c.s < exit.s + c.l / 2 + 3.6) assert.ok(!start.g.walk)
        }
      }
    }
    assert.ok(released >= 5)
    assert.deepEqual(passed, new Set([6, 7, 10, 12, 13]))
  }
})
test('公園前は五差路とは別の周期。両方向で侵入車が残る間は全赤を保持', () => {
  const gates = crossings.map((_, i) => signal(i))
  const step = fourWay(gates),
    arms = gates.filter((g) => parkArms(g.i))
  const phases = new Set()
  for (let i = 0; i < 1620; i++) {
    const block = i < 341 || (i > 363 && i < 731)
    step(0.06, block, i >= 731 && i < 1247)
    const open = arms.filter((g) => g.lamp === 0)
    if (open.length) phases.add(open.map((g) => g.i).join())
    assert.ok(arms.every((g) => g.greenMan === arms[0].greenMan && g.flashing === arms[0].flashing))
    if ((i > 236 && i < 341) || (i > 590 && i < 731) || (i > 1080 && i < 1247))
      assert.ok(arms.every((g) => g.lamp === 2 && !g.walk))
    assert.ok(gates.filter((g) => fiveArms(g.i)).every((g) => g.elapsed === 0 && g.lamp === 0))
  }
  assert.deepEqual([...phases], ['12,13', '11,14'])
})
test('五差路は全方向の歩行者が一緒に青、一緒に点滅。車と歩行者の通過待ちを別々に確認', () => {
  const gates = crossings.map((_, i) => signal(i))
  const advance = fiveWay(gates)
  const arms = gates.filter((g) => fiveArms(g.i))
  const phases = new Set()
  let paused = 0
  for (let n = 0; n < 1800; n++) {
    const holdCars = n < 360
    const holdFeet = n >= 360 && n < 1520
    advance(0.06, holdCars, holdFeet)
    const active = arms.filter((g) => g.lamp === 0)
    if (active.length) phases.add(active.map((g) => g.i).join())
    assert.ok(arms.every((g) => g.greenMan === arms[0].greenMan && g.flashing === arms[0].flashing))
    if (arms.some((g) => g.walk)) assert.ok(arms.every((g) => g.walk && g.lamp === 2))
    if (holdCars) {
      assert.ok(arms.every((g) => [6, 9].includes(g.i) || g.lamp === 2))
      if (n > 220) assert.ok(arms.every((g) => g.lamp === 2 && !g.walk))
    }
    if (holdFeet && arms.every((g) => g.stage === 4)) paused++
    if (paused && holdFeet) assert.ok(arms.every((g) => g.lamp === 2))
  }
  assert.deepEqual([...phases], ['6,9', '7,10', '8'])
  assert.ok(paused > 60)
  assert.ok(arms.some((g) => g.lamp !== 2))
})

test('五差路の各進行方向に通過中の車が残ると全赤を延長する', () => {
  for (const [axis, ids] of [
    [0, [6, 9]],
    [1, [7, 10]],
    [2, [8]],
  ]) {
    const gates = crossings.map((_, i) => signal(i)),
      step = fiveWay(gates),
      arms = gates.filter((g) => fiveArms(g.i))
    const active = () => arms.filter((g) => !g.lamp).map((g) => g.i)
    for (let n = 0; n < 780 && !active().includes(ids[0]); n++) step(0.05, false, false)
    assert.deepEqual(active(), ids)
    for (let n = 0; n < 400; n++) {
      step(0.05, true, false)
      if (n > 260) assert.ok(arms.every((g) => g.lamp === 2 && !g.walk && !g.greenMan))
    }
    step(0.05, false, false)
    if (axis === 2) assert.ok(arms.every((g) => g.walk && g.lamp === 2))
    else assert.deepEqual(active(), axis === 0 ? [7, 10] : [8])
  }
})
test('1bまで折れ曲がる木天井の両端で、歩道の雨と屋根の内側を分ける', () => {
  const shader = outfitterShade(elevation(...atOutfitter(0, 0)))
  const lipRule = shader.match(/u\.y>=\(u\.x<([\d.]+)\?([\d.]+):([\d.]+)\)/)
  assert.ok(lipRule)
  const [turn, straight, recessed] = lipRule.slice(1).map(Number)
  assert.equal(turn, 11.111)
  for (const p of [
    [-116.01, -73],
    [-103.99, -73],
    [-109, -85.01],
    [-109, -65.99],
  ])
    assert.equal(nearOutfitter(...p), false)
  for (const [u, d] of [
    [0.591, 2.65],
    [11.123, 1.29],
    [16.548, 1.34],
    [10.243, 4.442],
    [16.41, 4.442],
  ]) {
    assert.equal(outfitterCover(...atOutfitter(u, d)), false)
  }
  for (const [u, lip] of [
    [0.626, 0.035],
    [8.981, 0.035],
    [11.099, 0.035],
    [11.123, 1.31],
    [11.211, 1.31],
    [16.501, 1.31],
  ]) {
    assert.equal(outfitterCover(...atOutfitter(u, lip - 0.041)), false)
    for (const d of [lip + 0.011, 2.65, 4.37]) {
      const [x, z] = atOutfitter(u, d)
      assert.equal(covered(x, z), true)
      assert.ok(nearOutfitter(x, z))
    }
    assert.equal(u < turn ? straight : recessed, lip)
  }
})
test('横断中に立ち止まると車が手前で待ち、プレイヤーが離れると通過する', () => {
  // A player can park on a zebra indefinitely. The driver, rather than
  // the crossing timer, must protect a stationary player even on green.
  for (const mobile of [false, true])
    for (const wet of [false, true])
      for (const minute of [720, 1054, 1275])
        for (const arm of [6, 7, 10, 12, 13]) {
          const w = network(mobile)
          const { track } = w.cars.find((c) => [...c.track.paired.keys()].some((e) => e.g.i === arm))
          const { s, g } = track.stops.find((e) => e.g.i === arm)
          const { x, z } = track.spline.getPointAt(s / track.length)
          for (let i = 0; i < 1500 && !g.walk; i++) w.step(0.09, Infinity, Infinity, wet, minute)
          assert.ok(g.walk)
          let stopped = false
          for (let i = 0; i < 1200; i++) {
            w.step(0.09, x, z, wet, minute)
            for (const c of w.cars) {
              const distance = c.clearance(x, z)
              assert.ok(distance >= 0.8)
              if (c.track === track && c.v < 0.05 && distance < 1.12) stopped = true
            }
          }
          assert.ok(stopped)
          let resumed = false
          for (let i = 0; i < 1000 && !resumed; i++) {
            w.step(0.09, Infinity, Infinity, wet, minute)
            resumed = w.cars.some((c) => c.track === track && c.clearance(x, z) < 0)
          }
          assert.ok(resumed)
        }
})

test('局所信号も停止線を通過した車の後方まで歩行者青を待つ', () => {
  const w = network()
  // Use the independent park signal. No. 5 now shares a clock with the
  // diagonal and both other station arms, covered in avenue.test.mjs.
  const car = w.cars.find((c) => c.track.stops.some((s) => s.g.i === 0))
  const stop = car.track.stops.find((s) => s.g.i === 0)
  car.s = stop.s - car.l * 0.5 - 3.24
  car.v = 1.7
  car.locate()
  stop.g.stage = 2
  stop.g.elapsed = 1.39
  w.step(0.08)
  assert.equal(stop.g.stage, 2)
  assert.equal(stop.g.walk, false)
  for (let i = 0; i < 160 && stop.g.stage === 2; i++) w.step(0.08)
  assert.equal(stop.g.walk, true)
  assert.ok(car.s > stop.s + car.l / 2 + 3.6)
})
test('好日山荘と1b。ひさし下は両側から歩け、石柱・金属手すり・店内・地下階段は通れない', () => {
  for (const u of [1.657, 3.61, 7.342, 9.254]) {
    assert.ok(!outfitterCover(...atOutfitter(u, -0.333)))
    sample([atOutfitter(u, -0.617), atOutfitter(u, 3.54)], (p) =>
      assert.ok(barriers.clear(...p, 0.39), p.join(',')),
    )
    assert.ok(outfitterCover(...atOutfitter(u, 3.74)))
    assert.ok(!barriers.clear(...atOutfitter(u, 4.587), 0.17))
  }
  for (const u of [2.253, 3.672, 8.684]) assert.ok(barriers.clear(...atOutfitter(u, 4.164), 0.05))
  sample([atOutfitter(1.64, 2.808), atOutfitter(9.47, 2.808)], (p) =>
    assert.ok(barriers.clear(...p, 0.39)),
  )
  for (const [u, d] of [
    [5.63, 1.316],
    [1.684, 4.164],
    [9.366, 4.288],
    [2.551, 0.23],
    [4.667, 1.444],
    [10.73, 2.608],
  ]) {
    assert.ok(!barriers.clear(...atOutfitter(u, d), 0.031))
  }
})
test('IT tower の二重の壁を残さず、庇下では店先のテーブル以外を通れる', () => {
  assert.equal(superseded.size, 10)
  for (const id of superseded)
    assert.ok(
      city.buildings.some((b) => b.id.slice(5, 13) === id),
      id,
    )
  sample(towerEdge, (p) => assert.ok(!barriers.clear(...p, 0.1), p.join(',')))
  const pillars = towerProps.filter((p) => p.kind === 'pillar')
  assert.equal(pillars.length, 8)
  for (const {
    center: [x, z],
    yaw,
  } of pillars) {
    assert.ok(towerCanopy(x, z))
    assert.ok(!towerCanopy(x + Math.sin(yaw) * 0.79, z + Math.cos(yaw) * 0.79))
    assert.ok(!barriers.clear(x, z, 0))
  }
  for (const t of [1.42, 4.106, 6.781]) {
    assert.ok(!barriers.clear(...atTower(t, 2.718)))
    assert.ok(towerCanopy(...atTower(t, 2.718)))
  }
  for (const t of [4.1, 9.6, 12]) {
    assert.ok(!towerCanopy(...atTower(t, -0.12)))
    assert.ok(towerCanopy(...atTower(t, 1.16)))
    assert.ok(barriers.clear(...atTower(t, 1.16)))
    assert.ok(!barriers.clear(...atTower(t, 5.11)))
  }
})
test('営業時間が異なる路面と上階を別々に点灯する', () => {
  const power = (key, t) =>
    streetHours(
      addresses.find((r) => r.name === key),
      t,
    )
  const light = (key, t) => tenantLights(new Vector4(), key, t)
  assert.equal(power('wics', 3 * 60), 1)
  assert.equal(light('wics', 3 * 60).y, 0)
  assert.equal(light('wics', 7 * 60).z, 0)
  assert.equal(light('wics', 20 * 60 + 30).z, 1)
  assert.equal(light('wics', 21 * 60 + 1).z, 0)
  assert.equal(power('wics', 21 * 60 + 1), 1)
  assert.equal(power('sugiyama', 6 * 60 + 44), 0)
  assert.equal(power('sugiyama', 7 * 60), 1)
  assert.equal(light('sugiyama', 7 * 60).w, 0)
  assert.equal(light('sugiyama', 7 * 60).z, 0)
  assert.equal(light('azalea', 19 * 60).y, 1)
  assert.equal(light('azalea', 20 * 60 + 1).y, 0)
  assert.equal(power('sugiyama', 3 * 60), 0)
  assert.equal(light('sugiyama', 3 * 60).y, 1)
  assert.equal(light('sugiyama', 5 * 60 + 12).y, 0)
  assert.equal(light('sugiyama', 3 * 60).z, 0)
  assert.equal(light('tower', 21 * 60 + 30).y, 0)
  assert.equal(light('tower', 21 * 60 + 30).z, 1)
  assert.equal(power('tower', 22 * 60), 0)
  assert.equal(light('center', 20 * 60 + 30).y, 0)
  assert.equal(light('center', 20 * 60 + 30).x, 1)
})

import { Vector3, Box3, Mesh, BoxGeometry, Scene, PerspectiveCamera, Group } from 'three'
import { northTop } from '../src/shops/northRow.ts'
import { partitions, partitionVolume, junctionSight } from '../src/junctionSight.ts'
import { reflectedView, mirrorOnly } from '../src/pavementWater.ts'
import { galleryLight } from '../src/junctionPaint.ts'
import { lampType } from '../src/junctionKerbs.ts'

test('みずき通りは段違いのランタン、要町通りの西側は三灯、須藤石材の足元は営業時間だけ点灯', () => {
  const lamps = corners.flatMap((c) => c.lamps.map((l) => lampType(c.id, ...l.at)))
  for (const type of ['pair', 'tall', 'lantern', 'triple']) assert.ok(lamps.includes(type))
  assert.equal(lampType('east', -36, -192), 'tall')
  assert.equal(lampType('c9', -31, -163), 'lantern')
  assert.equal(lampType('c7', -96, -155), 'triple')
  assert.equal(galleryLight(530), 0)
  assert.equal(galleryLight(546), 1)
  assert.equal(galleryLight(1049) > 0, true)
  assert.equal(galleryLight(1050), 0)
})

test('街区の奥壁は実際の外形の内側を通り、屋上にもセンタービルの店内にも出ない', () => {
  for (const [lot, a, b, h] of partitions) {
    const parcel = city.buildings.find((r) => r.id.slice(5, 13) === lot)
    const roof = byLot.get(lot)?.roof ?? northTop(lot, parcel.h)
    assert.ok(roof > h + 0.35, lot + ' ' + h + 'm on ' + roof + 'm')
    if (lot === 'ef883f98' || lot === 'c8b7bd1b') assert.ok(roof < parcel.h)
    const footprint = new Bounds()
    footprint.polygon(parcel.p)
    sample([a, b], ([x, z]) => {
      for (const dx of [-0.63, 0.63])
        for (const dz of [-0.63, 0.63]) assert.equal(footprint.clear(x + dx, z + dz, 0), false, lot)
      if (lot === 'c8b7bd1b') {
        const [u, v] = parcel.p[4],
          [m, n] = parcel.p[5]
        const l = gap([u, v], [m, n])
        const at = ((x - u) * (m - u) + (z - v) * (n - v)) / l
        const depth = ((x - u) * (n - v) - (z - v) * (m - u)) / l
        assert.ok(depth > (at > 10 && at < 13.93 ? 7.012 : 4.758), at + ' ' + depth)
      }
    })
  }
})
test('五差路の遮蔽は投影全体が壁の向こうにある箱だけ。反対側、縁、雨、移動後も確認', () => {
  const core = ['a', [-11, -90], [-31, -90], 29]
  const vol = partitionVolume(core)
  const at = (x, z, y = 1) =>
    new Box3(new Vector3(x - 1, y - 1, z - 1), new Vector3(x + 1, y + 1, z + 1))
  const eye = new Vector3(-21, 1.6, -120)
  vol.update(eye)
  assert.ok(vol.contains(at(-21, -71)))
  assert.ok(!vol.contains(at(-21, -91)))
  assert.ok(!vol.contains(at(-4, -71)))
  assert.ok(!vol.contains(at(-21, -70, 54)))
  vol.update(new Vector3(-21, 1.6, -72))
  assert.ok(vol.contains(at(-21, -121)))
  vol.update(new Vector3(-21, 1.6, -90.3))
  assert.ok(!vol.contains(at(-21, -121)))
  const scene = new Scene(),
    camera = new PerspectiveCamera(),
    world = { scene, wetness: 0 }
  camera.position.copy(eye)
  const g = new Group()
  g.name = 'shop/demo'
  g.position.set(-21, 1, -71)
  const m = new Mesh(new BoxGeometry()),
    caster = m.clone(),
    layer = m.clone()
  caster.castShadow = true
  layer.layers.set(4)
  g.add(m, caster, layer)
  scene.add(g)
  const update = junctionSight(world, camera, [core])
  update()
  assert.deepEqual([m.layers.mask, caster.layers.mask, layer.layers.mask], [0, 1, 16])
  world.wetness = 0.00201
  update()
  const reflected = new PerspectiveCamera()
  reflectedView(reflected, camera, 0)
  assert.equal(m.layers.mask, 1 << mirrorOnly)
  assert.equal(camera.layers.test(m.layers), false)
  assert.equal(reflected.layers.test(m.layers), true)
  assert.equal(reflected.layers.test(caster.layers), true)
  assert.equal(reflected.layers.test(layer.layers), false)
  camera.position.z = -42
  update()
  assert.equal(m.layers.mask, 1)
  camera.position.copy(eye)
  world.wetness = 0
  update()
  assert.equal(m.layers.mask, 0)
  g.position.z = -95
  update()
  assert.equal(m.layers.mask, 1)
  g.position.z = -71
  update()
  g.remove(m)
  update()
  assert.equal(m.layers.mask, 1)
  g.add(m)
  update()
  camera.position.z = -43
  update()
  assert.equal(m.layers.mask, 1)
})

import { cartography, directory } from '../src/guide.ts'
import { nearby, shots } from '../src/shots.ts'
import { elevation } from '../src/pavement.ts'
import { covered } from '../src/district.ts'
import { surveyRetail } from '../design/retail.mjs'
import { walks, walksReport } from '../design/walks.mjs'
import { readPose } from '../src/placeLink.ts'
import { spots, spotKey } from '../src/shots.ts'

test('散策ガイドは出口番号と英字を含む見出しにも移動でき、全区間の往復と雨天のリンクを読める', () => {
  const text = walksReport('test')
  const anchors = [...text.matchAll(/\]\(#([^\s)]+)\)/g)].map((m) => m[1])
  assert.equal(anchors.length, walks.length)
  assert.equal(new Set(anchors).size, walks.length)
  assert.ok(anchors.includes('五差路をc9からc8c7c6の順に一周'))
  assert.ok(anchors.includes('c7脇からit-tower-tokyoの軒下へ'))
  const links = [...text.matchAll(/\[(?:往路|復路)\]\((https:[^\s)]+)\)/g)]
  assert.equal(
    links.length,
    walks.reduce((n, r) => n + (r.path.length - 1) * 4, 0),
  )
  for (const [, link] of links) {
    const q = new URL(link).searchParams
    assert.ok(
      readPose(q.get('here'), () => true),
      link,
    )
  }
})

test('公園の2a出口から劇場へ続く並木を既存の散策経路も避ける', () => {
  const row = new Bounds()
  for (const [x, z] of apronTrees) row.disc(x, z, 0.61)
  for (const { path, title } of walks) {
    sample(path, ([x, z]) => {
      assert.ok(row.clear(x, z, 0.39), title + ' ' + x + ',' + z)
    })
  }
})

test('五差路と西口公園前を巡る8経路は往復とも地下入口、柵とベンチを通り抜けない', () => {
  const routes = walks.filter((w) => ['excelsior', 'it-tower', 'gosaro', 'westpark'].includes(w.spot))
  assert.equal(routes.length, 8)
  // The general building polygons seal the inside of the station.
  // Use the cut entrances and setbacks of the actual game for these walks.
  const { w } = surveyRetail()
  accessBounds(w)
  hedgeBounds(w)
  apronBounds(w)
  junctionRails(w)
  for (const p of junctionMasts.flat()) w.disc(...p, 0.13)
  for (const [x, z] of [...junctionTrees, ...apronTrees, ...courtTrees]) w.disc(x, z, 0.61)
  for (const p of [...courtLamps, ...courtPosts]) w.disc(...p, 0.112)
  for (const { path, title } of routes)
    for (const points of [path, path.toReversed()])
      sample(points, ([x, z]) => {
        assert.ok(w.clear(x, z, 0.39), title + ' ' + x + ',' + z)
      })
})
test('C7の脇から店の軒下へ。雨の境目を横切り、机と椅子を避けて双方向に歩く', () => {
  const row = walks.find((w) => w.title.startsWith('C7脇'))
  const props = new Bounds()
  towerBounds(props)
  const dry = []
  for (let j = 1; j < row.path.length; j++) {
    const [x, z] = row.path[j - 1],
      [a, b] = row.path[j]
    const n = Math.ceil(Math.hypot(x - a, z - b) / 0.08)
    for (let i = 0; i < n; i++) {
      const u = x + ((a - x) * i) / n,
        v = z + ((b - z) * i) / n
      assert.equal(props.clear(u, v, 0.4), true)
      dry.push(towerCanopy(u, v) && covered(u, v))
    }
  }
  assert.ok(!dry[0] && dry.at(-1) && dry.filter(Boolean).length > 240)
})
test('合同庁舎の庇と雨の境目、双塔の前の街路樹は歩道に収まる', () => {
  const a = Math.atan2(8.33, -5.16),
    c = Math.cos(a),
    s = Math.sin(a)
  for (const u of [1.7, 1.8, 5.34, 8.88, 9])
    for (const v of [-0.15, 0.04, 1, 2, 3.72, 3.81]) {
      const x = -65.75 + u * c - v * s,
        z = -89.78 + u * s + v * c
      const dry = u >= 1.8 && u <= 8.88 && v >= 0 && v <= 3.72
      assert.equal(civicCanopy(x, z), dry)
      assert.equal(covered(x, z), dry)
    }
  for (const [x, z] of [...courtLamps, ...courtPosts]) {
    assert.ok(
      !walk.clear(x, z, 0) && road.clear(x, z, 0.11) && barriers.clear(x, z, 0.2),
      `post ${x},${z}`,
    )
    for (const [u, v] of courtTrees) assert.ok(Math.hypot(x - u, z - v) > 0.85)
  }
  for (const [x, z] of courtTrees) {
    assert.ok(!walk.clear(x, z, 0) && road.clear(x, z, 0.82) && barriers.clear(x, z, 0.72))
  }
})
test('新光ビル南端から合同庁舎までの植え込み・折板の見付と街路樹はC8への誘導路を空ける', () => {
  const { at, yaw, beds } = shinkoGarden
  const w = new Bounds()
  hedgeBounds(w)
  const buildings = new Bounds()
  for (const { p } of city.buildings) buildings.polygon(p)
  const [x, z] = courtTrees.at(-1)
  const rail = new Bounds()
  junctionRails(rail)
  assert.ok(rail.clear(x, z, 0.824))
  // The 824 mm pit and the nearest edge of a 320 mm guidance tile
  // need space between them. Check the true closest point, not a sample
  // that might fall on either side of the perpendicular from the tree.
  const route = walks.find((walk) => walk.title === '西口公園の劇場寄りから五差路へ')
  for (const path of [eastPavement, route.path]) {
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1]
      const dx = path[i][0] - a
      const dz = path[i][1] - b
      const along = ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)
      const k = Math.max(0, Math.min(1, along))
      const distance = Math.hypot(x - a - k * dx, z - b - k * dz)
      assert.ok(distance - 0.824 - 0.16 > 0.1)
    }
  }
  sample(eastPavement, (p) => assert.ok(w.clear(...p, 0.55)))
  const base = elevation(...at(0, 0))
  for (const { u, d, width, length } of beds)
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        const p = at(u + side * width * 0.49, d + end * length * 0.49)
        assert.ok(Math.abs(elevation(...p) - base) < 0.005)
        assert.ok(buildings.clear(...p, 0.02) && road.clear(...p, 0.24) && !w.clear(...p, 0.01))
      }
  // The solid screen shares C8's shaded batch. Check its transformed
  // vertices against the shop line, including the folded return.
  const gate = escalators.find((g) => g.code === 'C8')
  for (const mobile of [false, true]) {
    const batch = new Batch(0, mobile, true)
    shinkoScreen(batch, gate)
    assert.equal(batch.position.length, batch.color.length)
    assert.ok(batch.color.every(Number.isFinite))
    let end = false,
      front = false
    for (let j = 0; j < batch.position.length; j += 3) {
      const [px, pz] = gate.at(batch.position[j], -batch.position[j + 2])
      const u = (px + 65) * Math.cos(yaw) - (pz + 108.3) * Math.sin(yaw)
      const d = -(px + 65) * Math.sin(yaw) - (pz + 108.3) * Math.cos(yaw)
      assert.ok(Math.abs(elevation(px, pz) - base) < 0.005)
      const y = batch.position[j + 1] + elevation(gate.x, gate.z) - elevation(px, pz)
      assert.ok(u > 0.02 && u < 4.85 && d > 0.07 && d < 3, [u, d].join())
      if (y > 2.1 && d > 2.95 && u > 3.7) end = true
      if (y > 2.1 && d < 1.06 && u < 0.1) front = true
    }
    assert.ok(front && end)
  }
})
test('2aの植え込み・案内板・曲線柵。車道に出ず、階段と誘導路に重ならない', () => {
  const gate = new Bounds(),
    rail = new Bounds()
  accessBounds(gate)
  apronBounds(rail)
  for (const p of apronLamps)
    assert.ok(!walk.clear(...p, 0.001) && road.clear(...p, 0.14) && gate.clear(...p, 0.25))
  for (const [x, z] of apronTrees) {
    assert.ok(
      !walk.clear(x, z, 0.001) &&
        road.clear(x, z, 0.86) &&
        gate.clear(x, z, 1.62) &&
        rail.clear(x, z, 0.86),
      [x, z].join(),
    )
  }
  for (const { u, d, width, length } of apronBeds)
    for (const i of [-0.5, 0.5])
      for (const j of [-0.5, 0.5]) {
        const p = parkStair.at(u + width * i, d + length * j)
        assert.ok(
          !walk.clear(...p, 0.001) && road.clear(...p, 0.075) && gate.clear(...p, 0.086),
          p.join(),
        )
      }
  for (const i of [-0.721, 0.721]) {
    const p = parkStair.at(wardPanel.u + i, wardPanel.d)
    const beds = new Bounds()
    hedgeBounds(beds)
    assert.ok(!beds.clear(...p, 0) && gate.clear(...p, 0.19))
  }
  sample(busEdge, (p) =>
    assert.ok(road.clear(...p, 0.215) && !road.clear(...p, 0.63) && !rail.clear(...p, 0), p.join()),
  )
})
test('地図のボタン・引き出し線は同じ表示範囲。現在地と五差路の矢印を端で切らない', () => {
  const map = cartography({ buildings: [], roads: [] })
  function parse(x, z, label) {
    const html = map(x, z, 0)
    if (label) assert.ok(html.includes('現在地　' + label), label)
    const [l, t, w, h] = html
      .match(/viewBox="([^"]+)"/)[1]
      .split(' ')
      .map(Number)
    assert.ok(x >= l + 8 && x <= l + w - 8 && z >= t + 8 && z <= t + h - 8)
    const leaders = [
      ...html.matchAll(/<path d="M([-.0-9]+) ([-.0-9]+)L([-.0-9]+) ([-.0-9]+)" stroke="#ffdea5"/g),
    ]
    const pins = [...html.matchAll(/data-pin="(\d+)" style="left:([.\d]+)%;top:([.\d]+)%"/g)]
    assert.equal(pins.length, 11)
    assert.ok(pins.some((p) => spotKey(+p[1]) === 'futamata'))
    assert.equal(leaders.length, pins.length)
    assert.ok(pins.some((p) => spotKey(+p[1]) === 'gosaro'))
    const placed = []
    for (const [i, [, index, left, top]] of pins.entries()) {
      const a = l + (w * Number(left)) / 100,
        b = t + (h * Number(top)) / 100
      assert.ok(Math.abs(a - Number(leaders[i][1])) < 1e-5 && Math.abs(b - Number(leaders[i][2])) < 1e-5)
      assert.deepEqual(leaders[i].slice(3).map(Number), [spots[index].x, spots[index].z])
      assert.ok(a >= l + 30 && a <= l + w - 30 && b >= t + 18 && b <= t + h - 18)
      assert.ok(Math.abs(x - a) > 44 || Math.abs(z - b) > 28, `player ${x},${z} hidden by ${a},${b}`)
      for (const [u, v] of placed) assert.ok(Math.abs(u - a) > 68 || Math.abs(v - b) > 38)
      placed.push([a, b])
    }
    return placed
  }
  for (const p of parse(-124.41, -184, '要町通り　ホテルストリックス東京前')) parse(...p)
  parse(-189.556, -200.714, '池袋駅　C1b出口前')
  parse(-166.037, -169.901, '池袋二又交番前')
  parse(-152.61, -191.93, '要町通り　タケヤ前')
  parse(-167.791, -195.98, '要町通り　池袋商店前')
  parse(-174.6, -194.55, '要町通り　グレート・インディア前')
  parse(-185.99, -174.61, '池袋二又交番前')
  parse(-194, -159.1, '立教通り')
  parse(-74.7, -89.031, '豊島都税事務所前')
  parse(-31.64, -151.35, '池袋駅　C9出口前')
  parse(-33, -194, '劇場通り　五差路北側')
  parse(-30, -200, '劇場通り　五差路北側')
  parse(-26, -166, 'みずき通り')
  parse(-90.2, -176.8, 'ウィックスビル前')
  parse(...atOutfitter(7.91, 1.82), '池袋駅　1b出口前')
  parse(...atOutfitter(4.17, -2.18), '好日山荘 池袋西口店前')
  parse(...parkStair.outside, '池袋駅　2a出口前')
  parse(-107.82, -179.45, '要町通り　須藤石材前')
  parse(-38.3, -151.79, '池袋西口五差路')
  parse(-96.67, -130.8, 'IT tower TOKYO 前')
  parse(-125.3, -204)
  parse(129, 64)
})

test('地図の散策地点で好日山荘を含む全地点に一度ずつ移動できる', () => {
  const visible = Array.from(directory(0).matchAll(/data-place="(\d+)"/g), (m) => Number(m[1])).sort(
    (a, b) => a - b,
  )
  assert.deepEqual(
    visible,
    nearby.map((_, i) => i + shots.length),
  )
})

test('劇場側の2aと五差路の四つの地下出口で、乾いた庇を雨粒の計算から落とさない', () => {
  // Inspect the actual shader's early-out envelope, then compare the
  // projected ends, signs and sill to the CPU shelter mask.
  const shader = entranceShade(elevation)
  const [top, x0, x1, z0, z1] = Array.from(shader.matchAll(/world\.[xyz]\s*[<>]\s*(-?[\d.]+)/g), (m) =>
    Number(m[1]),
  )
  for (const g of [...hoods, c9]) {
    const y = elevation(g.x, g.z) + (g === c9 ? 3.426 : hoodHeight)
    assert.ok(y < top, g.code)
    const ends = g === c9 ? [-0.06, g.run - 0.001] : [-0.968, 0, g.run, g.run + 0.968]
    for (const d of ends) {
      const [x, z] = g.at(0, d)
      assert.ok(x0 < x && x < x1 && z0 < z && z < z1, g.code)
      assert.ok(shelteredEntrance(x, z), g.code)
    }
    if (g === c9) {
      assert.ok(!shelteredEntrance(...g.at(0, -0.062)))
      assert.ok(!shelteredEntrance(...g.at(0, g.run + 0.001)))
      continue
    }
    assert.ok(covered(...g.outside), g.code)
    assert.ok(!shelteredEntrance(...g.at(0, -1.29)), g.code)
    assert.ok(shader.includes(`vec2(${g.x.toFixed(4)},${g.z.toFixed(4)})`), g.code)
  }
})

test('しゃぶ葉の階段は引き戸の奥の踊り場から下り、中央通りの歩道やC8にかからない', () => {
  const lot = city.buildings.find((b) => b.id.startsWith('bldg_c8b7bd1b'))
  const polygon = clockwise(lot.p)
  const edge = byLot.get('c8b7bd1b').edges[0]
  const [x, z] = polygon[edge]
  const [bx, bz] = polygon[(edge + 1) % polygon.length]
  const span = Math.hypot(bx - x, bz - z)
  const { at, width, run } = shabuFlight
  for (const s of [-1, 1])
    for (const t of [0, 1]) {
      const [px, pz] = at((s * width) / 2, t * run)
      const u = ((px - x) * (bx - x) + (pz - z) * (bz - z)) / span
      const d = ((px - x) * (bz - z) - (pz - z) * (bx - x)) / span
      assert.ok(Math.abs(u - 3.691 - s * 0.684) < 0.001)
      assert.ok(Math.abs(d - 1.994 - t * 2.376) < 0.001)
      assert.ok(px < -41 && px > -44 && pz < -118 && pz > -122)
      assert.ok(!barriers.clear(px, pz, 0.01))
      assert.ok(walk.clear(px, pz, 0.01))
    }
  assert.ok(junctionCut.includes(shabuFlight.x.toFixed(6)))
  assert.ok(!hoods.includes(shabuFlight))
})

test('てけてけの下り階段はウィックスビルの敷地内で閉じる。歩道には穴を開けない', () => {
  const lot = city.buildings.find((b) => b.id.startsWith('bldg_ae9441cf'))
  const address = byLot.get('ae9441cf')
  const polygon = clockwise(lot.p)
  const edge = address.edges[0]
  const [x, z] = polygon[edge]
  const [bx, bz] = polygon[(edge + 1) % polygon.length]
  const span = Math.hypot(bx - x, bz - z)
  const { at, width, run } = wicsFlight
  for (const [s, t] of [
    [-1, 0],
    [1, 0],
    [-1, 1],
    [1, 1],
  ]) {
    const [px, pz] = at((s * width) / 2, t * run)
    const u = ((px - x) * (bx - x) + (pz - z) * (bz - z)) / span
    const d = ((px - x) * (bz - z) - (pz - z) * (bx - x)) / span
    assert.ok(Math.abs(u - 3.6375 - s * 1.135) < 0.001)
    assert.ok(Math.abs(d - 0.94 - t * 2.62) < 0.001)
    assert.ok(px < -95 && px > -100 && pz < -184 && pz > -189)
    assert.ok(!barriers.clear(px, pz, 0.01))
    assert.ok(walk.clear(px, pz, 0.01))
  }
  assert.ok(junctionCut.includes(wicsFlight.x.toFixed(6)))
  assert.equal(hoods.includes(wicsFlight), false)
})
