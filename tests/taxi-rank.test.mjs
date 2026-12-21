import test from 'node:test'
import assert from 'node:assert/strict'
import { network } from '../src/traffic/network.ts'
import { west, localWest, rank, underShelter } from '../src/west.ts'
import { spots, spotKey } from '../src/shots.ts'

for (const mobile of [false, true]) {
  const mode = mobile ? 'スマホ' : 'PC'
  test(mode + ' 西口で乗車の順と車列の前進を雨と晴れで繰り返す', () => {
    const city = network(mobile)
    const cabs = city.cars.filter((c) => c.rankIndex >= 0)
    const { doors, customers } = city.stand
    const { x, z } = spots.find((_, i) => spotKey(i) === 'taxiline')
    assert.equal(customers.filter((p) => p.phase === 'waiting').length, mobile ? 3 : 4)
    for (const p of customers) if (p.phase === 'waiting') assert.ok(underShelter(p.x, p.z))
    const order = [],
      leaving = []
    let firstMove = Infinity,
      nextMove = Infinity,
      cameUp = false
    for (let t = 0; t < 145;) {
      const dt = [0.055, 0.041, 0.05, 0.032][Math.floor(4 * t) % 4]
      city.step(dt, x, z, t < 70, 740)
      t += dt
      const { open, occupied } = doors[0]
      if (!open && occupied && cabs[0].v > 0) firstMove = Math.min(t, firstMove)
      if (cabs[1].travel > 0.3) nextMove = Math.min(t, nextMove)
      assert.ok(doors.filter((d) => d.open > 0).length <= 1)
      for (const [i, c] of cabs.entries()) {
        if (doors[i].open > 0) {
          assert.ok(c.v === 0 && c.s === 0 && c.dwell > 0)
          assert.ok(
            Math.hypot(c.p.x - west(rank.u, rank.d)[0], c.p.z - west(rank.u, rank.d)[1]) < 0.01,
          )
        }
        if (doors[i].occupied && c.s > 0 && c.s < 5 && leaving.at(-1) !== i) leaving.push(i)
        for (const b of cabs) if (b !== c) assert.ok(b.distance(c.s) > 6.46)
      }
      for (const r of customers) {
        if (r.phase === 'off') continue
        if (r.phase === 'joining' && r.y < -1) cameUp = true
        for (const q of customers.slice(0, r.i)) {
          if (q.phase === 'off') continue
          assert.ok(Math.hypot(r.x - q.x, r.z - q.z) > 0.98)
        }
        if (r.phase === 'boarding') {
          if (order.at(-1) !== r.i) order.push(r.i)
          assert.equal(doors[r.cab].open, 1)
          const [u, d] = localWest(r.x, r.z)
          if (Math.abs(rank.d - d - 0.89) < 0.1) {
            assert.ok(Math.abs(u - (rank.u - 0.56)) < 0.12)
            assert.ok(r.sitting > 0.72)
          }
        }
        if (r.phase === 'riding') {
          const c = cabs[r.cab]
          assert.ok(doors[r.cab].occupied && r.sitting === 1)
          assert.ok(Math.abs(Math.hypot(r.x - c.p.x, r.z - c.p.z) - Math.hypot(0.76, 0.36)) < 0.001)
        }
      }
    }
    assert.ok(firstMove > 6 && nextMove > firstMove && nextMove - firstMove < 1.6)
    assert.ok(cameUp && order.length >= 12 && leaving.length >= 12)
    assert.deepEqual(
      order,
      order.map((_, i) => i % customers.length),
    )
    assert.deepEqual(
      leaving,
      leaving.map((_, i) => i % cabs.length),
    )
    city.restartTaxi()
    assert.ok(doors.every((d) => d.open === 0 && !d.occupied))
    assert.ok(customers.slice(0, mobile ? 3 : 4).every((p) => p.phase === 'waiting'))
  })
}
test('前方に歩行者がいると、乗車後も扉を閉じたまま発進を待つ', () => {
  const n = network()
  const c = n.cars.find((c) => c.rankIndex === 0)
  const [x, z] = west(rank.u + 2.67, rank.d)
  for (let i = 0; i < 180; i++) n.step(0.055, x, z)
  assert.ok(c.dwell <= 0 && c.s === 0 && c.v === 0)
  assert.deepEqual(n.stand.doors[0], { open: 0, occupied: true })
  for (let i = 0; i < 40; i++) n.step(0.055)
  assert.ok(c.s > 1 && c.v > 0)
})
