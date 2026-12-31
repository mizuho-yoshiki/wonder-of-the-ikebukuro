import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleBouquet, surveyRetail } from '../design/retail.mjs'
import { retailOpaque } from '../src/shops/retailMaterial.ts'
import { Vector3, Triangle, Ray, Texture } from 'three'
import { shiftRoute, workers } from '../src/shops/staff.ts'
import { fitout } from '../src/shops/fitout.ts'
import { Batch, Recipe, Store } from '../src/shops/mesh.ts'
import { pieces, clearance } from './shop-space.mjs'

test('Blenderで作った無地の筐体はアトラスを読まず、印刷面と陰影は有効なUVを保つ', () => {
  const film = pieces('film')
  for (const Type of [Batch, Recipe])
    for (const lit of [true, false]) {
      const batch = new Type(0, false, lit)
      const rows = [
        film.find((p) => p.mesh.userData.solidFitting && !p.uv),
        film.find((p) => p.uv && p.kind === 5),
        pieces('guitar').find((p) => p.kind === 64),
      ]
      assert.ok(rows.every(Boolean))
      for (const { mesh, color, xyz, size, kind, q, uv } of rows)
        batch.add(mesh, color, xyz, size, kind, q, uv)
      const g = batch.geometry()
      const limit = rows[0].mesh.attributes.position.count
      const uv = g.attributes.uv
      assert.ok(uv.count > limit)
      for (let i = 0; i < uv.count; i++) {
        assert.equal(uv.getX(i) > 0, i >= limit)
        assert.equal(uv.getY(i) > 0, i >= limit)
      }
      const tail = uv.count - rows[2].mesh.attributes.position.count
      assert.ok(Math.max(...Array.from({ length: uv.count - tail }, (_, j) => uv.getX(tail + j))) > 0.98)
      assert.ok(Math.min(...Array.from({ length: uv.count - tail }, (_, j) => uv.getY(tail + j))) < 0.02)
      g.dispose()
    }
})

test('軽量画質はレンズの微細な目盛だけを省き、レンズ・値札・台座を残す', () => {
  const full = pieces('film')
  const reduced = pieces('film', true)
  const preserved = full.filter(
    ({ size, tier }) => !(tier === 2 && size[0] === 0.0015 && size[1] === 0.0015 && size[2] === 0.005),
  )
  assert.equal(full.length - preserved.length, 23 * 9)
  assert.deepEqual(reduced, preserved)
})

test('カメラ以外の全区画は軽量でも同じ部品数と向きを保つ', () => {
  const keys = Object.keys(fitout).filter((key) => key !== 'film')
  assert.ok(keys.length >= 31)
  for (const key of keys) assert.deepEqual(pieces(key, true), pieces(key), key)
})

test('店の基本形と近景の素材は印刷面だけをサンプルする', () => {
  // Run the real shader hooks. The original Three.js branch must remain
  // between the zero-UV guard and the closing block on all fitting paths.
  for (const tier of [0, 1, 2])
    for (const mobile of [true, false]) {
      const material = retailOpaque(new Texture(), {}, tier ? { value: 1 } : undefined, false, mobile)
      const shader = {
        uniforms: {},
        vertexShader: '#include <begin_vertex>',
        fragmentShader: '#include <map_fragment>',
      }
      material.onBeforeCompile(shader)
      const body = shader.fragmentShader
      const guard = body.indexOf('if(vMapUv.x>0.')
      assert.ok(
        guard >= 0 &&
          body.indexOf('#include <map_fragment>') > guard &&
          body.indexOf('texture2D(diningMap,') > guard,
      )
      material.dispose()
    }
})

test('実際の店とレシピを通したときもレンズの目盛207個だけが減る', () => {
  const shops = [false, true].map((mobile) => {
    const store = new Store({ mobile }, new Vector3(), 0, 4, 42)
    store.fit('film')
    assert.ok(store.small instanceof Recipe)
    assert.equal(store.small.mobile, mobile)
    return store
  })
  const [normal, compact] = shops
  const marks = normal.small.parts.filter(
    ({ args: [, , , scale, kind] }) => kind === 20 && scale.join(',') === '0.0015,0.0015,0.005',
  )
  assert.equal(marks.length, 207)
  assert.equal(normal.base.indexCount, compact.base.indexCount)
  assert.equal(normal.goods.indexCount, compact.goods.indexCount)
  assert.deepEqual(
    normal.small.parts.filter((part) => !marks.includes(part)),
    compact.small.parts,
  )
  assert.equal(
    normal.small.indexCount - compact.small.indexCount,
    marks.reduce((sum, p) => sum + p.length, 0),
  )
})

function parts(key, w, h, d) {
  return pieces(key).filter(({ size }) => size[0] === w && size[1] === h && size[2] === d)
}

test('楽器の壁は10個の吊り具を使い、手前の2本は台に載る。弦の包みは別置き', () => {
  const hang = parts('guitar', 0.092, 0.045, 0.219)
  assert.equal(hang.length, 10)
  const guitars = pieces('guitar')
  for (const {
    xyz: [x, y, z],
  } of hang) {
    const neck = guitars.filter(
      (p) =>
        p.tier === 0 &&
        p.size[1] > 0.35 &&
        p.size[0] < 0.07 &&
        Math.abs(p.xyz[0] - x) < 0.001 &&
        Math.abs(p.xyz[2] - z) < 0.16,
    )
    assert.ok(neck.some((p) => p.xyz[1] + p.size[1] * 0.5 >= y - 0.04))
  }
  const front = parts('guitar', 0.061, 0.578, 0.016).filter((p) => p.xyz[2] > -1)
  assert.equal(front.length, 2)
  assert.equal(parts('guitar', 0.164, 0.012, 0.159).length, 7)
})

test('理容の2席は油圧台の中心に載り、異なる角度で奥の鏡に向く', () => {
  const seats = parts('barber', 0.688, 0.173, 0.632)
  const base = parts('barber', 0.725, 0.05, 0.725)
  assert.equal(seats.length, 2)
  assert.equal(base.length, 2)
  const byX = (a, b) => a.xyz[0] - b.xyz[0]
  base.sort(byX)
  for (const [
    i,
    {
      xyz: [x, y, z],
      q,
    },
  ] of seats.sort(byX).entries()) {
    const mount = base[i]
    assert.ok(Math.hypot(x - mount.xyz[0], z - mount.xyz[2]) < 0.065)
    assert.ok(y > 0.5 && y < 0.68)
    assert.ok(Math.abs(q.y) > 0.98)
  }
  assert.ok(Math.abs(seats[0].q.dot(seats[1].q)) < 0.995)
})

test('カメラの二段のフェルト敷きと奥の雛段、古書の表紙と本文、陶器の釉薬、薬の受け皿を分ける', () => {
  const trays = parts('film', 2.477, 0.016, 0.589)
  assert.equal(trays.length, 2)
  for (const {
    xyz: [, y, z],
  } of trays) {
    assert.ok(
      parts('film', 2.428, 0.01, 0.237).some(
        ({ xyz: v }) => v[2] < z && Math.abs(v[1] - y - 0.139) < 0.001,
      ),
    )
  }
  const pages = parts('books', 0.216, 0.302, 0.033)
  assert.ok(pages.length >= 4)
  assert.equal(pages.length, parts('books', 0.233, 0.31, 0.01).length)
  const sections = pieces('books').filter((p) => p.uv?.[1] === 944 && p.size[0] === 0.081)
  assert.equal(sections.length, 10)
  for (const {
    xyz: [x, y],
    uv,
  } of sections) {
    const row = Math.round((y - 0.62) / 0.432)
    const index = (row * 2 + (x - Math.sign(x) * 1.873 > 0 ? 1 : 0)) % 4
    assert.equal(uv[0], (4 + index) * 120, '古書の分類と左右の札 ' + [x, y])
  }
  const glaze = parts('pottery', 0.112, 0.21, 0.016)
  assert.equal(glaze.length, 24)
  assert.equal(new Set(glaze.map((p) => p.color)).size, 12)
  assert.equal(parts('pharmacy', 0.388, 0.02, 0.246).length, 2)
})
test('花店2店は各バケツの内側に水面があり、背の違う鉢や花束を使い分ける', () => {
  for (const key of ['flowers', 'bouquet']) {
    const pails = pieces(key).filter(
      (p) => p.size[1] === 0.261 && p.size[0] === p.size[2] && [0.316, 0.24].includes(p.size[0]),
    )
    const water = pieces(key).filter((p) => p.color === 0x1e2921)
    assert.ok(pails.length > 3)
    for (const {
      xyz: [x, y, z],
    } of pails)
      assert.ok(water.some(({ xyz: [a, b, c] }) => x === a && z === c && Math.abs(b - y - 0.1075) < 0.001))
  }
})

for (const mobile of [false, true]) {
  test(
    (mobile ? '軽量' : '通常') + '　店員の位置、歩道からカウンターまでの隙間、作業面を実メッシュで確認',
    () => {
      const { w, shift } = surveyRetail(mobile)
      // The former west-facing bay is now the second entrance to Katsuya.
      // Keep the reusable fixture under test, isolated from the playable street.
      assert.equal(w.scene.getObjectByName('shop/bouquet'), undefined)
      assert.ok(!workers.some(([key]) => key === 'bouquet'))
      const reserve = sampleBouquet(w)
      const clear = (key, what, from, to) =>
        clearance(w.scene.getObjectByName('shop/' + key), what, from, to)
      for (const key of [
        'flowers',
        'books',
        'pottery',
        'pharmacy',
        'barber',
        'guitar',
        'bouquet',
        'film',
      ]) {
        const [, x, z] = key === 'bouquet' ? [key, ...reserve.worker] : workers.find(([name]) => name === key)
        clear(key, '店員', [x - 0.28, 0.135, z - 0.28], [x + 0.28, 1.83, z + 0.28])
      }
      const florist = w.scene.getObjectByName('shop/flowers')
      clear('flowers', '受渡し台上', [0.814, 0.993, -0.996], [1.491, 1.425, -0.515])
      // An empty space beside the table is not a handoff surface. Sample the
      // corners and centre of the clear rectangle against the actual top.
      const tri = new Triangle(),
        hit = new Vector3()
      for (const x of [0.814, 1.156, 1.491])
        for (const z of [-0.996, -0.75, -0.515]) {
          const ray = new Ray(new Vector3(x, 1.018, z), new Vector3(0, -1, 0))
          assert.ok(
            florist.children.some(({ geometry }) => {
              if (!geometry) return false
              const {
                attributes: { position },
                index,
              } = geometry
              for (let i = 0; i < index.count; i += 3) {
                tri.setFromAttributeAndIndices(
                  position,
                  index.getX(i),
                  index.getX(i + 1),
                  index.getX(i + 2),
                )
                if (
                  ray.intersectTriangle(tri.a, tri.b, tri.c, false, hit) &&
                  Math.abs(hit.y - 0.989) < 0.001
                )
                  return true
              }
              return false
            }),
            '天板がない ' + x + ', ' + z,
          )
        }
      // Open the sliding leaf as the worker reaches the doorway.
      shift(0.5)
      const books = w.scene.getObjectByName('shop/books')
      const [, ox, oz] = workers.find(([name]) => name === 'books')
      const route = shiftRoute('books', books, ox, oz).points
      for (let i = 1; i < route.length; i++) {
        const [, x, z] = route[i - 1],
          [, s, t] = route[i]
        clear(
          'books',
          'カウンターから開いた戸の先まで ' + i,
          [Math.min(x, s) - 0.28, 0.135, Math.min(z, t) - 0.28],
          [Math.max(x, s) + 0.28, 1.83, Math.max(z, t) + 0.28],
        )
      }
      // Use the same piecewise-linear interpolation as shiftWalk and sample
      // both ends of each crossing segment, including .534, .408 and .363.
      // Store.slider updates the position attributes in place, so this also
      // checks the glass, kick plate and pull while the leaf is sliding.
      const glass = books.children[1]
      assert.ok(glass)
      shift(0.363)
      const rest = glass.geometry.attributes.position.array.slice()
      shift(0.534)
      assert.ok(glass.geometry.attributes.position.array.some((v, j) => Math.abs(v - rest[j]) > 0.8))
      for (let i = 1; i < route.length; i++) {
        const [a, x, z] = route[i - 1],
          [b, u, v] = route[i]
        if (b > 0.66 || a < 0.35) continue
        for (let j = 0; j <= 8; j++) {
          const f = j / 8,
            h = j === 8 ? b : a + (b - a) * f
          if (h < 0.35 || h > 0.66) continue
          shift(h)
          const tx = x + (u - x) * f,
            tz = z + (v - z) * f
          clear('books', '引き戸の移動中 ' + h, [tx - 0.28, 0.135, tz - 0.28], [tx + 0.28, 1.83, tz + 0.28])
        }
      }
      shift(0.5)
      const barber = w.scene.getObjectByName('shop/barber')
      const [, bx, bz] = workers.find(([name]) => name === 'barber')
      const { points } = shiftRoute('barber', barber, bx, bz)
      for (let i = 2; i <= 5; i++) {
        const [, a, b] = points[i - 1],
          [, c, d] = points[i]
        clear(
          'barber',
          '椅子から出入口へ ' + i,
          [Math.min(a, c) - 0.28, 0.135, Math.min(b, d) - 0.28],
          [Math.max(a, c) + 0.28, 1.83, Math.max(b, d) + 0.28],
        )
      }
      clear(
        'bouquet',
        '店頭の花台から包装を受け取る客の通路',
        [-2.879, 0.15, -1.483],
        [1.202, 1.849, -0.823],
      )
      clear('bouquet', '台の横から包み場へ', [0.566, 0.15, -2.351], [1.216, 1.84, -0.258])
      clear('barber', '左席の脇を通って洗髪台へ', [-1.617, 0.14, -2.391], [-0.921, 1.84, -0.354])
      clear('guitar', '修理作業台の手前', [-0.949, 1.092, -1.653], [-0.472, 1.447, -1.245])
      clear('film', 'サービスカウンターの内側', [-1.259, 0.142, -2.374], [0.023, 1.846, -1.77])
      clear('pottery', '商品台と包装台の間', [1.121, 0.146, -1.302], [2.49, 1.646, -0.672])
      clear('pharmacy', '手渡しトレイの上', [1.511, 1.143, -1.678], [1.913, 1.633, -1.441])
      clear('books', '左右の書棚の間', [-0.395, 0.141, -1.399], [0.395, 1.847, -0.493])
    },
  )
}
