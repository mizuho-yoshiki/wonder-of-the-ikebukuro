import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PlaneGeometry } from 'three'
import { elevation } from '../src/pavement.ts'
import { terrain } from '../src/terrain.ts'

test('坂の高さ、法線と舗装のUVは平地をまとめても元の145×145測点と一致する', () => {
  const old = new PlaneGeometry(560, 560, 144, 144)
  const p = old.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, elevation(p.getX(i), -p.getY(i)))
  old.computeVertexNormals()
  const next = terrain()
  assert.ok(next.index.count < old.index.count / 30)
  const a = next.attributes.position
  const stride = next.parameters.widthSegments + 1
  assert.equal(stride * (next.parameters.heightSegments + 1), a.count)
  const xs = Array.from({ length: stride }, (_, i) => a.getX(i))
  const zs = Array.from({ length: a.count / stride }, (_, i) => -a.getY(i * stride))
  let height = 0,
    normal = 0,
    uv = 0
  function segment(lines, t) {
    const i = Math.max(
      1,
      lines.findIndex((x) => x >= t),
    )
    return [i - 1, (t - lines[i - 1]) / (lines[i] - lines[i - 1])]
  }
  // Same diagonal as PlaneGeometry, including both of the long flat bands.
  for (let i = 0; i < p.count; i++) {
    const [col, u] = segment(xs, p.getX(i)),
      [row, v] = segment(zs, -p.getY(i))
    const j = row * stride + col
    const parts =
      u + v <= 1
        ? [
            [j, 1 - u - v],
            [j + 1, u],
            [j + stride, v],
          ]
        : [
            [j + 1, 1 - v],
            [j + stride, 1 - u],
            [j + stride + 1, u + v - 1],
          ]
    const difference = (name, k) => {
      const value = parts.reduce(
        (acc, [index, w]) => acc + next.attributes[name].getComponent(index, k) * w,
        0,
      )
      return Math.abs(value - old.attributes[name].getComponent(i, k))
    }
    height = Math.max(height, difference('position', 2))
    normal = Math.max(normal, ...[0, 1, 2].map((k) => difference('normal', k)))
    uv = Math.max(uv, difference('uv', 0), difference('uv', 1))
  }
  assert.ok(height < 1e-6, 'height ' + height)
  assert.ok(normal < 1e-5, 'normal ' + normal)
  assert.ok(uv < 1e-6, 'uv ' + uv)
})
