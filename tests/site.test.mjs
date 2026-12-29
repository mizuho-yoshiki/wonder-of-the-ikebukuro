import { Bounds } from '../src/bounds.ts'
import { shots, start, skies, references, spots, spotKey } from '../src/shots.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { elevation } from '../src/pavement.ts'
test('写真12点、カメラ画角、比較モードのリンク', () => {
  assert.equal(new Set(references.map((s) => s.ref)).size, 12)
  for (const s of references) {
    const i = spots.indexOf(s)
    const jpg = read('public/refs/' + s.ref + '.jpg')
    assert.ok(jpg.length > 60000 && jpg[0] === 255 && jpg[1] === 216)
    assert.ok(s.fov > 15 && s.fov < 91 && s.weather in skies)
    assert.deepEqual(start('https://example.test/?spot=' + spotKey(i) + '&compare=1'), {
      i,
      compare: true,
      third: false,
      weather: s.weather,
    })
  }
})
test('無効なリンクを開いても初期地点から開始', () => {
  for (const q of ['spot=3.5', 'spot=-2', 'sky=constructor', 'spot=50&sky=prototype', 'spot=NaN', 'spot=0'])
    assert.deepEqual(start('https://example.test/?' + q), {
      i: 0,
      weather: 'night',
      third: false,
      compare: false,
    })
})
test('噴水と支柱は高速で移動しても通り抜けない', () => {
  const w = new Bounds()
  w.disc(0, 0, 2.48)
  w.box(8, 1, 1.3, 1.04, 0.63)
  assert.ok(w.move(-6, 0, 13, 0)[0] < -2.73)
  assert.ok(w.move(4, 1, 10, 0)[0] < 7.4)
  assert.equal(w.clear(8, 1), false)
  assert.equal(w.clear(...w.land(8, 1)), true)
})
test('斜めの建物・境界・壁沿いの移動', () => {
  const w = new Bounds()
  w.polygon([
    [1, -2],
    [2, -4],
    [2, 1],
    [1, 1],
    [1, -2],
  ])
  assert.ok(!w.clear(1.5, 0))
  assert.ok(!w.clear(0.81, -1))
  const [x, z] = w.move(0, 0, 1.5, -1)
  assert.ok(x < 0.76 && z < -0.98)
  assert.ok(Math.abs(w.move(0, 0, 0, -175)[1] + 146) < 0.11)
})
test('公園は平坦、南北の道路への移動は連続', () => {
  for (const x of [-40, 0, 26])
    for (let z = -60; z < 60; z += 0.25) {
      if (Math.abs(z) < 32) assert.equal(elevation(x, z), 0)
      assert.ok(Math.abs(elevation(x, z) - elevation(x, z + 0.25)) < 0.01)
    }
})
test('道路・建物の収録数と図面の9点を照合', async () => {
  await import('../tools/check-map.mjs')
})

import * as T from 'three'
import { sculpture, pedestal } from '../src/sculpture.ts'

test('カフェへの直通リンクは実景スライダーを開かない', () => {
  assert.deepEqual(start('https://example.test/?spot=cafe&sky=rain&compare=1'), {
    i: shots.length,
    weather: 'rain',
    third: false,
    compare: false,
  })
})

test('劇場前の台座の当たり判定と写真026に対する輪郭', () => {
  const world = new Bounds()
  let art
  world.light = () => {}
  world.batch = (g) => {
    art = g
    g.updateMatrixWorld(true)
  }
  sculpture(world)
  assert.ok(!world.clear(pedestal.x, pedestal.z))
  assert.ok(world.clear(-42.96, 13.74))
  const shot = shots.find((s) => s.ref === '026')
  assert.ok(world.clear(shot.x, shot.z))
  const cam = new T.PerspectiveCamera(shot.fov, 1.5, 0.055, 515)
  cam.position.set(shot.x, 1.56, shot.z)
  cam.rotation.set(shot.pitch, -shot.yaw, 0, 'YXZ')
  cam.updateMatrixWorld(true)
  const screen = new T.Box2()
  for (const part of art.children.slice(1)) {
    const attr = part.geometry.attributes.position
    for (let i = 0; i < attr.count; i++) {
      const v = new T.Vector3().fromBufferAttribute(attr, i).applyMatrix4(part.matrixWorld).project(cam)
      screen.expandByPoint(new T.Vector2((v.x + 1) * 400, (1 - v.y) * 267))
    }
  }
  // 800 × 534 px reference: silhouette from x ≈ 90 to 307, clipped at the pavement.
  assert.ok(Math.abs(screen.min.x - 90) < 20 && Math.abs(screen.max.x - 307) < 20)
  assert.ok(screen.min.y > -20 && screen.min.y < 30 && screen.max.y > 506)
  const corner = new T.Vector3(-41.88, 6.58, -11.97).project(cam)
  assert.ok(Math.abs((corner.x + 1) * 400 - 319) < 5 && Math.abs((1 - corner.y) * 267 - 338) < 5)
})

test('正式タイトルはタブ、起動画面、プレイ画面、設定と出典で一致する', () => {
  const name = 'Wonder of the Ikebukuro'
  const page = read('index.html', 'utf8')
  assert.ok(page.includes('<title>' + name + '</title>'))
  for (const section of ['class="brand"', 'id="boot"']) {
    const label = page.split(section)[1].match(/<b[^>]*>([\s\S]*?)<\/b>/)[1]
    assert.equal(
      label
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
      name,
    )
  }
  for (const file of ['public/credits.html', 'src/main.ts']) assert.ok(read(file, 'utf8').includes(name))
})

test('資料の散策地点・記録写真数とPLATEAUの件数が現行の配布データに一致', () => {
  const credits = read('public/credits.html', 'utf8')
  const { buildings, roads } = JSON.parse(read('public/city.json', 'utf8'))
  for (const fragment of [
    `散策地点は${spots.length}か所`,
    `うち${references.length}地点`,
    `建物の外周${buildings.length}件、道路${roads.length}区画`,
    `建物${buildings.filter((b) => b.lod === 2).length}件の高さ`,
  ])
    assert.ok(credits.includes(fragment), fragment)
})
