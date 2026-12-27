import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import city from '../public/city.json' with { type: 'json' }
import { World } from '../src/world.ts'
import { blocks } from '../src/blocks.ts'
import { elevation } from '../src/pavement.ts'
import { front, gameEntries, span } from '../src/nishiike.ts'
import { stationAt, west } from '../src/west.ts'
import { readPose } from '../src/placeLink.ts'
import { records } from '../design/survey.mjs'
import { cellarLight } from '../src/shops/arcadeNeighbours.ts'
import { esolaLight } from '../src/shops/esola.ts'
import { displayPower } from '../src/shops/windows.ts'
import { extension } from '../src/shopRoofs.ts'
import { stationStores, wingStore } from '../src/shops/department.ts'
import { probeFor, westProbes, shopProbes } from '../src/shops/shopProbes.ts'
import { retailViews, retailPose, retailStop } from '../src/shops/retailViews.ts'

function buildStreet(mobile) {
  // Use the actual parcels and opaque geometry. Only canvas lettering is stubbed.
  const old = globalThis.document
  const ctx = new Proxy(
    {
      createLinearGradient: () => ({ addColorStop() {} }),
      measureText: (s) => ({ width: s.length * 15 }),
    },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    const w = new World(mobile)
    blocks(w, city, new T.PerspectiveCamera())
    stationStores(w)
    const datum = elevation(...extension.at(0, 0))
    for (let i = 0; i < 4; i++) assert.ok(wingStore(w, i, datum))
    assert.equal(wingStore(w, 4, datum), false)
    w.scene.updateMatrixWorld(true)
    return w
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
}

test('エソラの1階4店は開店・閉店が独立し、前後10分で調光する', () => {
  for (const [shop, open, close] of [
    ['soya', 480, 1260],
    ['meet', 600, 1260],
    ['salon', 630, 1290],
    ['clothing', 630, 1290],
  ]) {
    for (const time of [0, open - 10, close + 10, 1439]) assert.equal(esolaLight(shop, time), 0.135)
    for (const time of [open, open + 1, close]) assert.equal(esolaLight(shop, time), 1)
    assert.equal(esolaLight(shop, open - 5), esolaLight(shop, close + 5))
    assert.ok(esolaLight(shop, open - 6) < esolaLight(shop, open - 5))
  }
  assert.ok(esolaLight('hall', 1310) > esolaLight('clothing', 1310))
  assert.equal(displayPower(1320, 600, 1200), 0)
})

test('西口の反射は向かいの通りごとに選び、既存の売場や遠隔地へ流用しない', () => {
  assert.equal(westProbes.length, 8)
  for (const [id, key] of [
    'soya',
    'salon',
    'clothing',
    'bank',
    'cellar',
    'northGate',
    'tobu',
    'accessories',
  ].entries()) {
    const [x, z, yaw] = westProbes[id]
    assert.ok(Number.isFinite(yaw))
    assert.equal(probeFor(key, { x, z }), id + shopProbes.length)
    assert.equal(probeFor(key, { x: x + 20, z }), -1)
  }
  for (let i = 0; i < 4; i++) {
    const [x, z] = extension.at(i * extension.span + 0.243, 0.773)
    assert.equal(probeFor('accessories', { x, z }), shopProbes.length + 7)
  }
})

test('東武の連絡橋側の窓と風除室の手前に建物の自動生成壁が残らない', () => {
  const w = buildStreet(true)
  const opaque = []
  w.scene.traverse((o) => {
    if (o.isMesh && o.geometry.attributes.position && !o.material.transparent) opaque.push(o)
  })
  // Cast *through* the glazing. Collision alone cannot detect a second
  // façade or a wall between the sheet of glass and the contents.
  for (let i = 0; i < 4; i++) {
    for (const offset of [-0.432, 0.41]) {
      const u = i * extension.span + 0.243 + offset
      const at = (d) => {
        const [x, z] = extension.at(u, d)
        return new T.Vector3(x, 1.81, z)
      }
      const ray = new T.Raycaster(at(2.73), at(-1).sub(at(2.73)).normalize(), 0, 2.68)
      const hits = ray.intersectObjects(opaque, false)
      assert.equal(
        hits.length,
        0,
        'bay ' + i + ' ' + offset + ' ' + hits[0]?.object.name + ' ' + hits[0]?.distance,
      )
    }
  }
  for (const name of ['扉', '服飾雑貨', 'バッグ', 'アクセサリー'])
    assert.ok(w.scene.getObjectByName('東武 / 連絡橋側の' + name))
})

test('両ビルの壁際とエソラは歩道から観察でき、階段前とゲームの二つの出入口を空ける', () => {
  const w = buildStreet(false)
  for (const view of retailViews.slice(15)) {
    assert.ok(w.clear(view.pose.x, view.pose.z, 0.255), view.id)
  }
  for (const u of gameEntries)
    for (let d = 1; d > -2.3; d -= 0.1) assert.ok(w.clear(...front(u, d), 0.26), [u, d].join(','))
  const sign = -(span / 2 + 5.4) / 2 - 0.303
  for (const dx of [-0.309, 0, 0.309]) {
    assert.ok(!w.clear(...front(sign + dx, 0.306), 0.01))
    assert.ok(!w.clear(...front(sign + dx, 0.482), 0.255))
    assert.ok(w.clear(...front(sign + dx, 0.731), 0.255))
  }
  // The folded side return runs from (55.07,-61.12) to (53.53,-61).
  // Test both projecting corners as well as the midpoint of its tenant sign.
  const direction = new T.Vector2(-1.54, 0.12).normalize()
  for (const dx of [-0.46, 0, 0.46]) {
    const point = (d) => [
      54.3 + (dx + 0.04) * direction.x - d * direction.y,
      -61.06 + (dx + 0.04) * direction.y + d * direction.x,
    ]
    assert.ok(!w.clear(...point(0.245), 0.01))
    assert.ok(!w.clear(...point(0.463), 0.255))
    assert.ok(w.clear(...point(0.792), 0.255))
  }
  assert.ok(!w.clear(53.287, -60.89, 0.16))
  for (const u of [-8.36, 7.08, 9.52]) {
    assert.ok(!w.clear(...front(u, -0.23), 0.12))
    assert.ok(w.clear(...front(u, 1.45), 0.26))
  }
  for (const key of ['soya', 'meet', 'salon', 'clothing', 'hall']) {
    const group = w.scene.getObjectByName('Esola / ' + key).parent
    const inside = group.localToWorld(new T.Vector3(0, 0, -0.47))
    assert.ok(!w.clear(inside.x, inside.z, 0.08), key)
    assert.ok(
      group.children.some((o) => o.material.transparent),
      key,
    )
  }
  // The short public path between Exit 3 and the soy counter.
  for (let u = 2.15; u < 6.1; u += 0.1)
    assert.ok(w.clear(43.01 + 0.1 * u - 0.696, 40.34 + 0.995 * u + 0.07, 0.255), u.toFixed(2))
  const [x, z] = stationAt(-15.37, -1.629)
  const north = w.scene.getObjectByName('東武 / 北口側の扉')
  assert.ok(north.position.distanceTo(new T.Vector3(x, 0.19, z)) < 1e-4)
})

test('駅側階段とエソラ館内の上りは全段で頭上2.1mを空け、豆乳専科の扉を腰桟が横切らない', () => {
  const w = buildStreet(true)
  const opaque = []
  w.scene.traverse((o) => {
    if (o.isMesh && o.geometry.attributes.position && !o.material.transparent) opaque.push(o)
  })
  const clearAbove = (group, x, y, z) => {
    const at = group.localToWorld(new T.Vector3(x, y + 0.009, z))
    const hit = new T.Raycaster(at, new T.Vector3(0, 1, 0), 0, 2.091).intersectObjects(opaque, false)[0]
    assert.ok(!hit, [group.name, x, y, z, hit?.object.name, hit?.distance].join(' '))
  }
  const escalator = w.scene.getObjectByName('Esola / hall').parent
  const stairs = w.scene.getObjectByName('第一西池ビル / 駅側')
  for (let i = 0; i < 17; i++) clearAbove(escalator, 2.123 - i * 0.263, 0.121 + i * 0.163, -5.535)
  for (let i = 0; i < 13; i++) clearAbove(stairs, 0.766, 0.076 + (i + 1) * 0.168, -0.747 - i * 0.272)
  const soy = w.scene.getObjectByName('Esola / soya').parent
  for (const x of [3.94, 4.79]) {
    const at = (d) => soy.localToWorld(new T.Vector3(x, 1.049, d))
    assert.equal(
      new T.Raycaster(at(0.25), at(-1).sub(at(0.25)).normalize(), 0, 0.45).intersectObjects(
        opaque,
        false,
      ).length,
      0,
    )
  }
})

test('三仲ビルの地下入口は日付の変わり目で暗転せず午前3時の後で消灯する', () => {
  for (const m of [1020, 1439, 0, 179, 180]) assert.equal(cellarLight(m), 1)
  for (const m of [190, 359, 360, 1010]) assert.equal(cellarLight(m), 0.16)
  assert.equal(cellarLight(185), cellarLight(1015))
})

test('エソラ南面の全景は縦横ともサロンの看板と共用入口の館名を画面内に収める', () => {
  const w = buildStreet(true)
  for (const [width, height] of [
    [390, 844],
    [1280, 800],
  ]) {
    const pose = retailPose(retailStop('esolasouth'), height > width)
    const camera = new T.PerspectiveCamera(pose.fov, width / height, 0.055, 515)
    camera.position.set(pose.x, 1.63, pose.z)
    camera.rotation.set(pose.pitch, -pose.yaw, 0, 'YXZ')
    camera.updateMatrixWorld(true)
    for (const [key, x, y, z, half] of [
      ['hall', 0, 3.004, 0.121, 0.867],
      ['salon', -0.404, 2.797, -0.278, 1.3],
    ]) {
      const room = w.scene.getObjectByName('Esola / ' + key).parent
      for (const d of [-1, 1]) {
        const projected = room.localToWorld(new T.Vector3(x + half * d, y, z)).project(camera)
        assert.ok(
          Math.abs(projected.x) < 0.975 && Math.abs(projected.y) < 0.975 && Math.abs(projected.z) < 1,
          key + ' ' + width + ' ' + projected.toArray().join(','),
        )
      }
    }
  }
})

test('照合図の8本の間口線は歩道から開けて縦画面でも中心が見える', () => {
  const w = buildStreet(true)
  for (const id of [
    'tobu-glass',
    'tobu-windows',
    'first-stairs',
    'sannaka',
    'esola-fresh',
    'esola-salon',
    'esola-entrance',
    'esola-beardsley',
  ]) {
    const edge = records.find((r) => r.id === id)
    assert.equal(edge.kind, 'line', id)
    assert.equal(edge.shape.length, 2, id)
    const pose = readPose(edge.pose.join(','), (x, z) => w.clear(x, z, 0.255))
    assert.ok(pose, id)
    const [[x0, z0], [x1, z1]] = edge.shape.map(([u, d]) => west(u, d))
    const camera = new T.PerspectiveCamera(pose.fov, 390 / 844, 0.1, 300)
    camera.position.set(pose.x, 1.8, pose.z)
    camera.rotation.set(pose.pitch, -pose.yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const inFrame = (x, z) =>
      new T.Vector3(x, 1.8, z)
        .project(camera)
        .toArray()
        .every((v) => Math.abs(v) < 1)
    assert.ok(inFrame((x0 + x1) / 2, (z0 + z1) / 2), id)
    // The two entrances flank a poster. Centring the poster alone can
    // leave the staircase outside a portrait viewport.
    if (id === 'sannaka') assert.ok(inFrame(x0, z0) && inFrame(x1, z1), id)
  }
})
