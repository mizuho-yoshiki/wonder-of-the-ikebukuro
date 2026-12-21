import assert from 'node:assert/strict'
import { test } from 'node:test'
import city from '../public/city.json' with { type: 'json' }
import { Bounds } from '../src/bounds.ts'
import { cornerBounds } from '../src/parkCorner.ts'
import { procession } from '../src/routes.ts'
import { readerId, boardStop } from '../src/parkWalk.ts'
import { covered } from '../src/district.ts'
import { paintParkCrossing } from '../src/roadPaint.ts'
import { ribs, warning } from '../src/tactile.ts'
import { crossings, network, signalPost } from '../src/traffic/network.ts'

const asphalt = new Bounds()
for (const { type, p } of city.roads) if (type.startsWith('車')) asphalt.polygon(p)
const paint = []
paintParkCrossing({
  save() {},
  restore() {},
  fillRect: (...args) => paint.push(args),
})
const bars = paint.filter(([, , w, h]) => h > w)
const lines = paint.filter(([, , w, h]) => h < w)

test('案内板から朝は屋根へ、昼は噴水へ。途中で雨が降ると立ち寄りを切り上げてバス停に向かう', () => {
  const w = new Bounds()
  cornerBounds(w)
  for (const [minute, rainAt, viaFountain] of [
    [460, Infinity, false],
    [724, Infinity, true],
    [724, 0, false],
    [724, 41, true],
  ]) {
    const crowd = procession(w, true)
    const visitor = crowd.agents.find((a) => a.tour.actor === readerId)
    crowd.readMap()
    const paused = new Set(crowd.agents.map((a) => a.tour.actor).filter((id) => id !== readerId))
    let sign = false,
      fountain = false,
      shelter = false
    for (let i = 0; i < 1800; i++) {
      const [x, z] = visitor.p
      crowd.weather(i * 0.05 >= rainAt)
      crowd.step(0.05, [28.87, -40.49], false, paused, minute)
      const [u, v] = visitor.p
      assert.ok(Math.hypot(x - u, z - v) < 0.13 && w.clear(u, v, 0.24))
      if (!visitor.standing) continue
      if (visitor.index === boardStop) sign = true
      if (Math.hypot(u, v) < 9) fountain = true
      if (covered(u, v) && v < -38) {
        shelter = true
        break
      }
    }
    assert.ok(sign && shelter)
    assert.equal(fountain, viaFountain)
  }
})

test('公園北東角の白線は配置図の横断位置に収まり、点字は車道両側の待機位置につながる', () => {
  assert.equal(bars.length, 6)
  assert.equal(lines.length, 2)
  for (const [x, z, w, h] of paint) {
    for (const u of [x, x + w]) for (const v of [z, z + h]) assert.ok(!asphalt.clear(u, v, 0))
    if (h > w) assert.equal(z + h / 2, -39.8)
  }
  const links = [...ribs()]
  for (const [x, z] of crossings[0]) {
    assert.equal(z, -39.8)
    assert.ok(asphalt.clear(x, z, 0.55))
    assert.ok(warning.some(([a, b]) => a === x && b === z))
    assert.ok(links.some(([a, b, u, v]) => b === z && v === z && (x === a || x === u)))
  }
  assert.equal(
    links.filter(([a, b, u, v]) => (a === 26.8 && b === -39.8) || (u === 26.8 && v === -39.8))
      .length,
    3,
  )
})

test('公園北東角の歩行者は案内板と信号柱を避けて横断し、車両は各停止線で待つ', () => {
  const n = network(),
    g = n.signals[0],
    walkers = n.walkers.filter((a) => a.g === g)
  const fixed = new Bounds()
  cornerBounds(fixed)
  for (const end of [0, 1]) {
    const [x, z] = signalPost(g, end)
    assert.ok(asphalt.clear(x, z, 0.3) && fixed.clear(x, z, 0.3))
    fixed.disc(x, z, 0.119)
  }
  for (const p of warning) assert.ok(fixed.clear(...p, 0.5))
  const stopped = new Set()
  for (let i = 0; i < 1800; i++) {
    n.step(0.06, Infinity, Infinity, i >= 900)
    for (const a of walkers) {
      assert.ok(fixed.clear(a.x, a.z, 0.54))
      for (const b of walkers) if (b !== a) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 1.17)
      if (!a.active) assert.ok(asphalt.clear(a.x, a.z, 0.25))
      else assert.ok(g.walk && Math.abs(a.z - g.z) < 1.9)
    }
    if (!g.walk) continue
    for (const c of n.cars) {
      if (c.track.ring || c.v > 0.03) continue
      const x = c.p.x + (c.dir.x * c.l) / 2,
        z = c.p.z + (c.dir.z * c.l) / 2
      if (Math.abs(z - g.z) > 4) continue
      const line = lines.find(([u, , width]) => u < x && x < u + width)
      assert.ok(line)
      const gap = (line[1] + line[3] / 2 - z) * Math.sign(c.dir.z)
      assert.ok(gap >= 0.15 && gap < 0.23)
      stopped.add(line)
    }
  }
  assert.ok(walkers.length > 0 && walkers.every((a) => a.laps >= 2))
  assert.equal(stopped.size, 2)
})
