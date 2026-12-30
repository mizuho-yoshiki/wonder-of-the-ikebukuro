import test from 'node:test'
import assert from 'node:assert/strict'
import { surveyRetail } from '../design/retail.mjs'
import { doorIsClear, viewThrough } from '../design/frontage.mjs'
import { shiftRoute, workers } from '../src/shops/staff.ts'
import { Vector3 } from 'three'
import { blank } from '../src/shops/signs.ts'
import { enamel, metal, print, reeded } from '../src/shops/mesh.ts'

// Clear area in the finished geometry. A reflective surface alone must
// not be enough to turn a picture window into a private dining room.
const ranges = [
  [0, 0.006, ['noodles']],
  [0.02, 0.065, ['tsukemen']],
  [0.095, 0.18, ['skewers']],
  [0.195, 0.25, ['restaurant']],
  [0.255, 0.32, ['soba', 'ramen']],
  [0.325, 0.45, ['izakaya', 'records']],
  [0.455, 0.6, ['charcoal', 'gyoza', 'wok', 'parlor']],
  [0.63, 0.78, ['rice', 'bottles']],
  [0.82, 0.96, ['bakery', 'patisserie']],
]
const names = ranges.flatMap(([, , group]) => group)

// Between the plinth and the head box, check the swept volume of the
// slats, bottom rail and vertical stiffeners. Both sides of the track
// matter: hanging fixtures are outside, door fittings are inside.
function checkShutter(group, gate) {
  const z = group.worldToLocal(gate.position.clone()).z
  const slats = gate.geometry.attributes.position
  let back = Infinity,
    face = -Infinity,
    rail = -Infinity
  for (let i = 0; i < slats.count; i++) {
    const depth = z + slats.getZ(i)
    back = Math.min(depth, back)
    face = Math.max(depth, face)
    if (slats.getY(i) > 0 && slats.getY(i) < 0.125) rail = Math.max(depth, rail)
  }
  assert.ok(back < rail && rail < face)
  const side = group.userData.frontageWidth / 2 - 0.155
  for (const { geometry: g } of group.children) {
    const index = g.index.array,
      p = g.attributes.position.array
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i] * 3,
        b = index[i + 1] * 3,
        c = index[i + 2] * 3
      if (
        Math.min(p[a + 1], p[b + 1], p[c + 1]) >= 2.49 ||
        Math.max(p[a + 1], p[b + 1], p[c + 1]) <= 0.132 ||
        Math.max(p[a + 2], p[b + 2], p[c + 2]) <= back
      )
        continue
      const near = Math.min(p[a + 2], p[b + 2], p[c + 2])
      if (near >= face) continue
      const l = Math.min(p[a], p[b], p[c]),
        r = Math.max(p[a], p[b], p[c])
      const upright = l < -side || r > side || (l < 0.075 && r > -0.075)
      assert.ok(!upright && near >= rail, group.name + ' shutter at ' + [l, r, near])
    }
  }
}

// The sliding leaf passes in front of the fixed notice at the rice counter.
// Sample the actual corners after batching in both door positions.
function checkRiceNotice(root) {
  const depths = [0.114, 0.118, 0.119]
  const corners = depths.map(() => new Set())
  for (const child of root.children) {
    const { position: p, surface } = child.geometry.attributes
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + 0.141,
        y = p.getY(i) - 0.591,
        z = p.getZ(i)
      if (Math.abs(x) < 0.22 && Math.abs(y) < 0.3)
        assert.ok(z <= 0.1191 || z >= 0.128, 'こめ屋の掲示と戸のすきま ' + z)
      const k = depths.findIndex((d) => Math.abs(d - z) < 1e-5)
      if (k < 0 || (k === 2 && surface.getX(i) !== print)) continue
      if (
        Math.abs(Math.abs(x) - (k === 2 ? 0.222 : 0.239)) < 1e-5 &&
        Math.abs(Math.abs(y) - (k === 2 ? 0.305 : 0.322)) < 1e-5
      )
        corners[k].add([Math.sign(x), Math.sign(y)].join(','))
    }
  }
  assert.deepEqual(
    corners.map((s) => s.size),
    [4, 4, 4],
    'こめ屋の下地両面と印刷の四隅',
  )
}

// Sample the actual leaf and its fittings, not just the collision path.
// A printed notice is a quad on the opaque mesh. Clear glass travels
// on its own mesh. No low-detail or close-up parts may stay in the gap.
function watchLeaf(shop, key, centre) {
  const distance = ['parlor', 'tsukemen'].includes(key) ? 1.136 : 1.13
  const tracked = []
  const found = new Set()
  for (const child of shop.children) {
    const { position: p, surface, uv } = child.geometry.attributes
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      if (Math.abs(x - centre) > 0.53 || y < 0.93 || y > 1.93 || z < -0.26 || z > 0.08) continue
      const kind = surface.getX(i)
      found.add(kind)
      if (kind === reeded)
        assert.ok(Math.abs((uv.getX(i) - 0.5) * 8 - (x - centre)) < 1e-5, key + ' rib spacing')
      tracked.push({ p, i, x, uv, u: uv.getX(i) })
    }
  }
  // The inner edges of the full-height glass panes sit outside that box.
  const clear = !['noodles', 'tsukemen'].includes(key)
  if (clear) {
    const { position: p, uv } = shop.children[1].geometry.attributes
    const count = tracked.length
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      if (Math.abs(x - centre) < 0.54 && p.getZ(i) < 0) tracked.push({ p, i, x, uv, u: uv.getX(i) })
    }
    assert.ok(tracked.length >= count + 4, key + ' glass')
  } else assert.ok(found.has(reeded), key + ' privacy glass')
  assert.ok(found.has(print) && found.has(metal), key + ' notice and handle')
  return (fraction) => {
    for (const { p, i, x, uv, u } of tracked) {
      assert.ok(Math.abs(p.getX(i) - x - fraction * distance) < 1e-5, key + ' fitting')
      assert.equal(uv.getX(i), u, key + ' texture')
    }
  }
}

for (const mobile of [false, true]) {
  test(`${mobile ? '軽量' : '通常'}　飲食・食品店16店の正面と斜めの開口、戸と店員の通過幅`, () => {
    const { w, shift } = surveyRetail(mobile)
    const shop = (key) => w.scene.getObjectByName('shop/' + key)
    shift(1)
    checkRiceNotice(shop('rice'))
    // Both the recessed noodle ticket machine (lip z=.227) and Mimosa's
    // packing return are behind the continuous, 445 mm deep shop boundary.
    for (const [id, x] of [
      ['noodles', -2.37],
      ['patisserie', -1.14],
      ['patisserie', 0.33],
    ]) {
      const clear = (z) => {
        const v = shop(id).localToWorld(new Vector3(x, 0, z))
        return w.clear(v.x, v.z, 0.255)
      }
      for (const z of [-1.35, -0.67, 0, 0.227, 0.42, 0.65])
        assert.equal(clear(z), false, id + ' counter ' + z)
      for (const z of [0.78, 1, 1.2]) assert.equal(clear(z), true, id + ' pavement ' + z)
    }
    const [u, v, width, height] = blank
    let samples = 0
    for (const root of w.scene.children.filter((g) => g.name.startsWith('shop/'))) {
      root.traverse((o) => {
        const { surface, uv } = o.geometry?.attributes ?? {}
        if (!surface || !uv) return
        for (let i = 0; i < surface.count; i++) {
          if (surface.getX(i) !== enamel) continue
          // Blender bays use the paired sentinel for an unwrapped solid.
          // Never accept just one zero, or a UV on the menu border.
          if (uv.getX(i) === 0 && uv.getY(i) === 0) continue
          const x = uv.getX(i) * 2048,
            y = (1 - uv.getY(i)) * 1024
          // The cylindrical seam overshoots the unprinted patch (up to
          // 1.88 texels on the eight-sided bottle). It must not pick up
          // poster ink from there, or carry any actual label.
          assert.ok(
            x >= u - 2 && x <= u + width + 2 && y >= v && y <= v + height,
            root.name + ' printed enamel',
          )
          samples++
        }
      })
    }
    assert.ok(samples > 0)
    const before = new Map()
    for (const [low, high, ids] of ranges) {
      for (const key of ids) {
        const group = shop(key)
        const score = viewThrough(group)
        assert.ok(score >= low && score <= high, key + ' ' + score)
        before.set(key, score)
        checkShutter(group, w.scene.getObjectByName('shutter/' + key))
      }
    }
    assert.equal(before.size, 16)
    for (const yaw of [-Math.PI / 6, Math.PI / 6]) {
      const read = (key) => viewThrough(shop(key), 1.05, 2.15, 55, yaw)
      assert.ok(read('noodles') < 0.01 && read('tsukemen') < 0.07)
      for (const key of ['skewers', 'restaurant']) assert.ok(read(key) < 0.24, key)
      for (const key of ['bakery', 'patisserie']) assert.ok(read(key) > 0.73, key)
    }
    // Glance back along the pavement. Looking between the moving leaf
    // and its jamb must not expose the kitchen at a grazing angle.
    for (const degrees of [-75, -60, 60, 75]) {
      const yaw = (degrees * Math.PI) / 180
      assert.ok(viewThrough(shop('noodles'), 1.05, 2.15, 55, yaw) < 0.001, 'pocket ' + degrees)
      assert.ok(viewThrough(shop('tsukemen'), 1.05, 2.15, 55, yaw) < 0.06, 'blinds ' + degrees)
    }
    // Check the closed lower halves separately; a row of high windows
    // should not reveal the seats underneath.
    for (const key of ['noodles', 'tsukemen', 'skewers', 'restaurant', 'soba'])
      assert.ok(viewThrough(shop(key), 0.85, 1.08, 23) < 0.115, key)

    const passages = workers.filter(([key]) => names.includes(key))
    assert.equal(passages.length, 15)
    const leaves = []
    const doors = passages.map(([key, x, z]) => {
      const group = shop(key)
      const { points } = shiftRoute(key, group, x, z)
      const exit = points.findIndex(([, , z]) => z >= 0)
      assert.ok(exit > 0, key)
      const centre = points[exit - 1][1]
      assert.equal(centre, points[exit][1], key)
      assert.ok(!doorIsClear(group, centre), key + ' before')
      if (['records', 'charcoal', 'noodles', 'parlor', 'tsukemen'].includes(key))
        leaves.push(watchLeaf(group, key, centre))
      return [key, centre]
    })
    assert.equal(leaves.length, 5)
    // The lamp, ticket machine and handle stay on screen. The hidden
    // kitchen returns in the same meshes as soon as the door opens.
    const room = shop('noodles').children
    const counts = () => room.map(({ geometry: g }) => Math.min(g.index.count, g.drawRange.count))
    const closed = counts()
    shift(0.5)
    checkRiceNotice(shop('rice'))
    const open = counts()
    for (const i of [0, 2, 3]) assert.ok(closed[i] > 0 && closed[i] < open[i], 'interior layer ' + i)
    for (const [key, x] of doors) assert.ok(doorIsClear(shop(key), x), key + ' doorway')
    for (const verify of leaves) verify(1)
    shift(1)
    for (const verify of leaves) verify(0)
    assert.deepEqual(counts(), closed)
    for (const [key, x] of doors) {
      assert.ok(!doorIsClear(shop(key), x), key + ' return')
      assert.equal(viewThrough(shop(key)), before.get(key), key)
    }
  })
}
