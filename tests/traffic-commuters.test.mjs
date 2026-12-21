import assert from 'node:assert/strict'
import { test } from 'node:test'
import city from '../public/city.json' with { type: 'json' }
import { Bounds } from '../src/bounds.ts'
import { plazaOutline } from '../src/pavingPlan.ts'
import { preset } from '../src/timetable.ts'
import { arcade, facade, gateYaw, inPorch, stationAt, stationHeight, west } from '../src/west.ts'
import { network } from '../src/traffic/network.ts'

const commuters = (n) => n.walkers.filter((a) => a.g.i === 4)
const roads = new Bounds(),
  paving = new Bounds(),
  fixed = new Bounds()
for (const { p, type } of city.roads) if (type.includes('車道')) roads.polygon(p)
// The rendered plaza covers the old kerb of the PLATEAU road surface.
paving.polygon(plazaOutline.map((q) => west(...q)))
for (const { id, p } of city.buildings) {
  if (id.startsWith('bldg_fb241b42')) fixed.polygon(arcade(p))
  if (id.startsWith('bldg_c69e78b4')) fixed.polygon(p)
}
for (const u of facade.pillars) fixed.box(...stationAt(u, facade.frontRow), 1.48, 1.44, gateYaw)

for (const [sky, dir, mobile] of [
  ['morning', 1, false],
  ['dusk', -1, true],
]) {
  test(
    (dir > 0 ? '朝は沿道から駅へ' : '夕方は駅から沿道へ') +
      '、西口の信号を守って両側の歩道まで進む',
    () => {
      const n = network(mobile),
        pair = commuters(n)
      assert.equal(pair.length, 2)
      for (let j = 0; j < 1100; j++) {
        const before = pair.map((a) => [a.x, a.z, a.active])
        n.step(0.06, 0, 0, false, preset[sky])
        for (const [i, a] of pair.entries()) {
          const [x, z, crossing] = before[i]
          if (j) assert.ok(Math.hypot(a.x - x, a.z - z) <= 0.06 * a.pace + 1e-6)
          assert.ok(fixed.clear(a.x, a.z, 0.4))
          assert.equal(stationHeight(a.x, a.z), 0)
          assert.ok(a.z < -64)
          if (a.active) {
            assert.equal(a.dir, dir)
            assert.ok(a.g.walk)
            if (!crossing) assert.ok(a.g.greenMan && !a.g.flashing)
            const offset = (a.z - a.g.z) * a.g.dx - (a.x - a.g.x) * a.g.dz
            assert.ok(Math.abs(offset - a.offset) < 1e-6)
          } else {
            assert.ok(roads.clear(a.x, a.z, 0.22) || !paving.clear(a.x, a.z, 0.001))
          }
        }
        assert.ok(Math.hypot(pair[0].x - pair[1].x, pair[0].z - pair[1].z) > 1.2)
      }
      for (const a of pair) {
        assert.equal(a.laps, 1)
        assert.ok(dir > 0 ? inPorch(a.x, a.z) : a.x < 60)
      }
    },
  )
}

test('雨宿りは駅の庇の下だけ。晴れたら再出発し、途中で時刻を変えても横断を終える', () => {
  const n = network(),
    pair = commuters(n)
  const advance = (wet, minute) => n.step(0.05, 0, 0, wet, minute)
  for (let i = 0; i < 151; i++) advance(true, preset.rain)
  const waiting = pair.find((a) => a.sheltering)
  assert.ok(waiting && inPorch(waiting.x, waiting.z))
  assert.equal(waiting.power, 0)
  for (let i = 0; i < 35; i++) advance(false, preset.dusk)
  assert.ok(!waiting.sheltering && waiting.power > 0.8)
  const a = pair.find((p) => p.active)
  assert.ok(a && a.dir === -1)
  for (let i = 0; i < 160 && a.active; i++) {
    const { x, z, s } = a
    advance(false, preset.morning)
    assert.ok(Math.hypot(a.x - x, a.z - z) < 0.09 && a.s <= s)
  }
  assert.equal(a.laps, 1)
  assert.equal(a.s, 0)
  for (let i = 0; i < 1800; i++) advance(false, preset.morning)
  assert.ok(inPorch(a.x, a.z) && a.laps === 2)
})
