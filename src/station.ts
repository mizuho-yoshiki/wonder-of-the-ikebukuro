import { drugSigns } from './shops/drugSigns.ts'
import { pharmacyShop } from './shops/drugstore.ts'
import { northFront, northMaterial, type NorthParcel } from './northFront.ts'
import { StreetDetail } from './streetDetail.ts'
import { facadeFinish, finish, localEye, reflection, toEye } from './westFinish'
import { facade, gateAxes, gateCenter, lanterns, beds } from './west'
import { wings, glassTower, towerGraphic } from './tower'
import { stationAnchor } from './west'
import { rotary, rotaryArt } from './rotary'
import { entranceMark, pierTrim, upperWindows } from './stationTrim'
import { travelOffice } from './travel'
import { forecourt } from './forecourt'
import { stationCafe } from './stationCafe'
import { concourse } from './concourse'
import { stationArt, panel, poster, guideboard } from './stationArt'
import * as T from 'three'
import { Batch, metal, light, tile } from './shops/mesh'
import type { World } from './world'
import { stationAt, gateYaw, winterLights, tobuCenter, hallBack } from './west'
import { lettering, plazaSigns, signArea } from './westSigns'
import { elevation } from './pavement'

const coal = 0x25272d,
  iron = 0x485056,
  silver = 0xb4b4b0,
  cream = 0xd3d0bf,
  gold = 0xffe9bd
// Lightweight night treatment for rain-washed masonry and interior light.
// Everything in the arcade shares a texture atlas, including wayfinding.
function facadeMaterial(w: World, map = lettering()) {
  const m = new T.MeshBasicMaterial({ vertexColors: true, map })
  const dusk = { value: 0 }
  const wet = { value: 0 }
  const offices = { value: 1 }
  w.tick(() => {
    dusk.value = w.illumination
    wet.value = w.wetness
    offices.value = w.offices
  })
  m.customProgramCacheKey = () => 'station/west'
  m.onBeforeCompile = (p) => {
    Object.assign(p.uniforms, { dusk, wet, offices })
    p.vertexShader =
      toEye +
      'attribute float surface; varying vec4 st;\n' +
      p.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nst=vec4(position,surface);' + localEye,
      )
    p.fragmentShader =
      toEye +
      reflection +
      'uniform float dusk, wet, offices; varying vec4 st;\n' +
      p.fragmentShader.replace(
        '#include <color_fragment>',
        `
 #include <color_fragment>
 float k=st.w;
 vec3 a=st.xyz;
 vec3 ambient=mix(vec3(1.04,1.045,1.052),vec3(.164,.176,.218),dusk);
 float edge=1.-smoothstep(0.,1.4,abs(a.z+.5));
 float inside=smoothstep(.1,2.1,-a.z)*(1.-step(3.95,a.y));
 ambient=mix(ambient,vec3(1.23,1.123,.93),inside*.91);
 float shade=.935+.055*sin(a.x*3.1)*cos(a.z*2.2);
 if(a.y>7.0)ambient*=1.-.39*dusk;
 if(a.y>7.0)shade*=.65+.245*smoothstep(.08,.59,a.z);
 if(a.y>5.81 && abs(k-3.)<.01){
    diffuseColor.rgb*=mix(vec3(.195,.216,.252),vec3(.685,.677,.64),dusk);
 }
 if(a.y>6.5 && a.x>11.6 && a.z>.7 && k<.01){
    shade*=.84+.13*sin(a.x*1.76)+.14*cos(a.y*.643);
 }
 if(abs(k-4.)<.01||abs(k-7.)<.01){
 vec2 seam=abs(fract(vec2(a.x+a.z,a.y)*vec2(.94,1.75))-.5);
 shade*=1.-.18*step(.489,max(seam.x,seam.y));
 }
 if(abs(k-11.)<.01){
  vec2 seam=abs(fract(vec2((a.x+a.z)*7.,a.y*10.))-.5);
  shade*=1.-.34*smoothstep(.429,.48,max(seam.x,seam.y));
 }
 if(abs(k-2.)<.01)shade*=.94+.084*sin(a.y*3.44+a.z);
 if(abs(k-5.)<.01||abs(k-3.)<.01){ambient=vec3(1.145);shade=1.;}
 else if((a.z< -5.8 || (abs(k-10.)<.01 && a.z< -5.2)) && a.y<3.83){
   float level=smoothstep(5.8,14.,-a.z);
   ambient=mix(ambient,vec3(1.19,1.185,1.15),level);
   shade=.964+.055*cos(a.z*1.54)+.075*cos((a.x-2.64)*1.71);
   if(a.z< -15.4 && a.y> -1.1){
     float dx=abs(a.x-2.64);
     shade*=1.04+.74*exp(-5.*abs(dx-2.31))-.23*smoothstep(2.58,3.14,dx);
   }
   if(abs(k-8.)<.01){
     vec2 grid=a.xz/.46;
     vec2 fw=max(fwidth(grid),vec2(.0001));
     vec2 line=abs(fract(grid+.5)-.5);
     vec2 edge=smoothstep(vec2(0.),fw+.009,line);
     float grout=1.-min(edge.x,edge.y);
     shade*=1.-grout*min(.68,.013/max(.009,min(fw.x,fw.y)));
     vec2 pillar=vec2(abs(abs(a.x-2.64)-3.43),min(abs(a.z+18.03),min(abs(a.z+24.02),abs(a.z+34.05))));
     shade*=.59+.41*smoothstep(.0,1.26,length(max(pillar-vec2(.88,1.09),vec2(0.))));
     shade+=.095*pow(abs(cos((a.x-2.64)*1.13)),6.);
   }
   if(abs(k-9.)<.01){
     float railDist=min(abs(a.x-3.64),min(abs(a.x-.35),abs(a.x-6.72)));
     shade*=.57+.43*smoothstep(.0,.69,railDist);
   }
   if(k>7.9){
     vec3 grain=fract(floor(a.xzy*217.)*vec3(.1031,.11369,.13787));
     grain+=dot(grain,grain.yzx+19.19);
     shade*=.93+.14*fract(grain.x*grain.z);
   }
   if(abs(k-10.)<.01){
      vec2 p=fract(a.xz/.059)-.5;
      shade*=.71+.32*smoothstep(.17,.32,length(p))+.45*smoothstep(-.16,.12,p.y);
   }
   if(abs(k-2.)<.01)shade*=1.25+.31*sin(a.x*16.+a.y*31.+a.z*3.);
 }else shade*=.68+.32*smoothstep(.0,.7,a.y);
 if(abs(k-13.)<.01){
   float slit = max(0.,cos(a.x*116.));
   shade*=.84-.51*slit*(1.-smoothstep(.015,.068,fwidth(a.x)));
   float joint=abs(fract((a.z+.24)/1.62)-.5);
   shade*=1.-.52*smoothstep(.493,.497,joint)*(1.-smoothstep(.01,.08,fwidth(a.z)));
 }
 if(abs(k-15.)<.01){
   float gleam=.5+.5*cos(a.x*6.5+a.z*4.+a.y*.61);
   shade*=.76+.52*gleam+.041*sin(138.*a.y)*(1.-smoothstep(.003,.031,fwidth(a.y)));
 }
 if(abs(k-14.)<.01)shade*=.634+.52*fract(sin(dot(floor(a*168.),vec3(17.,113.,13.)))*517.74);
 ${facadeFinish}
 diffuseColor.rgb*=ambient*shade;
 `,
      )
  }
  return m
}

export function station(w: World, buildings: NorthParcel[]) {
  const m = facadeMaterial(w)
  const art = facadeMaterial(w, stationArt()),
    signs = new Batch(0, w.mobile)
  concourse(w, art)
  stationCafe(w)
  travelOffice(w)
  const set = (b: Batch, name: string, mat = m) => {
    const mesh = b.mesh(mat)
    mesh.name = 'station/' + name
    mesh.position.set(stationAnchor[0], 0.19, stationAnchor[1])
    mesh.rotation.y = gateYaw
    mesh.castShadow = true
    w.scene.add(mesh)
    return mesh
  }
  const hit = (x: number, z: number, a: number, b: number) =>
    w.box(...stationAt(x, z), a, b, gateYaw)
  const post = (x: number, z: number, r: number) => w.disc(...stationAt(x, z), r)
  // Keep the window rhythm and lit rooms legible across the rotary. Only
  // recessed corners, narrow bolts and door/window bars are close detail.
  const body = new StreetDetail(
      w.mobile,
      (_, size, k) =>
        (k === metal && Math.max(size[0], size[2]) < 0.149 && size[1] < 3.5) ||
        (k === finish.reveal && size[0] < 0.18 && size[1] < 0.26),
      stationAt,
    ),
    box = body.box.bind(body)
  wings(body)
  const tower = new Batch(0, w.mobile)
  const north = new Batch(0, w.mobile)
  const faceMap = towerGraphic()
  northFront(north, w, buildings)
  pharmacyShop(w, drugSigns(w.mobile))
  glassTower(tower)
  // The tower is visible from the park even when the northern shops are not.
  set(tower, 'tower', facadeMaterial(w, faceMap))
  set(north, 'north', northMaterial(w, faceMap))
  box(0x222631, 3.15, 5.95, -3.74, 47.25, 2.31, 8.41)
  upperWindows(body, signs)
  box(coal, 3.2, 4.796, -3.31, 46.7, 1.76, 9.3)
  box(0xc1bcb4, 3.23, 3.915, -2.71, 46.64, 0.129, 10.33, 13)
  for (let j = 0; j < 51; j++) {
    const x = -19.3 + j * 0.898
    if (j % 3 !== 1) continue
    for (const z of [-6, -3.1, -0.2, 1.95]) {
      if (x > 3.37 && x < 11.91 && z > -3.91) continue
      body.pot(0x45443d, x, 3.843, z, 0.117, 0.026, 1, metal, 10)
      body.pot(gold, x, 3.825, z, 0.078, 0.016, 1, light, 10)
    }
  }
  for (const h of [3.836, 4.047]) box(iron, 3.28, h, 2.367, 46.63, 0.117, 0.212, finish.trim)
  box(0x747a85, facade.jr, 4.892, 2.09, 13.38, 1.987, 1.005)
  body.sign(signArea(0), facade.jr, 4.897, 2.606, 13.318, 1.884, 0, 0, finish.jr)
  // Gridded stonework, the TOBU mark above the bilingual name, and the
  // dark ventilation strip set back from the projecting soffit.
  box(0x46484c, tobuCenter, 5.56, 1.285, 15.51, 3.178, 0.455, finish.cladding)
  box(0x26232a, tobuCenter, 4.036, 1.52, 15.52, 0.258, 0.08)
  box(0xbcb6b1, tobuCenter, 3.929, 1.884, 15.6, 0.175, 1.336, finish.trim)
  signs.sign(panel(0), tobuCenter, 5.422, 1.545, 13.23, 1.514, 0, 0, finish.name)
  for (let k = -6; k <= 6; k++)
    box(0x282a2d, tobuCenter + k * 1.103, 5.584, 1.525, 0.023, 2.846, 0.025)
  for (let k = 0; k < 5; k++)
    box(0x282a2d, tobuCenter, 4.161 + k * 0.717, 1.521, 15.43, 0.023, 0.028)
  entranceMark(body)
  // Narrow ceiling ribs and recessed fluorescent grilles over the takeout counter.
  box(0x94928a, 7.64, 3.787, -0.85, 8.52, 0.11, 6.12, 13)
  for (const u of [5.92, 9.43, 15.64, 19.18, 22.74]) {
    for (const d of [-2.02, 0.648]) {
      box(0x524f48, u, 3.707, d, 1.176, 0.07, 0.766, metal)
      box(0xfaf5e4, u, 3.663, d, 1.083, 0.024, 0.662, light)
      for (let b = -3; b <= 3; b++) box(0x958f82, u + b * 0.146, 3.634, d, 0.019, 0.046, 0.667)
      for (let b = -1; b <= 1; b++) box(0x8d867a, u, 3.634, d + b * 0.21, 1.09, 0.045, 0.017)
    }
  }
  // A short silver return above the north service bays. Leave the recessed
  // ribbon between this and the JR fascia, visible above the travel office.
  const { panel: fascia, panelWidth } = facade
  box(0x53595d, fascia, 5.33, 1.16, panelWidth, 3.54, 2.977)
  for (let i = 0; i < 12; i++) {
    const x = fascia + ((i - 5.5) * panelWidth) / 12
    for (const y of [4.55, 6.17])
      box(0xb1b4b8, x, y, 2.711, panelWidth / 12 - 0.024, 1.584, 0.098, finish.silverPanel)
    if (i % 2) box(0x616368, x + panelWidth / 24, 5.19, 2.77, 0.061, 1.92, 0.03, metal)
  }
  for (const side of [-1, 1]) {
    const x = fascia + side * (panelWidth / 2 - 1.18)
    box(0xb8bab4, x, 1.84, 0.384, 0.704, 3.72, 0.766, tile)
    hit(x, 0.38, 0.736, 0.8)
    box(0x414349, x, 0.17, 0.394, 0.745, 0.36, 0.779)
  }
  for (let i = 0; i < 11; i++) {
    const x = -18 + i * 1.15
    box(0x303135, x, 5.982, 0.571, 1.138, 1.725, 0.121)
    box(0x565658, x, 6.29, 0.65, 1.071, 0.904, 0.038)
    box(0x8f9091, x, 5.114, 0.841, 1.15, 0.089, 0.62, metal)
  }
  // Enlarge the covered square behind the threshold. Keep its central
  // lane clear all the way to the Tobu stair, including the warning tiles.
  box(0xccc5bc, 11.29, 3.915, -10.69, 30.6, 0.129, 5.8, 13)
  for (let i = 0; i < 19; i++) {
    const x = 10.33 + i * 0.898
    if (i % 3 !== 0) continue
    for (const z of [-8.8, -11.65]) body.pot(gold, x, 3.824, z, 0.081, 0.032, 1, light, 8)
  }
  for (const [lo, hi, d] of [
    [-20, -4, -8],
    [-4, 14.24, hallBack],
    [23.96, 26.6, hallBack],
  ]) {
    const wide = hi - lo,
      u = (hi + lo) * 0.5
    box(0xd4cdbd, u, 1.915, d + 0.08, wide, 3.88, 0.16, tile)
    box(0x635d58, u, 0.116, d + 0.18, wide, 0.23, 0.082, metal)
    hit(u, d + 0.103, wide, 0.21)
  }
  for (const x of [facade.wall]) {
    box(0xccc4b8, x, 1.92, -6.75, 0.2, 3.92, 13.5, tile)
    box(0x544f49, x, 0.17, -6.75, 0.23, 0.34, 13.5, metal)
    hit(x, -6.75, 0.26, 13.5)
  }
  // Two transverse beams and columns visible from the escalator and
  // from the pavement. Direction panels face a person coming up from B1.
  for (const row of [facade.frontRow, facade.rearRow]) {
    box(0xb6b1a5, 18.8, 3.713, row, 15.57, 0.274, 1.36)
    for (const s of [-1, 1]) {
      box(iron, 18.8, 3.606, row + 0.626 * s, 15.58, 0.138, 0.119, metal)
      box(0xfff8ea, 18.8, 3.572, row + 0.48 * s, 15.39, 0.052, 0.119, light)
    }
    const us = row === facade.frontRow ? [-19.36, -12.15, ...facade.pillars] : gateAxes
    for (const u of us) {
      const wide = u >= 13 ? 1.373 : 1.077
      const z = row
      if (row === facade.rearRow) {
        box(0x9b927f, u, 1.891, z, 1.378, 3.785, 1.452, tile)
        box(0x443a32, u, 1.444, z, 1.436, 2.894, 1.48, 15)
        pierTrim(body, u, z)
        box(0x897f75, u, 0.086, z, 1.471, 0.175, 1.516, metal)
        hit(u, z, 1.46, 1.52)
        for (const side of [-1, 1]) {
          box(0x25201d, u, 1.528, z + side * 0.758, 0.85, 1.464, 0.038)
          signs.sign(
            poster(u < gateCenter ? 0 : 1),
            u,
            1.535,
            z + side * 0.785,
            0.758,
            1.329,
            side > 0 ? 0 : Math.PI,
          )
          box(0x9a9389, u, 2.874, z + side * 0.738, 1.462, 0.046, 0.038, metal)
          box(0x252524, u + side * 0.731, 1.531, z, 0.019, 1.406, 0.89)
          signs.sign(
            poster(side === 1 ? 3 : 2),
            u + side * 0.751,
            1.535,
            z,
            0.719,
            1.293,
            (side * Math.PI) / 2,
          )
        }
        continue
      }
      if (u > 11) {
        const x = u
        box(0xb7b3ae, u, 1.89, z, wide, 3.81, 1.296, finish.pier)
        box(0x433c3a, u, 0.174, z, wide + 0.055, 0.349, 1.333, finish.trim)
        hit(u, z, wide + 0.066, 1.348)
        if (u === facade.pillars[0]) {
          signs.sign(poster(3), x, 1.806, z + 0.657, 1.02, 3.39)
          signs.sign(poster(2), x, 1.806, z - 0.657, 1.02, 3.39, Math.PI)
        } else {
          box(0x45413e, u, 1.433, z - 0.677, wide + 0.06, 2.86, 0.111)
          signs.sign(poster(u < 19 ? 0 : 1), x, 1.581, z - 0.744, 0.877, 1.645, Math.PI)
          box(0x605a54, x, 2.052, z + 0.68, 1.19, 2.96, 0.082, metal)
          signs.sign(poster(3), x, 2.05, z + 0.729, 1.16, 2.91)
          // Low, red stone seating blocks at the ends of the piers.
          box(0x875043, x, 0.252, z + 0.978, wide, 0.51, 0.666, 14)
          box(0x804237, x, 0.491, z + 0.978, wide + 0.018, 0.072, 0.702, 14)
          hit(x, z + 0.978, wide, 0.702)
        }
        continue
      }
      box(0xe0dfd9, u, 1.9, z, wide, 3.83, 1.221, tile)
      box(0x7f7d77, u, 0.179, z, wide + 0.097, 0.358, 1.31, metal)
      hit(u, z, wide + 0.11, 1.365)
      for (const h of [0.39, 2.807, 3.4]) box(silver, u, h, z, wide + 0.068, 0.049, 1.26, metal)
      for (const side of [-1, 1]) {
        box(0x414140, u, 1.59, z + side * 0.625, 0.899, 1.575, 0.048, metal)
        signs.sign(
          poster((u > 13 ? 2 : 0) + (side > 0 ? 1 : 0)),
          u,
          1.591,
          z + side * 0.654,
          0.84,
          1.524,
          side < 0 ? Math.PI : 0,
        )
        if (u >= 13) {
          box(0x2b3838, u, 3.099, z + side * 0.625, wide + 0.022, 0.53, 0.05)
          body.sign(
            signArea(u > 20 ? 7 : 13),
            u,
            3.099,
            z + side * 0.654,
            wide,
            0.48,
            side < 0 ? Math.PI : 0,
          )
        }
      }
    }
  }
  // The wayfinding panel hangs in front of the nearer piers. A separate
  // dark crossbeam carries advertisements behind them, as seen from B1.
  const signU = gateCenter + 0.31
  for (const dir of [-1, 1]) {
    const x = signU + dir * 2.34
    body.pot(iron, x, 3.69, -7.63, 0.027, 0.325, 1, metal)
    box(iron, x, 3.593, -7.63, 0.133, 0.052, 0.169, metal)
  }
  // Leave daylight between the wayfinding panel and the lower poster
  // beam when viewed on the last step. Keep 2.36 m below the beam.
  box(0x28282b, signU, 3.241, -7.63, 5.65, 0.68, 0.148)
  signs.sign(panel(2), signU, 3.241, -7.712, 5.571, 0.608, Math.PI)
  signs.sign(guideboard, signU, 3.241, -7.548, 3.269, 0.612)
  const span = gateAxes[1] - gateAxes[0] - 1.395
  box(0x322c2b, gateCenter, 2.739, -5.14, span, 0.756, 0.22)
  signs.sign(panel(7), gateCenter, 2.738, -5.259, span - 0.23, 0.593, Math.PI)
  signs.sign(guideboard, gateCenter, 2.739, -5.018, 3.619, 0.677)
  for (const j of [-1, 0, 1]) {
    box(0xaaa497, gateCenter + (j * span) / 3, 3.364, -5.097, span / 3 - 0.025, 0.501, 0.12, 15)
  }
  // The two northern bays retain their existing door and shutter.
  for (let j = 0; j < 2; j++) {
    const x = [-15.37, -8.26][j]
    box(0x383a3e, x, 1.782, -4, 6.6, 3.698, 4.35)
    hit(x, -4.89, 6.75, 6.26)
    if (j === 1) {
      // Ribbed shutter and a small inset access door.
      box(0xd3d2cd, x, 1.72, -1.76, 6.68, 3.46, 0.21)
      for (let i = 1; i < 36; i++) box(0x91928c, x, i * 0.092, -1.64, 6.64, 0.014, 0.017, metal)
      box(iron, x - 2.42, 1.204, -1.58, 1.33, 2.38, 0.14)
      box(0xa4a6a4, x - 2.42, 1.18, -1.499, 1.19, 2.25, 0.062)
      box(0x323734, x - 2.42, 1.73, -1.455, 0.63, 0.44, 0.042)
      box(silver, x - 2, 1.1, -1.39, 0.085, 0.45, 0.05, metal)
      continue
    }
    box(iron, x, 0.253, -1.7, 6.71, 0.506, 0.29)
    box(0x39434c, x, 1.724, -1.781, 6.59, 2.623, 0.089)
    box(coal, x, 3.238, -1.647, 6.704, 0.817, 0.319)
    for (let i = -3; i <= 3; i++) {
      const a = x + i * 0.94
      box(0x27292c, a + 0.467, 1.656, -1.495, 0.066, 2.664, 0.143, metal)
      box(0xe7dbbf, a, 2.687, -1.641, 0.821, 0.043, 0.078, light)
      box(0x91887d, a, 1.031, -1.594, 0.92, 0.061, 0.097, metal)
      box(0x829799, a, 2.327, -1.708, 0.87, 0.462, 0.055)
      if (i % 2) signs.sign(poster((i + 3) % 4), a, 1.576, -1.63, 0.549, 0.956)
      else
        for (const dx of [-0.309, 0.309])
          box(silver, a + dx, 1.315, -1.543, 0.029, 0.53, 0.085, metal)
    }
    body.sign(signArea(2), x, 3.24, -1.463, 5.49, 0.673)
  }
  body.mount(w, set(body, 'front'), 76)
  const plaza = new Batch(0, w.mobile),
    b = plaza.box.bind(plaza)
  const lift = forecourt(w)
  rotary(w, facadeMaterial(w, rotaryArt()))
  for (const [u, d] of lanterns) {
    post(u, d, 0.214)
    plaza.pot(0x32343b, u, 0.426, d, 0.244, 0.855, 0.72, metal)
    plaza.pot(iron, u, 2.28, d, 0.083, 4.56, 0.742, metal)
    for (const y of [0.84, 1.26, 3.79, 4.26]) plaza.pot(coal, u, y, d, 0.126, 0.069, 0.97, metal)
    plaza.pot(gold, u, 4.711, d, 0.129, 0.585, 1.76, light, 6)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      plaza.rod(
        iron,
        [u + 0.141 * Math.cos(a), 4.408, d + 0.141 * Math.sin(a)],
        [u + 0.246 * Math.cos(a), 5.016, d + 0.246 * Math.sin(a)],
        0.016,
      )
    }
    plaza.pot(coal, u, 5.117, d, 0.292, 0.196, 0.19, metal, 6)
    for (let i = 0; i < 13; i++) {
      const a = i * 0.38,
        b = a + 0.38
      const point = (t: number): [number, number, number] => [
        u + 0.21 + 0.151 * Math.cos(t),
        3.988 + 0.153 * Math.sin(t),
        d,
      ]
      plaza.rod(iron, point(a), point(b), 0.016)
    }
    plaza.rod(iron, [u, 4.22, d], [u + 0.7, 3.797, d], 0.023)
    b(iron, u + 0.35, 3.779, d, 0.844, 0.037, 0.055)
    signs.sign(poster(u > 5 ? 0 : 1), u + 0.419, 3.227, d, 0.621, 1.054)
    signs.sign(poster(u > 5 ? 0 : 1), u + 0.419, 3.227, d - 0.003, 0.621, 1.054, Math.PI)
    b(iron, u + 0.4, 2.68, d, 0.721, 0.039, 0.057, metal)
  }
  for (const [u, d, front, back] of plazaSigns) {
    post(u, d, 0.114)
    plaza.pot(iron, u, 1.563, d, 0.071, 3.146, 1, metal)
    plaza.pot(iron, u, 0.13, d, 0.114, 0.26, 0.85, metal)
    plaza.pot(silver, u, 0.27, d, 0.093, 0.026, 1, metal)
    plaza.pot(silver, u, 2.543, d, 0.113, 0.054, 1, metal)
    b(iron, u, 2.508, d, 0.305, 0.117, 0.132)
    b(iron, u, 2.931, d, 3.05, 0.746, 0.134)
    for (const side of [-1, 1]) {
      b(silver, u, 2.931 + side * 0.342, d, 3.064, 0.039, 0.163, metal)
      b(silver, u + side * 1.487, 2.931, d, 0.04, 0.646, 0.157, metal)
      const face = d + side * 0.077
      plaza.sign(
        signArea(side > 0 ? front : back),
        u,
        2.931,
        face,
        2.88,
        0.558,
        side > 0 ? 0 : Math.PI,
      )
      if (!w.mobile)
        for (const x of [-1.486, 1.486])
          for (const y of [-0.281, 0.281]) b(coal, u + x, 2.931 + y, face, 0.022, 0.022, 0.018)
    }
  }
  set(signs, 'lettering', art)
  set(plaza, 'square')
  winter(w)
  approach(w, m)
  return lift
}

// A single point cloud carries the LED curtains and suspended snowflakes.
// Keep physical spacing in metres and cap their apparent size close up.
function winter(w: World) {
  const xyz: number[] = [],
    rgb: number[] = []
  function dot(x: number, y: number, z: number, white = false) {
    xyz.push(x, y, z)
    if (white) rgb.push(0.89, 0.95, 1)
    else rgb.push(0.052, 0.19, 1)
  }
  for (const [x, d, width] of [
    [-4.65, 1.92, 4.59],
    [10.33, 1.92, 4.64],
    [-0.32, 8.98, 7.58],
    [beds[1][0], beds[1][1] - 1.24, 7.58],
  ]) {
    for (let i = 0; i < width / 0.137; i++) {
      const u = x + i * 0.137 - width / 2
      for (let j = 0; j < 19; j++) {
        dot(
          u + 0.011 * Math.sin(i + j),
          0.31 + j * 0.14 + 0.026 * Math.sin(i * 42 + j * 0.62),
          d,
          (i * 31 + j * 53) % 35 === 0,
        )
      }
    }
    for (let n = 0; n < 4; n++) {
      const ox = x + width * ((n + 0.5) / 4 - 0.5),
        oy = n % 2 ? 1.82 : 2.3
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3
        for (let j = 0; j < 9; j++)
          dot(ox + Math.sin(a) * j * 0.043, oy + Math.cos(a) * j * 0.043, d + 0.038, true)
        for (const side of [-1, 1])
          for (let j = 0; j < 4; j++)
            dot(
              ox + 0.176 * Math.sin(a) + j * 0.038 * Math.sin(a + side * 0.97),
              oy + 0.176 * Math.cos(a) + j * 0.038 * Math.cos(a + side * 0.97),
              d + 0.038,
              true,
            )
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    blending: T.AdditiveBlending,
    uniforms: { intensity: { value: 0 } },
    vertexShader: `varying vec3 shade;
   void main(){
    vec4 pt=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*pt;
    shade=color;gl_PointSize=clamp(109.*projectionMatrix[1].y/max(.5,-pt.z),1.7,25.);
   }`,
    fragmentShader: `varying vec3 shade;uniform float intensity;
   void main(){vec2 q=gl_PointCoord-.5;float r=dot(q,q);
   gl_FragColor=vec4(shade,intensity*(exp(-55.*r)*.57+exp(-456.*r)*1.5));}`,
  })
  const group = new T.Points(g, mat)
  group.name = 'station/december'
  group.position.set(stationAnchor[0], 0.19, stationAnchor[1])
  group.rotation.y = gateYaw
  w.scene.add(group)
  let fresh = true
  w.tick((_, dt) => {
    const target = Number(w.winterView || winterLights(w.season, w.minute))
    const f = mat.uniforms.intensity
    if (fresh) {
      f.value = target
      fresh = false
    }
    f.value += Math.sign(target - f.value) * Math.min(Math.abs(target - f.value), dt * 1.8)
    group.visible = f.value > 0.001
  })
}
function approach(w: World, m: T.Material) {
  const mount = (b: Batch, x: number, z: number, yaw: number, name: string) => {
    const o = b.mesh(m)
    o.name = 'station/' + name
    o.position.set(x, elevation(x, z), z)
    o.rotation.y = yaw
    o.castShadow = true
    w.scene.add(o)
    return o
  }
  // The south extension faces the side street, parallel to the source parcel.
  const side = new Batch(0, w.mobile),
    box = side.box.bind(side)
  for (let i = 0; i < 20; i++) {
    const u = i * 5.59
    box(0xb0ada8, u, 5.19, 0.43, 5.574, 2.88, 0.52, tile)
    box(0x524f4f, u, 3.626, 0.83, 5.598, 0.267, 1.544, metal)
    box(0xeee7db, u, 3.47, 0.96, 5.592, 0.099, 1.265)
    for (const x of [-1.74, 0, 1.74])
      side.pot(0xffe7be, u + x, 3.399, 1.323, 0.113, 0.047, 1, light)
    box(0x524e49, u, 1.691, 0.36, 5.614, 3.436, 0.717, tile)
    box(0xb9b8b2, u - 2.551, 1.792, 0.692, 0.498, 3.584, 0.566, tile)
    if (i % 5 > 2) {
      box(0xa9a8a3, u, 1.641, 0.755, 4.51, 3.434, 0.137, tile)
      for (let j = 0; j < 14; j++) box(iron, u, 2.07 + j * 0.054, 0.85, 2.69, 0.022, 0.05, metal)
    } else {
      box(0x343a43, u, 1.863, 0.779, 4.132, 2.764, 0.062)
      for (const k of [-1, 1]) {
        side.sign(signArea((i + 1) % 3 === 1 ? 8 : 13), u + k * 0.948, 1.831, 0.827, 1.706, 1.742)
        box(0xaea397, u + k * 1.915, 1.887, 0.847, 0.037, 2.706, 0.057, metal)
      }
    }
    for (let k = 0; k < 7; k++)
      box(0x858783, u - 2.76 + k * 0.797, 5.24, 0.723, 0.022, 2.709, 0.073, metal)
    if (i % 5 === 1) side.sign(signArea(5), u, 5.18, 0.817, 5.321, 0.884)
  }
  const yaw = -Math.PI / 2 + 0.041
  mount(side, 98.01, -63.68, yaw, 'annex')
  for (let i = 0; i < 20; i++) {
    const u = i * 5.59
    w.box(98.01 + u * Math.cos(yaw) - 0.416, -63.68 - u * Math.sin(yaw), 5.61, 0.976, yaw)
  }
  // Bands of shops on the western edge of the junction.
  const boards = new Batch(0, w.mobile)
  for (let j = 0; j < 3; j++) {
    const x = j * 6.43
    // Leave street level clear above the new entrance on parcel e809d906.
    boards.box(iron, x, 9.985, -0.46, 6.39, 11.38, 1.16)
    boards.box(0xced5d5, x, 4.43, 0.636, 6.382, 0.448, 1.21, metal)
    if (j === 0) {
      boards.box(iron, x, 2.13, -0.46, 6.39, 4.34, 1.16)
      boards.box(0x32363b, x, 2.28, 0.248, 6.356, 4.454, 0.221)
      boards.box(0xd8c7a5, x, 2.074, 0.387, 5.941, 3.866, 0.093, light)
      for (let k = 0; k < 7; k++)
        boards.box(coal, x - 2.781 + k * 0.916, 2.039, 0.477, 0.073, 4.18, 0.072)
    }
    for (let i = 0; i < 3; i++) {
      boards.box(0x554e4b, x, 6.664 + i * 3.514, 0.316, 6.387, 3.486, 0.433)
      for (const u of [-1.53, 0, 1.53]) {
        boards.box(0x2b3648, x + u, 6.648 + i * 3.514, 0.539, 1.47, 2.587, 0.19)
        boards.box(0xa6aca0, x + u, 7.476 + i * 3.514, 0.64, 1.39, 0.075, 0.031, light)
      }
    }
    if (j !== 1) boards.sign(signArea(j ? 8 : 14), x, 7.977, 0.72, 4.422, 6.572)
    boards.sign(signArea(j === 1 ? 13 : j ? 14 : 8), x, 4.557, 1.262, 5.943, 1.121)
  }
  mount(boards, 42.97, -112.07, 0, 'junction')
  w.box(42.97, -112.09, 6.43, 1.132)
  const lamps = new Batch(0, w.mobile)
  for (const [x, z] of [
    [30, -72.72],
    [40.15, -82.92],
    [79.6, -84.35],
    [66.6, -118.93],
    [74.79, -138.4],
    [34, -94.84],
    [58.27, -99.09],
  ]) {
    w.disc(x, z, 0.164)
    lamps.pot(coal, x, 2.86, z, 0.118, 5.82, 0.638, metal)
    lamps.pot(0xe1dfd8, x, 5.862, z, 0.236, 0.253, 0.915, light)
    lamps.pot(iron, x, 6.08, z, 0.423, 0.241, 0.311, metal)
    lamps.pot(iron, x, 0.465, z, 0.177, 1, 0.864)
    lamps.box(iron, x + 0.487, 4.629, z, 1.093, 0.068, 0.11)
    lamps.sign(signArea(8), x + 0.554, 3.914, z, 0.798, 1.331)
  }
  // The pole on the park side of the arcade is a brown utility mast.
  // Keep the kerb by the pedestrian signal clear of duplicate streetlights.
  const postX = 62.26,
    postZ = -72.6
  w.disc(postX, postZ, 0.18)
  lamps.pot(0x674f46, postX, 5.11, postZ, 0.142, 10.22, 0.72, metal)
  lamps.pot(0x493732, postX, 0.574, postZ, 0.19, 1.17, 0.96)
  for (const y of [1.33, 1.41, 3.73, 5.55, 7.12, 8.26, 9.61]) {
    lamps.pot(0xbbbab2, postX, y, postZ, 0.163, 0.053, 1, metal)
  }
  lamps.box(0x555454, postX - 0.19, 3.7, postZ, 0.29, 0.56, 0.34)
  lamps.box(0x564b43, postX + 0.29, 7.21, postZ, 0.89, 0.078, 0.082)
  lamps.rod(0x67554f, [postX, 7.17, postZ], [postX - 0.46, 9.54, postZ - 0.23], 0.052, metal)
  lamps.box(0x392e2b, postX - 0.45, 9.54, postZ - 0.25, 0.412, 0.192, 0.341, metal, 0, 0.33)
  lamps.box(0xe0d8bf, postX - 0.45, 9.46, postZ - 0.29, 0.34, 0.051, 0.298, light, 0, 0.33)
  mount(lamps, 0, 0, 0, 'lanterns').position.y = 0.19
}
