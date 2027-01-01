import { streetSheet } from './mobilePrints.ts'
import { furnish } from './shops/fittings.ts'
import { stationAnchor } from './west'
import * as T from 'three'
import { Batch, metal, wood, light } from './shops/mesh'
import type { Label } from './shops/signs'
import type { World } from './world'
import { gateYaw, stationAt, atStation, travelDoor, inTravel } from './west'
import { trading } from './timetable'

const card = (n: number): Label => [n * 240 + (n >= 4 ? 64 : 0), 268, 238, 360]
const board = (i: number): Label => [0, i * 132, 1040, 130]
const counter = (i: number): Label => [i * 317, 648, 312, 114]
const white = 0xf9f6ea,
  brown = 0x523731,
  oak = 0xaf774c,
  steel = 0xb5b3a7,
  dark = 0x303637,
  green = 0x12815a
// Original destination illustrations shared by the posters and folded brochures.
export function travelArt() {
  return streetSheet(paintSheet)
}

function paintSheet() {
  const sheet = document.createElement('canvas')
  sheet.width = 2048
  sheet.height = 1024
  const p = sheet.getContext('2d')!
  p.fillStyle = '#fffcf4'
  p.fillRect(0, 0, 2048, 1024)
  function text(t: string, x: number, y: number, size: number, color: string, width: number) {
    p.fillStyle = color
    p.font = 'bold ' + size + 'px sans-serif'
    p.textAlign = 'center'
    p.fillText(t, x, y, width)
  }
  text('Travel Service Center', 265, 85, 46, '#244239', 438)
  text('びゅうプラザ', 750, 101, 89, '#068445', 504)
  text('JR東日本', 222, 226, 65, '#087848', 338)
  text('びゅうプラザ', 711, 231, 83, '#027638', 539)
  for (const [i, title] of ['信州', '箱根', '金沢', '東北', '房総', '日光', '伊豆', '越後'].entries()) {
    const [x, y] = card(i)
    p.save()
    p.translate(x, y)
    // Leave the unprinted white UV swatch between 東北 and 房総.
    p.scale(238 / 244, 1)
    p.beginPath()
    p.rect(0, 0, 244, 360)
    p.clip()
    const grad = p.createLinearGradient(0, 0, 0, 241)
    grad.addColorStop(0, ['#396b94', '#bc6550', '#2a6967', '#3c5478'][i % 4])
    grad.addColorStop(1, '#ffdf9f')
    p.fillStyle = grad
    p.fillRect(0, 0, 244, 254)
    p.fillStyle = '#ffedc0'
    p.beginPath()
    p.arc(55 + (i % 3) * 59, 105, 32, 0, Math.PI * 2)
    p.fill()
    for (let j = 0; j < 4; j++) {
      p.fillStyle = ['#838e86', '#546967', '#375c61', '#214347'][j]
      p.beginPath()
      p.moveTo(0, 257)
      for (let k = 0; k <= 32; k++)
        p.lineTo(k * 8, 132 + j * 32 + Math.sin(0.174 * k - i + j * 4) * 35 + Math.sin(2 * k) * 6)
      p.lineTo(255, 254)
      p.fill()
    }
    if (i === 4 || i === 6) {
      p.fillStyle = i === 4 ? '#41939d' : '#27749a'
      p.fillRect(0, 172, 244, 80)
      for (let j = 0; j < 15; j++) {
        p.fillStyle = j % 2 ? '#91cbd0' : '#f0e1bf'
        p.fillRect((j * 101) % 236, 177 + ((j * 7) % 39), 13 + (j % 4) * 8, 2)
      }
      p.fillStyle = '#faf2d9'
      p.beginPath()
      const mast = i === 4 ? 61 : 162
      p.moveTo(mast, 140)
      p.lineTo(mast, 190)
      p.lineTo(mast + 32, 190)
      p.fill()
      p.fillStyle = '#873932'
      p.fillRect(mast - 12, 193, 54, 5)
    } else if (i === 2 || i === 5) {
      const tower = i === 2 ? 76 : 176
      p.fillStyle = '#b04f30'
      p.fillRect(tower - 21, 131, 42, 94)
      for (let j = 0; j < 3; j++) {
        p.fillStyle = '#283a3e'
        p.beginPath()
        p.moveTo(tower, 107 + j * 34)
        p.lineTo(tower - 42 - j * 7, 138 + j * 34)
        p.lineTo(tower + 42 + j * 7, 138 + j * 34)
        p.fill()
        p.fillStyle = '#ffde9b'
        for (const r of [-1, 0, 1]) p.fillRect(tower - 3 + r * 12, 140 + j * 34, 6, 7)
      }
    } else if (i === 0 || i === 7) {
      const summit = i === 0 ? 167 : 86
      p.fillStyle = '#ecf2ef'
      p.beginPath()
      for (const [dx, dy] of [
        [-52, 57],
        [0, 0],
        [46, 55],
        [18, 41],
        [9, 52],
        [-8, 37],
        [-21, 54],
        [-28, 43],
      ])
        p.lineTo(summit + dx, 96 + dy)
      p.fill()
    }
    p.fillStyle = '#eef1e8'
    p.fillRect(0, 218, 214, 19)
    for (let j = 0; j < 11; j++) {
      p.fillStyle = '#1d4450'
      p.fillRect(5 + j * 19, 222, 11, 6)
    }
    p.fillStyle = '#548289'
    p.fillRect(0, 231, 214, 3)
    text(title, 121, 77, 69, '#fff9ef', 217)
    text('列車で行く、季節の旅', 122, 281, 21, '#27483f', 228)
    for (let k = 0; k < 3; k++) p.fillRect(15, 302 + k * 11, 121 + ((i + 5 * k) % 8) * 10, 3)
    p.fillStyle = '#af3727'
    p.fillRect(193, 300, 36, 36)
    p.restore()
  }
  for (let i = 0; i < 3; i++) {
    const [x, y] = counter(i)
    p.fillStyle = '#13774a'
    p.fillRect(x, y, 312, 114)
    text(['01　国内旅行', '02　ご相談', '受付番号'][i], x + 156, y + 75, 43, '#fff9f3', 278)
  }
  p.fillStyle = '#fff'
  p.fillRect(965, 508, 58, 56)
  return sheet
}

export function travelOffice(w: World) {
  const { u, d, half } = travelDoor
  const body = new Batch(0, w.mobile),
    glass = new Batch(0, w.mobile)
  const box = body.box.bind(body)
  const hit = (x: number, z: number, width: number, depth: number) =>
    w.box(...stationAt(x, z), width, depth, gateYaw)
  const art = new T.MeshBasicMaterial({ map: travelArt(), vertexColors: true })
  art.customProgramCacheKey = () => 'station/travel'
  art.onBeforeCompile = (p) => {
    p.vertexShader =
      'attribute float surface;varying vec4 room;\n' +
      p.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nroom=vec4(position,surface);',
      )
    p.fragmentShader =
      'varying vec4 room;\n' +
      p.fragmentShader
        .replace('#include <map_fragment>', 'if ( vMapUv.x > 0. ) {\n#include <map_fragment>\n}')
        .replace(
          '#include <color_fragment>',
          `
    #include <color_fragment>
    vec3 v=room.xyz;
    float materialId=room.w;
    float grain=fract(sin(dot(floor(v*135.),vec3(5.83,72.3,14.8)))*713.96);
    float pool=.5+.5*sin((v.x+.135)*2.78)*cos((v.z+4.41)*2.98);
    float shade=(.83+.22*pool)*(.929+.097*grain);
    if(abs(materialId-1.)<.1)shade*=.945+.068*cos(v.x*54.+v.z*83.+sin(v.y*26.+grain));
    if(v.y<.025){
      vec2 p=v.xz/.478;
      vec2 seam=1.-smoothstep(vec2(.003),fwidth(p)+.017,abs(fract(p)-.5));
      shade*=1.-.241*max(seam.x,seam.y);
      shade*=.62+.38*smoothstep(.0,.84,abs(v.z+5.28));
    }
    if(abs(materialId-2.)<.1)shade*=1.24+.236*sin(v.y*9.+v.x);
    if(abs(materialId-5.)<.1||abs(materialId-3.)<.1)shade=1.;
    diffuseColor.rgb*=shade;
   `,
        )
  }
  const pane = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.123,
    color: 0xa5c7b9,
    depthWrite: false,
    shininess: 96,
  })
  const install = (b: Batch, name: string, material: T.Material = art) => {
    const obj = b.mesh(material)
    obj.position.set(stationAnchor[0], 0.19, stationAnchor[1])
    obj.rotation.y = gateYaw
    obj.name = 'travel/' + name
    w.scene.add(obj)
    return obj
  }
  // Two unequal bays under the JR sign. The counter occupies the deep north bay.
  box(0xb49877, -2.42, 0.009, -4.44, 4.9, 0.02, 6.93)
  box(0xc5a787, 2.28, 0.009, -2.294, 4.67, 0.02, 2.55)
  for (const x of [-4.92, 0.04, 4.64]) {
    const z = x < 0 ? -4.45 : -2.24,
      depth = x < 0 ? 6.98 : 2.63
    if (x !== 0.04) {
      box(0xa18c72, x, 1.77, z, 0.14, 3.54, depth, wood)
      hit(x, z, 0.153, depth)
    }
    box(brown, x, 1.84, d, 0.408, 3.68, 0.464, wood)
    box(0x797066, x, 0.088, d, 0.46, 0.177, 0.513, metal)
    hit(x, d, 0.424, 0.493)
  }
  box(0xe0d9c7, -2.45, 1.761, -7.823, 4.9, 3.514, 0.116)
  box(oak, -2.443, 0.712, -7.729, 4.916, 1.434, 0.096, wood)
  box(0xf7e4c7, 2.236, 1.86, -3.529, 4.78, 3.656, 0.122)
  hit(2.236, -3.529, 4.78, 0.132)
  for (const [x, z] of [
    [-2.44, -4.447],
    [2.27, -2.272],
  ]) {
    box(0xefe2cc, x, 3.443, z, 4.833, 0.157, x < 0 ? 6.896 : 2.571)
    for (const dz of x < 0 ? [-2, 0, 2] : [0])
      for (const side of [-1, 1]) {
        box(dark, x + side * 1.067, 3.359, z + dz, 1.248, 0.048, 0.479)
        box(white, x + side * 1.067, 3.332, z + dz, 1.185, 0.026, 0.421, light)
      }
    box(brown, x, 3.15, d, 4.821, 0.903, 0.224)
    body.sign(board(x < 0 ? 0 : 1), x, 3.137, d + 0.124, 4.307, 0.554)
    box(steel, x, 2.751, d + 0.092, 4.493, 0.065, 0.139, metal)
  }
  for (const [a, b] of [
    [-4.82, u - half],
    [u + half, -0.09],
    [0.16, 4.59],
  ]) {
    const x = (a + b) / 2,
      len = b - a
    hit(x, d, len, 0.116)
    box(steel, x, 0.169, d, len, 0.314, 0.17, metal)
    glass.box(white, x, 1.51, d, len, 2.43, 0.031)
    box(green, x, 1.263, d + 0.023, len, 0.042, 0.02)
    for (const s of [a, b, (a + b) / 2]) box(steel, s, 1.389, d, 0.052, 2.78, 0.114, metal)
  }
  const moving = [-1, 1].map((s) => {
    const b = new Batch(0, w.mobile),
      g = new Batch(0, w.mobile)
    const x = u + (s * half) / 2
    for (const sign of [-1, 1])
      b.box(steel, x + (sign * (half - 0.055)) / 2, 1.36, d - 0.147, 0.055, 2.72, 0.069, metal)
    for (const y of [0.12, 2.658]) b.box(steel, x, y, d - 0.147, half, 0.128, 0.074, metal)
    b.box(green, x, 1.258, d - 0.147, half, 0.043, 0.068)
    g.box(white, x, 1.382, d - 0.147, half, 2.514, 0.022)
    return { s, parts: [install(b, 'door'), install(g, 'window', pane)] }
  })
  for (let i = 0; i < 2; i++) {
    // Leave a 710 mm staff entrance at the north return. The wheelchair
    // approach to the public door and the ticket machine remain as surveyed.
    const x = -3.18 + i * 1.94
    body.sign(counter(i), x, 2.544, -6.388, 1.02, 0.362)
    for (const sign of [-1, 1]) body.pot(steel, x + sign * 0.383, 3.044, -6.401, 0.012, 0.754, 1, metal)
    for (const dx of [-0.439, 0.439])
      body.sign(card(i * 2 + (dx > 0 ? 1 : 0)), x + dx, 1.945, -7.745, 0.812, 1.185)
    box(0xc5ae8d, x, 0.379, -5.925, 1.869, 0.75, 0.578, wood)
    box(white, x, 0.768, -5.81, 1.918, 0.069, 1.017)
    box(green, x, 0.595, -5.619, 1.869, 0.048, 0.033)
    box(dark, x + 0.337, 1.029, -5.923, 0.498, 0.337, 0.052)
    box(dark, x + 0.337, 0.908, -5.92, 0.062, 0.194, 0.082)
    box(steel, x + 0.337, 0.816, -5.921, 0.282, 0.027, 0.179)
    // Forms, pen, small PIN pad and the cable shroud behind the screen.
    box(0x395f59, x + 0.152, 0.809, -5.54, 0.39, 0.012, 0.287)
    box(0xe3eddd, x + 0.143, 0.821, -5.55, 0.321, 0.014, 0.233, 0, 0.07)
    for (let j = 0; j < 4; j++)
      box(0x849d95, x + 0.132, 0.829, -5.63 + 0.036 * j, j ? 0.215 : 0.142, 0.002, 0.004)
    body.rod(0x244462, [x + 0.335, 0.819, -5.603], [x + 0.372, 0.819, -5.45], 0.008)
    box(0x53585c, x + 0.617, 0.827, -5.529, 0.148, 0.048, 0.201)
    box(0xcde4d3, x + 0.617, 0.852, -5.585, 0.112, 0.006, 0.052)
    for (let k = 0; k < 9; k++)
      box(
        k === 8 ? green : dark,
        x + 0.617 + ((k % 3) - 1) * 0.039,
        0.854,
        -5.53 + 0.033 * Math.floor(k / 3),
        0.032,
        0.009,
        0.021,
      )
    box(0x676b68, x + 0.337, 1.013, -5.893, 0.219, 0.119, 0.037)
    for (const leg of [-0.201, 0.201])
      for (const dz of [-0.21, 0.21]) box(steel, x + leg, 0.196, -4.84 + dz, 0.038, 0.358, 0.038, metal)
    box(0x317967, x, 0.397, -4.84, 0.521, 0.119, 0.538)
    box(0x396b5c, x, 0.713, -4.594, 0.54, 0.515, 0.084)
    hit(x, -4.84, 0.562, 0.609)
  }
  // Staff wicket connects the consultation counter to the side return.
  hit(-4.498, -5.596, 0.698, 0.081)
  hit(-2.21, -6.532, 3.872, 2.49)
  for (let i = 0; i < 6; i++) {
    const x = -4.18 + i * 0.697
    box(oak, x, 0.67, -7.445, 0.672, 1.35, 0.456, wood)
    box(steel, x, 1.024, -7.202, 0.182, 0.023, 0.036, metal)
  }
  hit(-2.441, -7.445, 4.17, 0.472)
  box(0xe0d9c7, 0.021, 1.761, -5.672, 0.06, 3.514, 4.224)
  for (const z of [-6.61, -5.41, -4.21]) {
    body.sign(card(z < -6 ? 5 : z < -5 ? 3 : 1), -0.014, 1.788, z, 0.863, 1.226, -Math.PI / 2)
    body.sign(card(z < -6 ? 0 : z < -5 ? 2 : 4), -4.832, 1.788, z, 0.863, 1.226, Math.PI / 2)
  }
  for (const x of [-3.655, -1.715]) {
    box(0x1b2424, x, 0.847, -5.57, 0.321, 0.087, 0.145)
    box(0xeee9d8, x, 0.906, -5.538, 0.22, 0.032, 0.086)
    box(steel, x, 0.994, -5.777, 0.018, 0.407, 0.018, metal)
    box(dark, x, 1.179, -5.765, 0.28, 0.171, 0.044)
    body.sign(counter(2), x, 1.179, -5.735, 0.254, 0.107)
  }
  // Number dispenser, consultation area and tiered stands of individual brochures.
  box(white, -0.597, 0.674, -2.18, 0.423, 1.339, 0.454)
  box(dark, -0.597, 1.34, -2.164, 0.49, 0.327, 0.071, 0, 0, -0.3)
  body.sign(counter(2), -0.597, 1.36, -2.108, 0.448, 0.151, 0, -0.3)
  box(green, -0.597, 1.122, -1.946, 0.423, 0.048, 0.015)
  box(dark, -0.597, 1.018, -1.949, 0.215, 0.039, 0.023)
  box(white, -0.597, 0.995, -1.913, 0.142, 0.006, 0.077, 0, 0, 0.37)
  box(steel, -0.597, 0.941, -1.912, 0.249, 0.016, 0.111, metal)
  hit(-0.597, -2.18, 0.546, 0.554)
  for (let j = 0; j < 4; j++) body.sign(card(j + 4), 0.551 + j * 1.002, 1.958, -3.458, 0.948, 1.36)
  for (const [x, z] of [
    [1.308, -1.498],
    [3.466, -1.498],
    [-4.54, -3.607],
  ]) {
    const small = x < 0
    const width = small ? 0.538 : 1.846
    // Four shallow pockets step away from the window. A solid cabinet here
    // used to occlude all but the first row of covers.
    box(0xc8b893, x, 0.113, z, width, 0.216, 0.433, wood)
    box(oak, x, 0.658, z - 0.216, width, 0.906, 0.038, wood)
    hit(x, z, width, 0.522)
    const columns = small ? 2 : 7
    for (let j = 0; j < 4; j++) {
      const y = 0.417 + j * 0.193,
        dz = z + 0.16 - j * 0.103
      box(oak, x, y - 0.177, dz, width, 0.022, 0.103, wood)
      box(0xcdbd9d, x, y - 0.077, dz - 0.049, width, 0.193, 0.009, wood)
      for (const side of [-1, 1])
        box(steel, x + side * (width / 2 - 0.009), y - 0.052, dz, 0.018, 0.247, 0.102, metal)
      for (let i = 0; i < columns; i++) {
        const a = x + (i - (columns - 1) / 2) * 0.256
        const n = (i * 3 + j + (x > 2 ? 3 : 0)) % 8
        const thickness = 0.025 + 0.005 * ((i + 2 * j) % 4)
        const depth = dz - 0.021 + thickness / 2
        box(white, a, y, depth, 0.222, 0.331, thickness, 0, 0, -0.122)
        body.sign(card(n), a, y, depth + thickness / 2 + 0.002, 0.218, 0.325, 0, -0.122)
      }
      box(steel, x, y - 0.117, dz + 0.049, width, 0.022, 0.012, metal)
    }
  }
  const stationery = new Batch(0, w.mobile)
  furnish({ base: body, goods: body, small: stationery }, 'railDesk')
  const near = install(stationery, 'paperwork')
  install(body, 'office')
  install(glass, 'glazing', pane)
  let slide = 0
  w.tick((t, dt) => {
    const [a, z] = atStation(w.walker.x, w.walker.z)
    near.visible = a * a + (z + 4) * (z + 4) < 30 * 30
    const can = trading('travel', w.minute) || inTravel(w.walker.x, w.walker.z)
    const target = can && Math.abs(a - u) < 1.614 && Math.abs(z - d) < 2.03 ? 1 : 0
    slide += Math.sign(target - slide) * Math.min(Math.abs(target - slide), dt * 3.4)
    for (const { s, parts } of moving)
      for (const obj of parts) {
        const [x, d] = stationAt(s * slide * half, 0)
        obj.position.set(x, 0.19, d)
      }
    art.color.setScalar(0.286 + 0.803 * w.business.light('travel'))
  })
}
