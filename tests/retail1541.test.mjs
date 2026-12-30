import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { World } from '../src/world.ts'
import { front, gameEntries, gameDoor, gameFixtures, ox, oz } from '../src/nishiike.ts'
import { Batch, Store, film, wrapper, shelfPrint } from '../src/shops/mesh.ts'
import { arcadeArt, campaign } from '../src/shops/prizeArt.ts'
import { panel, sale, banner, pendant, stairGuide } from '../src/shops/drugSigns.ts'
import { gameInterior } from '../src/shops/gameInterior.ts'
import { hall } from '../src/shops/gameHall.ts'
import { metroMarket, metroDoor } from '../src/shops/metroMarket.ts'
import { mart, tavern } from '../src/shops/interiors.ts'
import { blank } from '../src/shops/signs.ts'
import { productAtlas } from '../src/shops/packaging.ts'
import { workers } from '../src/shops/staff.ts'

test('全36品の包装と売場案内に欠けた文字列を印字しない', (t) => {
  const printed = new Set()
  const ctx = new Proxy(
    {
      fillText(text) {
        assert.ok(
          typeof text === 'string' && text.length > 0 && !/undefined|null|NaN/.test(text),
          String(text),
        )
        printed.add(text)
      },
    },
    { get: (obj, k) => obj[k] ?? (() => {}) },
  )
  const old = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    if (old) globalThis.document = old
    else delete globalThis.document
  })
  productAtlas(false)
  for (const label of ['HERBS', 'Fleur', 'SILK', 'S O I', 'カップ麺']) assert.ok(printed.has(label), label)
})

test('ゲームと薬局の掲示はアトラスの枠と無地の領域に収まる', () => {
  for (const sheet of [
    [blank, ...Object.values(arcadeArt), ...[0, 1, 2, 3].map(campaign)],
    [
      blank,
      pendant,
      stairGuide,
      ...[0, 1].map(banner),
      ...[0, 1, 2, 3, 4, 5].map(panel),
      ...Array.from({ length: 12 }, (_, i) => sale(i + 24)),
    ],
  ]) {
    for (const [i, [x, y, w, h]] of sheet.entries()) {
      assert.ok(x > 0 && y > 0 && x + w <= 2048 && y + h <= 1024)
      for (const [a, b, c, d] of sheet.slice(0, i)) {
        assert.ok(x + w <= a || a + c <= x || y + h <= b || b + d <= y)
      }
    }
  }
})

// Check the actual triangles including thin signs, trays and glass. Tests
// based only on vertices miss long counter tops crossing a standing area.
function checkSpace(model, spaces) {
  const tri = new T.Triangle()
  for (const batch of [model.base, model.goods, model.small, model.panes]) {
    const geometry = batch.geometry()
    const p = geometry.attributes.position.array,
      indices = geometry.index.array
    for (let i = 0; i < indices.length; i += 3) {
      tri.a.fromArray(p, 3 * indices[i])
      tri.b.fromArray(p, 3 * indices[i + 1])
      tri.c.fromArray(p, 3 * indices[i + 2])
      for (const [name, box] of spaces) {
        if (box.intersectsTriangle(tri)) assert.fail(name + ' ' + JSON.stringify(tri))
      }
    }
  }
}
function free(name, x, y, z, w, h, d) {
  return [name, new T.Box3().setFromCenterAndSize(new T.Vector3(x, y, z), new T.Vector3(w, h, d))]
}
for (const mobile of [false, true]) {
  const label = mobile ? 'スマホ' : 'PC'
  test(label + '　レジの内側から客を向く位置を空け、窓沿いに商品棚を作らない', () => {
    const w = new World(mobile)
    const width = Math.hypot(0.35, 10.68) / 2
    const clerks = ['tea', 'sushi'].map((name, i) => {
      const [, x, z] = workers.find(([key]) => key === name)
      return [x + i * width, z]
    })
    assert.ok(Math.abs(clerks[0][0] - clerks[1][0]) < 0.001)
    for (const [i, [x, z]] of clerks.entries()) {
      assert.ok(Math.abs(z + 3.542 + i * 1.435) < 0.005)
      assert.ok(x - width / 2 < -3.8 && x - width / 2 > -4.54)
    }
    for (const entry of [false, true]) {
      const shop = new Store(w, new T.Vector3(), 0, width, 324)
      metroMarket(shop, entry)
      shop.fit(entry ? 'sushi' : 'tea')
      const counts = [shop.base, shop.goods, shop.small].map((batch) => batch.indexCount)
      shop.fit(entry ? 'sushi' : 'tea')
      assert.deepEqual(
        [shop.base, shop.goods, shop.small].map((batch) => batch.indexCount),
        counts,
      )
      const lane = metroDoor + (entry ? 0 : width)
      const spaces = [
        free('通路', lane, 0.97, -3.48, 0.84, 1.72, 6.79),
        free('奥の通路', entry ? -0.36 : 0.12, 0.97, -6.71, 3.75, 1.72, 0.73),
      ]
      if (!entry) {
        for (const [x, z] of clerks) spaces.push(free('レジ担当', x, 0.97, z, 0.58, 1.72, 0.59))
        for (const x of [-2.141, -1.704]) {
          spaces.push(
            free(
              '左右の豆容器と蓋の間',
              width / 2 - 3.368 - 0.032,
              1.687,
              -3.213 - x,
              0.121,
              0.151,
              0.0008,
            ),
            free('抽出口下のカップ', width / 2 - 3.368 + 0.217, 1.124, -3.213 - x, 0.09, 0.13, 0.09),
          )
        }
        spaces.push(free('レジ裏', clerks[0][0], 0.98, -5.02, 0.55, 1.74, 3.6))
        spaces.push(free('会計とコーヒー', width / 2 - 2.136, 0.98, -3.341, 1.11, 1.72, 4.733))
      }
      checkSpace(shop, spaces)
      for (const batch of [shop.base, shop.goods, shop.small]) {
        const { position, surface } = batch.geometry().attributes
        const p = position.array
        for (const [i, k] of surface.array.entries()) {
          if (![wrapper, film, shelfPrint].includes(k) || p[3 * i + 1] > 1.85) continue
          const u = p[3 * i] + (entry ? width / 2 : -width / 2)
          if (Math.abs(u) < 2.9) assert.ok(p[3 * i + 2] < -1.84, 'window merchandise ' + [u, p[3 * i + 2]])
        }
      }
    }
    const small = new Store(w, new T.Vector3(), 0, 7.39, 17)
    mart(small)
    const [, x, z] = workers.find(([key]) => key === 'mart')
    checkSpace(small, [
      free('PARK MART 左右の豆容器と蓋の間', -3.024, 1.727, -2.106, 0.0008, 0.151, 0.121),
      free('PARK MART 抽出口下のカップ', -3.024, 1.162, -1.857, 0.09, 0.13, 0.09),
      free('右端の扉の開き代', 3.202, 1.233, -2.894, 0.644, 1.89, 0.608),
      free('冷蔵扉と中央棚の間', 1.442, 0.973, -2.724, 1.92, 1.714, 0.927),
      free('棚の横と壁側の売り場', 2.506, 0.976, -1.601, 1.107, 1.73, 1.896),
      free('PARK MART 担当', x, 0.96, z, 0.61, 1.71, 0.58),
      free('入口', 0, 0.97, -1.605, 1.1, 1.72, 2.99),
    ])
  })

  test(label + '　西口やは窓際の一席だけを下げ待ちにし、片付け後と再訪時もグラスまで同期する', () => {
    const s = new Store(new World(mobile), new T.Vector3(), 0, 7.39, 947)
    // A permanent shop window shares the same material as the mug.
    s.pane(2.2, 1.492, 0.031, 2.014, 2.31)
    tavern(s)
    // A fixed pane and sill added after the furniture must survive clearing.
    s.pane(-2.2, 1.492, 0.031, 2.014, 2.31)
    s.small.box(0x8c7259, -2.2, 0.326, 0.031, 2.014, 0.02, 0.083)
    checkSpace(s, [
      free('客席背後', 0, 0.979, -1.357, 6.3, 1.718, 0.65),
      ...[-2.25, 2.261].flatMap((x) =>
        [-0.413, 0.382].map((dx) => free('卓下の膝', x + dx, 0.46, -0.776, 0.42, 0.58, 0.37)),
      ),
      free('左卓', -2.25, 0.996, -0.853, 0.94, 0.26, 0.472),
      free('右卓の隣席', 2.514, 0.996, -0.853, 0.408, 0.26, 0.472),
      ...[-2.7, -1.703, -0.691, 1.24, 2.06, 2.878].map((x) =>
        free('カウンター', x, 1.333, -2.334, 0.69, 0.263, 0.451),
      ),
      free('店員の通路', 0.33, 1, -1.758, 0.62, 1.72, 3.033),
    ])
    const fine = s.small.indexCount
    const glass = s.panes.indexCount
    assert.equal(glass, 12)
    const w = s.world
    const { g, update } = s.display('izakaya', new T.Texture())
    const [, panes, , small] = g.children
    function advance(minute, distance = 2) {
      w.minute = minute
      w.business.step(minute, 15)
      w.detail.update(distance, 0)
      update({ x: distance, z: 0 })
    }
    advance(1054)
    const old = small.geometry
    for (const [mesh, from] of [
      [small, fine],
      [panes, glass],
    ]) {
      const {
        index,
        attributes: { position: p },
      } = mesh.geometry
      assert.ok(index.count > from && from % 3 === 0)
      for (let j = from; j < index.count; j++) {
        const v = index.getX(j)
        assert.ok(p.getX(v) > 1.51 && p.getX(v) < 2.26)
        assert.ok(p.getZ(v) > -1.32 && p.getZ(v) < -0.58)
        assert.ok(p.getY(v) >= 0.8589 && p.getY(v) < 1.08)
      }
    }
    for (const [minute, visible] of [
      [960, false],
      [1047, false],
      [1048, true],
      [1054, true],
      [1063, false],
      [1184, true],
      [1275, true],
      [1394, true],
      [1409, false],
      [1438, false],
      [59, false],
      [150, false],
      [720, false],
      [1054, true],
    ]) {
      advance(minute)
      assert.equal(small.geometry.drawRange.count, visible ? Infinity : fine)
      assert.equal(panes.geometry.drawRange.count, visible ? Infinity : glass)
    }
    advance(1054, 110)
    assert.equal(panes.geometry.drawRange.count, glass)
    assert.ok(!small.geometry.index)
    advance(1065)
    assert.notEqual(small.geometry, old)
    assert.equal(small.geometry.drawRange.count, fine)
    assert.equal(panes.geometry.drawRange.count, glass)
    advance(1184)
    assert.equal(small.geometry.drawRange.count, Infinity)
    assert.equal(panes.geometry.drawRange.count, Infinity)
  })

  test(label + '　サービスカウンターの背面には店員が行き来できる幅がある', () => {
    const s = new Store(new World(mobile), new T.Vector3(), 0, 8.4, 37)
    hall(s, new Batch(0, mobile))
    checkSpace(s, [free('受付の内側', gameDoor, 1.01, -8.83, 3.46, 1.96, 0.9)])
  })

  test(label + '　第一西池ビルの自動扉は左右別々にガラスと横帯が開閉し、再接近で開く', () => {
    const w = new World(mobile)
    const g = new T.Group()
    g.position.set(ox, 0.232, oz)
    gameFixtures(w)
    const step = gameInterior(w, new Batch(0, mobile), { tex: new T.Texture() }, g)
    const [base, glass] = g.getObjectByName('prize/showcases').children
    // Mesh coordinates are local to the front, so leave matrixWorld at identity.
    const check = (index, open) => {
      const gate = gameEntries[index]
      assert.equal(base.userData['entry' + index], Number(open))
      for (const du of [-0.47, 0.47]) {
        const ray = new T.Raycaster(new T.Vector3(gate + du, 1.084, 0.14), new T.Vector3(0, 0, -1), 0, 0.27)
        assert.equal(ray.intersectObject(base, false).length === 0, open, 'horizontal strip')
        assert.equal(ray.intersectObject(glass, false).length === 0, open, 'glass')
      }
    }
    function place(u, d, n = 1) {
      const [x, z] = front(u, d)
      w.walker.set(x, 1.8, z)
      for (let i = 0; i < n; i++) step(i / 60, 1, 1 / 60)
    }
    place(gameDoor, 3)
    check(0, false)
    check(1, false)
    assert.equal(w.clear(...front(gameDoor, 0)), false)
    for (const [i, gate] of gameEntries.entries()) {
      place(gate, 1.93, 6)
      assert.ok(base.userData['entry' + i] > 0 && base.userData['entry' + i] < 1)
      place(gate, 0.438)
      check(i, true)
      check(1 - i, false)
      place(gate, -1.56, 25)
      check(i, true)
      place(gate, -1.56, 27)
      assert.ok(base.userData['entry' + i] < 1)
      place(gate, -0.35)
      check(i, true)
      place(gate, 3, 95)
      check(i, false)
    }
    w.gameApproach[0] = true
    place(gameDoor, 3, 32)
    check(0, true)
    check(1, false)
    w.gameShutter = 1
    place(gameEntries[1], 0.301, 52)
    check(0, false)
    check(1, false)
  })
}
