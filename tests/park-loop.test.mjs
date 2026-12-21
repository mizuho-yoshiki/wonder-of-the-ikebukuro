import assert from 'node:assert/strict'
import { test } from 'node:test'
import city from '../public/city.json' with { type: 'json' }
import { walks } from '../design/walks.mjs'
import { Bounds } from '../src/bounds.ts'
import { crosswalks } from '../src/crosswalks.ts'
import { logoStations, profile } from '../src/ring.ts'
import { spots } from '../src/shots.ts'
import { parkBoundaryBounds, southPosts } from '../src/parkBoundary.ts'
import { tactile, warning } from '../src/tactile.ts'
import { crossings, signal } from '../src/traffic/network.ts'

test('公園一周の点検路は噴水・舞台棟・カフェを囲み、車道や施設を横切らない', () => {
  const { path } = walks.find(({ title }) => title === '西口公園を一周')
  assert.deepEqual(path[0], path.at(-1))
  const inside = new Bounds()
  inside.polygon(path.slice(0, -1))
  for (const [x, z] of [
    [0, 0],
    [-12, 19],
    [21, 3],
  ])
    assert.ok(!inside.clear(x, z, 0))
  assert.ok(inside.clear(-40, -6, 0))

  // Keep a metre-wide corridor even where the backstage wall approaches
  // the road. The browser checks actual props and travel in both directions.
  const obstacles = new Bounds()
  parkBoundaryBounds(obstacles)
  for (const { type, p } of city.roads) if (type.startsWith('車')) obstacles.polygon(p)
  for (const { p } of city.buildings) obstacles.polygon(p)
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i]
    const n = Math.ceil(Math.hypot(u - x, v - z) / 0.08)
    for (let j = 0; j <= n; j++) {
      const a = x + ((u - x) * j) / n,
        b = z + ((v - z) * j) / n
      assert.ok(obstacles.clear(a, b, 0.5), `区間${i} (${a},${b})`)
    }
  }
})

test('南東入口の点字は横断帯の手前で直角に曲がり、カフェ側の分岐へ続く', () => {
  const route = tactile[0]
  const [junction] = tactile[2]
  const turn = route.indexOf(junction) + 1
  assert.ok(turn > 0)
  const [x, z] = route[turn]
  assert.ok(warning.includes(route[turn]) && warning.includes(junction))
  const [a, b] = junction
  const [u, v] = route[turn + 1]
  const dot = (a - x) * (u - x) + (b - z) * (v - z)
  assert.ok(Math.abs(dot) < 0.005 * Math.hypot(a - x, b - z) * Math.hypot(u - x, v - z))

  // The turn is inside the width of the unsignalled southern zebra. The
  // separate east branch follows the centreline of the signalised one.
  const bar = crosswalks(city.roads, crossings).find((m) => m.i === crossings.length + 1)
  const lateral = (x - bar.x) * Math.sin(bar.angle) - (z - bar.z) * Math.cos(bar.angle)
  assert.ok(Math.abs(lateral) + 0.32 < bar.depth / 2)
  assert.ok(bar.z > z && bar.z - z < 2)
  const east = signal(1)
  for (const [p, q] of tactile[2])
    assert.ok(Math.abs((p - east.x) * east.dz - (q - east.z) * east.dx) < 0.02)
})

test('豊島区019の横位置を再投影し、南口のポール8本とリングの銘板を同じ画角で保つ', () => {
  // Approximate picks in the 800-wide copy, with a margin for the
  // oblique view and the partially obscured posts at the two ends.
  const { x, z, yaw, pitch, offset, overlook, fov } = spots.find((s) => s.ref === '019')
  function screen(px, pz, py = 0) {
    const dx = px - x - offset[0],
      dz = pz - z - offset[1]
    const d =
      (dx * Math.sin(yaw) - dz * Math.cos(yaw)) * Math.cos(pitch) +
      (py - overlook) * Math.sin(pitch)
    return (
      400 +
      ((dx * Math.cos(yaw) + dz * Math.sin(yaw)) * (800 / 3)) / Math.tan((fov * Math.PI) / 360) / d
    )
  }
  const targets = [734, 694, 638, 571, 493, 405, 306, 207]
  assert.equal(southPosts.length, targets.length)
  southPosts.forEach(([px, pz], i) =>
    assert.ok(Math.abs(screen(px, pz) - targets[i]) < 18, '柱 ' + (i + 1)),
  )
  const { angle, radius, height } = profile(logoStations[1], 0)
  const r = radius + 0.086
  assert.ok(Math.abs(screen(r * Math.cos(angle), r * Math.sin(angle), height) - 485) < 14)
})
