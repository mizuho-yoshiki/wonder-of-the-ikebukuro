import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Triangle, Vector3 } from 'three'
import { surveyRetail } from '../design/retail.mjs'

// The print is in the pocket of the sliding door. A single large
// triangle may cross the gap without any vertex lying over the print.
const slab = (lo, hi) => new Box3(new Vector3(-0.38, 0.269, lo), new Vector3(0.098, 0.913, hi))
// Print z=119 mm. The rearmost part is the timber lattice at 155 − 28.5 mm.
// Allow 0.1 mm at each limit for the batched Float32 vertices.
const gap = slab(0.1191, 0.1264)
const travel = slab(0.1264, 0.1266)
for (const phone of [false, true]) {
  test(`こめ屋の掲示面と戸の隙間を開閉の途中も三角形で確認・${phone ? '軽量' : '通常'}`, () => {
    const { w, shift } = surveyRetail(phone)
    const shop = w.scene.getObjectByName('shop/rice')
    const face = new Triangle()
    let covering = 0
    for (const phase of [1, 0.35, 0.39, 0.41, 0.5, 0.625, 0.65, 1]) {
      shift(phase)
      let overlaps = 0
      for (const { geometry } of shop.children) {
        const p = geometry.attributes.position
        const ix = geometry.index.array
        for (let j = 0; j < ix.length; j += 3) {
          face.a.fromBufferAttribute(p, ix[j])
          face.b.fromBufferAttribute(p, ix[j + 1])
          face.c.fromBufferAttribute(p, ix[j + 2])
          assert.ok(!gap.intersectsTriangle(face), '掲示が戸と干渉 ' + phase)
          if (travel.intersectsTriangle(face)) overlaps++
        }
      }
      if (phase === 1) assert.equal(overlaps, 0)
      if (phase === 0.5) assert.ok(overlaps > 0)
      if (overlaps > 0) covering++
    }
    assert.ok(covering >= 2)
  })
}
