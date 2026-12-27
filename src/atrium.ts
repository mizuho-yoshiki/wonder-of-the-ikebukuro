import { banners } from './atriumBanners.ts'
import { flights } from './atriumFlights.ts'
import { gallery } from './atriumGallery.ts'
import { lobby } from './atriumLayout.ts'
import * as T from 'three'
import { Batch, metal, wood, light, tile } from './shops/mesh.ts'
import { finish, bill, plaque } from './fixtures.ts'
import { hall, angle, door, columns } from './district.ts'
import type { World } from './world'

// 1F interpretation based on the theatre's public floor diagram. The
// gallery heights, lighting, temporary exhibits and joinery are estimates.
export function atrium(w: World) {
  const { wellU, wellV, radius } = lobby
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
  hole.absarc(wellU, -wellV, radius, 0, pi * 2, false)
  base.holes.push(hole)
  const granite = new T.MeshBasicMaterial()
  const ambience = { value: 0 }
  const house = { value: 1 }
  w.tick(() => {
    ambience.value = w.illumination
    house.value = 1 - 0.83 * w.illumination * (1 - w.business.light('desk'))
  })
  granite.onBeforeCompile = (shader) => {
    shader.uniforms.dusk = ambience
    shader.uniforms.house = house
    shader.vertexShader =
      'varying vec2 floorXY;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nfloorXY=position.xy*vec2(1.,-1.);',
      )
    shader.fragmentShader =
      'varying vec2 floorXY;uniform float dusk,house;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
 vec2 p=floorXY;
 float r=distance(p,vec2(${wellU},${wellV.toFixed(2)}));
 vec2 a=abs(fract((p-3.2)*1.25)-.5), d=fwidth(p);
 float joint=1.-smoothstep(.493-max(d.x,d.y)*.8,.503,max(a.x,a.y));
 vec2 cell=floor((p-3.2)*1.25);
 float grain=fract(sin(dot(cell,vec2(12.52,18.41)))*1478.);
 float bright=.94+.062*grain;
bright*=.60+.4*joint;
 vec2 check=abs(fract((p-3.2)/4.)-.5);
 bright*=1.-.28*smoothstep(.485,.499,max(check.x,check.y));
 bright*=.72+.28*smoothstep(.2,2.35,min(distance(p,vec2(33.4,12.6)),distance(p,vec2(33.4,25.4))));
 bright*=.69+.31*smoothstep(0.,1.4,max(17.6-max(p.x,p.y),min(p.x,p.y)-6.8));
 bright*=.71+.29*smoothstep(.7,2.8,distance(p,vec2(14.,15.)));
 bright*=.44+.56*smoothstep(7.74,9.37,r);
 bright*=.65+.35*smoothstep(2.35,3.65,distance(p,vec2(11.4,21.8)));
 bright*=.61+.39*smoothstep(.0,4.,35.-max(p.x,p.y));
 vec3 marble=vec3(.69,.633,.54)*bright;
 if(r<8.21||abs(r-8.56)<.017)marble*=vec3(.64,.63,.59);
 if(max(p.x,p.y)<9.5 || min(p.x,p.y)<4.9) marble*=vec3(.72,.54,.49);
 marble*=mix(vec3(1.),vec3(.53,.44,.37),dusk);
 vec2 lamps=mod(p+1.75,3.5)-1.75;
 marble+=vec3(.124,.095,.064)*exp(-dot(lamps,lamps)*1.9);
 float sun=exp(-.055*pow(abs(min(p.x,p.y)-3.2),2.));
 marble+=mix(vec3(.38,.46,.49),vec3(.083,.114,.152),dusk)*sun;
 float entry=1.-smoothstep(4.,12.,max(p.x,p.y));
 marble+=dusk*entry*vec3(.49,.324,.16)*(.8+.2*cos(p.x*4.));
 diffuseColor.rgb=marble*house;`,
      )
  }
  const slab = new T.Mesh(new T.ShapeGeometry(base, 48), granite)
  slab.rotation.x = -pi / 2
  slab.position.y = lobby.floor
  group.add(slab)
  // Drum lining, lights, curved balustrade and two flights in the well.
  pot(0xa85036, wellU, lobby.lower.bottom - 0.12, wellV, 8, 0.24, 1, tile, 64)
  box(0xe9c369, 27.34, lobby.lower.bottom + 0.008, wellV, 3.7, 0.016, 0.21)
  for (let i = 0; i < 6; i++) {
    const z = wellV + 3.3 + (i % 2) * 1.41
    pot(0x713124, 20.82 + Math.floor(i / 2) * 1.85, -4.22, z, 0.38, 0.48, 1, 0, 14)
  }
  for (let i = 0; i < 80; i++) {
    const a = (i * pi) / 40,
      dx = Math.sin(a),
      dz = Math.cos(a)
    const part = (r: number, h: number, height: number, width: number, color: number, k = 0) => {
      box(color, wellU + dx * r, h, wellV + dz * r, r * 0.0799, height, width, k, a)
    }
    part(7.87, -2.52, 4.12, 0.16, i % 8 === 0 ? 0x773d2b : 0x964838, wood)
    part(7.87, -0.24, 0.54, 0.16, cream, tile)
    part(7.81, -0.34, 0.29, 0.11, rail, metal)
    part(7.82, -0.55, 0.08, 0.14, glow, light)
    if (Math.abs(i - 60) > 2) {
      part(7.92, 0.107, 0.18, 0.32, cream)
      part(8.025, 1.18, 0.083, 0.086, rail, metal)
      part(8.025, 1.116, 0.04, 0.087, 0xd6d6d2)
      part(8.025, 0.351, 0.048, 0.048, brass, metal)
      if (i % 2 === 0) part(8.025, 0.723, 0.029, 0.054, steel, metal)
      rod(
        steel,
        [wellU + dx * 8.02, 0.12, wellV + dz * 8.02],
        [wellU + dx * 8.02, 1.162, wellV + dz * 8.02],
        0.026,
        metal,
      )
      glass(wellU + dx * 8.02, 0.69, wellV + dz * 8.02, 0.609, 0.92, a)
    }
  }

  flights(b)
  gallery(b)
  banners(group, b)

  // Curved information desk. Original exhibition graphics printed on standing panels.
  const cx = 11.4,
    cz = 21.8
  for (let i = 0; i < 32; i++) {
    const a = (i * pi) / 16
    if (i >= 19 && i <= 21) continue // staff passage on the diagonal
    for (const [r, h, height, width, color, k] of [
      [2.12, 0.543, 0.94, 0.31, 0xb5d6ce, tile],
      [2.12, 1.062, 0.095, 0.59, cream, 0],
      [2.16, 0.131, 0.076, 0.31, brass, metal],
      [2.296, 0.953, 0.04, 0.028, glow, light],
    ]) {
      box(color, cx + Math.sin(a) * r, h, cz + Math.cos(a) * r, r * 0.201, height, width, k, a)
    }
  }
  // Curved pale green counter and luminous fascia below the wood terrace.
  pot(0xbddad3, cx, 3.45, cz, 2.37, 1.08, 1, 0, 48)
  pot(0x9bbaba, cx, 4.85, cz, 2.35, 1.79, 1, tile, 48)
  for (const y of [2.92, 3.97]) pot(glow, cx, y, cz, 2.38, 0.056, 1, light, 48)
  for (const a of [0, pi / 2, pi, -pi / 2]) {
    const dx = Math.sin(a),
      dz = Math.cos(a)
    rod(steel, [cx + dx * 2, 1.08, cz + dz * 2], [cx + dx * 2, 5.97, cz + dz * 2], 0.064, metal)
    box(0x344748, cx + dx * 2.3, 3.38, cz + dz * 2.3, 2.14, 0.54, 0.18, metal, a)
    b.sign(plaque(a === pi / 2 ? 4 : 1), cx + dx * 2.4, 3.38, cz + dz * 2.4, 2.14, 0.5, a)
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
    pot(black, x, 3.02, z, 0.25, 6.04, 1, metal, 20)
  }
  // Recessed storefronts behind the two galleries.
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
    // The first garden bay opens into BELG AUBE. Leave the walls of
    // the other gallery intact, including the storey above the bar.
    const start = side ? 3.4 : 10.22
    if (!side) wall(6.81, 4.71, 37.71, 6.82, 1.42, 4.91, stone, tile)
    wall((start + 39.2) / 2, 2.71, 37.71, 39.2 - start, 5.42, 4.91, stone, tile)
    wall((start + 39) / 2, 2.77, 34.97, 39 - start, 1.3, 0.39, iron, metal)
    wall((start + 39) / 2, 4.91, 35.03, 39 - start, 0.082, 0.45, glow, light)
    wall((start + 39) / 2, 2.36, 35.13, 39 - start, 4.49, 0.21, oak, wood)
    for (let i = side ? 0 : 1; i < 5; i++) {
      const x = 6.95 + i * 6.75
      wall(x, 1.74, 34.93, 6.19, 3.35, 0.23, 0x302622)
      wall(x, 1.09, 34.78, 6.04, 0.091, 0.56, cream)
      if (!side && (i === 1 || i === 3)) label(i === 1 ? 16 : 6, x, 3.46, 34.68, 4.12, 0.879)
      for (let j = 0; j < 6; j++) {
        wall(x - 2.83 + j * 1.12, 1.66, 34.705, 0.054, 3.18, 0.071, brass, metal)
        wall(x - 2.31 + j * 1.12, 2.91, 34.713, 0.77, 0.087, 0.059, glow, light)
      }
      if (i % 2 === 0) label((i + side) % 5, x - 1.92, 1.94, 34.79, 0.84, 1.32, true)
      for (let j = 0; j < 3; j++) {
        wall(x + 1.43, 1.36 + j * 0.379, 34.79, 2.69, 0.036, 0.128, steel, metal)
        for (let k = 0; k < 8; k++)
          wall(
            x + 0.29 + 0.319 * k,
            1.51 + j * 0.379,
            34.795,
            0.284,
            0.242,
            0.08,
            [0x936151, 0xc4ab8e, 0x4b5e60, 0x685248][(k + i + j) % 4],
          )
      }
    }
    wall(21.2, 5.69, 35.67, 35.6, 0.6, 1.04, cream, tile)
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
