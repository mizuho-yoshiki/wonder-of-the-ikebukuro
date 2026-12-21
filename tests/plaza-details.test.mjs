import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import { Batch, wood } from '../src/shops/mesh.ts'
import { foliage, petals } from '../src/squareArt.ts'
import { garden } from '../src/squareGarden.ts'
import { beds, lanterns, stationAt } from '../src/west.ts'
import { lettering, plazaSigns, signArea } from '../src/westSigns.ts'

test('駅前案内板は表裏で同じ場所を指す。駅を背にすると公園が左、バスが右', (t) => {
  const faces = new Map()
  let origin
  const pen = {
    translate(x, y) {
      origin = [x, y].join()
    },
    fillText(text) {
      if (!faces.has(origin)) faces.set(origin, text)
    },
    fillRect() {},
    save() {},
    restore() {},
  }
  globalThis.document = { createElement: () => ({ getContext: () => pen }) }
  t.after(() => {
    delete globalThis.document
  })
  lettering().dispose()
  const read = (idx) => faces.get(signArea(idx).slice(0, 2).join())
  const [park, bus, station] = plazaSigns
  assert.match(read(park[2]), /西口公園.*→/)
  assert.match(read(park[3]), /←.*西口公園/)
  assert.match(read(bus[2]), /←.*バスのりば/)
  assert.match(read(bus[3]), /バスのりば.*→/)
  assert.equal(read(station[2]), read(station[3]))
})

test('駅前花壇は街灯の台座を葉や花が貫かず、ベンチが衝突範囲を越えない', () => {
  for (const mobile of [true, false]) {
    const w = new Bounds()
    const b = new Batch(0, mobile)
    garden(w, b)
    let seats = 0
    for (const [i, surface] of b.surface.entries()) {
      const x = b.position[i * 3],
        y = b.position[i * 3 + 1],
        z = b.position[i * 3 + 2]
      if (surface === wood) {
        assert.equal(w.clear(...stationAt(x, z), 0), false)
        seats++
      }
      if ((surface !== foliage && surface !== petals) || y < 0.42 || y > 0.85) continue
      for (const [u, d] of lanterns) assert.ok(Math.abs(x - u) > 0.355 || Math.abs(z - d) > 0.355)
    }
    assert.ok(seats > 0)
    for (const [x, d, , width] of beds)
      assert.ok(w.clear(...stationAt(x, d + width / 2 + 0.8), 0.25))
  }
})
