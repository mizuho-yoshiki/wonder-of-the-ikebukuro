// Dimensional checks on the meshes that actually reach the street.
// Coordinates in metres: local X across the frontage, Y up, Z toward the pavement.
import { Box3, Triangle, Vector3 } from 'three'
import { furnish } from '../src/shops/fittings.ts'
import assert from 'node:assert/strict'

export function pieces(key, mobile = false) {
  const rows = []
  function batch(tier) {
    return {
      mobile,
      add(mesh, color, xyz, size, kind, q, uv) {
        rows.push({ mesh, color, xyz, size, kind, q: q.clone(), uv, tier })
      },
    }
  }
  furnish({ base: batch(0), goods: batch(1), small: batch(2) }, key)
  assert.ok(rows.length, key)
  return rows
}

export function clearance(shop, name, from, to) {
  assert.ok(shop, name)
  const extent = new Box3(new Vector3(...from), new Vector3(...to))
  assert.ok(!extent.isEmpty(), name)
  const tri = new Triangle()
  for (const { geometry } of shop.children) {
    if (!geometry) continue
    const {
      attributes: { position },
      index,
    } = geometry
    assert.ok(index, name)
    for (let i = 0; i < index.count; i += 3) {
      tri.setFromAttributeAndIndices(position, index.getX(i), index.getX(i + 1), index.getX(i + 2))
      if (extent.intersectsTriangle(tri)) assert.fail(shop.name + ' ' + name + ' ' + JSON.stringify(tri))
    }
  }
}
