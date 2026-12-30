import { test } from 'node:test'
import assert from 'node:assert/strict'
import city from '../public/city.json' with { type: 'json' }
import { Bounds, edgeDistance } from '../src/bounds.ts'
import { corners, junctionRails } from '../src/junctionKerbs.ts'
import { shabuFlight } from '../src/junctionAccess.ts'
import { junctionRibs, bankTurn } from '../src/junctionPlan.ts'
import {
  avenueU,
  stopBounds,
  stopWalk,
  rideNodes,
  southStops,
  azaleaYaw,
  boulevard,
  tubs,
} from '../src/azaleaPlan.ts'
import { avenueStairs, stairBounds } from '../src/avenuePlan.ts'
import { avenueRows, ribs, southBusFork, tactile, warning, landingYaw, relief } from '../src/tactile.ts'
import { extraRoof } from '../src/shelterRoofs.ts'
import { Batch } from '../src/shops/mesh.ts'
import { platform } from '../src/azaleaStop.ts'
import { elevation } from '../src/pavement.ts'
import { retailViews, retailPose } from '../src/shops/retailViews.ts'

const walk = new Bounds(),
  road = new Bounds(),
  fixed = new Bounds()
for (const { type, p } of city.roads) {
  if (type === '歩道部') walk.polygon(p)
  if (type.startsWith('車')) road.polygon(p)
}
junctionRails(fixed)
for (const a of avenueStairs) stairBounds(fixed, a)
for (const s of southStops) stopBounds(fixed, s)

const sample = (a, b, fn) => {
  const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.05)
  for (let i = 0; i <= n; i++) fn(a.map((x, j) => x + ((b[j] - x) * i) / n))
}
test('西口大通り南側の3か所。PLATEAUの屋根、乗場、雨の当たり方と行き先', () => {
  assert.deepEqual(
    southStops.map((s) => [s.no, s.routes.map((r) => r[0])]),
    [
      ['1', ['池02', '池82', '池04', '池84']],
      ['2', ['池03', '池83']],
      ['3', ['池11']],
    ],
  )
  assert.deepEqual(
    southStops.flatMap((s) => s.routes.map((r) => r[1])),
    [
      '熊野町循環',
      '池袋車庫（熊野町循環経由）',
      '中丸町循環',
      '池袋車庫（中丸町循環経由）',
      '要町循環',
      '池袋車庫（要町循環経由）',
      '中野駅北口',
    ],
  )
  for (const [i, s] of southStops.entries()) {
    const source = city.buildings.find((x) => x.id.slice(5, 13) === s.id)
    assert.equal(s.height, source.h)
    // Recover the four physical corners from the same axis as the bench.
    for (const u of [0, s.span])
      for (const d of [-s.r, s.r]) {
        const [x, z] = s.at(u, d)
        assert.ok(
          source.p.some(([a, b]) => Math.hypot(a - x, b - z) < 0.035),
          s.id,
        )
      }
    for (const p of [s.flag, ...s.uprights.map((u) => s.at(u, s.back)), s.at(s.bench, s.back - 0.25)]) {
      assert.ok(!fixed.clear(...p, 0.05) && !walk.clear(...p, 0.001) && road.clear(...p, 0.18))
    }
    assert.ok(extraRoof(...s.at(s.span / 2, 0)))
    assert.ok(!extraRoof(...s.at(s.span / 2, s.r + 0.25)))
    const start = s.at(0.337, -0.349),
      end = s.at(s.span - 0.337, -0.349)
    sample(start, end, (p) => assert.ok(fixed.clear(...p, 0.361), s.no + ' ' + p))
    for (const lite of [false, true]) {
      const b = new Batch(0, lite)
      const y = elevation(...s.at(s.span / 2, 0))
      platform(b, s, s.height - y)
      assert.ok(b.position.length > 1000)
      for (let k = 0; k < b.position.length; k += 3) {
        const x = b.position[k],
          h = b.position[k + 1],
          d = b.position[k + 2]
        assert.ok(Number.isFinite(x + h + d))
        assert.ok(h + y < s.height + 0.003 && h > -0.029)
        if (h < 1.995 && h > 0.011) {
          const p = s.at(x, d)
          assert.ok(!fixed.clear(...p, 0.062), 'missing collision ' + s.no + ' ' + p)
        }
      }
    }
    assert.deepEqual(rideNodes[i], [boulevard(s.boarding, 3.48), boulevard(s.boarding, 0.78)])
  }
})
test('銀行脇から8番へ。縁石の鎖・番号標・鉢植えの間に乗車位置までの連続した誘導路', () => {
  const paths = stopWalk(bankTurn, southBusFork)
  assert.ok(junctionRibs.some((line) => line.includes(bankTurn)))
  assert.ok(
    tactile.some((line) => line.includes(southBusFork) && line.includes(avenueRows[0].tiles.at(-1))),
  )
  const guides = Array.from(ribs())
  for (const [a, b] of paths) {
    assert.ok(guides.some(([x, z, u, v]) => x === a[0] && z === a[1] && u === b[0] && v === b[1]))
    assert.ok(warning.includes(a) && warning.includes(b))
    sample(a, b, (p) => {
      assert.ok(edgeDistance(...p) > 0.31 && fixed.clear(...p, 0.421), p.join())
      assert.ok(road.clear(...p, 0.422) && !walk.clear(...p, 0.001), p.join())
    })
  }
  for (const row of rideNodes) for (const p of row) assert.equal(landingYaw(p), azaleaYaw)
  // The kerb must be open for boarding and for the side street at the bank.
  for (const u of [-9.46, -7.83, -6.112, ...southStops.map((s) => s.boarding)])
    sample(boulevard(u, 0.32), boulevard(u, 4.992), (p) => assert.ok(fixed.clear(...p, 0.411)))
  for (const p of tubs) assert.ok(!fixed.clear(...p, 0.263) && road.clear(...p, 0.488))
})
test('長い誘導ブロックを途中で埋めず、案内位置を鉢植えやベンチにしない', () => {
  let n = 0
  for (const [x, z, u, v] of relief()) {
    if (Math.min(z, v) >= -89) continue
    const mid = [(x + u) / 2, (z + v) / 2]
    if (mid[1] < -140 || mid[0] < -42 || mid[0] > 32 || mid[1] > -83) continue
    n++
    const base = elevation(...mid),
      slope = (elevation(u, v) - elevation(x, z)) / 2
    assert.ok(Math.abs(base + slope - elevation(u, v)) < 0.0017)
  }
  assert.ok(n > 10)
  for (const v of retailViews)
    for (const portrait of [true, false]) {
      const { x, z } = retailPose(v, portrait)
      if (z < -79 && x > -55 && x < 43) assert.ok(fixed.clear(x, z, 0.255), v.id)
    }
})

test('南側の脇道と8番までの縁石が一列で、点字列を階段の穴から離す', () => {
  // The chain from C8 runs west. Newly laid stones come from the east
  // to its FIRST point. Count both sections near the junction.
  const c8 = corners.find((c) => c.id === 'c8')
  const run = c8.stones.map(({ start, end, low }) => [avenueU(end), avenueU(start), low])
  for (let j = 0; j < 240; j++) {
    const u = -11.45 + j * 0.0321
    const covers = run.filter(([a, b]) => a <= u && u < b)
    assert.equal(covers.length, 1, '重複または切れ目 ' + u)
    if (u >= -10.127 && u <= -5.53) assert.equal(covers[0][2], true, '車道の出入口 ' + u)
    if (u < -10.51 || u > -5.5) assert.equal(covers[0][2], false)
  }
  // Measure the actual road/sidewalk polygons. edgeDistance is the
  // outer limit of the playable area and does not tell the two apart.
  const east = c8.stones.filter(({ start }) => avenueU(start) > -5.526)
  assert.equal(east.length, 53)
  let last = c8.stones[0].start
  for (const { start, end, low } of east) {
    assert.ok(Math.hypot(last[0] - end[0], last[1] - end[1]) < 0.0001)
    assert.ok(!low && avenueU(start) > avenueU(end))
    sample(start, end, (p) => {
      assert.ok(!walk.clear(...p, 0.02))
      assert.ok(road.clear(...p, 0.023) && !road.clear(...p, 0.281))
    })
    last = start
  }
  assert.ok(Math.abs(avenueU(last) - 47.102) < 0.001)
  const [from, to] = stopWalk(bankTurn, southBusFork)[0]
  sample(from, to, (p) => {
    const [a, b] = shabuFlight.local(...p)
    const dx = Math.max(0, Math.abs(a) - shabuFlight.width / 2)
    const dd = Math.max(0, -b, b - shabuFlight.run)
    assert.ok(Math.hypot(dx, dd) > 5.29)
  })
})
