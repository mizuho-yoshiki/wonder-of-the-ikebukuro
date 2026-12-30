import { furnish } from '../src/shops/fittings.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { World } from '../src/world.ts'
import { craneCabinet, pockets, softCabinet } from '../src/shops/crane.ts'
import { Store } from '../src/shops/mesh.ts'
import { arcadeNeighbours } from '../src/shops/arcadeNeighbours.ts'
import { front, span, aisles, rows } from '../src/nishiike.ts'
import { fitout } from '../src/shops/fitout.ts'

for (const mobile of [false, true]) {
  test(
    (mobile ? '軽量' : '通常') + '　両列の払い出し口の中に通路があり、景品穴は上のフェルトと台の両方を貫く',
    () => {
      const w = new World(mobile)
      const down = new T.Vector3(0, -1, 0),
        out = new T.Vector3(0, 0, 1)
      assert.deepEqual(
        Array.from({ length: 8 }, (_, i) => softCabinet(i)),
        [true, true, false, false, false, true, false, true],
      )
      for (let i = 0; i < 8; i++) {
        const s = new Store(w, new T.Vector3(), 0, 8.4, 37)
        craneCabinet(s, Math.floor(i / 4), i % 4)
        const base = s.base.mesh(new T.MeshBasicMaterial({ side: T.DoubleSide }))
        const at = (x, y, z, dir = down) =>
          new T.Raycaster(new T.Vector3(x, y, z), dir, 0, 1).intersectObject(base, false)[0]?.distance
        for (const x of [-0.415, 0.415]) {
          // Both flaps can pivot into the recess. A solid front would fail here.
          const a = at(x, 0.484, 0.04, out),
            b = at(x, 0.341, 0.04, out)
          assert.ok(a > 0.383 && a < 0.428 && b > 0.331 && b < a - 0.026, [i, x, a, b])
        }
        for (const x of pockets) {
          // 340 x 300 mm clearance all the way down through both layers
          // of the cabinet, not just at the centre of an apparent hole.
          for (const dx of [-0.17, -0.09, 0, 0.09, 0.17])
            for (const dz of [-0.15, -0.075, 0, 0.075, 0.15]) {
              const depth = at(x + dx, 1.012, 0.128 + dz)
              assert.ok(depth > 0.636 && depth < 0.8, [i, x, dx, dz, depth])
            }
          assert.ok(at(x - Math.sign(x) * 0.25, 1.012, 0.128) < 0.09)
        }
        base.geometry.dispose()
        base.material.dispose()
      }
    },
  )
}
test('搬出側を含む筐体全八台で、Blenderの受取斜面が両穴の中心線に乗る', () => {
  const b = Buffer.from(fitout.game, 'base64'),
    points = []
  for (let j = 0; j < b.length;) {
    const p = [6, 8, 10].map((off) => b.readInt16LE(j + off) / 2000)
    if (Math.abs(p[1] - 0.323) < 0.0003) points.push(p)
    j += 26 + (b[j + 1] & 4 ? 8 : 0)
  }
  assert.equal(points.length, 16)
  for (let side = 0; side < 2; side++)
    for (const z of rows)
      for (const x of [-0.415, 0.415]) {
        const sign = side ? -1 : 1
        assert.ok(
          points.some(
            ([u, , v]) => Math.hypot(u - (aisles[side] + sign * 0.102), v - (z - sign * x)) < 0.001,
          ),
        )
      }
})

test('Di PUNTOの立て看板は踊り場の右側に置き、通り抜けできる幅を残す', (t) => {
  const world = new World(false),
    saved = globalThis.document
  const ctx = new Proxy({}, { get: () => () => {} })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    if (saved) globalThis.document = saved
    else delete globalThis.document
  })
  arcadeNeighbours(world)
  const at = (x, z) => world.clear(...front((span / 2 + 2.9) / 2 + x, z), 0.255)
  assert.equal(at(3.56, 0.602), false)
  assert.equal(at(3.56, 0.94), true)
  assert.equal(at(2.74, 0.61), true)
})

for (const mobile of [false, true]) {
  test(
    (mobile ? '軽量' : '通常') + '　完成品の両穴に通過幅が残り、箱の手前と奥が実際に二本の棒に載る',
    () => {
      const s = new Store(new World(mobile), new T.Vector3(), 0, 8.4, 37)
      const frames = []
      for (const [i, x] of aisles.entries()) {
        const yaw = ((i ? -1 : 1) * Math.PI) / 2
        for (const [j, z] of rows.entries()) {
          s.fixture(x, z, yaw, () => craneCabinet(s, i, j))
          frames.push(new T.Matrix4().makeRotationY(yaw).setPosition(x, 0, z))
        }
      }
      furnish(s, 'game')
      const material = new T.MeshBasicMaterial({ side: T.DoubleSide })
      const layers = [s.base, s.goods, s.small].map((batch) => batch.mesh(material))
      const ray = new T.Raycaster()
      frames.forEach((frame, i) => {
        const cast = (x, y, z, dy, far) => {
          ray.ray.origin.set(x, y, z).applyMatrix4(frame)
          ray.ray.direction.set(0, dy, 0)
          ray.far = far
          return ray.intersectObjects(layers, false)[0]?.distance ?? Infinity
        }
        // Probe the top of each parked head outside the central cable.
        // No parked right head on the bay with the motorised carriage.
        const stationary = i === 1 ? [-0.449] : [-0.443, 0.427]
        for (const [j, x] of stationary.entries()) {
          const z = i !== 1 && (i + j) % 2 ? 0.211 : -0.261
          assert.ok(cast(x, 1.938, z + 0.048, -1, 0.073) < 0.073, [i, x, z])
        }
        if (i === 1) assert.equal(cast(0.447, 1.938, 0.259, -1, 0.116), Infinity)
        for (const u of pockets) {
          for (const dx of [-0.156, 0, 0.156])
            for (const dz of [-0.13, 0, 0.13]) {
              // Start below the rods for bridge setups. The centre toy must
              // remain entirely on the felt outside both openings.
              const drop = cast(u + dx, softCabinet(i) ? 1.532 : 0.952, 0.128 + dz, -1, 1.42)
              const floor = (softCabinet(i) ? 1.532 : 0.952) - drop
              assert.ok(floor >= 0.26 && floor < 0.38, [i, u, dx, dz, floor])
            }
          if (softCabinet(i)) continue
          for (const z of [-0.028, 0.226])
            for (const x of [u - 0.096, u - 0.048, u, u + 0.048, u + 0.096]) {
              // Cast from outside the rod and identify the two opposing
              // faces, rather than accepting any two coincident surfaces.
              ray.ray.origin.set(x, 0.964, z).applyMatrix4(frame)
              ray.ray.direction.set(0, 1, 0)
              ray.far = 0.049
              const hits = ray.intersectObject(layers[1], false)
              const top = hits.find((v) => v.face.normal.y > 0.9)?.point.y
              const bottom = hits.find((v) => v.face.normal.y < -0.999 && v.point.y > 0.99)?.point.y
              assert.ok(Math.abs(bottom - 1.003) < 0.0001, [i, u, z, x, bottom])
              // The 9-sided rod has a slight flat at the crest.
              assert.ok(bottom - top >= -0.00001 && bottom - top < 0.0011, [i, u, z, x, top, bottom])
            }
        }
      })
      for (const m of layers) m.geometry.dispose()
      material.dispose()
    },
  )
}
