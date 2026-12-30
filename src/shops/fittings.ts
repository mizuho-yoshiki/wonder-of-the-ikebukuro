import * as T from 'three'
import type { Batch, V } from './mesh.ts'
import type { Label } from './signs.ts'
import { cutwork, fitout } from './fitout.ts'

// Draw the Blender instances in the very same batches as the surveyed
// storefront. No separate renderer or independent switching distance.
function bytes(value: string) {
  return new DataView(Uint8Array.from(atob(value), (s) => s.charCodeAt(0)).buffer)
}
const shared: T.BufferGeometry[] = []
function unpack(id: number) {
  if (shared[id]) return shared[id]
  const code = cutwork[id]
  if (code === 'cube') return (shared[id] = new T.BoxGeometry())
  if (code === 'plate') return (shared[id] = new T.PlaneGeometry())
  const input = bytes(code),
    count = input.getUint16(0, true)
  const p = new T.Float32BufferAttribute(3 * count, 3)
  const n = new T.Int8BufferAttribute(3 * count, 3, true)
  const uv = new T.Float32BufferAttribute(2 * count, 2)
  let j = 2
  for (let i = 0; i < count; i++, j += 9) {
    p.setXYZ(
      i,
      input.getInt16(j, true) / 65500,
      input.getInt16(j + 2, true) / 65500,
      input.getInt16(j + 4, true) / 65500,
    )
    for (let c = 0; c < 3; c++) n.array[3 * i + c] = input.getInt8(j + 6 + c)
    uv.setXY(i, 0.5, 0.5)
  }
  const index = new T.Uint16BufferAttribute((input.byteLength - j) / 2, 1)
  for (let i = 0; j < input.byteLength; i++, j += 2) index.setX(i, input.getUint16(j, true))
  const g = new T.BufferGeometry()
  g.setAttribute('position', p)
  g.setAttribute('normal', n)
  g.setAttribute('uv', uv)
  // These instanced solids have no UV chart. Only the separate printed
  // planes and shadow ovals above own texture coordinates.
  g.userData.solidFitting = true
  g.setIndex(index)
  return (shared[id] = g)
}
const shade: Label = [2, 2, 2044, 1020]
export function furnish(store: Record<'base' | 'goods' | 'small', Batch>, key: string) {
  if (!Object.hasOwn(fitout, key)) return
  const data = bytes(fitout[key])
  const layers = [store.base, store.goods, store.small]
  const signed = (offset: number) => data.getInt16(offset, true)
  const unsigned = (offset: number) => data.getUint16(offset, true)
  const rotation = new T.Quaternion()
  for (let j = 0; j < data.byteLength;) {
    const shape = unpack(data.getUint8(j))
    const flags = data.getUint8(j + 1)
    const colour = unsigned(j + 2) + 65536 * data.getUint8(j + 4)
    const kind = data.getUint8(j + 5)
    const xyz: V = [signed(j + 6) / 2000, signed(j + 8) / 2000, signed(j + 10) / 2000]
    const size: V = [unsigned(j + 12) / 4000, unsigned(j + 14) / 4000, unsigned(j + 16) / 4000]
    rotation.set(signed(j + 18), signed(j + 20), signed(j + 22), signed(j + 24)).normalize()
    let print: Label | undefined = kind === 64 ? shade : undefined
    j += 26
    if (flags & 4) {
      print = [unsigned(j), unsigned(j + 2), unsigned(j + 4), unsigned(j + 6)]
      j += 8
    }
    // The tiny focus ticks on each lens are below one pixel behind
    // the window. Keep all the rings and lettering on both settings.
    if (
      key === 'film' &&
      flags === 2 &&
      store.small.mobile &&
      kind === 20 &&
      size[0] === 0.0015 &&
      size[1] === 0.0015 &&
      size[2] === 0.005
    )
      continue
    layers[flags & 3].add(shape, colour, xyz, size, kind, rotation, print)
  }
}
