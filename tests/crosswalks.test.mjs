import assert from 'node:assert/strict'
import { test } from 'node:test'
import raw from '../public/city.json' with { type: 'json' }
import { newFootways } from '../src/kanamePlan.ts'
const city = { ...raw, roads: newFootways(raw.roads) }
import { Bounds } from '../src/bounds.ts'
import { crosswalks } from '../src/crosswalks.ts'
import { plazaOutline } from '../src/pavingPlan.ts'
import { warning, ribs } from '../src/tactile.ts'
import { runs } from '../src/traffic/rails.ts'
import { crossings, signal, signalPost } from '../src/traffic/network.ts'
import { cornerCrossing, west, stationWalk } from '../src/west.ts'

const asphalt = new Bounds()
const plaza = new Bounds()
for (const { type, p } of city.roads) if (type.startsWith('車')) asphalt.polygon(p)
plaza.polygon(plazaOutline.map(([u, d]) => west(u, d)))
const onWalk = (x, z, r) => !plaza.clear(x, z, 0) || asphalt.clear(x, z, r)

test('交差点の白線と停止線は車道の中だけに描き、歩道、広場、安全島を除外する', () => {
  const paint = crosswalks(city.roads, crossings)
  for (let i = 1; i < crossings.length + 5; i++)
    assert.ok(paint.filter((m) => m.i === i && m.depth > 1).length >= 4)
  for (const { i, x, z, width, depth, angle } of paint) {
    for (let j = 0; j <= 10; j++)
      for (let k = 0; k <= 10; k++) {
        const u = width * (j / 10 - 0.5),
          v = depth * (k / 10 - 0.5)
        assert.ok(
          !onWalk(
            x + Math.cos(angle) * u - Math.sin(angle) * v,
            z + Math.sin(angle) * u + Math.cos(angle) * v,
            0,
          ),
          'crossing ' + i,
        )
      }
  }
})

test('柵と信号柱、点字の誘導路と警告ブロックは歩道上に収める', () => {
  function segment(x, z, u, v, r) {
    const n = Math.ceil(Math.hypot(u - x, v - z) * 10)
    for (let i = 0; i <= n; i++)
      assert.ok(onWalk(x + ((u - x) * i) / n, z + ((v - z) * i) / n, r), [x, z, u, v].join(','))
  }
  for (const [a, b] of runs) segment(...a, ...b, 0.1)
  for (const bar of ribs()) segment(...bar, 0.2)
  for (const p of warning) assert.ok(onWalk(...p, 0.32))
  for (const i of crossings.keys())
    for (const end of [0, 1]) assert.ok(onWalk(...signalPost(signal(i), end), 0.18))
})

test('青い自販機前の隅切りでは点字と横断歩道がつながり、両端の柵が待機列を塞がない', () => {
  const g = signal(crossings.indexOf(cornerCrossing))
  const at = stationWalk.indexOf(cornerCrossing[0])
  assert.deepEqual(cornerCrossing, stationWalk.slice(at, at + 2))
  const fixed = new Bounds()
  for (const [[x, z], [u, v]] of runs)
    fixed.box((x + u) / 2, (z + v) / 2, Math.hypot(u - x, v - z) + 0.09, 0.114, Math.atan2(z - v, u - x))
  for (const end of [0, 1]) {
    const p = cornerCrossing[end]
    assert.ok(warning.some(([x, z]) => x === p[0] && z === p[1]))
    assert.ok(asphalt.clear(...p, 0.6) && !asphalt.clear(...p, 1.28))
    fixed.disc(...signalPost(g, end), 0.119)
  }
  for (let d = -2; d <= g.length + 2; d += 0.1)
    for (const h of [-1.76, 0, 1.76]) {
      const x = g.x + g.dx * d - g.dz * h,
        z = g.z + g.dz * d + g.dx * h
      assert.ok(fixed.clear(x, z, 0.35))
      if (d <= 0 || d >= g.length) assert.ok(onWalk(x, z, 0.24))
    }
})
