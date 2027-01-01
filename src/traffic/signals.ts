import { forkHeads, upperBeam, forkArms } from '../kanamePlan.ts'
import { busArm, stationVehicleHead } from '../avenuePlan.ts'
import * as T from 'three'
import { Batch, metal } from '../shops/mesh.ts'
import { finish } from '../fixtures.ts'
import type { World } from '../world'
import { elevation } from '../pavement.ts'
import { signalPost, type signal } from './network.ts'
type Gate = ReturnType<typeof signal>
const back = 0x242b31
const face = new T.CircleGeometry(0.139, 24)
const display = new T.PlaneGeometry(0.324, 0.693)
const lamps = [0x31ffc1, 0xffbb27, 0xff3e32, 0x131b21].map(
  (c) => new T.MeshBasicMaterial({ color: c, toneMapped: false }),
)
// Independent pedestrian panels, including a dark phase for flashing green.
const panels = [0, 1, 2].map((mode) => {
  const canvas = document.createElement('canvas')
  canvas.width = 96
  canvas.height = 196
  const p = canvas.getContext('2d')!
  p.fillStyle = '#091316'
  p.fillRect(0, 0, 96, 196)
  for (let i = 0; i < 2; i++) {
    p.save()
    p.translate(48, 100 * i)
    p.lineWidth = 9
    p.lineCap = 'round'
    p.lineJoin = 'round'
    p.strokeStyle = p.fillStyle = i === mode ? (i ? '#38ffbc' : '#ff3629') : '#242e2c'
    p.beginPath()
    p.arc(i ? 6 : 0, 17, 9, 0, Math.PI * 2)
    p.fill()
    for (const row of i
      ? [
          [3, 31, -4, 51],
          [21, 39, 12, 46, 2, 32, -14, 35, -21, 48],
          [-24, 81, -4, 55, 11, 65, 18, 82],
        ]
      : [
          [0, 30, 0, 58],
          [-16, 54, -14, 32, 14, 32, 16, 54],
          [-7, 81, -7, 53, 7, 53, 7, 81],
        ]) {
      p.beginPath()
      for (let j = 0; j < row.length; j += 2) p.lineTo(row[j], row[j + 1])
      p.stroke()
    }
    p.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map, toneMapped: false })
})
// Street-facing button box at the park entrance. The button is a detail
// on the pole. The pedestrian phase still runs automatically.
function buttonBox(b: Batch) {
  for (const y of [1.018, 1.252]) b.pot(0x998c77, 0, y, 0, 0.098, 0.024, 1, metal)
  b.box(0xc68317, 0.122, 1.135, 0, 0.097, 0.342, 0.201)
  b.box(0xffbf1b, 0.18, 1.135, 0, 0.062, 0.334, 0.195)
  b.box(0xffc527, 0.178, 1.304, 0, 0.135, 0.018, 0.219)
  b.box(0x252626, 0.212, 1.238, 0, 0.009, 0.049, 0.141)
  b.box(0xd0d5c4, 0.217, 1.238, 0, 0.005, 0.012, 0.084)
  const ring = new T.CylinderGeometry(1, 1, 1, 18)
  for (const [x, r, color] of [
    [0.216, 0.078, 0x875624],
    [0.228, 0.073, 0xfffbed],
    [0.242, 0.045, 0x1d1b1a],
  ]) {
    b.add(ring, color, [x, 1.096, 0], [r, 0.016, r], 0, [0, 0, -Math.PI / 2])
  }
  ring.dispose()
}
function beamBox(b: Batch, beam: number, steel: number, braced: boolean) {
  if (braced) b.rod(steel, [0, 3.81, 0], [beam * 0.59, 5.05, 0], 0.033, metal)
  for (const y of [4.8, upperBeam]) {
    b.rod(steel, [0, y, 0], [beam + 0.38, y, 0], 0.048, metal)
    for (const u of [-0.35, 0.35]) b.rod(steel, [beam + u, y, 0], [beam + u, y - 0.29, 0.068], 0.032)
  }
  b.box(steel, beam, 4.576, 0.127, 1.255, 0.46, 0.223)
  b.box(back, beam, 4.576, 0.245, 1.169, 0.388, 0.05)
  for (const u of [-0.373, 0, 0.373]) {
    b.box(back, beam + u, 4.736, 0.314, 0.321, 0.022, 0.16)
    b.box(back, beam + u, 4.576, 0.274, 0.29, 0.286, 0.035)
  }
}
function lights(pole: T.Object3D, beam: number) {
  return [0, 1, 2].map((j) => {
    const bulb = new T.Mesh(face, lamps[3])
    bulb.position.set(beam + (j - 1) * 0.373, 4.565, 0.296)
    pole.add(bulb)
    return bulb
  })
}

// The two end masts also carry heads, but their arms are *not* parallel
// to the crosswalks. The eastern approach has only the overhead head.
const brown = 0x554643
function forkHead(
  w: World,
  g: Gate,
  { at: [x, z], yaw, reach: len, stand }: (typeof forkHeads)[number],
) {
  const b = new Batch(0, w.mobile)
  if (stand) {
    w.disc(x, z, 0.13)
    b.pot(brown, 0, 2.686, 0, 0.104, 5.372, 1, metal)
    b.pot(back, 0, 0.292, 0, 0.145, 0.584, 1, metal)
    for (const y of [0.12, 0.58, 1.82, 2.06, 4.97, 5.276])
      b.pot(0x98958a, 0, y, 0, y < 0.6 ? 0.15 : 0.112, 0.04, 1, metal)
  }
  beamBox(b, len, brown, true)
  const pole = finish(w, b, 'signals/kaname/' + g.i, [x, z], yaw, elevation(x, z))
  return lights(pole, len)
}
export function install(w: World, g: Gate) {
  const ends = [0, 1].map((i) => {
    const a = i ? Math.PI : 0,
      [x, z] = signalPost(g, i),
      steel = forkArms(g.i) ? brown : [0, 3, 4].includes(g.i) ? 0x58433a : 0x626a71
    const shared = g.i === busArm && !i
    const footOnly = forkArms(g.i) || !stationVehicleHead(g.i, i)
    const head = forkHeads.find((h) => h.arm === g.i && h.end === i)
    if (!shared) w.disc(x, z, 0.119)
    const b = new Batch(0, w.mobile)
    const beam = Math.min(g.length * 0.34, 4.18)
    if (!shared) {
      const height = footOnly && (!head || head.stand) ? 3.29 : 5.29
      b.pot(steel, 0, height * 0.5, 0, 0.094, height, 1, metal)
      b.pot(back, 0, 0.268, 0, 0.132, 0.536)
      if (g.i === 3 || g.i === 4 || g.i >= 6) {
        for (const y of [0.52, 1.39, 1.65, 2.48, 3.09, 3.95, 5.078])
          if (y < height) b.pot(0x99958e, 0, y, 0, 0.107, 0.035, 1, metal)
        b.rod(back, [0, 2.95, 0], [0.238, 2.95, 0.185], 0.045)
        b.pot(back, 0, 0.048, 0, 0.184, 0.096, 0.818, metal)
        for (const d of [-1, 1])
          for (const s of [-1, 1]) b.pot(0xa89f94, d * 0.102, 0.091, s * 0.102, 0.022, 0.05, 1, metal, 6)
      }
      b.box(0x9a9c97, -0.13, 1.52, 0, 0.21, 0.432, 0.286)
      if (g.i === 0 && i === 0) buttonBox(b)
    } else b.rod(back, [0, 3.64, 0], [0.238, 3.64, 0.185], 0.045)
    if (!footOnly) beamBox(b, beam, steel, g.i === 3 || g.i === 4 || g.i >= 6)
    const lift = shared ? 0.85 : 0
    b.box(steel, 0.165, 2.71 + lift, 0.18, 0.182, 0.778, 0.39)
    for (const y of [2.717, 3.068]) b.box(back, 0.314, y + lift, 0.18, 0.185, 0.021, 0.366)
    const pole = finish(w, b, 'signals/' + g.i, [x, z], a - Math.atan2(g.dz, g.dx), elevation(x, z))
    const man = new T.Mesh(display, panels[0])
    man.position.set(0.26, 2.71 + lift, 0.18)
    man.rotation.y = Math.PI / 2
    pole.add(man)
    const heads = footOnly ? [] : lights(pole, beam)
    if (head) heads.push(...forkHead(w, g, head))
    return { man, heads }
  })
  return () => {
    for (const { man, heads } of ends) {
      man.material = panels[g.greenMan ? 1 : g.walk ? 2 : 0]
      heads.forEach((bulb, i) => (bulb.material = lamps[g.lamp === i ? i : 3]))
    }
  }
}
