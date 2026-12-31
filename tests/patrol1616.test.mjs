import assert from 'node:assert/strict'
import test from 'node:test'
import { DoubleSide, Mesh, Raycaster, Vector3 } from 'three'
import { approachBounds } from '../src/approachLayout.ts'
import { parkAccessBounds } from '../src/parkAccess.ts'
import { parkBoundaryBounds } from '../src/parkBoundary.ts'
import { elevation } from '../src/pavement.ts'
import { market } from '../src/shops/market.ts'
import { Store, print, wood } from '../src/shops/mesh.ts'
import { poster } from '../src/shops/signs.ts'
import { ribs } from '../src/tactile.ts'
import { crossings, signal, signalPost } from '../src/traffic/network.ts'
import { chainSag, railings } from '../src/traffic/rails.ts'
import { World } from '../src/world.ts'

for (const mobile of [false, true]) {
  const quality = mobile ? '軽量' : '通常'

  test(`こめ屋のポスターは横桟の手前にあり、木の台紙が桟に接する・${quality}`, () => {
    const shop = new Store(new World(mobile), new Vector3(), 0, Math.hypot(4.24, 0.14), 4 * 1231 + 52)
    market(shop, 1)
    const mesh = new Mesh(shop.base.geometry())
    mesh.material.side = DoubleSide
    const [left, top, width, height] = poster(4)
    // Look through the print at the height of the rail, including both edges.
    for (const x of [-0.35, -0.141, 0.068]) {
      const ray = new Raycaster(new Vector3(x, 0.452, 0.25), new Vector3(0, 0, -1), 0, 0.14)
      const hits = ray.intersectObject(mesh)
      assert.deepEqual(
        hits.map(({ face }) => mesh.geometry.attributes.surface.getX(face.a)),
        [print, wood, wood, wood],
      )
      const [paper, front, ...contact] = hits
      assert.ok(paper.face.normal.z > 0 && front.face.normal.z > 0)
      const u = paper.uv.x * 2048
      const v = (1 - paper.uv.y) * 1024
      assert.ok(left < u && u < left + width && top < v && v < top + height)
      assert.ok(paper.distance < front.distance)
      // The back of the 4 mm board touches the front of the rail.
      assert.ok(contact[0].face.normal.z * contact[1].face.normal.z < 0)
      for (const hit of contact) assert.ok(Math.abs(hit.distance - front.distance - 0.004) < 1e-5)
    }
    mesh.geometry.dispose()
    mesh.material.dispose()
  })

  test(`公園東側の鎖2本は形状と通行判定が一致し、点字ブロックと横断口は往復できる・${quality}`, () => {
    const w = new World(mobile)
    // Stub only the canvas used to draw the nearby bus information board.
    const previous = globalThis.document
    const pen = new Proxy(
      { createLinearGradient: () => ({ addColorStop() {} }) },
      { get: (obj, key) => obj[key] ?? (() => {}) },
    )
    globalThis.document = { createElement: () => ({ getContext: () => pen }) }
    try {
      railings(w)
    } finally {
      if (previous === undefined) delete globalThis.document
      else globalThis.document = previous
    }
    parkAccessBounds(w)
    parkBoundaryBounds(w)
    approachBounds(w)
    for (const i of crossings.keys())
      for (const end of [0, 1]) w.disc(...signalPost(signal(i), end), 0.119)

    const mesh = w.scene.getObjectByName('West exit / guardrails')
    for (const [x, z, u, v] of [
      [31.68, -6.38, 31.71, -4.87],
      [31.28, 9.03, 31.19, 9.73],
    ]) {
      const a = (x + u) / 2
      const b = (z + v) / 2
      const y = elevation(a, b) + 0.747 - chainSag(Math.hypot(u - x, v - z))
      const ray = new Raycaster(new Vector3(a - 0.4, y, b), new Vector3(1, 0, 0), 0, 0.8)
      assert.ok(ray.intersectObject(mesh).some((hit) => Math.abs(hit.point.x - a) < 0.02))
      for (let i = 0; i <= 100; i++) {
        const px = x + ((u - x) * i) / 100
        const pz = z + ((v - z) * i) / 100
        assert.ok(w.clear(px - 1.1, pz) && w.clear(px + 1.6, pz))
        assert.ok(w.move(px - 1.1, pz, 2.7, 0)[0] < px)
        assert.ok(w.move(px + 1.6, pz, -2.7, 0)[0] > px)
      }
    }
    const guides = [...ribs()].filter(([x, z]) => x > 26 && x < 31 && z > -20 && z < 14)
    assert.equal(guides.length, 3)
    function walk(x, z, u, v) {
      assert.ok(w.clear(x, z) && w.clear(u, v))
      const [a, b] = w.move(x, z, u - x, v - z)
      assert.ok(Math.hypot(a - u, b - v) < 1e-5)
    }
    for (const [x, z, u, v] of [...guides, ...crossings.slice(0, 2).map((pair) => pair.flat())]) {
      walk(x, z, u, v)
      walk(u, v, x, z)
    }
  })
}
