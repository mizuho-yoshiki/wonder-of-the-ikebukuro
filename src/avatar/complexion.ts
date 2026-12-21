import * as T from 'three'
import atlas from './faces.webp?url'
import { rng, texture } from './textures'

// One diffuse atlas for all faces. Untextured vertices of the pedestrian
// skin use (0,0), a white swatch with a gutter, so clothes keep their tint.
export const atlasSize = 1280
// A broad continuous band wraps once around the scalp. Below it are eight
// narrower, transparent swatches for the fringe, sideburns and loose hairs.
// All clothing samples the white gutter at UV (0,0), never a hair swatch.
const scalp = 1264
const cards = 1548
const stripHeight = 272
const stripWidth = atlasSize / 8
export const atlasHeight = cards + stripHeight + 36
// Batch the strokes into a software canvas, then upload the finished atlas.
const sheet = document.createElement('canvas')
sheet.width = atlasSize
sheet.height = atlasHeight
const c = sheet.getContext('2d', { willReadFrequently: true })!
c.fillStyle = '#fff'
c.fillRect(0, 0, atlasSize, atlasHeight)
c.clearRect(0, scalp - 6, atlasSize, cards + stripHeight - scalp + 12)
function strandBand(x: number, y: number, width: number, tile: number) {
  const rand = rng(2071 + tile * 41)
  const cap = tile === 0
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, width, stripHeight)
  c.clip()
  if (cap) {
    c.fillStyle = '#534f51'
    c.fillRect(0, 0, width, 233)
  }
  const groups = cap ? 118 : 7
  // A guide curve controls a cluster of fibres. Offsets, lengths, sheen and
  // the bend of each strand vary independently inside that cluster.
  for (let i = 0; i < groups; i++) {
    const u = (i + rand()) / groups
    const base = cap ? u * width : 40 + u * (width - 80)
    const wave = (rand() - 0.5) * (cap ? 22 : 54)
    const sweep = cap ? (rand() - 0.5) * 18 : ((tile % 3) - 1) * 16 + (rand() - 0.5) * 17
    const light = 96 + rand() * 86
    const end = cap ? 252 + rand() * 11 : 175 + 68 * Math.sin(u * Math.PI) + rand() * 21
    const wispy = tile >= 7
    for (let n = 0; n < (wispy ? 9 : 28); n++) {
      const fine = n > 19 || wispy
      const start = base + (rand() - 0.5) * (fine ? 39 : 22)
      const bottom = base + sweep + (rand() - 0.5) * (fine ? 29 : 8)
      const grey = Math.min(255, Math.round(light + rand() * 111 - (fine ? 12 : 67)))
      c.fillStyle = 'rgb(' + grey + ',' + grey + ',' + Math.min(255, grey + 3) + ')'
      const radius = (fine ? 0.33 : 0.61) + rand() * (fine ? 0.49 : 1.12)
      const length = end - rand() * (fine ? 11 : cap ? 21 : 39)
      const apex = cap ? -2 : rand() * 34
      c.beginPath()
      c.moveTo(start - radius, apex)
      c.bezierCurveTo(start + wave - radius, 84, bottom - wave * 0.33 - radius, 156, bottom, length)
      c.bezierCurveTo(
        bottom - wave * 0.33 + radius,
        156,
        start + wave + radius,
        84,
        start + radius,
        apex,
      )
      c.fill()
    }
  }
  c.restore()
}
strandBand(0, scalp, atlasSize, 0)
for (let i = 0; i < 8; i++) strandBand(i * stripWidth, cards, stripWidth, i + 1)

// Inset UVs so the hair doesn't bleed into adjacent strips. The bun
// samples only the fully covered upper portion of the scalp band.
export function hairUV(uv: Uint16Array, at: number, tile: number, knot: boolean, u: number, v: number) {
  const x = tile ? (tile - 1) * stripWidth + 4 + (stripWidth - 8) * u : 9 + (atlasSize - 18) * u
  const y = tile ? cards + 2 + (stripHeight - 4) * v : scalp + 2 + v * (knot ? 214 : 263)
  uv[at] = Math.round((65535 * x) / atlasSize)
  uv[at + 1] = Math.round(65535 * (1 - y / atlasHeight))
}
export const complexion = texture(c)
const source = new Image()
source.src = atlas
export const skinReady = source.decode().then(() => {
  c.drawImage(source, 0, 0, atlasSize, 1240)
  complexion.needsUpdate = true
})

// Facial landmarks measured on a 930-square proof of the 4x4 sheet.
// Axis, pupils, interocular distance, nose, mouth, chin, temple limit, skin.
const faces = [
  [118, 76, 94, 147, 185, 229, 94],
  [349, 80, 94, 149, 187, 229, 93],
  [583, 79, 92, 145, 181, 229, 96],
  [818, 78, 92, 144, 184, 229, 94],
  [118, 305, 94, 371, 409, 462, 97],
  [350, 303, 90, 374, 412, 462, 90],
  [583, 301, 96, 372, 414, 462, 96],
  [817, 309, 92, 378, 416, 462, 92],
  [118, 540, 94, 606, 646, 694, 96],
  [351, 533, 90, 602, 639, 694, 92],
  [584, 541, 94, 610, 647, 694, 92],
  [820, 534, 96, 604, 646, 694, 98],
  [119, 769, 86, 833, 872, 927, 95],
  [352, 772, 94, 839, 878, 927, 91],
  [582, 768, 88, 829, 871, 927, 95],
  [819, 773, 90, 839, 879, 927, 94],
]
export function identity(hero: boolean, id: number) {
  if (hero) return 0
  // Keep a persistent face across lighting, weather and schedule changes.
  return [
    0, 1, 4, 5, 9, 7, 6, 10, 12, 8, 13, 14, 2, 15, 11, 3, 5, 10, 4, 12, 0, 7, 2, 8, 14, 13, 1, 9, 6, 15,
    0, 3, 11, 4,
  ][id % 34]
}
export function skinTone(id: number) {
  return [
    '#cc9679',
    '#e7b499',
    '#cc9373',
    '#d5a386',
    '#e5b399',
    '#d59d85',
    '#b98163',
    '#dbad95',
    '#d7a489',
    '#c58e70',
    '#dda687',
    '#bf9273',
    '#c68f72',
    '#e6b398',
    '#c69074',
    '#dfb39b',
  ][id]
}
export function uvForFace(id: number, shape: number) {
  const [cx, pupil, gap, nose, mouth, chin, temple] = faces[id]
  const scale = gap / 164,
    max = temple / scale,
    top = Math.floor(id / 4) * 232.5 + 5
  const clamp = T.MathUtils.clamp
  return (u: number, y: number, cos: number, rx: number) => {
    // Front projection through the eyes. Roll over to the temple before
    // reaching the reference silhouette, never project onto the nape.
    const width = Math.abs(u)
    const dist = (width * 164) / (0.067 + shape * 0.003)
    const along = dist < 109 ? dist : 109 + (max - 109) * (1 - Math.exp((109 - dist) / 55))
    const side = 1 - T.MathUtils.smoothstep(cos, -0.09, 0.66)
    const edge = Math.min(
      max,
      18 + rx * 2090,
      74 + 1900 * Math.max(0, y - 0.57),
      117 + Math.max(0, 0.774 - y) * 1350,
    )
    const lateral = side * (1 - T.MathUtils.smoothstep(y, 0.715, 0.75))
    const sx =
      clamp(along + (max - along) * side, 0, edge) * (1 - lateral) + lateral * (max - 14 + 9 * cos)
    const sy =
      y > 0.693
        ? Math.max(top, pupil - (y - 0.693) * 2395 * scale)
        : y > 0.643
          ? T.MathUtils.mapLinear(y, 0.643, 0.693, nose, pupil)
          : y > 0.613
            ? T.MathUtils.mapLinear(y, 0.613, 0.643, mouth, nose)
            : T.MathUtils.mapLinear(Math.max(y, 0.571), 0.571, 0.613, chin, mouth)
    const jaw = clamp((0.61 - y) * 30, 0, 1) * (sx / max) ** 2 * 67 * scale
    // Rows back from the ears stay neutral. Their normals point away
    // from the key light and the lower rim meets the neck.
    return [
      (cx - Math.sign(u) * sx * scale) / 930,
      1 - ((sy - jaw + side * (pupil + 54 * scale - sy + jaw) * 0.79) * 1240) / (930 * atlasHeight),
    ]
  }
}

export function lidWeight(x: number, y: number, z: number) {
  if (z > -0.075) return 0
  return (
    (1 - T.MathUtils.smoothstep(Math.abs(Math.abs(x) - 0.034), 0.016, 0.028)) *
    (1 - T.MathUtils.smoothstep(Math.abs(y - 0.693), 0.0076, 0.018))
  )
}

// The hero's body is built of rigid batches. Blink with one local morph;
// the corresponding weighted vertices of the crowd follow the eyelid bone.
export function lids(parent: T.Group) {
  const skin = parent.children.find(
    (m) => m instanceof T.Mesh && m.material.map === complexion,
  ) as T.Mesh
  const g = skin.geometry
  const closed = g.attributes.position.clone() as T.BufferAttribute
  for (let i = 0; i < closed.count; i++) {
    const y = closed.getY(i)
    const w = lidWeight(closed.getX(i), y, closed.getZ(i))
    closed.setY(i, y + w * (0.6915 - y))
  }
  g.morphAttributes.position = [closed]
  skin.updateMorphTargets()
  return (open: number) => {
    skin.morphTargetInfluences![0] = 1 - open
  }
}
