import * as T from 'three'
import { Batch, metal, wood, light, tile } from './shops/mesh'
import { finish, bill, plaque } from './fixtures'
import { hall, angle, door, columns } from './district'
import type { World } from './world'

// 1F interpretation based on the theatre's public floor diagram. The
// gallery heights, lighting, temporary exhibits and joinery are estimates.
export function atrium(w: World) {
  const b = new Batch(0, w.mobile)
  const brass = 0xc3a374,
    cream = 0xe5dbc5,
    iron = 0x494446,
    oak = 0x905b3d,
    black = 0x231f21,
    steel = 0xbbb4a9,
    glow = 0xffe7b7,
    rail = 0x836440,
    stone = 0xad9384,
    pi = Math.PI
  const heading = angle + pi,
    origin = hall(0, 0)
  const box = b.box.bind(b),
    rod = b.rod.bind(b),
    pot = b.pot.bind(b)
  const group = new T.Group()
  group.rotation.y = heading
  group.position.set(origin[0], 0, origin[1])
  const pane = new T.MeshPhongMaterial({
    color: 0x86b0b7,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  })
  pane.forceSinglePass = true
  function glass(x: number, y: number, z: number, l: number, h: number, yaw = 0) {
    const f = new T.Mesh(new T.PlaneGeometry(l, h), pane)
    f.position.set(x, y, z)
    f.rotation.y = yaw
    group.add(f)
  }
  // Terrazzo with brass perimeter inlay, pools of reflected overhead light,
  // and an actual aperture down to the non-playable concourse.
  const base = new T.Shape()
  base.moveTo(1.16, -1.16)
  base.lineTo(7.96, -1.16)
  base.lineTo(7.96, -3.13)
  base.lineTo(41.46, -3.13)
  base.lineTo(41.46, -41.46)
  base.lineTo(3.13, -41.46)
  base.lineTo(3.13, -7.96)
  base.lineTo(1.16, -7.96)
  base.closePath()
  const hole = new T.Path()
  hole.absarc(23.5, -15, 7.79, 0, pi * 2, false)
  base.holes.push(hole)
  const granite = new T.MeshBasicMaterial()
  const ambience = { value: 0 }
  w.tick(() => (ambience.value = w.illumination))
  granite.onBeforeCompile = (shader) => {
    shader.uniforms.dusk = ambience
    shader.vertexShader =
      'varying vec2 floorXY;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nfloorXY=position.xy*vec2(1.,-1.);',
      )
    shader.fragmentShader =
      'varying vec2 floorXY;uniform float dusk;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
 vec2 p=floorXY;
 float r=distance(p,vec2(23.5,15.));
 vec2 a=abs(fract((p-3.2)*1.25)-.5), d=fwidth(p);
 float joint=1.-smoothstep(.493-max(d.x,d.y)*.8,.503,max(a.x,a.y));
 vec2 cell=floor((p-3.2)*1.25);
 float grain=fract(sin(dot(cell,vec2(12.52,18.41)))*1478.);
 float bright=.94+.062*grain;
bright*=.60+.4*joint;
 vec2 check=abs(fract((p-3.2)/4.)-.5);
 bright*=1.-.28*smoothstep(.485,.499,max(check.x,check.y));
 bright*=.43+.57*smoothstep(.41,1.46,min(distance(p,vec2(13.2,6.61)),distance(p,vec2(13.2,25.4))));
 bright*=.71+.29*smoothstep(.7,2.8,distance(p,vec2(14.,15.)));
 bright*=.44+.56*smoothstep(7.74,9.37,r);
 bright*=.65+.35*smoothstep(2.35,3.65,distance(p,vec2(11.4,21.8)));
 bright*=.61+.39*smoothstep(.0,4.,35.-max(p.x,p.y));
 vec3 marble=vec3(.59,.49,.41)*bright;
 if(r<8.58||abs(r-10.)<.11||abs(r-10.52)<.053)marble*=vec3(.34,.35,.39);
 if(abs(r-8.65)<.043||abs(r-10.17)<.03)marble=vec3(.77,.52,.22);
 marble*=mix(vec3(1.),vec3(.53,.44,.37),dusk);
 vec2 lamps=mod(p+1.75,3.5)-1.75;
 marble+=vec3(.124,.095,.064)*exp(-dot(lamps,lamps)*1.9);
 float sun=exp(-.055*pow(abs(min(p.x,p.y)-3.2),2.));
 marble+=mix(vec3(.38,.46,.49),vec3(.083,.114,.152),dusk)*sun;
 float entry=1.-smoothstep(4.,12.,max(p.x,p.y));
 marble+=dusk*entry*vec3(.49,.324,.16)*(.8+.2*cos(p.x*4.));
 diffuseColor.rgb=marble;`,
      )
  }
  const slab = new T.Mesh(new T.ShapeGeometry(base, 48), granite)
  slab.rotation.x = -pi / 2
  slab.position.y = 0.074
  group.add(slab)
  // Drum lining, lights, curved balustrade and two flights in the well.
  pot(iron, 23.5, -4.75, 15, 8, 0.3, 1, 0, 64)
  for (let i = 0; i < 80; i++) {
    const a = (i * pi) / 40,
      dx = Math.sin(a),
      dz = Math.cos(a)
    const part = (r: number, h: number, height: number, width: number, color: number, k = 0) => {
      box(color, 23.5 + dx * r, h, 15 + dz * r, r * 0.0799, height, width, k, a)
    }
    part(7.87, -2.32, 4.7, 0.16, i % 5 === 0 ? stone : cream, tile)
    part(7.81, -0.34, 0.29, 0.11, rail, metal)
    part(7.82, -0.55, 0.08, 0.14, glow, light)
    part(7.92, 0.107, 0.18, 0.32, iron)
    if (Math.abs(i - 60) > 2) {
      part(8.025, 1.18, 0.083, 0.086, rail, metal)
      part(8.025, 0.351, 0.048, 0.048, brass, metal)
      if (i % 2 === 0) part(8.025, 0.723, 0.029, 0.054, steel, metal)
      rod(
        steel,
        [23.5 + dx * 8.02, 0.12, 15 + dz * 8.02],
        [23.5 + dx * 8.02, 1.162, 15 + dz * 8.02],
        0.026,
        metal,
      )
      glass(23.5 + dx * 8.02, 0.69, 15 + dz * 8.02, 0.609, 0.92, a)
    }
  }

  function flight(a: number, z: number, h: number, len: number, rise: number) {
    const n = Math.ceil(len / 0.347)
    for (let i = 0; i < n; i++) {
      const x = a + ((i + 0.5) * len) / n,
        y = h + (rise * i) / n
      box(0x4e5152, x, y - 0.108, z, len / n + 0.01, 0.219, 2.91, metal)
      box(0xe3bd65, x - len / (2 * n), y + 0.007, z, 0.028, 0.019, 2.81)
    }
    const pitch = Math.atan2(rise, len),
      length = Math.hypot(len, rise)
    for (let i = -1; i < 2; i++) {
      const zz = z + 1.41 * i
      box(steel, a + len / 2, h + rise / 2 + 0.29, zz, length, 0.82, 0.131, metal, 0, 0, pitch)
      box(0x879b9d, a + len / 2, h + rise / 2 + 0.74, zz, length, 0.53, 0.055, metal, 0, 0, pitch)
      box(black, a + len / 2, h + rise / 2 + 1.01, zz, length + 0.12, 0.092, 0.127, 0, 0, 0, pitch)
      box(glow, a + len / 2, h + rise / 2 - 0.06, zz + 0.071, length, 0.055, 0.027, light, 0, 0, pitch)
    }
    box(iron, a + len / 2, h + rise / 2 - 0.51, z, length, 0.66, 3.07, metal, 0, 0, pitch)
    box(glow, a + len / 2, h + rise / 2 - 0.86, z, length, 0.029, 0.23, light, 0, 0, pitch)
  }
  flight(15.48, 15, 0.089, 10.31, -4.46)
  flight(13.75, 30.17, 0.121, 13.85, 7.29)
  flight(8.1, 31.95, 7.5, 26.72, 15.71)
  box(iron, 17.34, 7.225, 32.53, 27.76, 0.39, 5.6, metal)
  box(glow, 17.34, 7.01, 29.81, 27.76, 0.068, 0.086, light)
  box(iron, 35.97, 23.1, 32.37, 3.97, 0.42, 5.3, metal)
  for (const x of [7.63, 17.44, 25.3])
    rod(steel, [x, 7.37 + (x - 8) * 0.58, 31.93], [x, 29.76, 31.93], 0.053, metal)
  box(rail, 11.91, 8.39, 29.77, 11.18, 0.085, 0.083, metal)
  for (let j = 0; j < 8; j++)
    rod(brass, [6.43 + j * 1.48, 7.37, 29.77], [6.43 + j * 1.48, 8.41, 29.77], 0.029, metal)
  glass(11.91, 7.91, 29.77, 11.18, 0.9)

  for (const [x, y, z, wide, tall] of [
    [15.14, 2.6, 15, 3.37, 0.8],
    [13.17, 2.76, 30, 3.8, 0.87],
  ]) {
    box(iron, x, y, z, 0.193, tall, wide, metal)
    b.sign(plaque(z === 15 ? 17 : 3), x + 0.1, y, z, wide - 0.071, tall - 0.04, pi / 2)
    b.sign(plaque(z === 15 ? 5 : 2), x - 0.1, y, z, wide - 0.071, tall - 0.04, -pi / 2)
    for (const side of [-1, 1])
      rod(
        steel,
        [x, y, z + side * wide * 0.46],
        [x, Math.min(30, 6 + (x + z) * 0.59), z + side * wide * 0.46],
        0.014,
      )
  }
  // Curved information desk. Original exhibition graphics printed on standing panels.
  const cx = 11.4,
    cz = 21.8
  for (let i = 0; i < 32; i++) {
    const a = (i * pi) / 16
    if (i >= 19 && i <= 21) continue // staff passage on the diagonal
    for (const [r, h, height, width, color, k] of [
      [2.12, 0.543, 0.94, 0.31, oak, wood],
      [2.12, 1.062, 0.095, 0.59, cream, 0],
      [2.16, 0.131, 0.076, 0.31, brass, metal],
      [2.296, 0.953, 0.04, 0.028, glow, light],
    ]) {
      box(color, cx + Math.sin(a) * r, h, cz + Math.cos(a) * r, r * 0.201, height, width, k, a)
    }
  }
  pot(0xfef0d5, cx, 4.51, cz, 2.34, 0.62, 1, light, 48)
  for (const y of [4.16, 4.85]) pot(brass, cx, y, cz, 2.39, 0.081, 1, metal, 48)
  for (const a of [0, pi / 2, pi, -pi / 2]) {
    const dx = Math.sin(a),
      dz = Math.cos(a)
    rod(iron, [cx + dx * 1.91, 4.72, cz + dz * 1.91], [cx + dx * 1.91, 22.86, cz + dz * 1.91], 0.02)
    box(iron, cx + dx * 2.33, 4.52, cz + dz * 2.33, 2.4, 0.61, 0.18, metal, a)
    b.sign(plaque(1), cx + dx * 2.431, 4.52, cz + dz * 2.431, 2.38, 0.584, a)
    const x = cx + dx * 2,
      z = cz + dz * 2
    box(black, x, 1.37, z, 0.48, 0.31, 0.07, 0, a)
    box(steel, x, 1.163, z, 0.079, 0.154, 0.07, metal)
    for (let i = 0; i < 6; i++)
      box(
        i % 2 ? cream : stone,
        x + 0.45 * dz,
        1.124 + i * 0.013,
        z - 0.45 * dx,
        0.214,
        0.012,
        0.28,
        0,
        a,
      )
  }
  for (const [x, z] of columns) {
    const h = Math.min(30.3, 5.74 + (x + z) * 0.59)
    pot(cream, x, h / 2, z, 0.463, h, 1, 0, 24)
    for (let i = 0; i < h; i += 1.73) pot(stone, x, i + 0.25, z, 0.467, 0.019, 1, 0, 24)
    pot(iron, x, 0.28, z, 0.486, 0.415, 1, metal, 24)
    pot(glow, x, h - 0.19, z, 0.506, 0.122, 1, light, 24)
  }
  // Deep openings and the two long upper galleries.
  for (let side = 0; side < 2; side++) {
    const wall = (
      x: number,
      y: number,
      z: number,
      l: number,
      h: number,
      d: number,
      col: number,
      k = 0,
    ) => {
      if (side) box(col, z, y, x, d, h, l, k)
      else box(col, x, y, z, l, h, d, k)
    }
    const label = (
      id: number,
      x: number,
      y: number,
      z: number,
      l: number,
      h: number,
      poster = false,
    ) => {
      const uv = poster ? bill(id) : plaque(id)
      if (side) b.sign(uv, z, y, x, l, h, -pi / 2)
      else b.sign(uv, x, y, z, l, h, pi)
    }
    wall(21.3, 2.71, 37.71, 35.8, 5.42, 4.91, stone, tile)
    wall(21.2, 2.77, 34.97, 35.6, 1.3, 0.39, iron, metal)
    wall(21.2, 4.91, 35.03, 35.6, 0.082, 0.45, glow, light)
    wall(21.2, 2.36, 35.13, 35.6, 4.49, 0.21, oak, wood)
    for (let i = 0; i < 5; i++) {
      const x = 6.95 + i * 6.75
      wall(x, 1.74, 34.93, 6.19, 3.35, 0.23, 0x302622)
      wall(x, 1.09, 34.78, 6.04, 0.091, 0.56, cream)
      if (!side || i === 0) label([7, 16, 4, 6, 7][i], x, 3.46, 34.68, 4.12, 0.879)
      for (let j = 0; j < 6; j++) {
        wall(x - 2.83 + j * 1.12, 1.66, 34.705, 0.054, 3.18, 0.071, brass, metal)
        wall(x - 2.31 + j * 1.12, 2.91, 34.713, 0.77, 0.087, 0.059, glow, light)
      }
      for (let j = 0; j < 3; j++) label((i + j) % 5, x - 1.92 + j * 1.94, 1.94, 34.79, 0.84, 1.32, true)
    }
    for (let y = 7.2; y <= 27.21; y += 4) {
      wall(21, y + 1.86, 40.785, 37.7, 3.41, 0.48, 0x463732)
      for (let i = 0; i < 10; i++) {
        const x = 4.7 + i * 3.6
        wall(x, y + 1.57, 38.05, 0.39, 3.78, 0.61, cream, tile)
        wall(x + 1.76, y + 2.82, 38.36, 3.14, 0.13, 0.18, glow, light)
        wall(x + 1.8, y + 0.58, 37.66, 3.22, 0.841, 0.139, rail, wood)
        for (let j = 0; j < 3; j++) wall(x + 0.51 + j, y + 0.59, 37.56, 0.02, 0.726, 0.04, brass, metal)
      }
    }
    // Perimeter kiosks return towards the glazed front.
    wall(27, 1.97, 5.59, 15.9, 3.94, 3.37, oak, wood)
    wall(27, 1.66, 7.3, 15.7, 2.87, 0.12, iron)
    for (let i = 0; i < 8; i++) {
      const x = 20.57 + 1.81 * i
      wall(x, 1.69, 7.418, 1.39, 2.08, 0.073, brass, metal)
      if (side) b.sign(bill(i % 5), 7.47, 1.69, x, 1.31, 1.99, pi / 2)
      else b.sign(bill((i + 2) % 5), x, 1.69, 7.47, 1.31, 1.99)
    }
    wall(27, 3.43, 7.296, 16, 0.11, 0.36, glow, light)
    wall(door, 3.11, 1.33, 3.52, 0.688, 0.1, iron)
    if (side) b.sign(plaque(3), 1.39, 3.11, door, 3.47, 0.625, pi / 2)
    else b.sign(plaque(3), door, 3.11, 1.39, 3.47, 0.625)
  }
  for (const x of [11.4, 28.5]) {
    box(oak, x, 0.518, 33, 3.82, 0.106, 0.62, wood)
    for (const j of [-1, 0, 1]) box(iron, x + j * 1.64, 0.285, 33, 0.138, 0.422, 0.53, metal)
  }
  for (const v of [9.5, 22.4, 29.5]) {
    box(iron, 34.45, 0.16, v, 0.79, 0.14, 1.83, metal)
    box(brass, 34.45, 1.44, v, 0.18, 2.57, 1.84, metal)
    b.sign(bill(v < 10 ? 0 : v < 24 ? 1 : 3), 34.348, 1.435, v, 1.74, 2.48, -pi / 2)
  }
  // East stair and landing against the shop return.
  for (let i = 0; i < 21; i++) {
    const h = 0.165 * (i + 1)
    box(cream, 17.42, 0.074 + h * 0.5, 10.84 - i * 0.307, 2.48, h, 0.319)
    box(brass, 17.42, 0.087 + h, 11 - i * 0.307, 2.445, 0.02, 0.033, metal)
  }
  for (const side of [-1, 1]) {
    const x = 17.42 + side * 1.22
    rod(rail, [x, 1.18, 10.9], [x, 4.49, 4.68], 0.045, metal)
    for (let j = 0; j <= 5; j++)
      rod(
        steel,
        [x, 0.22 + j * 0.65, 10.9 - j * 1.24],
        [x, 1.18 + j * 0.657, 10.9 - j * 1.24],
        0.03,
        metal,
      )
  }
  box(cream, 17.42, 1.79, 3.98, 2.5, 3.5, 1.367)
  box(cream, 20.75, 3.41, 4.61, 4.21, 0.27, 2.57)
  flight(19.92, 5.33, 3.69, 7.37, 3.69)
  box(iron, 31.37, 7.21, 5.52, 8.08, 0.36, 4.1)
  // Span the rear triangle along lines of constant x + z, parallel to the ridge.
  // The opposite diagonal crossed the sloping glass at the entrance.
  for (let j = 0; j < 13; j++) {
    const width = 1.4 + j * 2.831
    const offset = 41.1 - width * 0.5
    box(0xa99788, offset, 30.85, offset, width * 1.39, 0.27, 0.25, metal, pi / 4)
    if (j % 2) box(glow, offset, 30.68, offset, width * 1.37, 0.054, 0.22, light, pi / 4)
  }
  finish(w, b, 'Atrium / 1F', origin, heading)
  w.batch(group)
}
