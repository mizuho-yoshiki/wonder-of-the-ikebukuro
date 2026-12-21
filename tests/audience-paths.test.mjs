import assert from 'node:assert/strict'
import { test } from 'node:test'
import { audiencePaths } from '../src/audiencePaths.ts'
import { Bounds } from '../src/bounds.ts'
import { door, hall, hallBounds, inHall } from '../src/district.ts'
import { distance } from '../src/routes.ts'
import { pedestal } from '../src/sculpture.ts'

const world = new Bounds()
hallBounds(world)
// Exterior supports of the two theatre canopies and the six ring piers.
for (const u of [8, 17, 26, 35, 40]) {
  world.disc(...hall(u, 1.3), 0.68)
  world.disc(...hall(1.3, u), 0.68)
}
for (let i = 0; i < 6; i++) {
  const a = ((157.5 + i * 60) * Math.PI) / 180
  world.box(Math.cos(a) * 18.67, Math.sin(a) * 18.67, 1.32, 1.04, -a)
}
world.box(pedestal.x, pedestal.z, pedestal.width, pedestal.depth, pedestal.yaw)
world.disc(0, 0, 5.24)

test('観客は劇場奥から両方の自動ドアを使い、広場の異なる場所へ分散する', () => {
  const doors = [hall(door, 3.08), hall(3.08, door)]
  const uses = [0, 0]
  const destinations = []
  for (const path of audiencePaths) {
    assert.ok(inHall(...path[0], 7))
    const end = path.at(-1)
    assert.ok(!inHall(...end, 0))
    assert.ok(destinations.every((p) => distance(p, end) > 6))
    destinations.push(end)
    const crossings = path.filter((p, i) => i && inHall(...path[i - 1]) !== inHall(...p))
    assert.equal(crossings.length, 1)
    const gate = doors.findIndex((p) => distance(p, crossings[0]) < 0.65)
    assert.ok(gate >= 0)
    uses[gate]++
  }
  assert.ok(uses.every((n) => n >= 2))
})

test('往復とも柱・彫刻・噴水を避けて歩け、折り返すような急旋回がない', () => {
  for (const path of audiencePaths) {
    let length = 0
    let heading
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1]
      const b = path[i]
      const dx = b[0] - a[0]
      const dz = b[1] - a[1]
      const step = distance(a, b)
      length += step
      assert.ok(step > 0.4 && step < 0.6)
      const next = Math.atan2(dx, dz)
      if (heading !== undefined) assert.ok(Math.cos(next - heading) > 0.97)
      heading = next
      for (let j = 0; j <= 6; j++) {
        const p = [a[0] + (dx * j) / 6, a[1] + (dz * j) / 6]
        assert.ok(world.clear(...p, 0.9), `障害物に近すぎます ${p}`)
      }
      assert.ok(distance(world.move(...a, dx, dz), b) < 0.001)
      assert.ok(distance(world.move(...b, -dx, -dz), a) < 0.001)
    }
    assert.ok(length >= 40 && length <= 70)
  }
})
