import test from 'node:test'
import assert from 'node:assert/strict'
import { workers, shiftRoute } from '../src/shops/staff.ts'
import { northSites } from '../src/shops/northSites.ts'
import { surveyRetail } from '../design/retail.mjs'
import { pieces, clearance } from './shop-space.mjs'

for (const mobile of [false, true]) {
  const profile = (mobile ? '軽量' : '通常') + '　'
  test(profile + '青果店の通い箱10台と値札、箱の上の果物、奥の壁の札は別々の位置', () => {
    const parts = pieces('produce', mobile)
    const cards = parts.filter((p) => p.uv && p.uv[2] === 120)
    assert.equal(cards.length, 10)
    assert.equal(parts.filter((p) => p.uv?.[2] === 136).length, 4)
    // Use the store atlas. The same UV on the packaged food sheet advertises rice.
    const signs = parts.filter((p) => p.uv && p.uv[1] === 944)
    assert.equal(signs.length, 14)
    assert.ok(signs.every((p) => p.kind === 5))
    for (const card of cards) {
      const [x, y, z] = card.xyz
      const sameBox = parts.filter(
        (p) => Math.abs(p.xyz[0] - x) < 0.508 && p.xyz[2] < z && p.xyz[2] > z - 0.398,
      )
      assert.ok(sameBox.some((p) => p.color === 0x72422a && Math.abs(p.xyz[1] - y + 0.034) < 0.001))
      assert.ok(sameBox.some((p) => p.color === 0x185446 && p.xyz[1] < y))
      assert.ok(sameBox.some((p) => p.kind === 8 && p.xyz[1] > y && p.xyz[1] < y + 0.09))
    }
  })
  test(profile + '小麦と月の開いた棚にはトレイ6枚とトング4組。個包装と作業台を別に確保', () => {
    const bread = pieces('bakery', mobile)
    const trays = bread.filter(({ size }) => size[0] === 0.421 && size[2] === 0.306)
    const clips = bread.filter(({ size, tier }) => size[0] === 0.028 && size[2] === 0.028 && tier === 2)
    assert.equal(trays.length, 6)
    assert.equal(clips.length, 4)
    assert.ok(trays.every(({ xyz: [x, y] }) => x < 1.204 && y > 1.097 && y < 1.217))
    assert.ok(clips.every(({ xyz: [x] }) => x > 1.373))
    for (const name of ['rice', 'bottles', 'patisserie', 'records', 'parlor']) pieces(name, mobile)
  })
}
test('北側の吊り灯の対象は2軒目の喫茶。軽量でも陳列部品を保持する', () => {
  assert.equal(northSites[1].key, 'parlor')
  for (const key of ['produce', 'bakery']) {
    const full = pieces(key)
    const mobile = pieces(key, true)
    assert.deepEqual(mobile, full, key)
    assert.ok(
      mobile.some((p) => p.tier === 2),
      key,
    )
  }
})
for (const mobile of [false, true]) {
  test((mobile ? '軽量' : '通常') + '　青果とパンの入口、包み場、配膳と接客の余白', () => {
    const { w } = surveyRetail(mobile)
    const free = (key, title, a, b) => clearance(w.scene.getObjectByName('shop/' + key), title, a, b)
    free('produce', '幅1.04mの通路と通い箱の端', [-2.158, 0.133, -2.786], [-1.118, 1.907, -0.149])
    free('bakery', '包装紙の上に置きっぱなしのトングなし', [-0.957, 1.175, -2.183], [-0.652, 1.309, -1.989])
    free('records', '豆の小引出しを店内へ引く', [1.729, 0.76, -0.927], [2.889, 0.952, -0.755])
    free('bakery', 'トレイを引き出す空間', [0.934, 1.127, -0.545], [1.35, 1.235, -0.185])
    free('rice', '包装台の横の店員作業域', [-1.097, 0.123, -1.851], [0.429, 1.826, -0.851])
    free('rice', '引戸の内側で客が立てる場所', [0.893, 0.125, -0.797], [1.484, 1.815, -0.181])
    const [, x, z] = workers.find(([k]) => k === 'rice')
    const r = 0.275
    assert.ok(x - r >= -1.097 && x + r <= 0.429 && z - r >= -1.851 && z + r <= -0.851)
    const { points } = shiftRoute('rice', w.scene.getObjectByName('shop/rice'), x, z)
    for (let i = 2; i < 4; i++) {
      const [, x0, z0] = points[i - 1],
        [, x1, z1] = points[i]
      free(
        'rice',
        '勤務場所から引戸まで ' + i,
        [Math.min(x0, x1) - r, 0.139, Math.min(z0, z1) - r],
        [Math.max(x0, x1) + r, 1.822, Math.max(z0, z1) + r],
      )
    }
    free('records', '珈琲を渡す天板', [0.421, 1.062, -1.925], [1.203, 1.398, -1.685])
    free('bottles', '閉じた引戸から奥の通路', [-0.457, 0.132, -1.538], [0.46, 1.937, -0.57])
    free('parlor', '丸卓の間からベンチ席へ', [0.851, 0.131, -1.616], [1.731, 1.882, -1.23])
    free('patisserie', 'リボンと折り箱の間', [1.486, 1.545, -1.6], [1.826, 1.847, -1.063])
  })
}
test('おにぎりの上段引手を盆の台座に付け、笠木は棚の下に納める', () => {
  const r = pieces('rice')
  const rails = r.filter((p) => p.color === 0x854729 && p.size[0] === 0.498)
  const heads = r.filter((p) => p.size[0] === 0.562 && p.size[1] === 0.016)
  assert.equal(rails.length, 4)
  assert.equal(heads.length, 4)
  for (const p of rails) assert.ok(Math.abs(p.xyz[2] + p.size[2] / 2 - (-0.427 - 0.214 / 2)) < 0.001)
  for (const p of heads) assert.ok(Math.abs(p.xyz[1] + p.size[1] / 2 - (1.492 - 0.062 / 2)) < 0.001)
})
