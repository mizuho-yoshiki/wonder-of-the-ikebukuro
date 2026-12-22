// Hall coordinates in metres. The 1F and 2F plans fix the directions,
// not the exact measurements. Keep both bank ends on the edge of the
// L-shaped gallery so no slab crosses the travel or its headroom.
export const lobby = {
  floor: 0.074,
  gallery: 6.42,
  concert: 18.76,
  wellU: 23.5,
  wellV: 16.1,
  radius: 7.79,
  left: { start: 19.45, end: 31.8, low: 4.33, high: 7.45 },
  right: { start: 18.6, end: 30.95, low: 4.31, split: 5.83, high: 8.36 },
  upper: { start: 9.34, end: 31.8, low: 32.13, high: 35.25 },
  lower: { start: 16.08, end: 24.64, width: 3.08, bottom: -4.46 },
}
export const directories = [
  { u: 15.14, v: lobby.wellV - 2.16, faceV: false, id: 5 },
  { u: 18.98, v: 8.04, faceV: false, id: 21 },
  { u: 7.99, v: 17.29, faceV: true, id: 21 },
]
export const bridgePiers = [15.5, 24.66, 29.5]
