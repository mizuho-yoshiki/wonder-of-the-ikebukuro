import { test } from 'node:test'
import assert from 'node:assert/strict'
import { walks } from '../design/walks.mjs'
import { Bounds } from '../src/bounds.ts'
import { Batch } from '../src/shops/mesh.ts'
import { squareBounds, booth, stairs } from '../src/square.ts'
import { garden } from '../src/squareGarden.ts'
import { directory } from '../src/plazaDirectory.ts'
import { landingYaw, tactile, warning } from '../src/tactile.ts'
import { crossings } from '../src/traffic/network.ts'
import {
  atStation,
  beds,
  facade,
  gateAxes,
  plazaLanding,
  rotaryCrossing,
  stationAt,
  streetLanding,
} from '../src/west.ts'

test('西口の2本の横断帯と警告ブロックは同一軸。公園側の両岸は塗装端から後退する', () => {
  for (const [i, p, side] of [
    [4, streetLanding, 0],
    [4, plazaLanding, 1],
    [5, rotaryCrossing[1], 1],
  ]) {
    const a = crossings[i][side],
      b = crossings[i][1 - side]
    const dx = a[0] - b[0],
      dz = a[1] - b[1]
    const len = Math.hypot(dx, dz)
    const x = p[0] - a[0],
      z = p[1] - a[1]
    assert.ok(warning.includes(p))
    assert.ok(Math.abs((dx * z - dz * x) / len) < 1e-6)
    if (i === 4) assert.ok((dx * x + dz * z) / len > 0.5)
    assert.ok(Math.abs(Math.sin(landingYaw(p) - Math.atan2(-dz, dx))) < 1e-6)
  }
})
test('写真1の花壇と案内板は昇降機の左。階段側から柱の間を見通し、左右の階段口に誘導する', () => {
  const [x, d, len] = beds[1]
  assert.ok(facade.jr < x && x + len / 2 < directory.u)
  assert.ok(directory.u < gateAxes[0] && gateAxes[0] < booth.u && booth.u < gateAxes[1])
  assert.ok(d > stairs[1].z && d > booth.d)
  const fork = stationAt(5.84, stairs[1].z)
  for (const f of stairs.slice(0, 2)) {
    const tip = tactile
      .find((line) => {
        const [u, z] = atStation(...line.at(-1))
        return (
          line.some((p) => Math.hypot(p[0] - fork[0], p[1] - fork[1]) < 0.001) &&
          Math.abs(z - f.z) < 0.6 &&
          (f.lip - u) * f.direction > 0.75 &&
          (f.lip - u) * f.direction < 1
        )
      })
      ?.at(-1)
    assert.ok(tip && warning.includes(tip))
  }
})
test('西口の新設5経路を花壇・ベンチ・案内板・階段と照合する', () => {
  const w = new Bounds()
  garden(w, new Batch(0, true))
  squareBounds(w)
  for (const dz of [-0.55, 0, 0.55, 0.676])
    assert.equal(w.clear(...stationAt(directory.u, directory.d + dz), 0.01), false)
  for (const name of ['gateout', 'plazainfo', 'plantwalk', 'cabstand', 'rampview']) {
    const { path } = walks.find((w) => w.spot === name)
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, d] = path[i]
      const n = Math.ceil(Math.hypot(u - x, d - z) * 40)
      for (let k = 0; k <= n; k++)
        assert.ok(w.clear(x + ((u - x) * k) / n, z + ((d - z) * k) / n, 0.41), name + ' ' + i)
    }
  }
})
