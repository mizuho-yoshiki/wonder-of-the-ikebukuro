import * as T from 'three'
import { Batch, light, metal } from './mesh.ts'
import { prizeAtlas } from './prizeArt.ts'
import { gameSigns } from './gameSigns.ts'
import { gameInterior } from './gameInterior.ts'
import {
  arcadeFloor,
  cos,
  sin,
  bearing,
  gameDoor,
  gameFixtures,
  insideGame,
  atGameShutter,
  shutterPassable,
  shutterDepth,
  shutterWidth,
  ox,
  oz,
  span,
} from '../nishiike.ts'
import type { World } from '../world'
import { ramp } from '../daylight.ts'

const panel = 8,
  glass = 9,
  vent = 10,
  stone = 0xc0c3c9,
  ink = 0x121521,
  white = 0xeeeef4
// One packed atlas and one opaque draw for the full elevation. Window
// highlights depend on the view angle, and only the arcade circuit closes.
function finish(
  tex: T.Texture,
  night: { value: number },
  power: { value: number },
  screen: { value: number },
  offices: { value: number },
) {
  const m = new T.MeshBasicMaterial({ map: tex, vertexColors: true })
  m.customProgramCacheKey = () => 'nishiike-metal'
  m.onBeforeCompile = (s) => {
    s.uniforms.evening = night
    s.uniforms.supply = power
    s.uniforms.advert = screen
    s.uniforms.offices = offices
    s.vertexShader =
      'attribute float surface; varying vec4 facePos;varying vec3 lookDir;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    facePos=vec4(position,surface);
    lookDir=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;`,
      )
    s.fragmentShader =
      'varying vec4 facePos;varying vec3 lookDir;uniform float evening,supply,advert,offices;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec3 v=facePos.xyz;
    vec3 eye=normalize(lookDir);
    float f=facePos.w;
    float indoor=1.-smoothstep(-.85,.02,v.z);
    float patio=1.-smoothstep(.05,1.42,v.z);
    float game=step(v.y,21.1)*step(abs(v.x+.7),4.22);
    vec3 light=mix(vec3(1.),vec3(.22,.273,.412),evening);
    if(abs(f-8.)<.2){
      vec2 seam=abs(fract(vec2(v.x*.84,v.y*1.19))-.5);
      light*=.99-.245*smoothstep(.48,.503,max(seam.x,seam.y))+.045*sin(35.*v.x+12.*v.y)+.03*cos(v.x*5.);
      light*=.84+.15*smoothstep(0.,1.,fract(v.y*.2985+.74));
    }
    if(abs(f-9.)<.2){
      float slit=pow(max(0.,cos(41.*eye.x+7.*eye.z)),14.);
      float band=smoothstep(.02,.08,fract(v.y*9.));
      light=vec3(1.1,1.38,1.65)*(.8+slit*.4+.42*eye.y)*(.9+band*.1);
      float room=step(.68,fract(sin(dot(floor(v.xy*vec2(.54,.2985)),vec2(117.,83.)))*5467.));
      light=mix(light,vec3(.54,.68,.94)+vec3(5.8,3.1,1.45)*room*band*offices,evening);
    }
    if(abs(f-10.)<.2) light*=.35+.65*smoothstep(.09,.45,fract(v.y*14.));
    if(abs(f-5.)<.2){
      light=vec3(1.+.12*evening);
      if (game>.5) light*=mix(.16,1.18,supply);
      else light*=1.-.62*evening*(1.-offices);
      if (v.y>4.36&&v.y<10.23&&game>.5){
        light*=advert*(.93+.07*sin(v.y*275.));
      }
    }else if(abs(f-3.)<.3) light=vec3(.2+1.1*supply);
    else if(v.y<3.45){
      light*=.75+.24*smoothstep(.02,.78,v.y);
      if(v.z<.1 && abs(v.x+1.25)<4.3){
        light=mix(light,vec3(.26+supply)*(.83+.16*cos(3.8*v.z)),indoor);
      }else light*=.8+.19*(1.-patio);
    }
    if(abs(f-11.)<.2){
      // Amber vinyl tiles, divided into smaller squares. Compute reflected
      // strips on the virtual ceiling in local space as the viewer moves.
      vec2 p=vec2(v.x+1.25,-v.z);
      vec2 macro=floor((p+vec2(.09,.25))/.966);
      vec2 grid=(p+vec2(.09,.25))/.483;
      vec2 dd=max(fwidth(grid),vec2(.001));
      vec2 seam=smoothstep(.493-dd,vec2(.501),abs(fract(grid)-.5));
      float tone=mod(macro.x+macro.y,2.);
      vec3 vinyl=mix(vec3(.821,.153,.031),vec3(.98,.552,.069),tone);
      vinyl*=1.-.21*max(seam.x,seam.y)*(1.-smoothstep(.15,.5,max(dd.x,dd.y)));
      vinyl*=.959+.041*cos(7.4*p.x-3.*p.y);
      light=vec3(1.11,.95,.82)*(.11+.77*supply);
      vec2 dir=vec2(dot(eye.xz,vec2(${cos},${-sin})),dot(eye.xz,vec2(${-sin},${-cos})));
      vec2 hit=p+dir*(2.842/max(.08,-eye.y));
      float strip=1.-smoothstep(.036,.18,abs(abs(hit.x)-1.72));
      float bulb=length(vec2((fract(hit.x/1.84+.5)-.5)*1.84,(fract((hit.y-.726)/1.514+.5)-.5)*1.514));
      float glint=(.22*strip+.31*(1.-smoothstep(.08,.31,bulb)))*(1.-smoothstep(.13,.5,length(fwidth(hit))));
      float side=smoothstep(2.04,2.84,abs(p.x))*smoothstep(.05,1.,p.y);
      float island=length(max(abs(p-vec2(.0,4.03))-vec2(.69,1.39),vec2(.0)));
      float occlusion=(1.-.79*side)*(.4+.6*smoothstep(.0,.53,island))*(1.-.64*smoothstep(7.37,7.94,p.y));
      // Contact is local to the plinth, not a grey band stretched
      // across the shop. Retain the shadow behind the recessed feet.
      vec2 gap=max(abs(p-vec2(3.424*sign(p.x),4.023))-vec2(.484,3.489),vec2(0.));
      occlusion*=.23+.77*smoothstep(.0,.46,length(gap));
      vec2 pad=vec2(abs(p.x)-3.066,abs(mod(p.y-.485,1.77)-.885)-.708);
      occlusion*=.23+.77*smoothstep(.01,.147,length(pad));
      diffuseColor.rgb=(vinyl+glint*vec3(1.,.95,.83)+side*vec3(.18,.143,.15))*occlusion;
      if (p.y<.0){
        vec2 grid=abs(fract(p/vec2(.412,.304))-.5);
        diffuseColor.rgb=vec3(.172,.157,.147)*(1.-.55*smoothstep(.481,.5,max(grid.x,grid.y)))*(.66+.34*smoothstep(.08,.287,-p.y));
      }
    }
    diffuseColor.rgb*=light;
    `,
      )
  }
  return m
}
type Art = ReturnType<typeof gameSigns>

function exterior(b: Batch, a: Art) {
  const box = b.box.bind(b),
    sign = b.sign.bind(b),
    half = span / 2
  box(stone, 0, 17.38, -0.26, span, 28.8, 0.46, panel)
  for (let i = 0; i < 8; i++) {
    const y = 5.86 + 3.35 * i
    box(0x464c57, 0, y + 1.34, -0.005, span, 0.11, 0.22)
    box(0xe8edf1, 0, y - 1.39, 0.054, span, 0.108, 0.22, metal)
    for (const [x, width] of [
      [-9.37, 3.3],
      [-5.99, 2.93],
      [5.25, 2.81],
      [9.19, 3.78],
    ]) {
      if ((x === -5.99 || x === 5.25) && i < 5) {
        box(0xa6aab1, x, y, 0.065, width, 2.63, 0.12, vent)
        box(0xcdcfd2, x, y, 0.164, 1.15, 2.64, 0.102, panel)
        box(0x444654, x, y + 0.1, 0.222, 0.85, 1.54, 0.023, glass)
        box(stone, x, y + 0.12, 0.245, 0.047, 1.51, 0.05)
        box(stone, x, y + 0.18, 0.247, 0.87, 0.04, 0.055)
        box(0xbe1b21, x + 0.13, y + 0.32, 0.25, 0.17, 0.18, 0.026)
      } else {
        box(0x233041, x, y, 0.018, width, 1.98, 0.12, glass)
        for (let j = 0; j < 4; j++)
          box(0xa7acb4, x + (j / 3 - 0.5) * width, y, 0.106, 0.07, 2.13, 0.093, metal)
        for (const v of [-1, 0.63, 1]) box(stone, x, y + v, 0.118, width, 0.055, 0.062, metal)
      }
    }
    if (i >= 5) {
      box(0x26303a, -0.34, y, 0.017, 7.85, 2.01, 0.13, glass)
      for (let j = -2; j <= 2; j++) box(stone, j * 1.56 - 0.36, y, 0.148, 0.062, 2.04, 0.091)
    }
    for (const u of [-11.12, -7.63, -4.4, 3.57, 6.97, 11.13])
      box(stone, u, y, 0.04, 0.14, 3.32, 0.27, panel)
  }
  // Parapet and steel sign supports, above the ninth floor.
  box(0x999fa4, 0, 31.38, -0.18, span, 1.27, 0.48, panel)
  box(0xe4e6eb, 0, 32.01, -0.19, span, 0.14, 0.71)
  for (let i = -10; i <= 10; i += 1.97) {
    box(0x4f535b, i, 33.31, -0.61, 0.082, 3.85, 0.093)
    b.rod(0x485360, [i, 34.97, -0.65], [i, 31.1, -2.68], 0.045)
  }
  function board(index: number, x: number, y: number, w: number, h: number, z = 0.21) {
    box(0x565964, x, y, z, w + 0.112, h + 0.105, 0.126, metal)
    box(0xc9ccd3, x, y, z + 0.061, w + 0.055, h + 0.055, 0.038)
    sign(a.ribbon[index], x, y, z + 0.084, w, h)
  }
  board(0, -4.4, 33.72, 6.28, 3.04, -0.39)
  board(1, 2.12, 33.72, 6.29, 3.04, -0.39)
  board(11, 6.81, 33.72, 2.33, 3.08, -0.39)
  board(2, 9.56, 33.72, 3.03, 3.08, -0.39)
  for (let i = -7.5; i <= 10.8; i += 2.12) {
    b.rod(0x4c5157, [i, 35.1, -0.46], [i, 35.92, 0.49], 0.033)
    box(0x37424e, i, 35.92, 0.49, 0.47, 0.114, 0.217, metal, 0, 0.37)
  }
  for (const [i, x, y, w, h] of [
    [3, -0.48, 22.61, 11.2, 1.66],
    [4, -4.56, 25.97, 6.1, 1.8],
    [5, 2.69, 25.97, 7.1, 1.8],
    [6, -0.56, 29.32, 12.88, 1.82],
  ]) {
    sign(a.ribbon[i], x, y, 0.199, w, h)
    for (let u = x - w / 2; u < x + w / 2; u += 1.55)
      box(0x89919e, u, y, 0.225, 0.049, 2.02, 0.044, metal)
  }
  ;[13, 8, 12, 9, 10, 11, 2, 7].forEach((k, i) =>
    board(k, 9.1, 5.84 + 3.35 * i, 3.92, i === 0 ? 1.22 : 1.97),
  )
  // The black glass stack is proud of the wall, above the arcade entrance.
  box(0x101423, -0.53, 12.46, 0.14, 7.8, 16.78, 0.61)
  for (let j = -2; j <= 2; j++) box(0x222339, -0.53 + 1.51 * j, 12.5, 0.452, 0.021, 16.17, 0.015)
  box(0x390b19, -0.53, 14.96, 0.5, 5.59, 6.99, 0.2)
  sign(a.tall, -0.53, 14.96, 0.608, 5.49, 6.9)
  box(0x090c1b, -0.53, 7.29, 0.55, 7.45, 5.94, 0.284)
  sign(a.screen, -0.53, 7.29, 0.707, 7.13, 5.73)
  for (let i = -3; i <= 3; i++) {
    box(0x31353d, i - 0.51, 19.97, 0.731, 0.05, 0.05, 0.91, metal)
    box(0x1d202c, i - 0.51, 19.97, 1.18, 0.406, 0.16, 0.18, metal, 0, 0.51)
  }
  // Projecting blade signs can be read from both approaches.
  for (const [x, y, h, w, k] of [
    [-10.85, 7.57, 4.52, 1.06, 0],
    [-10.91, 19.14, 8.71, 1.25, 1],
  ]) {
    box(0x0c1954, x, y, 0.77, w, h, 1.05)
    for (const side of [-1, 1])
      sign(a.bank, x + side * (w * 0.5 + 0.008), y, 0.78, 1.04, h, side * Math.PI * 0.5)
    sign(a.bank, x, y, 1.304, w, h)
    for (let j = 0; j < 2 + k; j++)
      box(ink, x, y + h * (j / (1 + k) - 0.5) * 0.85, 0.159, w * 0.6, 0.14, 0.57)
  }
  // Separate shopfronts at street level.
  for (const [x, w, brand] of [
    [-8.34, 5.83, 14],
    [7.13, 8.32, 13],
  ]) {
    box(0x313240, x, 1.87, -0.17, w, 4.33, 0.28)
    for (let j = 0; j < 4; j++) {
      const u = x + ((j - 1.5) * w) / 4
      box(0x273340, u, 1.49, 0.028, w / 4 - 0.046, 2.91, 0.14, glass)
      box(0xc4c7d0, u - w / 8, 1.44, 0.14, 0.081, 3.19, 0.145, metal)
      box(0xaaacac, u, 1.2, 0.115, w / 4, 0.067, 0.08)
      box(0x717988, u, 0.157, 0.09, w / 4, 0.35, 0.15, metal)
      if (j === 1 || j === 2) box(0xf9faf8, u, 1.6, 0.16, 0.46, 0.69, 0.03)
    }
    board(brand, x, 3.29, w - 0.18, 0.682)
    for (const side of [-1, 1]) box(stone, x + side * (w / 2 - 0.11), 1.85, 0.1, 0.23, 4.34, 0.43, panel)
  }
  box(0x282738, 0.87, 3.29, 0.8, 13.24, 0.22, 1.86)
  box(0xe2e0e0, 0.87, 3.055, 0.87, 13.21, 0.211, 1.68)
  box(0x303436, 0.87, 4.26, 0.86, 13.28, 0.079, 1.84, metal)
  box(0xd81628, 0.87, 3.74, 0.83, 13.18, 1.04, 1.81)
  for (const x of [-5.719, 3.463, 7.502]) box(0x4a151d, x, 3.742, 1.749, 0.026, 0.998, 0.019, metal)
  // A row of short uplights under the red tower sign.
  for (const x of [-2.55, -1.22, 0.14, 1.51]) {
    b.rod(0x34343d, [x, 11.386, 0.509], [x, 11.661, 1.3], 0.036, metal, 8)
    box(0x171725, x, 11.627, 1.315, 0.409, 0.19, 0.24, metal, 0, 0.47)
    box(0xffdd98, x, 11.728, 1.28, 0.351, 0.022, 0.177, light, 0, 0.47)
  }
  sign(a.entrance, -1.1, 3.75, 1.744, 9.22, 0.99)
  sign(a.east, 5.537, 3.75, 1.745, 3.97, 0.99)
  for (let j = -5; j < 8; j++) box(0xfffbee, j, 2.936, 1.3, 0.32, 0.037, 0.153, light)
  box(0xd5d4cf, 3.49, 1.47, 0.71, 0.51, 3.05, 0.76)
  board(20, 3.49, 1.88, 0.5, 0.22, 1.033)
  board(23, -5.33, 2.35, 0.59, 0.32, 0.235)
}

export function firstNishiike(w: World) {
  const art = gameSigns(w.mobile)
  const b = new Batch(0, w.mobile)
  const dark = { value: 0 },
    power = { value: 1 }
  const screen = { value: 1 }
  const offices = { value: 1 }
  const mat = finish(art.tex, dark, power, screen, offices)
  const group = new T.Group()
  group.position.set(ox, arcadeFloor, oz)
  group.rotation.y = bearing
  group.name = 'First Nishiike / 1F'
  w.scene.add(group)
  exterior(b, art)
  gameFixtures(w)
  const claw = gameInterior(w, b, { tex: prizeAtlas(w.mobile) }, group)
  group.add(b.mesh(mat))
  const metalDoor = new Batch(0, w.mobile)
  metalDoor.box(0x858993, 0, -1.385, 0, shutterWidth, 2.77, 0.11, vent)
  metalDoor.box(0x30303a, 0, -2.717, 0.045, shutterWidth - 0.01, 0.092, 0.097)
  metalDoor.sign(art.ribbon[20], 0, -1.45, 0.063, 1.14, 0.282)
  const shutter = metalDoor.mesh(mat)
  shutter.name = 'shutter/game'
  group.add(shutter)
  let previous: number | undefined
  w.tick((_, dt) => {
    dark.value = w.illumination
    offices.value = w.offices
    const active = w.business.phase('game')
    // Hold a raised door while a customer clears the thickness of the shutter.
    // Someone outside a locked door must not cause it to reopen.
    const threshold = (previous ?? 1) < shutterPassable && atGameShutter(w.walker.x, w.walker.z)
    const occupied = threshold || insideGame(w.walker.x, w.walker.z) || w.gameOccupied
    screen.value = ramp(active, 0.85, 0.99)
    power.value = Math.max(occupied ? 0.65 : 0, ramp(active, 0.38, 0.86))
    const target = occupied ? 0 : 1 - ramp(active, 0.02, 0.33)
    const from = previous ?? target
    const closed = w.business.comparing
      ? target
      : occupied
        ? 0
        : from + T.MathUtils.clamp(target - from, -dt * 0.56, dt * 0.36)
    if (!w.business.comparing) previous = closed
    w.gameShutter = closed
    shutter.visible = closed > 0.001
    shutter.position.set(gameDoor, 2.77, shutterDepth)
    shutter.scale.y = Math.max(0.001, closed)
    shutter.userData.coverage = closed
    claw(w.gamePlay, power.value, dt)
  })
}
