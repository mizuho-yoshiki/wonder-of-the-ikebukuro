import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { surveyRetail } from '../design/retail.mjs'
import { shiftRoute, workers } from '../src/shops/staff.ts'
import {
  foodKeys,
  foodFrames,
  foodSlots,
  foodProbes,
  probeFor,
  westProbes,
  shopProbes,
} from '../src/shops/shopProbes.ts'
import {
  beanSample,
  curtainKeys,
  dish,
  drape,
  jacket,
  slip,
  specials,
  wallMenu,
} from '../src/shops/diningArt.ts'
import { menuInk, menuLamp } from '../src/shops/mesh.ts'
import * as art from '../src/shops/parkArt.ts'
import { retailStop, sections, retailMenu } from '../src/shops/retailViews.ts'
import { closedEntry } from '../src/daylight.ts'
import { angle, hall, bar, cafeBounds } from '../src/district.ts'
import { rainStops } from '../src/rainStops.ts'
import { Bounds } from '../src/bounds.ts'

function sheets(labels) {
  for (const [i, [x, y, w, h]] of labels.entries()) {
    assert.ok(
      x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 2048 && y + h <= 1024,
      [x, y, w, h].join(','),
    )
    for (const [a, b, u, v] of labels.slice(0, i)) {
      assert.ok(
        x + w <= a || a + u <= x || y + h <= b || b + v <= y,
        [x, y, w, h] + ' vs ' + [a, b, u, v],
      )
    }
  }
}
const cells = (n, region) => Array.from({ length: n }, (_, i) => region(i))
test('カフェの案内・劇場の印刷面と無地の参照領域を分ける', () => {
  sheets([
    [968, 512, 48, 48],
    ...cells(3, art.coffeeBoard),
    ...cells(8, art.leaflet),
    art.filmScreen,
    art.brewery,
    art.lobbyLogo,
    art.beerList,
    art.valance,
    ...cells(5, art.deskSign),
    art.facilities,
    art.visitorMap,
    art.snackSign,
    art.cupSeal,
    ...cells(4, art.crest),
    ...cells(3, art.scoopLabel),
    ...cells(4, art.filling),
    art.roast,
  ])
})
test('創作店の品書きと札・のれん・レコードジャケットが重ならない', () => {
  const labels = [...cells(5, jacket), ...cells(4, beanSample), ...curtainKeys.flatMap(drape)]
  const menus = [...curtainKeys, 'curry', 'patisserie', 'bakery', 'parlor', 'records']
  assert.equal(menus.length, 14)
  for (const key of menus) {
    const list = specials(key)
    assert.equal(list.length, 4)
    const [x, y, w, h] = wallMenu(key)
    labels.push(wallMenu(key))
    const lines = []
    for (const [i, { dish: name, price }] of list.entries()) {
      assert.ok(name.trim())
      assert.match(price, /^[1-9][0-9]+$/)
      labels.push(slip(key, i))
      const [a, b, c, d] = dish(key, i)
      lines.push([a, b, c, d])
      assert.ok(x <= a && a + c <= x + w && y <= b && b + d <= y + h)
    }
    sheets(lines)
  }
  sheets(labels)
})
test('店巡りの地区ボタンは全景に合わせ、営業前・閉店後の店内視点を識別する', () => {
  const menu = retailMenu(undefined, false, true, true)
  const starts = sections.map(([id]) => {
    const view = retailStop(id)
    assert.equal(view.range, 0)
    assert.ok(menu.includes('data-area="' + id + '"') && menu.includes('id="shop-' + id + '"'))
    return view.store
  })
  assert.deepEqual(
    sections.map(([id]) => id),
    [
      'corner',
      'tobuwest',
      'terrace',
      'mimosa',
      'wok',
      'parlor',
      'donut',
      'stretch',
      'outdoor',
      'tower',
      'seims',
      'stone',
      'hotel-west',
      'superhotel',
      'daichiya',
    ],
  )
  for (const description of [
    '好日山荘の1b入口',
    '東京都豊島合同庁舎の双塔',
    '東京都豊島合同庁舎の玄関',
    'IT tower TOKYOのロビー',
    '新時代の厨房',
  ])
    assert.ok(menu.includes(description), description)
  assert.ok(!menu.includes('紅蓮') && !menu.includes('西池サイクル'))
  assert.equal(starts[0], 0)
  assert.ok(starts.slice(1).every((n, i) => n > starts[i]))
  for (const [id, closed] of [
    ['library', 'cafe'],
    ['order', 'cafe'],
    ['brasserie', 'desk'],
    ['pils', 'desk'],
    ['terrace', undefined],
    ['brewery', undefined],
  ]) {
    const { x, z } = retailStop(id).pose
    assert.equal(closedEntry(1054, 0, 0, x, z), undefined, id)
    for (const minute of [190, 1320]) assert.equal(closedEntry(minute, 0, 0, x, z), closed, id)
  }
})

// Conservative screen for new obstacles across a moving worker's path.
// Test each triangle box within torso height in shop-local coordinates.
// Samples are at most 2 cm apart: 1 cm extra covers the whole segment.
function checkAisle(shop, points, key) {
  const samples = []
  for (let j = 1; j < points.length; j++) {
    const [, a, b] = points[j - 1],
      [, c, d] = points[j]
    const n = Math.max(1, Math.ceil(Math.hypot(a - c, b - d) / 0.02))
    for (let k = 0; k <= n; k++) samples.push([a + ((c - a) * k) / n, b + ((d - b) * k) / n])
  }
  const clearance = 0.22 + 0.01
  for (const child of shop.children) {
    const idx = child.geometry.index.array,
      xyz = child.geometry.attributes.position.array
    for (let i = 0; i < idx.length; i += 3) {
      const a = 3 * idx[i],
        b = 3 * idx[i + 1],
        c = 3 * idx[i + 2]
      if (
        Math.min(xyz[a + 1], xyz[b + 1], xyz[c + 1]) > 1.842 ||
        Math.max(xyz[a + 1], xyz[b + 1], xyz[c + 1]) < 0.16
      )
        continue
      const l = Math.min(xyz[a], xyz[b], xyz[c]),
        r = Math.max(xyz[a], xyz[b], xyz[c])
      const near = Math.min(xyz[a + 2], xyz[b + 2], xyz[c + 2]),
        far = Math.max(xyz[a + 2], xyz[b + 2], xyz[c + 2])
      for (const [u, v] of samples) {
        if (l > u + clearance || r < u - clearance || near > v + clearance || far < v - clearance)
          continue
        const d = Math.hypot(Math.max(l - u, u - r, 0), Math.max(near - v, v - far, 0))
        assert.ok(d >= clearance, key + ' at ' + [u, v] + ' gap ' + d + ' m')
      }
    }
  }
}
for (const mobile of [false, true])
  test((mobile ? '軽量' : '通常') + '　飲食店15人分の出退勤と15面のガラスの街路方向を検査', () => {
    const { w, shift } = surveyRetail(mobile)
    checkMenuLayers(w)
    // Match takeCover's clearance test with the full frontage loaded,
    // including the space swept by lowered shutters.
    for (const [actor, { places }] of Object.entries(rainStops))
      for (const [x, z] of places) assert.ok(w.clear(x, z, 0.32), 'shelter for ' + actor)
    for (const use3D of [true, false, true]) {
      w.detailedShops = use3D
      shift(0.5)
      for (const id of ['books', 'bakery', 'bottles']) {
        assert.equal(w.scene.getObjectByName('shop/' + id).visible, use3D)
        assert.equal(w.scene.getObjectByName('front/flat/' + id).visible, !use3D)
      }
      assert.ok(w.scene.getObjectByName('shop/patisserie').visible)
    }
    const staff = workers.filter(
      ([key]) => ['izakaya', 'ramen'].includes(key) || (key !== 'restaurant' && foodKeys.includes(key)),
    )
    assert.equal(staff.length, 15)
    for (const [key, x, z] of staff) {
      const shop = w.scene.getObjectByName('shop/' + key)
      assert.ok(shop, key)
      checkAisle(shop, shiftRoute(key, shop, x, z).points, key)
    }
    // Include the sloped lot north of the park, where the front model
    // has no walking clerk. Use the actual origins of the 17 shutters.
    const tenants = [...staff.map(([id]) => id), 'restaurant']
    shift(0)
    for (const id of tenants) {
      const obj = w.scene.getObjectByName('shop/' + id)
      const gate = w.scene.getObjectByName('shutter/' + id)
      assert.equal(gate.userData.coverage, 1, id)
      const {
        position: { x, y, z },
        rotation: { y: yaw },
      } = obj
      const shader = {
        uniforms: {},
        vertexShader: '#include <begin_vertex>',
        fragmentShader: '#include <color_fragment>',
      }
      gate.material.onBeforeCompile(shader)
      assert.equal(shader.uniforms.shopFloor.value, y)
      assert.ok(shader.vertexShader.includes('-shopFloor;'))
      for (const [u, v] of [
        [0, 0.36],
        [0.56, 0.27],
        [-0.56, 0.27],
      ]) {
        assert.ok(
          !w.clear(
            x + u * Math.cos(yaw) + v * Math.sin(yaw),
            z - u * Math.sin(yaw) + v * Math.cos(yaw),
            0.02,
          ),
          id,
        )
      }
    }
    assert.equal(foodKeys.length, 15)
    assert.equal(foodFrames.length, 18)
    assert.equal(foodFrames[10], null)
    assert.equal(foodFrames[15], null)
    assert.equal(foodFrames[16], null)
    assert.equal(foodSlots[17], 'belgaube')
    for (const [i, key] of foodKeys.entries()) {
      assert.equal(foodFrames[foodSlots.indexOf(key)], foodProbes[i])
      const [px, pz, t] = foodProbes[i]
      const [bx, bz] = hall(3.16, 37.15)
      const shop =
        key === 'belgaube'
          ? { position: { x: bx, z: bz }, rotation: { y: angle + Math.PI / 2 } }
          : w.scene.getObjectByName('shop/' + key)
      const {
        position: { x, z },
        rotation: { y },
      } = shop
      assert.equal(probeFor(key, shop.position), shopProbes.length + westProbes.length + i)
      assert.equal(probeFor(key, { x: x + 10, z }), -1)
      assert.ok(
        Math.hypot(x + 0.7 * Math.sin(y) - px, z + 0.7 * Math.cos(y) - pz) < 0.001,
        key + ' origin',
      )
      assert.ok(Math.cos(t + y - Math.PI) > 0.999999, key + ' outward')
    }
    const file = readFileSync('src/models/foodStreet.webp')
    assert.equal(file.toString('ascii', 8, 12), 'WEBP')
    assert.ok(file.length < 420 * 1024)
  })

test('カフェの斜材・北の受け渡し台・情報棚裏を通り抜けず、客側の通路を往復できる', () => {
  const w = new Bounds()
  cafeBounds(w)
  for (const p of [
    [18.72951, 4.72796],
    [19.316, -0.258],
    [20.235, -4.817],
    [19.763, -4.597],
    [22.65739, 9.51748],
    [24.569, 3.187],
  ])
    assert.equal(w.clear(...p), false, p.join())
  const at = (id) => {
    const { x, z } = retailStop(id).pose
    return [x, z]
  }
  const route = [
    bar(17.31, -4.72),
    bar(19.66, -4.72),
    bar(19.66, -1.45),
    at('order'),
    bar(19.65, 3.67),
    at('library'),
    bar(19.62, 4.22),
  ]
  for (const path of [route, route.slice().reverse()]) {
    let [x, z] = path[0]
    assert.ok(w.clear(x, z))
    for (const [u, v] of path.slice(1)) {
      const next = w.move(x, z, u - x, v - z)
      assert.ok(Math.hypot(next[0] - u, next[1] - v) < 0.001, [u, v].join())
      ;[x, z] = next
    }
  }
})

// Only batches which use the second sheet should pay to upload it. Inspect
// the actual generated surfaces (including streamed goods) and the shader.
function checkMenuLayers(w) {
  const saved = globalThis.document
  const ctx = new Proxy({}, { get: () => () => {} })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    const usesMenu = new Set()
    w.scene.traverse((obj) => {
      const ids = obj.geometry?.attributes?.surface?.array
      if (!ids || !ids.some((v) => v >= menuInk && v <= menuLamp)) return
      const shader = { uniforms: {}, vertexShader: '', fragmentShader: '#include <map_fragment>' }
      obj.material.onBeforeCompile(shader)
      assert.ok(shader.uniforms.diningMap?.value?.isCanvasTexture, obj.parent.name)
      assert.match(shader.fragmentShader, /texture2D\(diningMap,/)
      usesMenu.add(obj.parent.name)
    })
    for (const id of [...curtainKeys, 'patisserie', 'bakery', 'parlor', 'records']) {
      assert.ok(usesMenu.has('shop/' + (id === 'yakitori' ? 'restaurant' : id)), id)
    }
  } finally {
    if (saved === undefined) delete globalThis.document
    else globalThis.document = saved
  }
}
