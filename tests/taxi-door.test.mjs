import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, Group, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { Batch } from '../src/shops/mesh.ts'
import { taxiCab, taxiDoor, fitTaxiDoor, cabGlass } from '../src/traffic/taxiCab.ts'

function model(mobile) {
  const body = new Batch(0, mobile)
  const door = taxiCab(body, 0x151d26)
  const m = new MeshBasicMaterial({ side: DoubleSide })
  const group = new Group()
  const states = []
  group.add(body.mesh(m), new Mesh(cabGlass, m))
  fitTaxiDoor(group, door, m, m, (label) => states.push(label))
  const update = (openness, occupied = false) => {
    taxiDoor(group, openness, occupied)
    group.updateMatrixWorld(true)
  }
  function hit(x, y, z, dy, dz, range) {
    const ray = new Raycaster(new Vector3(x, y, z), new Vector3(0, dy, dz), 0, range)
    return ray.intersectObject(group, true)[0]
  }
  return { states, update, hit, group }
}

for (const mobile of [false, true]) {
  test(
    (mobile ? 'スマホ' : 'PC') + '　タクシーの扉は窓と車体下部が一緒に開き、反対側は閉じたまま',
    () => {
      const { update, hit } = model(mobile)
      for (const n of [0, 1, 0]) {
        update(n)
        for (const x of [0.21, 0.36, 0.56, 0.76, 0.91])
          for (const y of [0.287, 0.45, 0.6, 0.75, 0.94, 1.037, 1.354, 1.612]) {
            // Stop short of the seats at ±0.717 m. Only the upper window
            // recedes further inboard as it approaches the roof.
            const range = y > 1.42 ? 0.58 : 0.5
            assert.equal(Boolean(hit(x, y, 1.23, 0, -1, range)), n === 0, x + '/' + y)
            assert.ok(hit(x, y, -1.23, 0, 1, range))
          }
      }
    },
  )
}
test('後席の足元から敷居までが平坦で、座面上に着座する空間がある', () => {
  const { update, hit } = model(false)
  update(1)
  for (const z of [0.36, 0.52, 0.77, 0.91])
    assert.ok(Math.abs(hit(0.32, 0.5, z, -1, 0, 1).point.y - 0.25) < 0.001)
  assert.ok(Math.abs(hit(0.76, 1, 0.36, -1, 0, 1).point.y - 0.68) < 0.001)
  assert.ok(hit(0.76, 0.7, 0.36, 1, 0, 1.2).point.y > 1.72)
})
test('車体の外側へせり出してから後方に開き、乗車案内と行灯は各車両で独立する', () => {
  const a = model(false),
    b = model(false)
  a.update(0.11)
  const sliding = a.group.getObjectByName('taxi/track')
  assert.equal(sliding.position.x, 0)
  assert.ok(sliding.position.z > 0.08)
  a.update(1)
  assert.ok(sliding.position.x > 0.86)
  a.update(0.2, true)
  a.update(0, true)
  assert.deepEqual(a.states, ['空車', '乗車中', '実車'])
  assert.deepEqual(b.states, ['空車'])
  assert.deepEqual(sliding.position.toArray(), [0, 0, 0])
})
