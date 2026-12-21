import assert from 'node:assert/strict'
import { test } from 'node:test'
import city from '../public/city.json' with { type: 'json' }
import {
  arcadeAt,
  arcadeBounds,
  arcadeDepth,
  arcadeEnd,
  arcadeHeight,
  arcadeLength,
  arcadeLip,
  arcadeLocal,
  arcadeRun,
  arcadeStair,
  roofHalf,
  underArcadeRoof,
} from '../src/arcadeSteps.ts'
import { Bounds } from '../src/bounds.ts'
import { covered, floorHeight } from '../src/district.ts'
import { local } from '../src/nishiike.ts'
import { preset } from '../src/timetable.ts'
import { network } from '../src/traffic/network.ts'

const w = new Bounds()
arcadeBounds(w)
const distance = ([x, z], [a, b]) => Math.hypot(x - a, z - b)

test('第一西池ビル前の屋根はPLATEAUの4隅に合い、駅側から公園側へ下りる', () => {
  const roof = city.buildings.find((b) => b.id.startsWith('bldg_713c2da5'))
  for (const p of roof.p) {
    const [u, v] = arcadeLocal(...p)
    assert.ok(Math.min(Math.abs(u), Math.abs(u - arcadeLength)) < 0.005)
    assert.ok(Math.abs(Math.abs(v) - roofHalf) < 0.005)
    assert.ok(distance(p, arcadeAt(u, v)) < 1e-8)
    assert.ok(covered(...p))
  }
  assert.ok(!underArcadeRoof(...arcadeAt(-0.1, 0)))
  assert.ok(local(...arcadeAt(arcadeEnd, 0))[0] > local(...arcadeAt(0, 0))[0])
  assert.equal(arcadeHeight(...arcadeAt(arcadeLip, 0)), 0)
  assert.ok(
    Math.abs(arcadeHeight(...arcadeAt(arcadeLip + arcadeRun / 2, 0)) + arcadeDepth / 2) < 1e-6,
  )
})

test('中央と手すり沿いを往復でき、踊り場の奥と両側の腰壁で止まる', () => {
  for (const v of [-0.85, 0, 0.85]) {
    const top = arcadeAt(-1, v)
    const bottom = arcadeAt(7.18, v)
    let pos = top
    for (const p of [bottom, top]) {
      pos = w.move(...pos, p[0] - pos[0], p[1] - pos[1])
      assert.ok(distance(pos, p) < 0.001)
    }
    assert.equal(floorHeight(...bottom), -arcadeDepth)
    let previous = 0
    for (let i = 0; i <= 144; i++) {
      const p = arcadeAt(i / 20, v)
      const y = floorHeight(...p)
      assert.ok(covered(...p))
      assert.ok(y <= previous && previous - y < 0.03)
      previous = y
    }
  }
  for (const side of [-1, 1]) {
    assert.ok(!w.clear(...arcadeAt(4, side * 1.49)))
    assert.equal(arcadeStair(...arcadeAt(4, side * 2)), undefined)
    assert.equal(floorHeight(...arcadeAt(4, side * 2)), 0)
  }
  assert.ok(!w.clear(...arcadeAt(arcadeEnd, 0)))
})

test('通勤客は朝夕ともに階段の外を歩いて信号を渡る', () => {
  for (const time of [preset.morning, preset.dusk]) {
    const traffic = network(false)
    const commuters = traffic.walkers.filter((a) => a.g.i === 4)
    assert.equal(commuters.length, 2)
    for (let j = 0; j < 1100; j++) {
      traffic.step(0.06, 0, 0, false, time)
      for (const { x, z } of commuters) {
        assert.ok(w.clear(x, z, 0.4))
        assert.equal(arcadeStair(x, z), undefined)
      }
    }
    assert.ok(commuters.every((a) => a.laps === 1))
  }
})
