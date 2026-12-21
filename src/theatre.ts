import { brasserie } from './brasserie'
import { theatreWings } from './theatreWings'
import { theatreSurface } from './theatreSurface'
import {
  vestibule,
  porchEnd,
  pier,
  pierInset,
  pierRadius,
  playbills,
  drum,
  hedges,
} from './theatreCourt'
import { shrub } from './squareGarden'
import { Batch } from './shops/mesh'
import { finish } from './fixtures'
import { hallBounds, hall, door, angle } from './district'
import { sliding } from './entrances'
import { atrium } from './atrium'
import { playbillTexture } from './playbill'
import * as T from 'three'
import { sculpture } from './sculpture'
import type { World } from './world'

// The park drawing fixes the corner and direction of the two public facades.
// PLATEAU LOD2, bldg_c99df6f4-0136-403e-9efc-f055c1e02413, constrains the glass
// apex, its 41.5m sides and ridges. Interior and posters are original.
export function theatre(w: World) {
  const frame = new T.Group()
  frame.name = '東京芸術劇場'
  frame.position.set(-41.88, 0, -11.97)
  const yaw = angle
  frame.rotation.y = yaw
  const halfPi = Math.PI / 2
  const unit = new T.BoxGeometry()
  const plane = new T.PlaneGeometry()
  type Point = [number, number, number]
  const mesh = (group: T.Group, g: T.BufferGeometry, mat: T.Material, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(g, mat)
    m.position.set(x, y, z)
    group.add(m)
    return m
  }
  function box(
    group: T.Group,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    width: number,
    h: number,
    d: number,
  ) {
    const m = mesh(group, unit, mat, x, y, z)
    m.scale.set(width, h, d)
    return m
  }
  function face(
    group: T.Group,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    width: number,
    h: number,
  ) {
    const m = mesh(group, plane, mat, x, y, z)
    m.scale.set(width, h, 1)
    return m
  }
  const vertical = new T.Vector3(0, 1, 0)
  function beam(group: T.Group, mat: T.Material, a: Point, b: Point, r: number) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a))
    if (v.length() < 0.01) return
    const m = box(group, mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, v.length(), r)
    m.quaternion.setFromUnitVectors(vertical, v.normalize())
  }

  // Deterministic, original surface maps. The entrance posters are fictional.
  let seed = 326
  const ran = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function map(width: number, height: number, paint: (c: CanvasRenderingContext2D) => void) {
    const el = document.createElement('canvas')
    el.width = width
    el.height = height
    paint(el.getContext('2d')!)
    const texture = new T.CanvasTexture(el)
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = w.mobile ? 2 : 4
    return texture
  }
  const tile = map(512, 512, (c) => {
    c.fillStyle = '#d5d0ca'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 12; j++) {
        const y = (j * 512) / 12
        c.fillStyle = 'rgba(64,58,52,' + ran() * 0.11 + ')'
        c.fillRect(i * 64, y, 64, 512 / 12)
        c.strokeStyle = '#aaa6a2'
        c.lineWidth = 0.8
        c.strokeRect(i * 64, y, 64, 512 / 12)
        c.fillStyle = '#fff9ec88'
        c.fillRect(i * 64, y + 0.45, 64, 0.6)
      }
    for (let i = 0; i < 22000; i++) {
      c.fillStyle = ran() < 0.5 ? '#99969136' : '#ffffff36'
      c.fillRect(ran() * 512, ran() * 512, 1.8, 0.9)
    }
  })
  const granite = map(1024, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128)
    g.addColorStop(0, '#776c63')
    g.addColorStop(0.18, '#b6a89c')
    g.addColorStop(0.88, '#afa59b')
    g.addColorStop(1, '#8d8179')
    c.fillStyle = g
    c.fillRect(0, 0, 1024, 128)
    for (let i = 0; i < 25000; i++) {
      c.fillStyle = ran() < 0.5 ? '#594d4336' : '#fcf7ed38'
      c.fillRect(ran() * 1024, ran() * 128, 1 + ran(), 0.8 + ran() * 1.5)
    }
    for (let i = 0; i < 1100; i++) {
      c.fillStyle = '#44362f0a'
      c.fillRect(ran() * 1024, 0, 1 + ran() * 5, ran() ** 2 * 128)
    }
    for (let x = 0; x < 1024; x += 64) {
      c.fillStyle = '#48342a66'
      c.fillRect(x, 0, 0.75, 128)
    }
  })
  const sign = (dark: boolean) =>
    map(1024, 192, (c) => {
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold 129px "Noto Sans CJK JP", "Hiragino Kaku Gothic ProN", sans-serif'
      c.fillStyle = dark ? '#fcffff' : '#263039'
      c.shadowColor = dark ? '#86adff' : '#26110088'
      c.shadowBlur = dark ? 19 : 4
      c.shadowOffsetY = dark ? 0 : 4
      c.fillText('東京芸術劇場', 512, 83)
      if (dark) c.fillText('東京芸術劇場', 512, 83)
      c.font = 'bold 23px Arial, sans-serif'
      c.fillText('T O K Y O   M E T R O P O L I T A N   T H E A T R E', 512, 162)
    })
  const { marble, screen, paper } = theatreSurface(w.mobile)
  const show = map(1024, 512, (c) => {
    c.fillStyle = '#f3eee8'
    c.fillRect(0, 0, 1024, 512)
    c.fillStyle = '#13618c'
    c.beginPath()
    c.arc(1025, 455, 420, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#d1e9ed'
    c.beginPath()
    c.arc(1000, 250, 168, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#e44935'
    c.beginPath()
    c.arc(745, 118, 96, 0, Math.PI * 2)
    c.fill()
    c.font = 'bold 152px sans-serif'
    c.fillStyle = '#164f6d'
    c.fillText('STAGE', 42, 182)
    c.fillText('2026', 42, 331)
    c.font = 'bold 49px sans-serif'
    c.fillText('東京芸術劇場', 50, 425)
    c.font = 'bold 22px sans-serif'
    c.fillText('TOKYO  THEATRE  SEASON', 54, 468)
  })
  const mat = (color: number, roughness = 0.82, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const stone = new T.MeshStandardMaterial({ map: tile, roughness: 0.8 })
  const ledge = new T.MeshStandardMaterial({ map: granite, roughness: 0.85 })
  const bronze = mat(0x494749, 0.44, 0.3),
    frameDark = mat(0x293037, 0.37, 0.45)
  const truss = mat(0x717783, 0.4, 0.28)
  const chrome = mat(0xb7b6ab, 0.3, 0.28)
  const plinth = mat(0x474440)
  const lobby = mat(0xbfa284)
  const interior = mat(0x8a7762)
  const warm = new T.MeshBasicMaterial({ color: 0xfff2d5 })
  const downlight = new T.MeshBasicMaterial({ color: 0xffe1a5 })
  const daySign = sign(false),
    nightSign = sign(true)
  const lettering = new T.MeshBasicMaterial({ map: daySign, transparent: true, depthWrite: false })
  const ad = new T.MeshBasicMaterial({ map: show }),
    poster = new T.MeshBasicMaterial({ map: playbillTexture(w) })
  const darkWindow = mat(0x496070, 0.19, 0.28)
  const doorPane = new T.MeshStandardMaterial({
    color: 0x77acc9,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.32,
    roughness: 0.16,
    metalness: 0.22,
    depthWrite: false,
  })
  const mantle = map(512, 512, (c) => {
    const cloud = c.createLinearGradient(0, 0, 0, 512)
    cloud.addColorStop(0, '#87add1')
    cloud.addColorStop(0.38, '#e7f0f2')
    cloud.addColorStop(0.7, '#acc2d4')
    cloud.addColorStop(1, '#94aec5')
    c.fillStyle = cloud
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 54; i++) {
      const x = ran() * 512,
        y = ran() * 350,
        r = 20 + ran() * 54
      const cloud = c.createRadialGradient(x, y, 1, x, y, r)
      cloud.addColorStop(0, '#f6fdff44')
      cloud.addColorStop(1, '#f5fdff00')
      c.fillStyle = cloud
      c.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    for (let i = 0; i < 13; i++) {
      const x = i * 42,
        h = 55 + ran() * 140
      c.fillStyle = '#435b7477'
      c.fillRect(x, 512 - h, 42, h)
      for (let j = 0; j < Math.floor(h / 12); j++) {
        c.fillStyle = '#27384945'
        c.fillRect(x + 5, 505 - h + j * 12, 33, 6)
      }
    }
    for (let i = 0; i < 40; i++)
      for (let j = 0; j < 24; j++) {
        c.fillStyle = ran() < 0.5 ? '#1e40601a' : '#e6f0f61c'
        c.fillRect(i * 12.8, (j * 512) / 24, 12.8, 512 / 24)
      }
  })
  const glass = (roof: boolean) =>
    new T.MeshBasicMaterial({
      map: mantle,
      color: roof ? 0xffffff : 0x778fa2,
      transparent: true,
      opacity: roof ? 0.7 : 0.49,
      depthWrite: false,
      side: T.DoubleSide,
    })
  const verticalPane = glass(false),
    roofPane = glass(true)
  w.light((night, rain) => {
    lettering.map = night ? nightSign : daySign
    verticalPane.color.set(night ? 0x263655 : rain ? 0x8795a3 : 0x778fa2)
    roofPane.color.set(night ? 0x4d6494 : rain ? 0xbfcdd9 : 0xffffff)
    verticalPane.opacity = night ? 0.18 : 0.49
    roofPane.opacity = night ? 0.41 : 0.82
    interior.emissive.set(night ? 0xedbe7f : 0x1b1714)
    lobby.emissive.set(night ? 0xffde97 : 0x4b3e34)
    chrome.emissive.set(night ? 0x5d4d3b : 0x141519)
    truss.emissive.set(night ? 0x876644 : 0x0d1115)
    darkWindow.emissive.set(night ? 0x10233b : 0x172231)
    warm.color.set(night ? 0xfff5d6 : 0xb2a18b)
    downlight.color.set(night ? 0xffdd90 : 0xbaad96)
    ad.color.set(night ? 0xfff8e9 : 0xf4f4f3)
  })
  // The taller auditorium and fly tower are set back behind the glazed foyer.
  const span = 41.5,
    sill = 6.58,
    top = 31.27,
    slope = (top - sill) / span
  w.tick(() => {
    const dim = 0.12 + 0.88 * w.business.light('desk')
    doorPane.emissive.setHex(0xffd393)
    doorPane.emissiveIntensity = (0.03 + 0.58 * w.illumination) * dim
    screen.emissiveIntensity = (0.26 + 0.91 * w.illumination) * dim
    paper.color.setScalar(0.54 + 0.46 * dim)
    interior.emissiveIntensity = dim
    lobby.emissiveIntensity = dim
    poster.color.setScalar(0.42 + 0.58 * dim)
    downlight.color.set(w.illumination > 0.5 ? 0xffdd90 : 0xbaad96).multiplyScalar(dim)
  })
  hallBounds(w)
  brasserie(w)
  atrium(w)
  sliding(w, hall(door, vestibule - 0.12), yaw, 0.076, 2.67)
  sliding(w, hall(vestibule - 0.12, door), yaw + halfPi, 0.076, 2.67)
  const planting = new Batch(0, w.mobile)
  theatreWings(w, frame, { stone, bronze, chrome, truss, darkWindow }, planting)
  // Beige columns and light behind the structural glass.
  box(frame, interior, -41.26, 17.1, -22.35, 0.15, 27.8, 38.3)
  box(frame, interior, -22.35, 17.1, -41.26, 38.3, 27.8, 0.15)
  // Back upper cover is triangular, so the sloped roof can meet it without an overhang.
  function triangle(group: T.Group, material: T.Material, points: Point[], uv: number[]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    mesh(group, g, material)
  }
  const peak = mat(0x5a656a)
  peak.side = T.DoubleSide
  triangle(
    frame,
    peak,
    [
      [-span, top, 0],
      [0, top, -span],
      [-span, top, -span],
    ],
    [0, 0, 1, 0, 0.5, 1],
  )
  triangle(
    frame,
    roofPane,
    [
      [0, sill, 0],
      [-span, top, 0],
      [0, top, -span],
    ],
    [0.5, 0, 0, 1, 1, 1],
  )
  // Braced cross-frames in depth, also visible from below at the entrance.
  for (let j = 1; j <= 13; j++) {
    const d = j * 3
    const h = sill + d * slope - 0.14
    beam(frame, truss, [-d, h, 0], [0, h, -d], 0.14)
    if (j % 2 === 0) beam(frame, warm, [-d + 1.1, h - 0.09, -1.1], [-1.1, h - 0.09, -d + 1.1], 0.047)
  }
  for (let k = -23; k <= 23; k++) {
    const cut = (Math.abs(k) / 23) * span
    const a = Math.min((k * span) / 23, 0),
      b = Math.min((-k * span) / 23, 0)
    beam(
      frame,
      frameDark,
      [a, sill + cut * slope + 0.02, b],
      [a - (span - cut) / 2, top + 0.02, b - (span - cut) / 2],
      k % 4 === 0 ? 0.112 : 0.06,
    )
  }
  for (let j = 1; j <= 30; j++) {
    const d = (j * span) / 30,
      y = sill + d * slope + 0.05
    beam(frame, bronze, [-d, y, 0], [0, y, -d], j === 30 ? 0.29 : 0.055)
  }
  beam(frame, frameDark, [-span, top, 0], [0, top, -span], 0.29)
  // Raised rooflight behind the ridge. It does not change the surveyed
  // 6.58 to 31.27 m glass slope at the edges.
  const apex: Point = [-25.2, 35.07, -25.3]
  const dormer = mat(0x8298a8, 0.28, 0.24)
  dormer.side = T.DoubleSide
  const curb: Point[] = [
    [-16.02, top, -25.35],
    [-25.39, top, -16.12],
    [-34.38, top, -25.25],
    [-25.01, top, -34.48],
  ]
  for (let i = 0; i < curb.length; i++) {
    const a = curb[i],
      b = curb[(i + 1) % curb.length]
    triangle(frame, dormer, [a, b, apex], [0, 0, 1, 0, 0.5, 1])
    beam(frame, frameDark, a, apex, 0.15)
  }
  const print = (g: T.Group, i: number, x: number, y: number, z: number, width: number, h: number) => {
    const sheet = plane.clone()
    const uv = sheet.getAttribute('uv')
    for (let j = 0; j < uv.count; j++) uv.setX(j, (i + 0.012 + 0.976 * uv.getX(j)) / 4)
    mesh(g, sheet, paper, x, y, z).scale.set(width, h, 1)
  }
  // Both lobby fronts sit under the same cantilevered concrete belt.
  for (const sign of [-1, 1]) {
    const wing = new T.Group()
    frame.add(wing)
    if (sign === 1) wing.rotation.y = halfPi
    const u = (n: number) => n * sign
    triangle(
      wing,
      verticalPane,
      [
        [0, sill, 0],
        [u(span), top, 0],
        [u(span), sill, 0],
      ],
      [0, 0, 1, 1, 1, 0],
    )
    beam(wing, frameDark, [0, sill, 0], [u(span), top, 0], 0.3)
    // Rows of interior balconies, brass light troughs and shadowed galleries.
    for (const y of [7.2, 11.2, 15.2, 19.2, 23.2, 27.2]) {
      const f = (y - sill) / slope
      const l = span - Math.max(0, f - 35)
      const x = u(span - l / 2)
      box(wing, bronze, x, y, -39.35, l, 0.4, 3.72)
      box(wing, warm, x, y - 0.25, -37.53, l, 0.115, 0.15)
      box(wing, chrome, x, y + 0.87, -37.6, l, 0.075, 0.08)
      for (let d = 1; d < span; d += 3.6) box(wing, frameDark, u(d), y + 0.5, -37.62, 0.045, 0.8, 0.045)
    }
    for (let i = 0; i < 12; i++) {
      const x = u(1.2 + i * 3.4)
      box(wing, truss, x, 18.4, -39.14, 0.4, 23.3, 0.45)
      box(wing, downlight, x + 0.22, 17.2, -39.0, 0.06, 19, 0.22)
    }
    for (let j = 1; j <= 28; j++) {
      const d = (j * span) / 28,
        x = u(d),
        h = d * slope
      box(wing, frameDark, x, sill + h / 2, 0, 0.087, h + 0.1, 0.14)
      if (j % 2 === 0) {
        box(wing, truss, x, sill + h / 2, -0.82, 0.11, h, 0.14)
        for (let i = 0; i < h - 0.48; i += w.mobile ? 3.4 : 1.7) {
          const y = sill + i
          beam(
            wing,
            frameDark,
            [x, y, 0],
            [x, Math.min(y + (w.mobile ? 3.4 : 1.7), sill + h), -0.82],
            0.056,
          )
          beam(wing, frameDark, [x, y, 0], [x, y, -0.82], 0.061)
        }
      }
      if (j < 28) {
        for (let k = 0; k < h - 0.9; k += 3.5) {
          const y = sill + k
          beam(
            wing,
            truss,
            [x, y, -0.38],
            [u(d + span / 28), Math.min(y + 1.75, sill + h + 0.7), -0.38],
            0.053,
          )
          if (k + 3.5 < h + 0.4)
            beam(wing, truss, [u(d + span / 28), y + 1.75, -0.38], [x, y + 3.5, -0.38], 0.053)
        }
      }
    }
    for (let y = sill + 1.6; y < top; y += 1.6) {
      const start = (y - sill) / slope
      beam(wing, frameDark, [u(start), y, 0], [u(span), y, 0], 0.05)
    }
    // The front strips meet edge to edge. Offset the internal return,
    // so light from the coffer does not flicker along the mitre.
    const skip = sign === 1 ? 3.86 : 0
    box(wing, ledge, u((span + skip) / 2), 5.54, -1.84, span - skip, 2.06, 4)
    if (skip) box(wing, ledge, u(1.93), 5.54, 0.08, 3.86, 2.057, 0.16)
    box(wing, bronze, u(span / 2), 6.59, 0.12, span + 0.12, 0.14, 0.19)
    box(wing, bronze, u(span / 2), 4.48, 0.12, span + 0.15, 0.18, 0.2)
    box(wing, ledge, u((span + skip) / 2), 4.37, -1.65, span - skip, 0.15, 3.4)
    box(wing, bronze, u(span / 2), 4.23, -1.89, span, 0.14, 0.34)
    face(wing, lettering, u(5.8), 5.55, 0.189, 7.9, 1.47)
    if (sign === 1) face(frame, lettering, -5.8, 33.8, -41.45, 13.5, 2.52)
    // Recessed automatic doors, illuminated lobby and glass side panels.

    box(wing, chrome, u(23.3), 3.98, -5, 37.1, 0.2, 4.0)
    for (let i = 0; i < 12; i++) {
      const x = u(4.5 + i * 3)

      box(wing, warm, x, 3.84, -5.28, 2.12, 0.12, 0.23)
      box(wing, downlight, u(2.2 + i * 3.2), 4.28, -0.89, 0.42, 0.03, 0.33)
    }
    // Polished veined stone beside the wind lobby, not a colonnade.
    mesh(
      wing,
      new T.CylinderGeometry(pierRadius, pierRadius, 4.32, 36),
      marble,
      u(pier),
      2.16,
      -pierInset,
    )
    mesh(
      wing,
      new T.CylinderGeometry(pierRadius + 0.014, pierRadius + 0.014, 0.105, 36),
      bronze,
      u(pier),
      0.053,
      -pierInset,
    )
    // Bronze box with an aluminium edge projects in front of both doors.
    box(wing, plinth, u(4.42), 3.54, -1.08, 7.2, 0.82, 0.52)
    box(wing, chrome, u(4.42), 3.05, -1.08, 7.2, 0.166, 0.54)
    box(wing, ledge, u(5.76), 4.1, -1.11, 10.24, 0.36, 0.6)
    box(wing, chrome, u(5.76), 3.895, -1.11, 10.26, 0.051, 0.62)
    box(wing, bronze, u(4.62), 2.91, -1.055, 6.98, 0.116, 0.3)
    box(wing, warm, u(4.62), 2.843, -1.05, 6.98, 0.018, 0.19)
    // Level transition up to the existing 74 mm terrazzo, flush at both ends.
    const ramp = box(wing, chrome, u(door), 0.033, -0.76, 2.52, 0.009, 0.805)
    ramp.rotation.x = Math.atan(0.074 / 0.8)
    for (let j = -2; j <= 2; j++)
      box(wing, bronze, u(door), 0.049 + j * 0.00925, -0.86 - j * 0.1, 2.44, 0.007, 0.009)
    // The wind lobby projects two metres in front of the fixed windows.
    box(wing, bronze, u(24.72), 3.74, -3.26, 33.54, 0.85, 0.16)
    box(wing, chrome, u(15.6), 2.75, -3.15, 15.26, 0.056, 0.1)
    for (let j = 0; j < 6; j++) {
      const d = vestibule + j * 1.19,
        x = u(d + 0.595)
      if (j === 3) continue
      box(wing, chrome, u(d), 1.48, -1.15, 0.046, 2.87, 0.103)
      if (j === 2) {
        face(wing, doorPane, u(door), 2.85, -1.2, 2.31, 0.21)
        box(wing, plinth, u(door), 2.81, -0.917, 0.36, 0.084, 0.11)
        box(wing, downlight, u(door), 2.8, -0.86, 0.073, 0.035, 0.01)
        continue
      }
      const panel = j === 5 ? 0.81 : 1.19
      const centre = j === 5 ? u(d + 0.405) : x
      face(wing, doorPane, centre, 1.5, -1.2, panel, 2.8)
      box(wing, chrome, centre, 0.123, -1.13, panel, 0.15, 0.1)
      for (let k = 0; k < 2; k++)
        for (let q = -3; q <= 3; q++)
          box(wing, warm, centre + 0.102 * q + 0.036 * k, 1.13 + 0.058 * k, -1.154, 0.029, 0.029, 0.008)
    }
    box(wing, chrome, u(porchEnd), 1.51, -1.14, 0.086, 2.9, 0.12)
    box(wing, plinth, u(porchEnd), 3.51, -2.1, 0.45, 0.91, 2.2)
    box(wing, chrome, u(porchEnd), 2.98, -2.1, 0.48, 0.16, 2.2)
    face(wing, doorPane, u(porchEnd), 1.51, -2.2, 2.01, 2.85).rotation.y = sign * halfPi
    box(wing, chrome, u(porchEnd), 0.12, -2.2, 0.12, 0.14, 2.1)
    for (let j = 4; j < (sign < 0 ? 32 : 17); j++) {
      const d = 3.2 + j * 1.19,
        x = u(d + 0.595)
      box(wing, chrome, u(d), 1.68, -3.15, 0.054, 3.36, 0.13)
      if (d < 13.92) {
        face(wing, doorPane, x, 1.68, -3.2, 1.17, 3.2)
        box(wing, chrome, x, 0.11, -3.13, 1.18, 0.15, 0.1)
        if (j < 6) box(wing, chrome, x, 1.33, -3.06, 0.038, 1.84, 0.08)
      } else {
        const sideDoor = sign < 0 && (j === 10 || j === 11)
        const gold = sign < 0 ? j >= 15 && j < 31 : j >= 12
        box(wing, sideDoor ? plinth : gold ? screen : darkWindow, x, 1.7, -3.255, 1.19, 3.36, 0.096)
        if (sideDoor) {
          box(wing, chrome, x - u(j === 10 ? -0.48 : 0.48), 1.37, -3.122, 0.036, 1.85, 0.11)
        }
        if (gold) {
          face(wing, doorPane, x, 1.71, -3.178, 1.155, 3.24)
          box(wing, bronze, x, 1.67, -3.16, 0.023, 3.27, 0.05)
        }
      }
    }
    if (sign < 0) {
      // Flush performance schedule behind the return and its double doors.
      box(wing, bronze, u(19.92), 1.72, -3.046, 4.08, 1.44, 0.14)
      face(wing, poster, u(19.92), 1.72, -2.971, 3.94, 1.31)
    }
    for (let i = 0; i < (sign < 0 ? 8 : 3); i++) {
      const a = (sign < 0 ? 18.72 : 17.79) + 2 * i
      box(wing, bronze, u(a), 0.143, -2.79, 1.93, 0.28, 0.57)
      for (let j = 0; j < 4; j++) {
        const d = a - 0.72 + j * 0.48
        shrub(planting, sign < 0 ? d : 2.79, 0.414, sign < 0 ? 2.79 : d, i * 4 + j, i)
      }
    }
  }
  box(frame, chrome, -4.46, 3.935, -4.46, 6.85, 0.166, 6.85)
  box(frame, warm, -4.46, 3.83, -4.46, 5, 0.048, 5)
  // Narrow warm ceiling strips give the vestibule depth at dusk.
  for (const d of [2.86, 4.54, 6.22]) {
    box(frame, bronze, -d, 3.79, -4.53, 0.194, 0.06, 6.32)
    box(frame, warm, -d, 3.747, -4.53, 0.137, 0.023, 6.14)
  }
  // Four independent display cases follow the fourth ring. Their back
  // plates, narrow reveals and footings are visible when walking out.
  for (const [i, { u, v, a }] of playbills.entries()) {
    const g = new T.Group()
    frame.add(g)
    g.position.set(-u, 0, -v)
    g.rotation.y = -a
    box(g, plinth, 0, 1.154, 0, 1.09, 2.308, 0.192)
    box(g, bronze, 0, 0.064, 0, 1.104, 0.128, 0.247)
    box(g, frameDark, 0, 1.485, 0.101, 0.955, 1.349, 0.039)
    print(g, i, 0, 1.49, 0.124, 0.81, 1.188)
    box(g, chrome, 0, 1.492, -0.097, 0.946, 1.326, 0.011)
    box(g, bronze, 0, 1.48, -0.105, 0.918, 1.296, 0.009)
    face(g, lettering, 0, 0.708, 0.101, 0.43, 0.081)
    box(g, downlight, 0, 2.119, 0.132, 0.87, 0.016, 0.022)
  }
  // Reconstruct the bare curved wall rather than wrapping city windows
  // around a service drum. Strip ends meet at the survey vertices.
  const skin = mat(0xbcae9b)
  for (let j = 1; j < drum.length; j++) {
    const [x, z] = drum[j - 1],
      [u, v] = drum[j]
    const len = Math.hypot(u - x, v - z)
    const at = (mat: T.Material, y: number, h: number, depth: number) => {
      box(frame, mat, -(x + u) / 2, y, -(z + v) / 2, len + 0.035, h, depth).rotation.y = Math.atan2(
        z - v,
        u - x,
      )
    }
    at(ledge, 1.764, 3.53, 0.126)
    at(skin, 1.765, 3.397, 0.132)
    at(bronze, 0.075, 0.15, 0.147)
    at(chrome, 3.52, 0.072, 0.16)
    box(frame, bronze, -u, 1.76, -v, 0.029, 3.49, 0.029)
  }
  const outline = new T.Shape(drum.map(([u, v]) => new T.Vector2(-u, v)))
  mesh(frame, new T.ShapeGeometry(outline), skin, 0, 3.535).rotation.x = -halfPi
  // Seasonal banner centred on the public side, like the ward's 026.
  // One graphic follows the arc. Its panel normals face the park.
  for (let i = 2; i < 7; i++) {
    const [u, v] = drum[i],
      [a, b] = drum[i + 1]
    const sheet = plane.clone(),
      uv = sheet.getAttribute('uv')
    for (let j = 0; j < uv.count; j++) uv.setX(j, (i - 2 + uv.getX(j)) / 5)
    const width = Math.hypot(a - u, b - v)
    const holder = new T.Group()
    holder.position.set(-(u + a) / 2, 1.764, -(v + b) / 2)
    holder.rotation.y = Math.atan2(b - v, u - a)
    frame.add(holder)
    mesh(holder, sheet, ad, 0, 0, 0.091).scale.set(width + 0.009, 2.704, 1)
    for (const h of [-1.364, 1.364]) box(holder, chrome, 0, h, 0.091, width + 0.026, 0.041, 0.044)
  }
  // Small return of silver folds and a separate wayfinding panel, seen
  // between the hedge and the east end of the glass in photograph 027.
  const totem = new T.Group()
  totem.position.set(-27.57, 0, 9.21)
  totem.scale.set(1.16, 1.29, 1.16)
  frame.add(totem)
  const silver = mat(0xb7bab8, 0.22, 0.63)
  silver.emissive.setHex(0x44484c)
  box(totem, bronze, 0, 0.154, 0, 1.41, 0.308, 1.52)
  for (let j = 0; j < 16; j++) {
    const phase = (j * Math.PI) / 4
    const sheet = box(
      totem,
      j % 4 === 2 ? chrome : silver,
      0.124 * Math.cos(phase),
      0.53 + j * 0.352,
      0.093 * Math.sin(phase),
      1.09,
      0.371,
      0.89,
    )
    sheet.rotation.y = phase * 0.5
    sheet.rotation.z = -0.13 * Math.sin(phase)
  }
  w.disc(...hall(27.57, -9.21), 1.07)
  const guide = new T.Group()
  frame.add(guide)
  guide.position.set(-25.91, 1.075, 9.04)
  guide.rotation.y = 1.02
  box(guide, plinth, 0, 0, 0, 0.87, 2.15, 0.174)
  face(guide, lettering, 0, 0.814, 0.091, 0.767, 0.151)
  for (let j = 0; j < 8; j++)
    box(
      guide,
      j % 3 === 1 ? warm : chrome,
      -0.119,
      0.55 - 0.127 * j,
      0.096,
      0.372 + 0.08 * (j % 3),
      0.018,
      0.01,
    )
  w.disc(...hall(25.91, -9.04), 0.442)
  for (const { u, v, width, length } of hedges) {
    planting.box(0x635f59, u, 0.095, v, width, 0.19, length)
    for (let j = 0; j < 17; j++)
      for (let k = 0; k < 3; k++) shrub(planting, u - 3.86 + 0.481 * j, 0.55, v + (k - 1) * 0.437, j, k)
  }
  // Clipped hedging at the eastern fold, broken up by the slim flagstaffs.
  for (const u of [29.81, 32.05, 34.29]) {
    mesh(frame, new T.CylinderGeometry(0.036, 0.065, 8.76, 8), chrome, -u, 4.38, 1.65)
    w.disc(...hall(u, -1.65), 0.091)
  }
  for (let j = 0; j < 4; j++) {
    const u = 28.36 + j * 1.48,
      v = -8.17 - j * 1.02
    planting.box(0x645e56, u, 0.096, v, 1.5, 0.192, 1.86)
    w.box(...hall(u, v), 1.5, 1.86, angle)
    for (let k = 0; k < 3; k++)
      for (let r = 0; r < 4; r++)
        shrub(planting, u - 0.51 + 0.49 * k, 0.46, v - 0.66 + 0.43 * r, k + j * 5, r)
  }
  finish(w, planting, 'Theatre / forecourt', hall(0, 0), angle + Math.PI)
  sculpture(w)
  w.batch(frame)
}
