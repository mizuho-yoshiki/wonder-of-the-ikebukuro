import { DataUtils, Float16BufferAttribute, Float32BufferAttribute, Uint8BufferAttribute } from 'three'

// Local colour is linear and may exceed 1 for a lit window. Half precision
// preserves that headroom. Keep world coordinates and atlas UVs at 32 bits.
export function linearTint(rgb: number[]) {
  const result = new Float16BufferAttribute(rgb.length, 3)
  for (let i = 0; i < rgb.length; i++) result.array[i] = DataUtils.toHalfFloat(rgb[i])
  return result
}

// Most surfaces are integer material selectors. Fractional bands carry
// illumination parameters and must stay full precision.
export const byteMaterial = (n: number) => n >= 0 && n <= 255 && Number.isInteger(n)
export function materialIds(ids: number[]) {
  return ids.every(byteMaterial) ? new Uint8BufferAttribute(ids, 1) : new Float32BufferAttribute(ids, 1)
}
