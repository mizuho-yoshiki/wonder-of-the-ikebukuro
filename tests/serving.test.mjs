import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { World } from '../src/world.ts'
import { layout, unpack } from './fronts.check.mjs'
import { terraceSkin } from '../src/brasserie.ts'
import { DeckShade } from '../src/shops/deckShade.ts'
import { Batch, Store } from '../src/shops/mesh.ts'
import { diningRoom } from '../src/shops/belgian.ts'
import { parkGrill } from '../src/shops/grillHouse.ts'
import { fitout } from '../src/shops/fitout.ts'

function check(mobile, key, width, make, visit) {
  const s = new Store(new World(mobile), new T.Vector3(), 0, width, 37)
  assert.ok(fitout[key])
  make(s)
  s.fit(key)
  for (const [tier, b] of [s.base, s.goods, s.small].entries()) {
    const g = b.geometry()
    try {
      visit(g, tier)
    } finally {
      g.dispose()
    }
  }
}
for (const mobile of [false, true]) {
  const mode = mobile ? '軽量' : '通常'
  test(mode + '　ベル・オーブのテラス寄りの端からタップの裏へ抜ける通路がある', () => {
    // Walk the length of the bar. Sweep a 70 cm wide volume including
    // clothes, from above the floor to 1.85 m, across the counter end.
    const aisle = new T.Box3(new T.Vector3(-1.209, 0.113, -6.025), new T.Vector3(-0.509, 1.945, -1.316))
    check(mobile, 'belgaube', 8.6, diningRoom, (g) => {
      const t = new T.Triangle()
      for (let i = 0; i < g.index.count; i += 3) {
        t.setFromAttributeAndIndices(
          g.attributes.position,
          g.index.getX(i),
          g.index.getX(i + 1),
          g.index.getX(i + 2),
        )
        if (aisle.intersectsTriangle(t)) assert.fail('通路内 ' + JSON.stringify(t))
      }
    })
  })

  test(mode + '　公園北の焼台と背面収納は斜めの内壁に収まる', () => {
    const width = 4.01528330258277
    check(mobile, 'restaurant', width, parkGrill, (g, tier) => {
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          d = -p.getZ(i)
        if (d < 0.15 || y < 0.08 || y > 2.68) continue
        const side = x < 0 ? -1 : 1
        const slope = x < 0 ? 0.484 : 0.457
        const dist = width / 2 - side * (x - slope * d)
        // The front lintel and the boards on the parcel boundary overlap
        // the timber jambs. Equipment sits inside the inner faces.
        assert.ok(dist >= -0.001)
        if (d > 0.18 && (tier > 0 || dist > 0.02)) assert.ok(dist >= 0.129)
      }
    })
  })
}

// Check full triangles of the built shop, including instanced GLB parts.
// Test each leg in its local frame so diagonal streets need no axis-aligned estimates.
function corridor(name, from, to, floor = 0.113, high = 1.945) {
  const dx = to[0] - from[0],
    dz = to[1] - from[1]
  const axis = new T.Matrix4().makeRotationY(Math.atan2(-dx, -dz)).setPosition(from[0], 0, from[1]).invert()
  const volume = new T.Box3(
    new T.Vector3(-0.325, floor, -Math.hypot(dx, dz)),
    new T.Vector3(0.325, high, 0),
  )
  return (g, world = new T.Matrix4()) => {
    const local = axis.clone().multiply(world)
    const t = new T.Triangle()
    const v = g.attributes.position
    for (let i = 0; i < (g.index?.count ?? v.count); i += 3) {
      t.setFromAttributeAndIndices(
        v,
        g.index?.getX(i) ?? i,
        g.index?.getX(i + 1) ?? i + 1,
        g.index?.getX(i + 2) ?? i + 2,
      )
      t.a.applyMatrix4(local)
      t.b.applyMatrix4(local)
      t.c.applyMatrix4(local)
      if (volume.intersectsTriangle(t)) assert.fail(name + ' ' + JSON.stringify(t))
    }
  }
}

test('串焼きの路地は完成GLBで配膳台を左から回り、背後を横切れる', async () => {
  const site = layout.sites.find((s) => s.name === 'supper')
  const around = corridor('串焼き左', [1.889, -0.666], [1.889, -2.994], 0.137)
  const pass = corridor('串焼き裏', [1.564, -2.682], [5.227, -2.682], 0.137)
  let count = 0
  await unpack(site, false, (scene) => {
    scene.updateMatrixWorld(true)
    const matrix = new T.Matrix4()
    scene.traverse((o) => {
      if (!o.isMesh) return
      for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
        if (o.isInstancedMesh) o.getMatrixAt(j, matrix)
        else matrix.identity()
        matrix.premultiply(o.matrixWorld)
        around(o.geometry, matrix)
        pass(o.geometry, matrix)
        count++
      }
    })
  })
  assert.ok(count > 0)
})

for (const mobile of [false, true]) {
  const mode = mobile ? '軽量' : '通常'
  test(mode + '　ベル・オーブのテラス両側の席から扉へ出られ、上の切文字の隙間から室内が見える', () => {
    const b = new Batch(0, mobile)
    terraceSkin(b, new DeckShade())
    const g = b.geometry()
    try {
      for (const sign of [-1, 1]) {
        corridor('テラス通路', [sign * 0.53, 2.84], [sign * 0.53, -3.18], 0.25)(g)
      }
    } finally {
      g.dispose()
    }
    const signGap = corridor('採光部', [-1.167, 0.218], [-1.167, -0.009], 2.867, 2.974)
    const entrance = corridor('扉から店内', [-0.855, 0.11], [-0.855, -1.385], 0.25)
    let letters = 0
    check(mobile, 'belgaube', 8.6, diningRoom, (geom, tier) => {
      signGap(geom)
      entrance(geom)
      if (tier !== 0) return
      const p = geom.attributes.position
      for (let j = 0; j < p.count; j++) {
        if (
          p.getY(j) > 3.05 &&
          p.getY(j) < 3.55 &&
          p.getZ(j) > 0.045 &&
          p.getZ(j) < 0.07 &&
          Math.abs(p.getX(j)) < 3.1
        )
          letters++
      }
    })
    assert.ok(letters > 150, '切文字が遠景に残る')
  })

  test(mode + '　公園北の調理窓から斜め壁に沿って配膳台の裏へ通れる', () => {
    const cook = corridor('焼台から左端', [-0.615, -1.142], [-0.113, -2.724])
    const turn = corridor('角を回る', [-0.173, -2.555], [-0.022, -2.984])
    const rear = corridor('棚の手前', [-0.057, -2.947], [2.731, -2.947])
    check(mobile, 'restaurant', 4.01528330258277, parkGrill, (g) => {
      cook(g)
      turn(g)
      rear(g)
    })
  })
}
