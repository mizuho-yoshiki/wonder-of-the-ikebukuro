// One closed trail. Reversing the complete trail also reverses both sides of
// Azalea-dori. No map jumps between the short walks in design/walks.mjs.
import assert from 'node:assert/strict'
import { walks } from '../design/walks.mjs'
import { bankBend, rideNodes } from '../src/azaleaPlan.ts'
import { edgeDistance } from '../src/bounds.ts'
import { closedEntry } from '../src/daylight.ts'
import { floorHeight } from '../src/district.ts'
import { bankTurn, junctionRibs, parkPath } from '../src/junctionPlan.ts'
import { elevation } from '../src/pavement.ts'
import { shopTurn, southWalk } from '../src/southWalk.ts'
import { hopeTurns, southBusFork, tactile } from '../src/tactile.ts'
import { crossings } from '../src/traffic/network.ts'
import { northWalk, rotaryCrossing, theatreCrossing, theatreTurn } from '../src/west.ts'

const path = (spot) => walks.find((w) => w.spot === spot).path
const [north, , circle] = walks.filter((w) => w.spot === 'gosaro').map((w) => w.path)
const station = north.indexOf(rotaryCrossing[0])
const hope = tactile.find((line) => line.includes(hopeTurns[0]))
const metro = path('metroroute')
const esola = [path('southfork').at(-1), ...path('esola').slice(0, 3)]
const park = tactile.find((line) => line.includes(theatreTurn) && line.length > 2)
const theatre = parkPath.slice(1, 5)
const equipment = tactile.find((line) => line[0] === southBusFork)[1]
const arm8 = junctionRibs.find((line) => line.includes(bankTurn))[0]
const start = [-38.3, -151.79] // Published gosaro landing, including on a real reload.
assert.equal(station, 8)
assert.deepEqual(north.at(-1), circle[0])
assert.deepEqual(hope[1], rotaryCrossing[0])
assert.deepEqual(park[12], path('southfork')[0])
assert.deepEqual(southWalk.at(-2), shopTurn)
assert.deepEqual(metro.at(-1), north[0])

// Each row lists the next vertices, excluding the previous row's end.
// The optional heading turns the view at the stop without moving the walker.
const points = [start]
const stops = new Map([[0, { id: 'gosaro' }]])
function stop(id, vertices, yaw) {
  points.push(...vertices)
  stops.set(points.length - 1, { id, yaw })
}
stop('north', [circle[1], ...north.slice(16).reverse()])
stop('corner', north.slice(10, 16).reverse(), -0.19) // Katsuya and McDonald's
stop('exit11', [...north.slice(station, 10).reverse(), ...hope.slice(2, 5)], -1.4)
stop('station', [
  ...hope.slice(5, 6),
  ...hope.slice(2, 5).reverse(),
  ...north.slice(0, station + 1).reverse(),
])
stop('owndays', metro.slice(6, -1).reverse(), 2.53)
stop('esola', [...metro.slice(3, 6).reverse(), ...southWalk.slice(0, -1), ...esola], 0.02)
stop(
  'cafe',
  [
    ...esola.slice(0, -1).reverse(),
    shopTurn,
    southWalk[4],
    ...crossings[1].toReversed(),
    ...park.slice(10, 13).reverse(),
  ],
  -1.13,
)
stop('theatre', [...park.slice(0, 10).reverse(), ...theatre], 2.68)
stop('northWalk', [
  ...theatre.slice(0, -1).reverse(),
  theatreTurn,
  ...theatreCrossing,
  ...northWalk.slice(0, 4),
])
stop('exit8', [...northWalk.slice(4), equipment, southBusFork])
stop('passage', [rideNodes[0][0], rideNodes[1][0]], -2.88)
stop('south', [rideNodes[2][0]])
stop('c8', [bankBend, bankTurn, arm8, circle[3]], -2.83)
stop('c7', circle.slice(4, 12), -1.63)
stop('c6', circle.slice(12, 16), -0.89)
stop('return', [...circle.slice(16), circle[1], start])

const gap = ([x, z], [u, v]) => Math.hypot(u - x, v - z)
export const speed = 2.25 // Normal ground speed. World.move subdivides each step to <= 10.5 cm.
export const cadence = 0.065
export const clocks = { day: 724, rain: 1210 }
export function trail(reverse) {
  const sections = []
  const signals = []
  let steps = []
  let metres = 0
  for (let i = 1; i < points.length; i++) {
    const k = reverse ? points.length - 1 - i : i
    const from = points[k + (reverse ? 1 : -1)]
    const to = points[k]
    const distance = gap(from, to)
    assert.ok(distance > 0 && distance <= 48, 'unexpected segment ' + [from, to])
    const [x, z] = from
    const dx = to[0] - x,
      dz = to[1] - z
    const yaw = Math.atan2(dx, -dz)
    const n = Math.ceil(distance / (speed * cadence))
    const arm = crossings.findIndex(
      ([a, b]) => gap(a, from) + gap(b, to) < 1e-5 || gap(b, from) + gap(a, to) < 1e-5,
    )
    if (arm >= 0) signals.push(arm)
    for (let j = 1; j <= n; j++) {
      const u = x + dx * (j / n),
        v = z + dz * (j / n)
      assert.ok(edgeDistance(u, v) >= 0, 'outside walking area ' + [u, v])
      for (const minute of Object.values(clocks)) {
        const locked = closedEntry(minute, u - dx / n, v - dz / n, u, v)
        assert.ok(!locked, 'closed ' + [locked, minute, u, v])
      }
      steps.push([u, v, elevation(u, v) + floorHeight(u, v), yaw, j === 1 ? arm : -1, n])
    }
    metres += distance
    if (stops.has(k)) {
      sections.push({ ...stops.get(k), steps, metres })
      steps = []
    }
  }
  const order = [5, 4, 1, 2, 10, 6, 7, 8]
  assert.deepEqual(signals, reverse ? order.reverse() : order)
  assert.equal(sections.length, stops.size - 1)
  return sections
}
export { start }
