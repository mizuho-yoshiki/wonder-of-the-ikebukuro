import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import * as T from 'three'
import { World } from '../src/world.ts'
import { stationAt, counterPoint, hatchAngle } from '../src/west.ts'
import { pieces, clearance } from './shop-space.mjs'
import { wingFeatures } from '../src/shops/department.ts'

async function build(mobile) {
  // Keep the runtime meshes, counter pivot and colliders. No time step or
  // in-store characters are required for this floor-space test.
  const hooks = registerHooks({
    resolve(name, ctx, next) {
      if (name === './avatar/people' && ctx.parentURL.endsWith('/stationCafe.ts'))
        return next('data:text/javascript,export function actor(){throw Error("unexpected person")}', ctx)
      if (name.startsWith('.') && !/\.(ts|js)$/.test(name)) name += '.ts'
      return next(name, ctx)
    },
  })
  const old = globalThis.document
  const p = new Proxy(
    { measureText: (v) => ({ width: v.length * 14 }), createLinearGradient: () => ({ addColorStop() {} }) },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  globalThis.document = { createElement: () => ({ getContext: () => p }) }
  try {
    const { travelOffice } = await import('../src/travel.ts')
    const { stationCafe } = await import('../src/stationCafe.ts')
    const w = new World(mobile)
    travelOffice(w)
    stationCafe(w)
    return w
  } finally {
    hooks.deregister()
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
}

const near = (a, b) => Math.abs(a - b) < 0.0007
test('東武の二つの扉、掲示と三つの窓に別々の金物と受け台が載る', () => {
  const gate = pieces('northGate')
  const leaves = pieces('bridgeGate')
  const metal = (rows) => rows.filter((r) => r.color === 0xb99a6f && near(r.size[0], 0.051))
  assert.equal(metal(gate).length, 4)
  assert.equal(metal(leaves).length, 8)
  const wings = wingFeatures.slice(1).map(pieces)
  assert.equal(new Set(wings.map((r) => r.length)).size, 3)
  assert.equal(pieces('tobu').filter((r) => near(r.size[1], 1.714)).length, 4)
  const clamps = wings[1].filter((r) => near(r.size[2], 0.377))
  assert.equal(clamps.length, 12)
  assert.ok(clamps.every((r) => r.xyz[2] - r.size[2] / 2 <= -1.446))
})
test('豆乳の4品は実寸の木枠より奥に別札を立て、甘味・南面と混ぜない', () => {
  const cards = pieces('soya').filter((r) => r.uv?.[2] === 89 && r.uv[3] === 45)
  assert.equal(cards.length, 4)
  assert.equal(new Set(cards.map((c) => String(c.uv))).size, 4)
  cards.sort((a, b) => a.xyz[0] - b.xyz[0])
  for (const [i, r] of cards.entries()) {
    const [x, y, z] = r.xyz
    assert.ok(near(x, -2.894 + 0.62 * (i - 1.5) + 0.079))
    assert.ok(y > 1.18 && y < 1.35)
    assert.ok(z + 0.5 * r.size[1] < -1.72 - (y - 1.368) * Math.tan(0.477))
  }
  const strips = pieces('soya').filter((o) => o.uv?.[2] === 390)
  assert.deepEqual(strips.map((o) => o.uv[1]).sort(), [604, 732])
  for (const o of strips) {
    const [x, y, z] = o.xyz
    assert.ok(near(Math.abs(x + 2.894), 0.93))
    assert.ok(y > 1.44 && y < 1.47)
    const pane = -1.72 - (y - 1.368) * Math.tan(0.477)
    assert.ok(z <= pane - 0.005 && z > pane - 0.023)
  }
  const desserts = pieces('meet')
  assert.ok(desserts.some((r) => near(r.xyz[0], 0.921)))
  for (const key of ['hall', 'salon', 'clothing', 'meet'])
    assert.equal(pieces(key).filter((r) => r.uv?.[2] === 89).length, 0)
})

for (const mobile of [false, true]) {
  test('旅行相談の座面、筆記面、係員側の通路 ' + (mobile ? '軽量' : '通常'), async () => {
    const w = await build(mobile)
    const children = ['travel/office', 'travel/paperwork', 'travel/glazing'].map((name) =>
      w.scene.getObjectByName(name),
    )
    const section = { name: '旅行窓口', children }
    const probe = children[0].geometry.attributes.position
    for (const x of [-3.18, -1.24]) {
      const heights = (cx, z) => {
        const values = []
        for (let i = 0; i < probe.count; i++)
          if (near(probe.getX(i), cx) && near(probe.getZ(i), z)) values.push(probe.getY(i))
        return Math.max(...values.filter((v) => v < 1.1))
      }
      const seat = heights(x + 0.2605, -4.571)
      const top = heights(x + 0.959, -5.3015)
      assert.ok(near(seat, 0.4565) && near(top, 0.8025), [seat, top])
      clearance(section, '膝まわり', [x - 0.232, seat + 0.009, -5.59], [x + 0.232, 0.728, -5.087])
      assert.ok(!w.clear(...stationAt(x, -4.84), 0.2))
      assert.ok(w.clear(...stationAt(x + 0.686, -4.702), 0.284))
    }
    clearance(section, '机の後ろから収納の前', [-4.41, 0.034, -7.103], [-0.463, 2.11, -6.391])
    assert.equal(w.clear(...stationAt(-4.5, -5.596), 0.136), false)
    assert.ok(w.clear(...stationAt(-2.29, -3.271), 0.297))
  })
  test(
    '駅カフェの袋は斜め窓口の中に収まり、バリスタ1人分の横移動とカップ受取域を空ける ' +
      (mobile ? '軽量' : '通常'),
    async () => {
      const w = await build(mobile)
      for (const key of [
        'travel/office',
        'travel/paperwork',
        'stationAt-coffee/store',
        'stationAt-coffee/products',
      ]) {
        const m = w.scene.getObjectByName(key).material
        const shader = {
          uniforms: {},
          vertexShader: '#include <begin_vertex>',
          fragmentShader: '#include <map_fragment>',
        }
        m.onBeforeCompile(shader)
        assert.match(
          shader.fragmentShader,
          /if \( vMapUv\.x > 0\. \) \{\s*#include <map_fragment>\s*\}/,
          key,
        )
      }
      const children = ['store', 'products', 'windows'].map((k) => {
        const g = w.scene.getObjectByName('stationAt-coffee/' + k).geometry.clone()
        const [x, z] = counterPoint(0, 0)
        g.translate(-x, 0, -z).rotateY(-hatchAngle)
        return { geometry: g }
      })
      const bar = { name: '窓口', children }
      const bags = pieces('stationBar').filter((o) => o.uv)
      assert.equal(bags.length, 3)
      for (const [j, bag] of bags.sort((a, b) => a.xyz[0] - b.xyz[0]).entries()) {
        assert.deepEqual(bag.uv, [508 + j * 145, 584, 144, 230])
        const [x, y, z] = bag.xyz
        assert.ok(Math.abs(x - (7.587 + 0.16 * j)) < 0.001)
        assert.ok(y > 1.15 && y < 1.19 && z > -3.45 && z < -3.4)
        const normal = new T.Vector3(0, 0, 1).applyQuaternion(new T.Quaternion(...bag.q))
        assert.ok(normal.z > 0.97)
      }
      clearance(bar, '作業通路', [5.68, 0.06, -4.913], [9.26, 1.934, -4.195])
      clearance(bar, '商品を渡す空間', [6.834, 1.509, -4.088], [7.395, 2.106, -3.147])
      assert.equal(w.clear(...stationAt(...counterPoint(7.133, -3.5)), 0.188), false)
      assert.ok(w.clear(...stationAt(...counterPoint(7.72, -2.692)), 0.25))
    },
  )
}
