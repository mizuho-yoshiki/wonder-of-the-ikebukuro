import { Batch } from './shops/mesh.ts'
import { nameplates } from './shops/hours.ts'
import { cafeBounds } from './district'
import { sliding } from './entrances'
import * as T from 'three'
import type { World } from './world'
import { furnishCafe } from './cafe'
import { cafeRoof, polar, terraceYaw, menuBoard, cone, parasols, parasolX } from './cafeDeck.ts'
import { cafeGlazing, cafeCladding, cafeLetters } from './cafeFacade.ts'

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
  function strip(
    g: T.Group,
    mat: M,
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    yaw = 0,
  ) {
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
    for (let i = 0; i < 7; i++)
      box(t, steel, s * 6.023, 7.91 + i * 0.255, 16.165, 0.42, 0.021, 0.014)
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
    box(wing, steel, 0, 0.32, s > 0 ? -1.435 : 0, 0.68, 0.64, s > 0 ? 7.68 : 10.55)
    for (let j = 0; j < 5; j++) {
      const a = -4.14 + 2.07 * j
      if (s === 1 && j >= 3) continue
      box(wing, stone, s * 0.103, 0.239, a, 0.055, 0.374, 2.02)
      for (let k = 0; k < 4; k++) {
        const y = 1.62 + k * 2.4
        box(wing, steel, s * 0.088, y, a, 0.059, 2.37, 0.042)
        for (const u of [-0.96, 0.96])
          box(wing, satin, s * 0.107, y + 0.982, a + u, 0.047, 0.05, 0.05)
      }
    }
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
  // On sheet 2 the two doors lead to opposite ends of the curved
  // corridor. Their hardware, signage and finishes are estimates.
  const entrySigns = new T.MeshStandardMaterial({
    map: canvas(512, 192, (c) => {
      c.fillStyle = '#252526'
      c.fillRect(0, 0, 512, 192)
      c.font = '600 53px "Noto Sans CJK JP",sans-serif'
      c.textAlign = 'center'
      c.fillStyle = '#e5e2d0'
      c.fillText('楽 屋 入 口', 256, 68)
      c.fillText('搬 入 口', 256, 164)
    }),
    emissive: 0x16130d,
  })
  function service(front: T.Group, loading: boolean) {
    const width = loading ? 2.24 : 1.25
    box(front, reveal, 0, 1.28, 0, width + 0.31, 2.56, 0.145)
    for (const side of [-1, 1]) {
      box(front, steel, side * (width / 2 + 0.059), 1.27, 0.072, 0.112, 2.54, 0.15)
      box(front, satin, side * (width / 2 + 0.03), 1.22, 0.149, 0.012, 2.43, 0.013)
      box(front, stone, (side * width) / 4, 1.19, 0.073, width * 0.5 - 0.014, 2.34, 0.038)
      box(front, steel, (side * width) / 4, 0.185, 0.106, width * 0.5 - 0.044, 0.272, 0.021)
      box(front, satin, side * 0.074, 1.02, 0.154, 0.026, 0.391, 0.034)
      for (const h of [0.838, 1.201]) box(front, satin, side * 0.074, h, 0.12, 0.027, 0.031, 0.072)
      if (loading)
        for (let j = 0; j < 9; j++)
          box(front, reveal, (side * width) / 4, 0.43 + j * 0.038, 0.099, 0.76, 0.021, 0.01)
    }
    box(front, steel, 0, 2.6, 0.102, width + 0.39, 0.106, 0.478)
    box(front, light, 0, 2.537, 0.226, width * 0.68, 0.024, 0.038)
    box(front, satin, 0, 0.03, 0.087, width, 0.06, 0.229)
    box(front, reveal, width / 2 + 0.224, 1.3, 0.113, 0.133, 0.221, 0.046)
    box(front, satin, width / 2 + 0.224, 1.31, 0.141, 0.106, 0.185, 0.012)
    box(front, steel, width / 2 + 0.224, 1.34, 0.15, 0.065, 0.058, 0.01)
    const plate = strip(front, entrySigns, 0, 2.2, 0.117, 0.956, 0.179)
    const geo = (plate.geometry = plate.geometry.clone()),
      uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) + (loading ? 0 : 1)) * 0.5)
  }
  // Double loading doors on the café-facing wing, set back from the
  // through-route behind the stage. Leave the passage to the south clear.
  service(group(t, 11.09, 0, 25.25, PI / 2 + 0.38), true)
  const con = 0.765 / 12
  for (let k = -6; k < 6; k++) {
    const a = (k + 0.5) * con
    const back = group(t, 0, 0, 0, a)
    const length = 30.06 * 2 * Math.tan(con / 2)
    box(back, stone, 0, 2, 27.68, length, 4, 4.6)
    box(back, steel, 0, 4.02, 27.68, length + 0.01, 0.21, 4.76)
    box(back, reveal, 0, 1.41, 30, length, 2.64, 0.084)
    box(back, wood, 0, 2.61, 30.06, length - 0.15, 0.14, 0.08)
    if (k === -5) {
      service(group(back, 0, 0, 30.057), false)
    } else {
      // Alternate service grilles and recessed panes. The vertical mullions
      // cast short shadows against the reveals instead of a black flat wall.
      if (k === -2 || k === 2 || k === 3) {
        box(back, steel, 0, 1.46, 30.051, 1.187, 1.56, 0.036)
        for (let i = 0; i < 15; i++)
          box(back, stone, 0, 0.8 + i * 0.094, 30.084, 1.104, 0.028, 0.065).rotation.x = 0.24
      } else {
        for (let j = 0; j < 10; j++)
          box(back, steel, 0.19 * j - 0.855, 1.25, 30.066, 0.078, 2.4, 0.143).rotation.y = 0.37
      }
      box(back, stone, 0, 0.078, 30.08, length, 0.156, 0.138)
    }
    box(back, steel, -length * 0.5, 1.992, 30.021, 0.045, 3.98, 0.109)
    box(back, reveal, 0, 3.576, 29.994, length, 0.014, 0.048)
    if (k === -4 || k === 4) {
      box(back, steel, -0.813, 2.071, 30.122, 0.116, 3.982, 0.114)
      for (const h of [0.52, 1.92, 3.66]) box(back, satin, -0.813, h, 30.129, 0.143, 0.034, 0.142)
    }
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
  // The PLATEAU shell is 4.43 m high. The envelope including the cap is
  // estimated using the station-facing end and the 16 upper lights of
  // globalring-theatre.com/images/top/top_slide3.jpg, not a surveyed height.
  const cafe = new T.Group()
  const from = -0.251,
    span = 0.766,
    count = 12,
    inc = span / count
  cafeBounds(w)
  const entryAngle = from + 2 * inc
  sliding(w, polar(18.81, entryAngle), Math.PI / 2 - entryAngle, 0.149, 2.39, 'cafe')
  const screens = new Batch(0, w.mobile)
  const rail = m(0x222227, 0.44, 0.33)
  const glazing = cafeGlazing(w)
  const cladding = cafeCladding()
  const soffit = cafeRoof - 0.22
  const lamp = new T.MeshBasicMaterial({ color: 0xfff1d2, toneMapped: false })

  // The glass turns out at the centre transom. Both halves are braced,
  // rather than continuing the jambs of the ground floor through the roof.
  function truss(g: T.Group, bays: number, total: number, face: number) {
    const width = total / bays
    const rise = (soffit - 0.14 - 2.65) * 0.5
    const mid = 2.65 + rise
    box(g, steel, 0, mid, 0.16 * face, total, 0.066, 0.08)
    box(g, steel, 0, soffit - 0.071, 0, total, 0.155, 0.15)
    for (const side of [-1, 1]) {
      strip(
        g,
        glazing,
        0,
        mid + (side * rise) / 2,
        0.08 * face,
        total,
        Math.hypot(rise, 0.16),
      ).rotation.x = -side * face * Math.atan2(0.16, rise)
      for (let j = 0; j < bays; j++) {
        const x = width * (j + 0.5) - total * 0.5
        for (const d of [-1, 1])
          rod(g, rail, [x, mid, 0.16 * face], [x + width * 0.5 * d, mid + side * rise, 0], 0.064)
      }
    }
  }
  function wall(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    yaw = 0,
  ) {
    const shape = new T.PlaneGeometry(width, height)
    const uv = shape.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (uv.getX(i) * width) / 1.24, (uv.getY(i) * height) / 1.11)
    const panel = new T.Mesh(shape, cladding)
    panel.position.set(x, y, z)
    panel.rotation.y = yaw
    g.add(panel)
  }
  // The front grid spans sixteen Vs in two rows. Keep the lower twelve
  // walkable bays and the existing sliding door on their original centres.
  for (let i = 0; i < 16; i++) {
    const a = from + ((i + 0.5) * span) / 16
    const g = group(cafe, 19 * Math.cos(a), 0, 19 * Math.sin(a), -a - PI / 2)
    truss(g, 1, 38 * Math.tan(span / 32) + 0.006, 1)
  }

  for (let i = 0; i < count; i++) {
    const a = from + inc * (i + 0.5)
    const g = group(cafe, 0, 0, 0, -a)
    const width = (r: number) => 2 * r * Math.tan(inc / 2)
    const edge = width(19)
    const entry = i === 1 || i === 2
    if (!entry) {
      const [x, z] = polar(19.104, a)
      screens.box(0x79776f, x, 1.414, z, 0.035, 2.43, edge, 0, -a)
      const [px, pz] = polar(19.076, a)
      for (let j = 0; j < 12; j++)
        screens.box(0x565854, px, 0.335 + j * 0.194, pz, 0.023, 0.012, edge, 0, -a)
    }
    for (let j = 0; j < 4; j++) {
      const r = 19.7 + j * 1.57
      box(g, stone, r, 0.11, 0, 1.58, 0.2, width(r + 0.8))
      box(g, steel, r, cafeRoof - 0.108, 0, 1.58, 0.216, width(r + 0.8))
    }
    box(g, wood, 21.97, soffit - 0.046, 0, 6.14, 0.1, width(25.15))
    box(g, rail, 18.91, cafeRoof - 0.117, 0, 0.59, 0.235, width(18.95) + 0.013)
    box(g, satin, 18.612, cafeRoof - 0.011, 0, 0.019, 0.021, width(18.68))
    box(g, rail, 18.76, 2.59, 0, 0.71, 0.11, width(18.94) + 0.015)
    box(g, lamp, 18.68, 2.532, 0, 0.05, 0.014, width(18.68))
    if (entry) {
      box(g, satin, 18.7, 0.121, 0, 0.54, 0.055, edge).rotation.z = 0.27
    } else {
      strip(g, glazing, 18.99, 1.36, 0, edge, 2.34, -PI / 2)
      box(g, rail, 19, 0.239, 0, 0.115, 0.101, edge)
    }
    if (i !== 2) box(g, rail, 18.976, 1.365, -edge / 2, 0.121, 2.37, 0.062)

    // The road-facing service wall is opaque in both end views. The rear
    // panel joints are a continuation, not a guess at additional entrances.
    const backWidth = width(25.11)
    wall(g, 25.1, soffit * 0.5, 0, backWidth, soffit, PI / 2)
    box(g, steel, 25.1, 0.168, 0, 0.11, 0.335, backWidth)
    box(g, rail, 25.1, 2.59, 0, 0.205, 0.125, backWidth + 0.02)
    box(g, steel, 25.12, cafeRoof - 0.105, 0, 0.398, 0.215, backWidth + 0.024)
    box(g, steel, 25.1, soffit * 0.5, -backWidth / 2, 0.026, soffit, 0.02)
  }
  // The two end walls are half window, half metal shingles. The gabled
  // louvre is on the south end only (Toshima Nishikebukuro album 019/020).
  for (const side of [-1, 1]) {
    const a = side < 0 ? from : from + span
    const end = group(cafe, 0, 0, 0, -a)
    truss(group(end, 20.53, 0, 0), 3, 3.15, side)
    strip(end, glazing, 20.53, 1.355, 0, 3.15, 2.356)
    wall(end, 23.61, soffit * 0.5, 0, 3.04, soffit)
    box(end, steel, 23.61, 0.109, 0, 3.045, 0.218, 0.17)
    box(end, rail, 22, 2.59, side * 0.175, 6.39, 0.113, 0.564)
    box(end, rail, 22, cafeRoof - 0.11, side * 0.093, 6.61, 0.224, 0.414)
    box(end, rail, 20.53, 0.236, 0, 3.14, 0.118, 0.119)
    box(end, rail, 20.53, 1.056, 0, 3.14, 0.06, 0.085)
    for (const x of [18.99, 20.03, 21.06, 22.085]) box(end, rail, x, 1.39, 0, 0.067, 2.437, 0.119)
    box(end, rail, 22.088, 3.584, 0, 0.082, 2.014, 0.15)
    if (side > 0) {
      const outline = new T.Shape()
      outline.moveTo(-0.83, 0)
      outline.lineTo(-0.83, 0.192)
      outline.lineTo(0, 0.89)
      outline.lineTo(0.83, 0.192)
      outline.lineTo(0.83, 0)
      const grille = new T.Mesh(new T.ShapeGeometry(outline), reveal)
      grille.position.set(23.6, 2.632, 0.026)
      end.add(grille)
      for (let i = 0; i < 14; i++)
        box(
          end,
          rail,
          23.6,
          2.69 + i * 0.059,
          0.047,
          Math.min(1.653, 1.941 - i * 0.14),
          0.022,
          0.036,
        )
    }
  }
  cafeLetters(cafe, rail, lamp)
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
    const power = w.business.light('cafe')
    glow.opacity = power * (0.045 + 0.32 * w.illumination)
    lamp.color.setHex(0xffefd1).multiplyScalar(0.15 + power * (1.3 + 1.5 * w.illumination))
  })
  for (let i = 0; i < 6; i++) {
    const g = group(cafe, 0, 0, 0, -from - inc * (1.5 + i * 2))
    strip(g, glow, 19.41, 3.52, 0, 3.1, 1.85, -PI / 2)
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
  const marker = group(cafe, 0, 0, 0, -(from + span))
  box(marker, steel, 19.62, 2.683, 0.274, 0.08, 0.194, 0.119)
  strip(marker, info, 19.62, 2.976, 0.295, 0.583, 0.583)
  const rim = new T.Mesh(new T.CylinderGeometry(0.298, 0.298, 0.103, 24), rail)
  rim.rotation.x = PI / 2
  rim.position.set(19.62, 2.976, 0.243)
  marker.add(rim)
  // A lit cone beside the north corner is visible in both official views.
  const dessert = group(cafe, cone[0], 0, cone[1])
  box(dessert, steel, 0, 0.06, 0, 0.346, 0.114, 0.346)
  box(dessert, satin, 0, 0.24, 0, 0.051, 0.38, 0.051)
  const biscuit = new T.Mesh(new T.CylinderGeometry(0.154, 0.035, 0.439, 12), warm)
  biscuit.position.y = 0.521
  dessert.add(biscuit)
  for (let k = 0; k < 5; k++) {
    const scoop = new T.Mesh(new T.SphereGeometry(0.177 - k * 0.025, 10, 5), lamp)
    scoop.position.set(0.017 * Math.cos(k * 1.92), 0.771 + k * 0.062, 0)
    scoop.scale.y = 0.611
    dessert.add(scoop)
  }
  const terrace = group(cafe, 0, 0, 0, terraceYaw)
  // The plan's terrace polygon is asymmetric. Trim both ends of every
  // plank against its own edge, stopping at the curved facade.
  const timber = m(0x948578)
  for (let j = 0; j < 33; j++) {
    const plank = new T.BoxGeometry(0.178, 0.066, 1)
    const p = plank.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = 13.01 + j * 0.184 + p.getX(i)
      const south = p.getZ(i) > 0
      const line = south ? 4.09 + (x - 13) * 0.565 : 3.93 + (x - 13) * 0.254
      const end = Math.min(line, Math.sqrt(19 * 19 - x * x))
      p.setXYZ(i, x, p.getY(i) + 0.033, south ? end : -end)
    }
    plank.computeVertexNormals()
    terrace.add(new T.Mesh(plank, timber))
  }
  const aFrame = group(cafe, menuBoard[0], 0, menuBoard[1], 0.107)
  strip(aFrame, sign, -0.125, 0.828, 0, 0.693, 0.846, -PI / 2)
  box(aFrame, wood, -0.071, 0.825, 0, 0.094, 0.924, 0.784)
  for (const s of [-1, 1]) {
    rod(aFrame, steel, [-0.174, 0.07, s * 0.364], [-0.055, 1.279, s * 0.364], 0.042)
    rod(aFrame, steel, [0.235, 0.07, s * 0.364], [-0.055, 1.279, s * 0.364], 0.042)
  }
  const ringTop = new T.CylinderGeometry(0.399, 0.399, 0.06, 20)
  for (const z of parasols)
    for (const x of z ? [parasolX, 17] : [parasolX]) {
      const mesh = new T.Mesh(ringTop, warm)
      mesh.position.set(x, 0.812, z)
      terrace.add(mesh)
      box(terrace, steel, x, 0.42, z, 0.08, 0.737, 0.08)
      box(terrace, steel, x, 0.085, z, 0.425, 0.042, 0.425)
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
