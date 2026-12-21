import { hallBounds, hall, door } from './district'
import { sliding } from './entrances'
import { atrium } from './atrium'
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
  const yaw = Math.atan2(303, 122)
  frame.rotation.y = yaw
  const halfPi = Math.PI / 2
  const at = (x: number, z: number) =>
    new T.Vector3(x, 0, z).applyQuaternion(frame.quaternion).add(frame.position)
  const block = (x: number, z: number, width: number, depth: number) => {
    const p = at(x, z)
    w.box(p.x, p.z, width, depth, yaw)
  }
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
  const notices = map(768, 256, (c) => {
    const colors = ['#a03536', '#2f6378', '#c18547', '#83607d', '#2e384a', '#303823']
    colors.forEach((v, i) => {
      c.fillStyle = '#eae0ce'
      c.fillRect(i * 128, 0, 128, 256)
      c.fillStyle = v
      c.fillRect(i * 128 + 6, 6, 116, 244)
      c.fillStyle = '#edd5ad'
      c.beginPath()
      c.arc(i * 128 + 60, 96, 34 + i, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = v
      c.beginPath()
      c.arc(i * 128 + 80, 79, 32, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#ffffff'
      c.font = 'bold 16px sans-serif'
      c.fillText(['音楽会', '舞台', '合奏', '初演', '演劇', '室内楽'][i], i * 128 + 15, 161)
      for (let j = 0; j < 5; j++) c.fillRect(i * 128 + 16, 186 + 8 * j, 52 + ran() * 46, 2)
    })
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
    poster = new T.MeshBasicMaterial({ map: notices })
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
      color: roof ? 0xffffff : 0x94acc0,
      transparent: true,
      opacity: roof ? 0.7 : 0.36,
      depthWrite: false,
      side: T.DoubleSide,
    })
  const verticalPane = glass(false),
    roofPane = glass(true)
  w.light((night, rain) => {
    lettering.map = night ? nightSign : daySign
    verticalPane.color.set(night ? 0x263655 : rain ? 0x8795a3 : 0x94acc0)
    roofPane.color.set(night ? 0x4d6494 : rain ? 0xbfcdd9 : 0xffffff)
    verticalPane.opacity = night ? 0.26 : 0.36
    roofPane.opacity = night ? 0.48 : 0.72
    interior.emissive.set(night ? 0xb68a5e : 0x1b1714)
    lobby.emissive.set(night ? 0xffde97 : 0x4b3e34)
    chrome.emissive.set(night ? 0x5d4d3b : 0x141519)
    truss.emissive.set(night ? 0x665139 : 0x0d1115)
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
    interior.emissiveIntensity = dim
    lobby.emissiveIntensity = dim
    downlight.color.set(w.illumination > 0.5 ? 0xffdd90 : 0xbaad96).multiplyScalar(dim)
  })
  hallBounds(w)
  atrium(w)
  sliding(w, hall(door, 3.08), yaw, 0.076, 2.67)
  sliding(w, hall(3.08, door), yaw + halfPi, 0.076, 2.67)
  block(-75, -20.5, 67, 41)
  block(-20, -44.5, 46, 6)
  box(frame, stone, -75, 29.41, -21.25, 65, 58.82, 42.5)
  box(frame, stone, -41.97, 15.63, -21, 0.94, 31.26, 42)
  box(frame, stone, -19.5, 18.42, -44.5, 46, 36.84, 6)
  box(frame, stone, -91, 31.23, -21.25, 29, 62.46, 46)
  box(frame, bronze, -91, 62.47, -21.25, 29.1, 0.21, 46.1)
  // End bay and the stepped setbacks on the theatre avenue.
  for (const [x, d, z, h] of [
    [46, 8, 4.1, 31.27],
    [54.5, 9, 6.4, 28],
    [69.5, 21, 10.6, 27],
    [93, 26, 5.9, 36.8],
  ]) {
    block(-x, z / 2, d, z)
    box(frame, stone, -x, h / 2, z / 2, d, h, z)
    for (let y = 5; y < h - 3; y += 4.1) {
      box(frame, darkWindow, -x, y, z + 0.03, d - 0.4, 2.7, 0.1)
      box(frame, chrome, -x, y - 1.4, z + 0.12, d, 0.14, 0.35)
      for (let u = 1; u < d; u += 1.5) box(frame, truss, -x + u - d / 2, y, z + 0.11, 0.06, 2.7, 0.09)
    }
    for (let k = 0; k < Math.floor(d / 3); k++)
      box(frame, darkWindow, -x - d / 2 + 1.5 + k * 3, 1.77, z + 0.01, 2.8, 3.5, 0.2)
  }
  for (let i = 0; i < 6; i++) {
    box(frame, darkWindow, -41.59, 32.7 + i * 2.55, -21, 0.12, 2.38, 26)
    box(frame, chrome, -41.48, 31.4 + i * 2.55, -21, 0.25, 0.14, 26)
  }
  for (let i = 0; i < 17; i++) box(frame, truss, -41.48, 39, -34 + i * 1.6, 0.13, 15.3, 0.06)
  box(frame, stone, -42.14, 39.23, -21, 0.67, 16.2, 26.5)
  // Beige columns and light behind the structural glass.
  box(frame, interior, -41.26, 17.1, -20.75, 0.15, 27.8, 41.5)
  box(frame, interior, -20.75, 17.1, -41.26, 41.5, 27.8, 0.15)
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
        for (let i = 0; i < h - 0.48; i += 1.7) {
          const y = sill + i
          beam(wing, frameDark, [x, y, 0], [x, Math.min(y + 1.7, sill + h), -0.82], 0.056)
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
    box(wing, ledge, u(span / 2), 5.54, -1.84, span + 0.15, 2.06, 4)
    box(wing, bronze, u(span / 2), 6.59, 0.12, span + 0.12, 0.14, 0.19)
    box(wing, bronze, u(span / 2), 4.48, 0.12, span + 0.15, 0.18, 0.2)
    box(wing, plinth, u(span / 2), 4.37, -1.65, span, 0.15, 3.4)
    box(wing, bronze, u(span / 2), 4.23, -1.89, span, 0.14, 0.34)
    face(wing, lettering, u(5.8), 5.55, 0.189, 7.9, 1.47)
    if (sign === 1) face(wing, lettering, u(44.5), 33.38, 3.53, 5.75, 1.14)
    // Recessed automatic doors, illuminated lobby and glass side panels.

    box(wing, chrome, u(23.3), 3.98, -5, 37.1, 0.2, 4.0)
    for (let i = 0; i < 12; i++) {
      const x = u(4.5 + i * 3)

      box(wing, warm, x, 3.84, -5.28, 2.12, 0.12, 0.23)
      box(wing, downlight, u(2.2 + i * 3.2), 4.28, -0.89, 0.42, 0.03, 0.33)
    }
    const column = new T.CylinderGeometry(0.65, 0.65, 4.26, 24)
    for (const d of [8, 17, 26, 35, 40]) {
      const x = u(d)
      mesh(wing, column, ledge, x, 2.13, -1.3)
      mesh(wing, new T.CylinderGeometry(0.685, 0.685, 0.21, 24), bronze, x, 0.115, -1.3)
      mesh(wing, new T.CylinderGeometry(0.66, 0.66, 0.085, 24), chrome, x, 3.95, -1.3)
      const p = at(sign < 0 ? x : -1.3, sign < 0 ? -1.3 : -x)
      w.disc(p.x, p.z, 0.68)
    }
    // Glazing joins along the diagonal lobby corner at (-3.2, -3.2).
    box(wing, bronze, u(22.35), 3.74, -3.26, 38.3, 0.85, 0.16)

    box(wing, chrome, u(22.35), 2.75, -3.15, 38.3, 0.056, 0.1)
    for (let j = 0; j < 32; j++) {
      const d = 3.2 + j * 1.19,
        x = u(d + 0.595)
      if (j === 5) continue
      box(wing, chrome, u(d), 1.68, -3.15, 0.054, 3.36, 0.13)
      if (j === 4) {
        face(wing, doorPane, u(door), 3.03, -3.2, 2.3, 0.53)
        continue
      }
      if (d < 13.92) {
        face(wing, doorPane, x, 1.69, -3.2, 1.17, 3.2)
        box(wing, chrome, x, 0.98, -3.11, 1.16, 0.035, 0.08)
        box(wing, warm, x, 1.44, -3.12, 0.13, 0.08, 0.025)
        if (j % 3 === 1) box(wing, bronze, x, 1.13, -3.06, 0.034, 0.7, 0.08)
      } else box(wing, darkWindow, x, 1.67, -3.28, 1.16, 3.23, 0.1)
    }
    face(wing, ad, u(30.5), 1.76, -3.042, 6.2, 2.8)
    face(wing, poster, u(15.4), 1.76, -3.042, 3.45, 1.15)
    for (let i = 0; i < 3; i++) {
      const x = u(5.2 + 3.45 * i)
      box(wing, plinth, x, 3.055, -3.055, 1.18, 0.32, 0.09)
      box(wing, warm, x, 3.055, -3, 0.67, 0.05, 0.05)
    }
    for (let n = 0; n < 8; n++) {
      const x = u(16.2 + n * 3.3)
      box(wing, chrome, x, 1.55, -3.045, 0.065, 2.97, 0.1)
    }
  }
  // Fan-shaped bands in the paving where the two wings meet the park.
  const inset = mat(0x8b8985)
  const apron = mat(0xb9b4af)
  for (let i = 0; i < 10; i++) {
    const r = 6.7 + i * 1.73
    const m = mesh(
      frame,
      new T.RingGeometry(r, r + 0.15, 64, 1, -Math.PI, 3 * halfPi),
      inset,
      -6,
      0.016,
      -6,
    )
    m.rotation.x = -halfPi
    const n = mesh(
      frame,
      new T.RingGeometry(r + 0.16, r + 0.39, 64, 1, -Math.PI, 3 * halfPi),
      apron,
      -6,
      0.016,
      -6,
    )
    n.rotation.x = -halfPi
  }
  sculpture(w)
  w.batch(frame)
}
