import * as T from 'three'
export const rng = (seed: number) => () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
export function canvas(w: number, h = w) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  return a.getContext('2d')!
}
export function texture(c: CanvasRenderingContext2D, repeat = false) {
  const map = new T.CanvasTexture(c.canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  if (repeat) map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
