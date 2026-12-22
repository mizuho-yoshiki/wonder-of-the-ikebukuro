import * as T from 'three'
import { angle, hall } from './district.ts'
import { Batch, light, metal, wood } from './shops/mesh.ts'
import { theatreShrub as shrub, finishTheatreBed } from './theatreGarden.ts'
import type { World } from './world.ts'

// Local x is v from the centre of the bay. Positive z faces the garden (-u).
const centre = 37.15,
  yaw = angle + Math.PI / 2,
  width = 8.6
const iron = 0x2c2929,
  steel = 0xb6b2ab

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function letters(c: CanvasRenderingContext2D) {
  c.textAlign = 'center'
  c.fillStyle = '#fffefa'
  c.shadowColor = '#1c1111'
  c.shadowBlur = 8
  c.shadowOffsetY = 5
  c.font = 'bold 94px Georgia, serif'
  ;[...'BELGAUBE'].forEach((ch, i) => c.fillText(ch, 75 + i * 99 + (i >= 4 ? 100 : 0), 121))
  c.font = 'italic bold 45px Georgia, serif'
  c.fillText('Café', 999, 54)
  c.font = 'bold 93px Georgia, serif'
  c.fillText('Brasserie', 1175, 138, 454)
  c.lineWidth = 19
  c.lineCap = 'round'
  c.strokeStyle = '#ee2174'
  c.beginPath()
  c.moveTo(434, 122)
  c.bezierCurveTo(547, 33, 406, 21, 510, 122)
  c.stroke()
}

// Two original layers for the view through the window. The room, furniture
// and light fittings beyond the glass are estimated from street photographs.
function dining(c: CanvasRenderingContext2D) {
  const fill = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const glow = (x: number, y: number, r: number) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, '#fff3ac')
    g.addColorStop(0.37, '#ffb95583')
    g.addColorStop(1, '#ff993300')
    c.fillStyle = g
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  fill(0, 512, 1024, 512, '#462622')
  for (let x = 0; x < 1024; x += 128) {
    fill(x, 514, 125, 510, '#bc8659')
    glow(x + 64, 644, 149)
    fill(x, 512, 5, 512, '#6f4539')
    fill(x, 515, 128, 16, '#ffedb6')
    fill(x, 904, 125, 120, '#683224')
  }
  fill(232, 581, 574, 341, '#2c1e18')
  for (let j = 0; j < 3; j++) {
    const y = 694 + 86 * j
    fill(245, y - 77, 549, 78, '#5e3b2b')
    for (let i = 0; i < 28; i++) {
      const x = 254 + 19 * i,
        h = 32 + Math.sin(i * 21 + j * 4) * 8
      fill(x + 4, y - h - 19, 5, 22, '#24140d')
      fill(x, y - h, 13, h, i % 3 ? '#322116' : '#41412b')
      fill(x + 1, y - h + 2, 2, h - 6, '#c38044')
      fill(x + 2, y - 21, 10, 13, ['#eed8a6', '#b04e2c', '#f8b853'][(i + j) % 3])
    }
    fill(245, y, 549, 4, '#f6bd75')
    fill(245, y + 9, 549, 3, '#ffe8a4')
  }
  for (const x of [242, 432, 607, 778]) fill(x, 595, 11, 298, '#381f19')
  fill(183, 877, 659, 142, '#713824')
  fill(177, 869, 671, 15, '#eab071')
  fill(177, 867, 671, 5, '#fff2b1')
  for (let x = 194; x < 840; x += 11) fill(x, 890, 4, 129, '#48271d')
  for (const x of [104, 325, 699, 920]) {
    fill(x, 512, 3, 214, '#533923')
    glow(x, 726, 107)
    fill(x - 19, 711, 39, 30, '#fff6c6')
    fill(x - 22, 707, 45, 6, '#a16636')
  }
  // Transparent foreground layer above the back wall in the atlas.
  for (const x of [106, 332, 692, 918]) {
    fill(x - 6, 417, 12, 91, '#482a20')
    fill(x - 88, 409, 176, 12, '#a35432')
    fill(x - 88, 406, 176, 4, '#ffdc93')
    for (const i of [-1, 1]) {
      const a = x + 49 * i
      fill(a - 23, 403, 5, 103, '#69351e')
      fill(a + 17, 403, 5, 103, '#69351e')
      fill(a - 24, 392, 48, 36, '#b96a33')
      fill(a - 24, 391, 48, 4, '#ffde9c')
      fill(a - 18, 401, 36, 11, '#7c4128')
      fill(a - 23, 457, 45, 7, '#753b22')
    }
    fill(x - 9, 378, 18, 28, '#a86135')
    glow(x, 375, 39)
    fill(x - 5, 366, 10, 16, '#ffface')
  }
}

function glazing(w: World) {
  const night = { value: 0 }
  w.tick(() => (night.value = w.illumination))
  // Trace the camera ray into a virtual room, keeping the real plane flush
  // against the solid theatre wall even when viewed obliquely from the street.
  const glass = new T.ShaderMaterial({
    uniforms: { room: { value: paint(1024, 1024, dining) }, night },
    vertexShader: `
      varying vec3 ray;
      varying vec2 pane;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        ray=(p.xyz-cameraPosition)*mat3(modelMatrix);
        pane=uv;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: `
      uniform sampler2D room;
      uniform float night;
      varying vec3 ray;
      varying vec2 pane;
      void main(){
        vec2 dir=ray.xy/max(-ray.z,.01)/vec2(8.6,3.9);
        vec2 edge=(step(vec2(0.),dir)-pane)*sign(dir)/max(abs(dir),vec2(.00001));
        edge=mix(vec2(100.),edge,step(vec2(.00001),abs(dir)));
        // Top half carries chair cutouts. Leave a gutter to prevent bleeding.
        const float band=.495, furniture=.502, rear=5.5;
        float depth=min(rear,min(edge.x,edge.y));
        vec2 uv=pane+depth*dir;
        vec3 color=texture2D(room,vec2(uv.x,uv.y*band)).rgb;
        if(depth<rear){
          float strip=smoothstep(.965,.997,uv.y);
          float pool=pow(.5+.5*cos(depth*4.),3.);
          float seam=step(.987,fract(depth*.84));
          color=vec3(.85,.46,.21)*(.44+.47*uv.y+.26*pool-.19*seam);
          if(edge.y<edge.x) color=mix(vec3(.27,.12,.05),vec3(.94,.67,.37),uv.y);
          else if(uv.y>.84 && uv.y<.89) color=vec3(.26,.025,.014);
          if(edge.x<edge.y) color+=vec3(.9,.72,.32)*strip;
        }
        for(int i=0;i<2;i++){
          float d=3.8-2.3*float(i);
          vec2 q=pane+dir*d;
          vec4 chairs=texture2D(room,vec2(q.x,furniture+q.y*band));
          if(d<depth && q.y<.39) color=mix(color,chairs.rgb,chairs.a);
        }
        float glint=pow(.5+.5*cos(normalize(ray).x*28.-ray.y*.3),12.);
        float fresnel=pow(1.-abs(normalize(ray).z),3.);
        vec3 sky=mix(vec3(.21,.31,.36),vec3(.05,.08,.13),night);
        color=mix(color*(.51+.55*night),sky,.12+.39*fresnel+.18*glint);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const text = new T.MeshBasicMaterial({
    map: paint(1440, 176, letters),
    transparent: true,
    depthWrite: false,
  })
  const [x, z] = hall(3.16, centre)
  const pane = new T.Mesh(new T.PlaneGeometry(width, 3.9), glass)
  pane.position.set(x, 1.95, z)
  pane.rotation.y = yaw
  pane.name = 'BELG AUBE / dining room'
  const sign = new T.Mesh(new T.PlaneGeometry(6.6, 0.8), text)
  sign.position.set(-0.12, 1.38, 0.2)
  pane.add(sign)
  w.scene.add(pane)
}

function parasol(b: Batch, x: number, z: number, side: number) {
  const pole = x + side * 1.12,
    fabric = x === 0 ? 0x666561 : 0x34313b
  b.box(iron, pole, 0.14, z, 0.47, 0.1, 0.47)
  b.pot(iron, pole, 1.45, z, 0.036, 2.58, 1, metal)
  b.rod(iron, [pole, 2.72, z], [x, 2.52, z], 0.025)
  b.rod(iron, [pole, 2.25, z], [pole - side * 0.39, 2.64, z], 0.02)
  b.pot(fabric, x, 2.29, z, 1.33, 0.36, 0.045, 0, 8)
  b.pot(iron, x, 2.49, z, 0.052, 0.107, 1, metal, 8)
  b.pot(iron, x, 2.105, z, 1.33, 0.022, 1, 0, 8)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      dx = 1.33 * Math.cos(a),
      dz = 1.33 * Math.sin(a)
    b.rod(iron, [x, 2.49, z], [x + dx, 2.111, z + dz], 0.011)
    b.rod(steel, [x, 2.06, z], [x + dx, 2.09, z + dz], 0.009)
  }
}

function table(b: Batch, x: number, z: number) {
  for (const i of [-1, 1]) {
    const u = x + i * 0.36
    b.pot(iron, u, 0.117, z, 0.19, 0.05)
    b.pot(iron, u, 0.46, z, 0.037, 0.68)
    for (const side of [-1, 1]) {
      const d = z + side * (0.616 + 0.04 * Math.sin(x * 7 + side * i))
      // Raked legs and a curved woven back with a rolled top edge.
      for (const s of [-1, 1]) {
        const leg = u + 0.203 * s
        b.rod(iron, [leg, 0.092, d - side * 0.198], [leg, 0.54, d - side * 0.15], 0.016)
        b.rod(iron, [leg, 0.092, d + side * 0.206], [leg, 0.93, d + side * 0.197], 0.018)
        b.rod(iron, [leg, 0.71, d + side * 0.17], [leg, 0.66, d - side * 0.18], 0.017)
        b.rod(iron, [leg, 0.66, d - side * 0.18], [leg, 0.49, d - side * 0.154], 0.014)
      }
      b.box(0x363233, u, 0.536, d, 0.431, 0.052, 0.426)
      b.box(0x373335, u, 0.797, d + side * 0.22, 0.414, 0.284, 0.033, 0, 0, side * 0.11)
      b.rod(iron, [u - 0.216, 0.933, d + side * 0.235], [u + 0.216, 0.933, d + side * 0.235], 0.024)
      if (!b.mobile)
        for (let j = 0; j < 5; j++)
          b.box(0x544744, u, 0.68 + 0.05 * j, d + side * (0.227 + 0.005 * j), 0.386, 0.008, 0.009)
    }
  }
  b.box(iron, x, 0.778, z, 1.39, 0.045, 0.728)
  for (let j = -2; j <= 2; j++)
    b.box(j % 2 ? 0xb3734b : 0xa2613c, x, 0.813, z + j * 0.15, 1.44, 0.049, 0.145, wood)
  // Frosted votive and two condiment pots.
  b.pot(0xa97940, x, 0.893, z, 0.057, 0.113, 1.12, metal)
  b.pot(0xffce79, x, 0.968, z, 0.053, 0.072, 1, light)
  for (const s of [-1, 1]) {
    b.pot(s < 0 ? 0x6a4432 : 0xe2d6be, x + s * 0.11, 0.876, z, 0.029, 0.084, 0.81)
    b.pot(steel, x + s * 0.11, 0.919, z, 0.022, 0.017, 1, metal)
  }
}

function garden(b: Batch) {
  b.box(0x69623d, 0, 0.043, 4.75, width, 0.086, 2.5)
  b.box(0x8ba24e, 0, 0.089, 4.75, 8.49, 0.017, 2.4)
  for (let j = 0; j < 22; j++) {
    const x = (j - 10.5) * 0.36
    shrub(b, x, 0.309, 3.925, j, 1)
    shrub(b, x, 0.565 + 0.077 * Math.sin(j * 2), 3.99, j, 2)
    shrub(b, x, 0.324, 4.51 + 0.14 * Math.cos(j), j, 4)
    if (j % 3 !== 0) shrub(b, x, 0.296, 5.22, j, 3)
  }
  // Slim, staked saplings frame the opening on either side of the terrace.
  for (const side of [-1, 1]) {
    const x = side * 3.42,
      z = 4.29
    b.rod(0x685341, [x, 0.1, z], [x + 0.08, 3.21, z - 0.1], 0.055)
    for (const sign of [-1, 1])
      b.rod(0xae8b61, [x + sign * 0.42, 0.11, z + 0.14], [x, 1.77, z], 0.032)
    for (let k = 0; k < 10; k++) {
      const a = k * 2.4,
        dx = 0.39 * Math.cos(a),
        dz = 0.48 * Math.sin(a),
        h = 2.06 + 0.174 * k
      b.rod(0x65523f, [x + 0.05, h - 0.73, z - 0.04], [x + dx, h, z + dz], 0.019)
      shrub(b, x + dx, h, z + dz, k, side + 3, 'sapling')
      shrub(b, x + dx * 0.52, h - 0.16, z + dz * 0.53, k + 5, side + 2, 'sapling')
    }
  }
  // Welded wire lawn fence and handrail around the private terrace.
  for (let i = 0; i <= 72; i++) {
    const x = (i - 36) * 0.118,
      r = i % 12 === 0 ? 0.017 : 0.006
    b.box(iron, x, 0.361, 5.94, r * 2, 0.563, r * 2)
  }
  for (let i = 0; i < 6; i++) b.box(iron, 0, 0.15 + i * 0.094, 5.941, 8.51, 0.013, 0.017)
  for (const y of [0.25, 0.97]) {
    b.box(iron, 0, y, 3.45, 8.49, 0.037, 0.037, metal)
    for (const side of [-1, 1]) b.box(iron, 4.228 * side, y, 0.169, 0.037, 0.037, 6.56, metal)
  }
  for (let i = -4; i <= 4; i++) b.pot(iron, i * 1.057, 0.53, 3.45, 0.023, 0.924, 1, metal)
  for (const side of [-1, 1])
    for (let j = 0; j < 5; j++)
      b.pot(iron, 4.228 * side, 0.53, 2.21 - j * 1.29, 0.023, 0.924, 1, metal)
}

export function brasserie(w: World) {
  const b = new Batch(0, w.mobile)
  glazing(w)
  b.box(0x91897c, 0, 4.032, -3.047, width, 0.334, 0.274, metal)
  b.box(iron, 0, 3.878, -2.937, width, 0.042, 0.077)
  b.box(0xffdfa6, 0, 3.857, -2.99, 8.46, 0.018, 0.071, light)
  b.box(0x473e38, 0, 0.143, -3.106, width, 0.19, 0.155)
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.416
    b.box(i % 2 ? 0x74645a : 0x473e38, x, 1.94, -3.114, i % 2 ? 0.069 : 0.034, 3.874, 0.13, metal)
    b.box(steel, x + 0.01, 1.94, -3.043, 0.013, 3.874, 0.012, metal)
    b.box(steel, x, 3.797, -3.03, 0.097, 0.097, 0.057, metal)
    if (i % 2 !== 0) b.box(iron, x, 3.586, -2.994, 0.018, 0.566, 0.022)
  }
  for (const s of [-1, 1]) {
    b.pot(steel, s * 0.114, 1.252, -2.984, 0.021, 0.638, 1, metal)
    for (const y of [1.02, 1.48])
      b.rod(steel, [s * 0.114, y, -3.16], [s * 0.114, y, -2.984], 0.014, metal)
  }
  b.box(0x362928, 0, 0.032, 0.17, width, 0.064, 6.66)
  for (let j = 0; j < 52; j++)
    b.box(
      [0x996342, 0xa26b47, 0x89573e][j % 3],
      (j - 25.5) * 0.165,
      0.076,
      0.17,
      0.157,
      0.03,
      6.66,
      wood,
    )
  for (const side of [-1, 1]) {
    table(b, side * 2.727, 0.57)
    parasol(b, side * 2.727, 0.57, side)
  }
  table(b, 0, -0.247)
  table(b, 0, 2.052)
  parasol(b, 0, 0.89, 1)
  garden(b)
  finishTheatreBed(w, b, 'BELG AUBE / terrace', hall(0, centre), yaw)
  // One continuous footprint behind the fence, including both rail returns.
  w.box(...hall(-1.42, centre), 9.16, width, angle)
}
