import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { World } from '../src/world.ts'
import { Store, lanternPaper, menuInk, print } from '../src/shops/mesh.ts'
import { market } from '../src/shops/market.ts'
import { lantern } from '../src/shops/interiors.ts'
import { lanternPrint } from '../src/shops/marketSigns.ts'
import { poster } from '../src/shops/signs.ts'

// Inspect the combined street mesh. Include the atlas inset and vertical flip.
function storeAt(mobile, shop = 0) {
  const width = [Math.hypot(6.3, 0.34), Math.hypot(4.24, 0.14), Math.hypot(7.07, 1.95)][shop]
  const s = new Store(new World(mobile), new Vector3(), 0, width, (3 + shop) * 1231 + 52)
  market(s, shop)
  return s
}

function surface(mobile, kind, shop = 0) {
  const { position, uv, surface } = storeAt(mobile, shop).base
  return surface.flatMap((id, i) => {
    if (id !== kind) return []
    // x/y/z are shop-local metres. Only u/v refer to atlas pixels.
    const [x, y, z] = position.slice(i * 3, i * 3 + 3)
    return [{ x, y, z, u: uv[2 * i] * 2048, v: (1 - uv[2 * i + 1]) * 1024 }]
  })
}

function inside({ u, v }, [x, y, w, h]) {
  return u > x && u < x + w && v > y && v < y + h
}

test('池ふくの4灯は出入口を避け、曲面の正面に縦書きの2色を交互に印刷する', () => {
  for (const mobile of [false, true]) {
    const lamps = surface(mobile, lanternPaper)
    assert.ok(lamps.length > 0)
    const centers = [-2.63, -1.95, 1.93, 2.626]
    let count = 0
    for (const [i, x] of centers.entries()) {
      const skin = lamps.filter((p) => Math.abs(p.x - x) < 0.21)
      count += skin.length
      assert.ok(skin.every((p) => inside(p, lanternPrint(i % 2)) && inside(p, poster(0))))
      assert.ok(skin.some((p) => p.z < 0.55))
      const face = skin.filter((p) => p.z > 0.92)
      assert.ok(face.some((p) => p.z > 0.94))
      const [l, t, w, h] = lanternPrint(i % 2)
      // paperShell clamps the side margins at 4% and 96%. The final
      // unwrapped paper must extend past those edges, unlike the lettering.
      const across = skin.map((p) => (p.u - l - 2) / (w - 4))
      assert.ok(Math.min(...across) < 0.039 && Math.max(...across) > 0.961)
      assert.ok(face.some((p) => p.x < x - 0.03 && p.u < l + w / 2))
      assert.ok(face.some((p) => p.x > x + 0.03 && p.u > l + w / 2))
      assert.ok(face.some((p) => p.y > 2.3 && p.v < t + h / 2))
      assert.ok(face.some((p) => p.y < 2.05 && p.v > t + h / 2))
    }
    assert.equal(count, lamps.length)
  }
})

test('池ふくのビールと品書きはガラスと板の手前に収まり、窓枠・欄間と重ならない', () => {
  for (const mobile of [false, true]) {
    const panels = surface(mobile, print)
    assert.ok(!panels.some((p) => inside(p, poster(0))))
    // Clear bays excluding the 40 mm sash, with the face of the glass or backing.
    for (const [id, l, r, b, t, front] of [
      [1, -1.954, -0.21, 1.207, 2.584, 0.056],
      [2, 2.055, 2.99, 0.921, 1.833, 0.063],
    ]) {
      const sheet = panels.filter((p) => inside(p, poster(id)))
      assert.equal(sheet.length, 4)
      for (const { x, y, z } of sheet) {
        assert.ok(x > l && x < r && y > b && y < t)
        assert.ok(z > front + 0.002 && z < 0.085)
      }
    }
  }
})

test('提灯の印刷面は紙の余白でも面積を保ち、上下の縁で一点の色を引き延ばさない', () => {
  for (const mobile of [false, true]) {
    const { indices, surface, uv } = storeAt(mobile).base
    const data = Float32Array.from(uv)
    const u = (i) => 2048 * data[i * 2]
    const v = (i) => 1024 * data[i * 2 + 1]
    let faces = 0,
      flat = 0
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i]
      if (surface[a] !== lanternPaper) continue
      const b = indices[i + 1],
        c = indices[i + 2]
      const area = (u(b) - u(a)) * (v(c) - v(a)) - (u(c) - u(a)) * (v(b) - v(a))
      faces++
      if (!(area > 0.01)) flat++
    }
    assert.ok(faces >= 1920)
    assert.equal(flat, 0)
  }
})

test('池ふくの窓の短冊４枚とビールの掲示は同じ面を取り合わない', () => {
  for (const mobile of [false, true]) {
    const beer = surface(mobile, print).filter((p) => inside(p, poster(1)))
    assert.equal(beer.length, 4)
    const mesh = storeAt(mobile).goods.geometry()
    const { position, surface: kind } = mesh.attributes
    const slips = []
    for (let i = 0; i < position.count; i++) {
      if (kind.getX(i) === menuInk && position.getZ(i) > 0.116) slips.push(position.getX(i))
    }
    mesh.dispose()
    assert.equal(slips.length, 4 * 4)
    const posterLeft = Math.min(...beer.map((p) => p.x))
    const slipsRight = Math.max(...slips)
    assert.ok(posterLeft > -1.954 && posterLeft < -0.21)
    assert.ok(slipsRight > -3.15 && slipsRight < -1.954)
    assert.ok(posterLeft - slipsRight > 0.3)
  }
})

test('同じ看板画像を使うこめ屋と花屋の窓に餃子の印刷が混ざらない', () => {
  for (const mobile of [false, true]) {
    for (const [shop, labels] of [
      [1, [3, 4]],
      [2, [5, 6, 7]],
    ]) {
      const panels = surface(mobile, print, shop)
      for (let i = 0; i < 8; i++) {
        const verts = panels.filter((p) => inside(p, poster(i)))
        assert.equal(verts.length, labels.includes(i) ? 4 : 0)
      }
    }
  }
})

test('別の店の提灯では既存の円弧に沿う文字の印刷範囲を変えない', () => {
  for (const mobile of [false, true]) {
    for (const letter of [true, false]) {
      const store = new Store(new World(mobile), new Vector3(), 0, 6, 121)
      lantern(store, 0, 2.2, 0.7, 0.2, letter)
      const { surface, uv } = store.base
      const label = poster(letter ? 0 : 6)
      const [x, y, w, h] = label
      const panel = surface.flatMap((kind, i) => {
        const p = { u: uv[i * 2] * 2048, v: (1 - uv[i * 2 + 1]) * 1024 }
        return kind === lanternPaper && inside(p, label) ? [p] : []
      })
      assert.equal(panel.length, 18)
      for (const [i, { u, v }] of panel.entries()) {
        assert.equal(u, x + 2 + (w - 4) * (Math.floor(i / 2) / 8))
        assert.equal(v, y + (i % 2 ? 2 : h - 2))
      }
    }
  }
})
