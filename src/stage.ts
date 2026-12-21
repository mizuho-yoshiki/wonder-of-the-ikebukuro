import { Batch } from './shops/mesh.ts'
import { nameplates } from './shops/hours.ts'
import { cafeBounds } from './district'
import { sliding } from './entrances'
import * as T from 'three'
import type { World } from './world'
import { furnishCafe } from './cafe'

// GLOBAL RING THEATRE, plans 1/2/4 (2019.8). Dimensions in m from plaza grade.
// The upper foyer glazing, show artwork and café furniture are reconstructions.
type M = T.Material
type P = [number, number, number]
const PI = Math.PI
const up = new T.Vector3(0, 1, 0)

function canvas(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  draw(el.getContext('2d')!)
  const t = new T.CanvasTexture(el)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Abstract, original motion-graphic still for the theatre's 10800 x 2880 LED wall.
function led() {
  return canvas(1500, 400, (c) => {
    c.translate(750, 200)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 820)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.12, '#8bcbeb')
    g.addColorStop(0.21, '#4388c1')
    g.addColorStop(0.45, '#3755a3')
    g.addColorStop(1, '#101b48')
    c.fillStyle = g
    c.fillRect(-750, -200, 1500, 400)
    c.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 190; i++) {
      c.strokeStyle = ['#578ce2', '#67f3e1', '#ffe9ae', '#b08be4'][i % 4]
      c.globalAlpha = i % 9 ? 0.13 : 0.62
      c.lineWidth = i % 9 ? 7 : 2.6
      const a = i * 1.9322
      const dir = Math.cos(a) > 0 ? 1 : -1
      c.beginPath()
      c.moveTo(Math.cos(a) * 134, Math.sin(a) * 134)
      c.bezierCurveTo(
        410 * Math.cos(a),
        380 * Math.sin(a),
        dir * 310,
        -370 * Math.sin(i * 59),
        dir * 770,
        303 * Math.sin(i * 29),
      )
      c.stroke()
    }
    c.globalAlpha = 0.82
    c.strokeStyle = '#effaff'
    for (let i = 0; i < 31; i++) {
      c.rotate(PI / 31)
      c.beginPath()
      c.ellipse(0, 0, 68, 133, 0, 0, PI * 2)
      c.stroke()
    }
    c.globalCompositeOperation = 'source-over'
    c.fillStyle = '#12234c'
    c.globalAlpha = 0.28
    for (let j = -200; j < 200; j += 4) c.fillRect(-750, j, 1500, 0.8)
  })
}

// Kumiko geometry at multiple scales, painted on an atlas to keep distant
// trusses readable through mip filtering and avoid thousands of tiny prisms.
function kumiko() {
  return canvas(1536, 512, (c) => {
    c.fillStyle = '#3c2c24'
    c.fillRect(0, 0, 1536, 512)
    const tri = (x: number, y: number, s: number) => {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + s, y)
      c.lineTo(x + s * 0.5, y + s * 0.867)
      c.closePath()
      c.stroke()
    }
    for (const s of [24, 96, 192]) {
      c.lineJoin = 'round'
      for (let j = -1; j <= 512 / (s * 0.867); j++) {
        for (let i = -1; i <= 1536 / s; i++) {
          const x = s * (i + 0.5 * (j % 2)),
            y = j * s * 0.867
          c.strokeStyle = s < 30 ? '#b98d62' : '#201d1a'
          c.lineWidth = s < 30 ? 3.4 : s < 100 ? 5 : 8
          tri(x, y, s)
          if (s < 100) {
            c.strokeStyle = s < 30 ? '#f6dcae' : '#ecbd87'
            c.lineWidth = s < 30 ? 1 : 3
            tri(x, y + 1, s)
          }
        }
      }
    }
    const l = c.createLinearGradient(0, 0, 0, 512)
    l.addColorStop(0, 'rgba(10,7,5,.58)')
    l.addColorStop(0.55, 'rgba(31,25,21,.09)')
    l.addColorStop(1, 'rgba(250,166,86,.16)')
    c.fillStyle = l
    c.fillRect(0, 0, 1536, 512)
    for (let i = 0; i < 6; i++) {
      const r = c.createRadialGradient(128 + i * 256, 512, 4, 128 + i * 256, 512, 190)
      r.addColorStop(0, '#fff7c9')
      r.addColorStop(0.28, 'rgba(255,195,99,.55)')
      r.addColorStop(1, 'rgba(255,190,99,0)')
      c.fillStyle = r
      c.fillRect(0, 0, 1536, 512)
    }
  })
}

function menu() {
  return canvas(512, 640, (c) => {
    c.fillStyle = '#292729'
    c.fillRect(0, 0, 512, 640)
    c.fillStyle = '#f3ddbc'
    c.textAlign = 'center'
    c.font = '700 37px sans-serif'
    c.fillText('GLOBAL RING CAFÉ', 256, 79)
    c.fillRect(40, 109, 432, 2)
    c.font = '30px sans-serif'
    for (const [i, t] of [
      '本日のコーヒー',
      'カフェラテ',
      'アイスティー',
      'カプチーノ',
      '季節のタルト',
      '焼き菓子',
    ].entries()) {
      c.textAlign = 'left'
      c.fillText(t, 46, 175 + i * 60)
      c.textAlign = 'right'
      c.fillText(['450', '520', '500', '540', '620', '380'][i], 462, 175 + i * 60)
    }
    c.fillRect(40, 529, 432, 2)
    c.font = '28px serif'
    c.textAlign = 'center'
    c.fillText('Ikebukuro   ·   Tokyo', 256, 594)
  })
}

export function stage(w: World): void {
  const m = (hex: number, roughness = 0.64, metalness = 0.04) =>
    new T.MeshStandardMaterial({ color: hex, roughness, metalness })
  const steel = m(0x302e30, 0.43, 0.28)
  const reveal = m(0x191a1e, 0.42, 0.22)
  const stone = m(0x57524f, 0.75)
  const wood = m(0x946343)
  const warm = m(0xc09566)
  const satin = m(0x9b968b, 0.32, 0.55)
  const ledWall = new T.MeshBasicMaterial({ map: led(), toneMapped: false })
  const light = new T.MeshBasicMaterial({ color: 0xffefd6, toneMapped: false })
  const fret = kumiko()
  const lattice = new T.MeshStandardMaterial({
    map: fret,
    emissiveMap: fret,
    emissive: 0xffd2a3,
    side: T.DoubleSide,
  })
  const sign = new T.MeshBasicMaterial({ map: menu() })
  const pane = new T.MeshPhongMaterial({
    color: 0x82a4ac,
    specular: 0xf0f8ff,
    shininess: 44,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    side: T.DoubleSide,
  })
  pane.forceSinglePass = true
  w.light((night) => {
    lattice.emissiveIntensity = night ? 1.9 : 0.16
    wood.emissive.setHex(night ? 0x5f2b10 : 0x000000)
    warm.emissive.setHex(night ? 0xb46a22 : 0x000000)
    pane.opacity = night ? 0.085 : 0.23
    ledWall.color.setScalar(night ? 1.27 : 1)
  })

  function group(parent: T.Group, x: number, y: number, z: number, yaw = 0) {
    const g = new T.Group()
    g.position.set(x, y, z)
    g.rotation.y = yaw
    parent.add(g)
    return g
  }
  const block = new T.BoxGeometry()
  const flat = new T.PlaneGeometry()
  function box(
    g: T.Group,
    mat: M,
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    yaw = 0,
  ) {
    const b = new T.Mesh(block, mat)
    b.position.set(x, y, z)
    b.scale.set(dx, dy, dz)
    b.rotation.y = yaw
    g.add(b)
    return b
  }
  function strip(g: T.Group, mat: M, x: number, y: number, z: number, dx: number, dy: number, yaw = 0) {
    const b = new T.Mesh(flat, mat)
    b.position.set(x, y, z)
    b.scale.set(dx, dy, 1)
    b.rotation.y = yaw
    g.add(b)
    return b
  }
  function rod(g: T.Group, mat: M, a: P, b: P, width: number) {
    const u = new T.Vector3(...a),
      v = new T.Vector3(...b),
      mid = u.clone().lerp(v, 0.5)
    const shape = box(g, mat, mid.x, mid.y, mid.z, width, u.distanceTo(v), width)
    shape.quaternion.setFromUnitVectors(up, v.sub(u).normalize())
  }

  // Local +Z points from fountain towards the backstage service entrance.
  const t = new T.Group()
  const angle = (-5 * PI) / 24,
    cs = Math.cos(angle),
    sn = Math.sin(angle)
  t.rotation.y = angle
  // The tapered sides expand to a radius-30m backstage curtain wall.
  const apron: [number, number][] = [
    [-7.55, 16.66],
    [7.55, 16.66],
  ]
  for (let i = 6; i >= -6; i--) {
    const a = (i * 0.765) / 12
    apron.push([30.11 * Math.sin(a), 30.11 * Math.cos(a)])
  }
  w.polygon(apron.map(([x, z]) => [cs * x + sn * z, cs * z - sn * x]))
  box(t, steel, 0, 0.29, 20.95, 14.35, 0.58, 7)
  box(t, stone, 0, 0.588, 20.95, 14.35, 0.024, 7)
  box(t, satin, 0, 0.57, 17.44, 14.35, 0.035, 0.03)
  for (let i = -5; i <= 5; i++) box(t, steel, i * 1.2, 0.601, 20.95, 0.013, 0.002, 6.96)
  box(t, steel, 0, 10.18, 22.82, 13.55, 0.38, 12.8).rotation.x = 0.04
  box(t, steel, 0, 8.56, 17.23, 13.7, 3.76, 1.21)
  box(t, reveal, 0, 8.51, 16.61, 10.99, 3.05, 0.1)
  strip(t, ledWall, 0, 8.51, 16.55, 10.8, 2.88, PI)
  box(t, steel, 0, 10.51, 16.5, 14.53, 0.29, 0.33)
  box(t, satin, 0, 10.644, 16.48, 14.59, 0.045, 0.39)
  // Deep timber proscenium. The hall behind it remains visible above the screen.
  box(t, wood, 0, 2.36, 24.49, 11.76, 3.57, 0.19)
  strip(t, lattice, 0, 2.36, 24.375, 11.61, 3.55, PI)
  strip(t, pane, 0, 6.93, 28.88, 11.75, 5.91)
  box(t, steel, 0, 4.12, 24.38, 11.81, 0.12, 0.14)
  for (const h of [4.37, 6.2, 7.98, 9.8]) box(t, steel, 0, h, 28.87, 11.91, 0.11, 0.13)
  for (let i = 0; i < 6; i++) {
    const a = -5.85 + i * 1.95
    rod(t, steel, [a, 4.33, 28.82], [a + 1.95, 7.98, 28.82], 0.085)
    rod(t, steel, [a + 1.95, 4.33, 28.82], [a, 7.98, 28.82], 0.085)
    rod(t, steel, [a, 7.98, 28.82], [a + 0.975, 9.8, 28.82], 0.084)
    rod(t, steel, [a + 1.95, 7.98, 28.82], [a + 0.975, 9.8, 28.82], 0.084)
    box(t, light, a + 0.975, 0.66, 24.08, 0.21, 0.085, 0.14)
  }
  for (const s of [-1, 1]) {
    const side = group(t, s * 6.21, 0, 20.91, -s * 0.1095)
    box(side, steel, 0, 3.62, 0, 0.13, 6.12, 7.15)
    for (const h of [2.11, 5.107]) strip(side, lattice, -s * 0.075, h, 0, 7.08, 2.99, (-s * PI) / 2)
    for (const h of [0.63, 3.6, 6.55]) box(side, steel, 0, h, 0, 0.21, 0.085, 7.22)
    for (const a of [-3, -1.5, 0, 1.5, 3]) box(side, light, -s * 0.11, 0.68, a, 0.08, 0.08, 0.18)
    box(t, reveal, s * 6.023, 8.68, 16.42, 0.45, 1.94, 0.49)
    for (let i = 0; i < 7; i++) box(t, steel, s * 6.023, 7.91 + i * 0.255, 16.165, 0.42, 0.021, 0.014)
    // Buckled cheek of the proscenium catches the light from either side.
    const edge = [7.09, 6.64, 7.27, 6.91, 7.05]
    for (let i = 0; i < 4; i++)
      rod(
        t,
        steel,
        [edge[i] * s, 0.36 + i * 2.485, 16.99],
        [edge[i + 1] * s, 0.36 + (i + 1) * 2.485, 16.99],
        0.61,
      )
    const wing = group(t, s * 9.47, 0, 21.8, s * 0.38)
    strip(wing, pane, 0, 5.11, 0, 10.4, 9.88, PI / 2)
    for (let y = 0; y < 5; y++) box(wing, steel, 0, 0.45 + y * 2.4, 0, 0.18, 0.125, 10.4)
    for (let j = 0; j < 5; j++) {
      const a = -5.18 + 2.07 * j
      for (let k = 0; k < 4; k++) {
        const h = 0.47 + k * 2.39,
          v = k % 2 === 0 ? 1 : -1
        rod(wing, steel, [0, h, a + 1.035 - v * 1.035], [0, h + 2.39, a + 1.035 + v * 1.035], 0.1)
      }
      box(wing, steel, 0.01, 5.1, a, 0.145, 9.88, 0.14)
    }
    box(wing, steel, 0, 10.095, 0, 0.46, 0.58, 10.55).rotation.x = 0.04
    box(wing, steel, 0, 0.32, 0, 0.68, 0.64, 10.55)
    box(wing, steel, 0, 5.2, 5, 0.53, 9.91, 0.58)
    box(t, steel, s * 6.48, 7.07, 26.47, 1.2, 5.89, 5.22)
    box(t, steel, s * 8.79, 9.93, 26.56, 4.47, 0.48, 3.62)
  }
  // Lighting battens, yokes and lenses.
  for (const z of [17.84, 20.04, 22.74]) {
    box(t, steel, 0, 7.085, z, 12.3, 0.101, 0.128)
    for (const x of [-5.2, -2.3, 2.3, 5.2]) box(t, steel, x, 8.52, z, 0.06, 2.91, 0.06)
    for (let i = 0; i < 10; i++) {
      const x = -5.13 + 1.14 * i
      box(t, reveal, x, 6.87, z, 0.072, 0.43, 0.1)
      const spot = group(t, x, 6.61, z)
      spot.rotation.x = -0.76
      box(spot, reveal, 0, 0, 0, 0.29, 0.26, 0.45)
      box(spot, i % 3 === 0 ? light : satin, 0, 0, -0.234, 0.16, 0.16, 0.029)
    }
  }
  // Queue ropes along the stage apron.
  for (let i = -3; i <= 3; i++) {
    const x = i * 2.18
    box(t, satin, x, 0.416, 16.86, 0.042, 0.83, 0.042)
    box(t, satin, x, 0.028, 16.86, 0.23, 0.055, 0.23)
    if (i === 3) break
    const p = (j: number): P => [x + (2.18 * j) / 6, 0.797 - 0.177 * Math.sin((j * PI) / 6), 16.86]
    for (let j = 0; j < 6; j++) rod(t, warm, p(j), p(j + 1), 0.02)
  }
  // Backstage arc and the lower dressing rooms.
  const con = 0.765 / 12
  for (let k = -6; k < 6; k++) {
    const a = (k + 0.5) * con
    const back = group(t, 0, 0, 0, a)
    const length = 30.06 * 2 * Math.tan(con / 2)
    box(back, stone, 0, 2, 27.68, length, 4, 4.6)
    box(back, steel, 0, 4.02, 27.68, length + 0.01, 0.21, 4.76)
    box(back, reveal, 0, 1.41, 30, length, 2.64, 0.084)
    box(back, wood, 0, 2.61, 30.06, length - 0.15, 0.14, 0.08)
    for (let j = 0; j < 10; j++) box(back, steel, 0.19 * j - 0.855, 1.25, 30.066, 0.113, 2.4, 0.13)
    box(back, satin, 0, 2.92, 30.06, 0.4, 0.16, 0.21)
    box(back, light, 0, 2.86, 30.11, 0.34, 0.07, 0.18)
    if (Math.abs(a) < 0.207) {
      box(back, steel, 0, 6.91, 29.98, 0.11, 5.67, 0.15)
      box(back, steel, 0, 9.73, 29.64, length + 0.02, 0.28, 0.87)
      strip(back, pane, 0, 6.91, 29.89, length, 5.57)
    } else {
      box(back, steel, 0, 6.89, 28.71, length, 5.59, 2.48)
      box(back, stone, 0, 6.83, 29.97, length - 0.08, 4.95, 0.09)
    }
  }
  w.batch(t)

  // The crescent-shaped café. Plan 1 puts its outermost corners at
  // (1135,416), (1107,626) on the 1420px sheet and the glazing at r = 19.0.
  // Roof datum inferred from the 4.43 m PLATEAU LOD2 envelope.
  const cafe = new T.Group()
  const from = -0.251,
    span = 0.766,
    count = 12,
    inc = span / count
  const asXZ = (r: number, a: number): [number, number] => [r * Math.cos(a), r * Math.sin(a)]
  cafeBounds(w)
  const entryAngle = from + 2 * inc
  sliding(w, asXZ(18.81, entryAngle), Math.PI / 2 - entryAngle, 0.149, 2.39, 'cafe')
  // The roof, deck and transom are split into trapezoids on a shared orbit.
  const screens = new Batch(0, w.mobile)
  const timber = m(0x9e7a60)
  const rail = m(0x242424, 0.76, 0.18)
  for (let i = 0; i < count; i++) {
    const a = from + inc * (i + 0.5)
    const g = group(cafe, 0, 0, 0, -a)
    const width = (r: number) => 2 * r * Math.tan(inc / 2)
    const edge = width(19)
    // Roll-down blinds just inside the mullions. Keep the exit free.
    if (i !== 1 && i !== 2) {
      const [x, z] = asXZ(19.104, a)
      screens.box(0x79776f, x, 1.784, z, 0.035, 1.702, edge, 0, -a)
      for (let j = 0; j < 10; j++) {
        const [px, pz] = asXZ(19.076, a)
        screens.box(0x565854, px, 1.037 + j * 0.165, pz, 0.023, 0.012, edge, 0, -a)
      }
    }
    for (const h of [0.11, 4.26]) {
      const mat = h > 1 ? steel : stone
      // Trapezoidal infill with a seam cover above the two radial edges.
      for (let j = 0; j < 4; j++) {
        const r = 19.7 + j * 1.57
        box(g, mat, r, h, 0, 1.58, 0.2, width(r + 0.8))
      }
    }
    box(g, wood, 21.97, 4.11, 0, 6.14, 0.1, width(25.15))
    box(g, steel, 19, 4.15, 0, 0.32, 0.56, width(19) + 0.04)
    box(g, satin, 18.827, 4.365, 0, 0.033, 0.044, width(19) + 0.015)
    box(g, rail, 19, 2.76, 0, 0.23, 0.37, width(19) + 0.035)
    box(g, light, 18.863, 2.576, 0, 0.06, 0.033, width(19))
    if (i !== 1 && i !== 2) {
      box(g, wood, 19, 0.57, 0, 0.1, 0.81, width(19))
      box(g, warm, 18.938, 0.87, 0, 0.065, 0.098, width(19))
      for (let j = 0; j < 6; j++) box(g, timber, 18.936, 0.47, -0.5 + j * 0.2, 0.043, 0.48, 0.169)
    }
    // The second bay is the public entrance.
    if (i === 1 || i === 2) {
      box(g, satin, 18.7, 0.121, 0, 0.54, 0.055, edge).rotation.z = 0.27
    } else {
      strip(g, pane, 18.99, 1.82, 0, edge, 1.72, -PI / 2)
    }
    strip(g, pane, 18.97, 3.425, 0, edge, 1.23, -PI / 2)
    if (i !== 2) box(g, steel, 18.932, 2, -edge / 2, 0.152, 3.99, 0.088)

    rod(g, steel, [19, 4.04, -edge / 2], [25, 4.04, -width(25) / 2], 0.12)
    const backWidth = width(25.11)
    strip(g, pane, 25.1, 2.245, 0, backWidth, 4.1, PI / 2)
    for (const h of [0.24, 2.83, 4.15]) box(g, steel, 25.1, h, 0, 0.145, 0.32, backWidth + 0.025)
    box(g, steel, 25.138, 2.115, backWidth / 2, 0.13, 3.97, 0.12)
    rod(
      g,
      steel,
      [25.1, 2.8, i % 2 ? -backWidth / 2 : backWidth / 2],
      [25.1, 4.02, i % 2 ? backWidth / 2 : -backWidth / 2],
      0.114,
    )
    if (i === 0 || i === count - 1) {
      const end = group(cafe, 0, 0, 0, -(i === 0 ? from : from + span))
      strip(end, pane, 22.04, 2.215, 0, 6.19, 4.03)
      for (const h of [0.225, 2.75, 4.17]) box(end, steel, 22, h, 0, 6.27, 0.26, 0.17)
      for (let j = 0; j < 5; j++) {
        box(end, steel, 18.96 + j * 1.54, 2.185, 0, 0.14, 4.19, 0.14)
        if (j < 4)
          rod(
            end,
            steel,
            [18.96 + j * 1.54, j % 2 ? 2.8 : 4.04, 0],
            [18.96 + (j + 1) * 1.54, j % 2 ? 4.04 : 2.8, 0],
            0.098,
          )
      }
    }

    // Triangular mullions continue above the shopfront rail.
    for (const side of [-1, 1]) rod(g, steel, [18.86, 2.93, 0], [18.86, 3.95, (side * edge) / 2], 0.063)
  }
  furnishCafe(w)
  // Warm translucent acrylic behind the upper truss gives depth without
  // dynamic lights. Interior details stay visible from the terrace.
  const lampMap = canvas(256, 256, (c) => {
    const h = c.createRadialGradient(128, 128, 0, 128, 128, 126)
    h.addColorStop(0, 'rgba(255,224,147,.84)')
    h.addColorStop(0.42, 'rgba(247,163,71,.49)')
    h.addColorStop(1, 'rgba(247,163,71,0)')
    c.fillStyle = h
    c.fillRect(0, 0, 256, 256)
  })
  const glow = new T.MeshBasicMaterial({
    color: 0xffdc95,
    map: lampMap,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  })
  glow.forceSinglePass = true

  const blinds = screens.mesh(new T.MeshBasicMaterial({ map: nameplates(w), vertexColors: true }))
  blinds.name = 'shutter/cafe'
  w.scene.add(blinds)
  w.tick(() => {
    const closed = w.business.shutter('cafe')
    blinds.visible = closed > 0
    blinds.scale.y = closed
    blinds.position.y = 2.64 * (1 - closed)
    glow.opacity = w.business.light('cafe') * (0.09 + 0.71 * w.illumination)
  })
  for (let i = 0; i < 6; i++) {
    const g = group(cafe, 0, 0, 0, -from - inc * (1.5 + i * 2))
    strip(g, glow, 20.7, 3.22, 0, 3.1, 1.56, -PI / 2)
  }

  // Circular visitor information sign, visible at the edge of the square.
  const info = new T.MeshBasicMaterial({
    map: canvas(128, 128, (c) => {
      c.fillStyle = '#fef9eb'
      c.beginPath()
      c.arc(64, 64, 63, 0, PI * 2)
      c.fill()
      c.font = 'italic bold 111px Georgia,serif'
      c.textAlign = 'center'
      c.fillStyle = '#253042'
      c.fillText('i', 64, 99)
    }),
    transparent: true,
    depthWrite: false,
  })
  const marker = group(cafe, 0, 0, 0, -0.36)
  box(marker, steel, 18.735, 3.051, 0, 0.42, 0.063, 0.23)
  strip(marker, info, 18.535, 3.44, 0, 0.93, 0.93, -PI / 2)
  // Timber terrace, broad swept edge and unfixed chairs.
  const terrace = group(cafe, 0, 0, 0, -0.13)
  for (let j = 0; j < 32; j++) {
    const x = 13 + j * 0.184
    const half = Math.min(3.97 + (x - 13) * 0.535, Math.sqrt(19 * 19 - x * x))
    box(terrace, j % 3 === 0 ? wood : timber, x, 0.033, 0, 0.18, 0.066, half * 2)
  }
  const aFrame = group(terrace, 14.11, 0, 0, -0.14)
  strip(aFrame, sign, -0.125, 0.828, 0, 0.693, 0.846, -PI / 2)
  box(aFrame, wood, -0.071, 0.825, 0, 0.094, 0.924, 0.784)
  for (const s of [-1, 1]) {
    rod(aFrame, steel, [-0.174, 0.07, s * 0.364], [-0.055, 1.279, s * 0.364], 0.042)
    rod(aFrame, steel, [0.235, 0.07, s * 0.364], [-0.055, 1.279, s * 0.364], 0.042)
  }
  w.disc(...asXZ(14.11, 0.13), 0.411)
  const ringTop = new T.CylinderGeometry(0.399, 0.399, 0.06, 20)
  for (const z of [-2.54, 2.54])
    for (const x of [14.29, 17]) {
      const mesh = new T.Mesh(ringTop, warm)
      mesh.position.set(x, 0.812, z)
      terrace.add(mesh)
      box(terrace, steel, x, 0.42, z, 0.08, 0.737, 0.08)
      box(terrace, steel, x, 0.085, z, 0.425, 0.042, 0.425)
      w.box(
        x * Math.cos(0.13) - z * Math.sin(0.13),
        x * Math.sin(0.13) + z * Math.cos(0.13),
        0.9,
        1.93,
        -0.13,
      )
      for (const s of [-1, 1]) {
        const chair = group(terrace, x, 0, z + s * 0.69, s < 0 ? PI : 0)
        for (const d of [-1, 1]) {
          rod(chair, steel, [d * 0.206, 0.068, -0.213], [d * 0.196, 0.536, -0.174], 0.03)
          rod(chair, steel, [d * 0.209, 0.068, 0.216], [d * 0.196, 0.538, 0.17], 0.03)
          rod(chair, steel, [d * 0.196, 0.53, 0.17], [d * 0.196, 0.928, 0.236], 0.03)
        }
        for (let j = -2; j <= 2; j++) box(chair, wood, 0, 0.55, j * 0.076, 0.433, 0.036, 0.067)
        for (let j = 0; j < 3; j++)
          box(chair, wood, 0, 0.734 + j * 0.066, 0.206 + j * 0.011, 0.428, 0.054, 0.025)
      }
    }
  w.batch(cafe)
}
