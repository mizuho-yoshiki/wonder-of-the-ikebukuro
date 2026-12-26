import * as T from 'three'
import type { World } from './world'

const turn = Math.PI * 2
const start = Math.PI * (157.5 / 180)
const flow = new T.Vector3(0, 1, 0)
const at = (angle: number, r: number, y: number) =>
  new T.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r)
const metal = (color: number, roughness = 0.5, metalness = 0.18) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
function art(width: number, height: number, paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = T.RepeatWrapping
  t.anisotropy = 4
  return t
}

// Unrolled section from the pergola drawing. The five fins begin narrow,
// fan out and rise over the stage. The ends overlap beside support R1.
export const logoStations = [9.5 / 24, 16.5 / 24]
export function profile(t: number, i: number) {
  const angle = start + turn * t
  // Sheet 1: the dotted outer edge opens out as it passes the six columns.
  const span = 2.8 + 3.83 * t
  const radius = 17.5 + span * (1 - i / 4)
  const height = 9.23 + 2.76 * t + (1.61 * t - 0.67) * (1 - i / 4)
  return { angle, radius, height }
}
function rail(t: number, i: number, dr = 0, dy = 0) {
  const p = profile(t, i)
  return at(p.angle, p.radius + dr, p.height + dy)
}

// Two-sided ruled sheet. Custom cross sections keep the bowed thin fascias
// straight at the top and give the LED strip its own material and UVs.
function sheet(n: number, sample: (t: number, side: number) => T.Vector3, repeat = 1) {
  const xyz: number[] = [],
    uv: number[] = [],
    index: number[] = []
  for (let j = 0; j <= n; j++) {
    for (let k = 0; k < 2; k++) {
      const v = sample(j / n, k)
      xyz.push(v.x, v.y, v.z)
      uv.push((repeat * j) / n, k)
    }
    const a = j * 2
    if (j) index.push(a - 2, a - 1, a, a, a - 1, a + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function logo(lit: boolean) {
  return art(1024, 160, (c) => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '900 114px Arial, sans-serif'
    const label = 'GLOBAL RING',
      gap = 4
    const lengths = Array.from(label, (letter) => c.measureText(letter).width)
    const width = lengths.reduce((s, v) => s + v) + gap * (label.length - 1)
    const draw = () => {
      let x = (1024 - width) / 2
      lengths.forEach((size, i) => {
        c.fillText(label[i], x + size / 2, 85)
        x += size + gap
      })
    }
    if (lit) {
      c.fillStyle = '#fffce7'
      c.shadowColor = '#fff9d8'
      for (const r of [28, 18, 14, 9, 6, 4]) {
        c.shadowBlur = r
        draw()
      }
    } else {
      c.fillStyle = '#090c0f'
      c.shadowBlur = 4
      c.shadowColor = '#34322cb0'
      c.shadowOffsetY = 4
      draw()
    }
    c.shadowBlur = 0
    c.shadowOffsetY = 0
    c.fillStyle = '#141418'
    draw()
  })
}

function glowMap() {
  return art(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.05, '#fffffde6')
    g.addColorStop(0.18, '#fffffa65')
    g.addColorStop(0.48, '#fff7de22')
    g.addColorStop(1, '#fff7de00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}

// Render all billboards of one hue together. Keep the flare perpendicular to
// the viewing ray even when this scene is used by the wet pavement reflection.
function lights(w: World, count: number, map: T.Texture, color: number) {
  const material = new T.MeshBasicMaterial({
    map,
    color,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `vec4 mvPosition = modelViewMatrix * instanceMatrix[3];
       mvPosition.xy += position.xy * vec2(instanceMatrix[0].x, instanceMatrix[1].y);
       gl_Position = projectionMatrix * mvPosition;`,
    )
  }
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(), material, count)
  mesh.count = 0
  mesh.renderOrder = 2
  w.scene.add(mesh)
  return {
    material,
    put(p: T.Vector3, x: number, y = x) {
      mesh.setMatrixAt(mesh.count++, new T.Matrix4().makeScale(x, y, 1).setPosition(p))
    },
  }
}

export function ring(w: World) {
  const assembly = new T.Group()
  const block = new T.BoxGeometry()
  function put(g: T.BufferGeometry, m: T.Material) {
    const obj = new T.Mesh(g, m)
    assembly.add(obj)
    return obj
  }
  function box(size: [number, number, number], p: T.Vector3, m: T.Material, a = 0) {
    const b = put(block, m)
    b.position.copy(p)
    b.scale.set(...size)
    b.rotation.y = -a
    return b
  }
  function strut(p: T.Vector3, q: T.Vector3, width: number, height: number, m: T.Material) {
    const b = box([p.distanceTo(q), height, width], p.clone().lerp(q, 0.5), m)
    b.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), q.clone().sub(p).normalize())
    return b
  }

  const trim = metal(0x534e4b, 0.46),
    dark = metal(0x28252a, 0.56),
    brace = metal(0x534c47, 0.47)
  const panel = metal(0xeee6d7, 0.39, 0.14)
  panel.side = T.DoubleSide
  panel.map = art(512, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128)
    for (const [t, col] of [
      [0, '#e9e5df'],
      [0.022, '#fff'],
      [0.06, '#f5f2ed'],
      [0.76, '#ebe8e2'],
      [0.95, '#e1ddd7'],
      [1, '#aaa49f'],
    ] as const)
      g.addColorStop(t, col)
    c.fillStyle = g
    c.fillRect(0, 0, 512, 128)
    c.fillStyle = '#69635d55'
    c.fillRect(0, 0, 1, 128)
    c.fillStyle = '#ffffff88'
    c.fillRect(1, 0, 1, 128)
  })
  panel.emissiveMap = art(512, 128, (c) => {
    c.fillStyle = '#68636a'
    c.fillRect(0, 0, 512, 128)
    const g = c.createRadialGradient(256, 154, 4, 256, 154, 180)
    g.addColorStop(0, '#fffbd3')
    g.addColorStop(0.3, '#f4cf9d')
    g.addColorStop(1, '#cfb58500')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 128)
  })
  const strip = new T.MeshBasicMaterial({ color: 0x657180, side: T.DoubleSide })
  const cap = metal(0x857f78)
  cap.side = T.DoubleSide
  const warmed = new T.MeshBasicMaterial({ color: 0xa99681 })
  const halo = glowMap()
  const lamp = lights(w, 24, halo, 0xffe8bd)
  const signTextures = [logo(false), logo(true)]
  const sign = new T.MeshBasicMaterial({
    map: signTextures[0],
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
  })
  panel.emissive.setHex(0xe3bd83)
  const lineColor = new T.Color(0x8bb4f9),
    lampColor = new T.Color(0xfff2ca)
  w.light((night) => {
    sign.map = signTextures[night ? 1 : 0]
  })
  w.tick(() => {
    const dim = w.illumination
    panel.emissiveIntensity = 0.57 * dim
    strip.color.setHex(0x64646a).lerp(lineColor, dim)
    warmed.color.setHex(0xa99681).lerp(lampColor, dim)
    lamp.material.opacity = 0.025 + 0.905 * dim
  })
  for (let i = 0; i < 5; i++) {
    const N = w.mobile ? 156 : 240
    for (const side of [-1, 1]) {
      put(
        sheet(N, (t, k) => rail(t, i, 0.065 * side, (k - 0.5) * 0.95), 24),
        panel,
      )
      put(
        sheet(N, (t, k) => rail(t, i, (k - 0.5) * 0.148, 0.478 * side)),
        cap,
      )
      put(
        sheet(N, (t, k) => rail(t, i, 0.067 * side, -0.482 + 0.048 * k)),
        strip,
      )
    }
    put(
      sheet(N, (t, k) => rail(t, i, (k - 0.5) * 0.076, -0.481)),
      strip,
    )
    for (const t of [0, 1]) {
      const p = profile(t, i)
      box([0.14, 0.95, 0.018], rail(t, i), cap, p.angle)
    }
  }
  // The type is mounted directly onto the bowed outer fascia.
  for (const t of logoStations)
    put(
      sheet(32, (u, k) => rail(t - (u - 0.5) * 0.041, 0, 0.086, 0.92 * (k - 0.5))),
      sign,
    )

  // Intermediate stiffeners and short lamps between each pair of blades.
  for (let j = 0; j < 24; j++) {
    const t = j / 24
    const { angle } = profile(t, 0)
    for (let i = 0; i < 4; i++) {
      const a = rail(t, i, 0, -0.31),
        b = rail(t, i + 1, 0, -0.31)
      strut(a, b, 0.054, 0.13, brace)
      strut(rail(t, i, 0, 0.32), rail(t, i + 1, 0, 0.32), 0.048, 0.067, brace)
      if (j % 4 === 0) {
        strut(rail(t, i, 0, -0.285), rail(t, i + 1, 0, 0.32), 0.045, 0.045, brace)
      }
      if ([5, 6, 7, 13, 14, 15].includes(j)) {
        const center = a.lerp(b, 0.5)
        box([0.24, 0.14, 0.22], center, trim, angle)
        box([0.21, 0.025, 0.18], center.addScaledVector(flow, -0.077), warmed, angle)
        if (i % 2) {
          lamp.put(center.clone().addScaledVector(flow, -0.21), 1.55)
        }
      }
    }
  }
  const plaque = art(768, 256, (c) => {
    c.fillStyle = '#211e1f'
    c.fillRect(0, 0, 768, 256)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#f8f4e6'
    c.font = 'italic 110px Georgia,serif'
    for (let i = 0; i < 6; i++) {
      c.fillText('R', i * 128 + 64, 74)
      c.fillText('' + (i + 1), i * 128 + 64, 182)
    }
  })
  const numbers = new T.MeshBasicMaterial({ map: plaque, side: T.DoubleSide })
  const label = metal(0x958b7e)
  const footing = metal(0x696461, 0.76)
  for (let i = 0; i < 6; i++) {
    const t = i / 6,
      arc = start + t * turn
    const base = at(arc, 18.67, 0)
    w.box(base.x, base.z, 1.32, 1.04, -arc)
    const top = profile(i === 0 ? 1 : t, 4).height - 0.04
    box([1.48, 0.045, 1.16], at(arc, 18.67, 0.022), footing, arc)
    box([1.21, 0.085, 1], at(arc, 18.67, 0.067), trim, arc)
    // Tapered steel webs, inset shadow lines and flanges.
    const v: number[] = [],
      indices: number[] = [],
      uv: number[] = []
    const sections = [
      [0, 1.16, 0.95],
      [3, 0.95, 0.75],
      [5.2, 0.91, 0.62],
      [top, 0.92, 0.63],
    ]
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < 4; k++) {
        const idx = v.length / 3
        for (const level of [j, j + 1])
          for (const edge of [k, (k + 1) % 4]) {
            const [h, d, b] = sections[level]
            const p = at(arc, 18.67 + (edge === 1 || edge === 2 ? 0.5 : -0.5) * d, h).add(
              at(arc + turn / 4, (edge < 2 ? -0.5 : 0.5) * b, 0),
            )
            v.push(p.x, p.y, p.z)
            uv.push(edge === k ? 0 : 1, level === j ? 0 : 1)
          }
        indices.push(idx, idx + 2, idx + 1, idx + 2, idx + 3, idx + 1)
      }
    }
    const post = new T.BufferGeometry()
    post.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    post.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    post.setIndex(indices)
    post.computeVertexNormals()
    put(post, dark)
    for (const dir of [-1, 1]) {
      const near = at(arc, 18.67 + dir * 0.54, 0.88)
      box([0.038, 1.2, 0.63], near, brace, arc)
      box([0.046, 1.15, 0.58], near, dark, arc)
      box([0.052, 0.21, 0.23], at(arc, 18.67 + dir * 0.542, 1.24), label, arc)
      const cross = at(arc + Math.PI / 2, dir, 0)
      // The R numbers and spotlight face along the tangent to each support.
      const board = at(arc, 18.67, 6.88).addScaledVector(cross, 0.42)
      box([0.7, 1.42, 0.22], board, dark, arc)
      const signboard = new T.PlaneGeometry(0.689, 1.373)
      const s = signboard.getAttribute('uv')
      for (let q = 0; q < s.count; q++) s.setX(q, (s.getX(q) + i) / 6)
      const plate = put(signboard, numbers)
      plate.position.copy(board).addScaledVector(cross, 0.118)
      plate.rotation.y = -arc + (dir < 0 ? Math.PI : 0)
      const spot = board.clone().addScaledVector(cross, 0.08).addScaledVector(flow, -1.1)
      const lens = box([0.32, 0.24, 0.47], spot, trim, arc)
      lens.rotateX(0.53 * dir)
      const lightPos = spot.clone().addScaledVector(cross, 0.212).addScaledVector(flow, -0.122)
      box([0.283, 0.207, 0.018], lightPos, warmed, arc).rotateX(0.53 * dir)
      lamp.put(lightPos.clone().addScaledVector(cross, 0.132), 2.24)
    }
    for (const level of i === 0 ? [0, 1] : [t]) {
      strut(rail(level, 0, 0.11, -0.18), rail(level, 4, -0.12, -0.18), 0.29, 0.33, trim)
    }
  }
  w.batch(assembly)
  fountain(w, halo)
}

// Flush granite basin. Surveyed circle dia. 10 m, inner nozzle loop 4.6 m.
// A shallow lip and drainage slots can be walked over.
function fountain(w: World, halo: T.Texture) {
  w.disc(0, 0, 2.48)
  const deck = new T.Group()
  const granite = metal(0x97958e, 0.43, 0.03)
  granite.map = art(512, 512, (c) => {
    c.fillStyle = '#dddcd8'
    c.fillRect(0, 0, 512, 512)
    // Seeded, stippled granite rather than independent noise on reload.
    let seed = 192
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let i = 0; i < 30000; i++) {
      c.fillStyle = i % 3 === 0 ? '#f7f5edaa' : '#38383338'
      c.fillRect(random() * 512, random() * 512, random() * 1.8 + 0.45, random() * 1.75 + 0.65)
    }
    c.translate(256, 256)
    c.lineWidth = 0.79
    c.strokeStyle = '#484846ba'
    for (let i = 0; i < 48; i++) {
      c.rotate(turn / 48)
      c.beginPath()
      c.moveTo(i % 2 === 0 ? 125 : 187, 0)
      c.lineTo(256, 0)
      c.stroke()
    }
    for (const r of [125, 187, 253]) {
      c.beginPath()
      c.arc(0, 0, r, 0, turn)
      c.stroke()
    }
  })
  granite.roughness = 0.3
  granite.emissive.set(0xb4d1f2)
  const drain = metal(0x393b41, 0.45, 0.38),
    rim = metal(0x76757a, 0.3, 0.59)
  const glass = new T.MeshBasicMaterial({ color: 0x9cc3db })
  const ring = (inner: number, outer: number, h: number, m: T.Material) => {
    const patch = new T.Mesh(new T.RingGeometry(inner, outer, w.mobile ? 88 : 128), m)
    patch.rotation.x = -Math.PI / 2
    patch.position.y = h
    deck.add(patch)
  }
  ring(0, 4.99, 0.025, granite)
  ring(4.98, 5.02, 0.026, rim)
  ring(5.01, 5.31, 0.025, drain)
  ring(5.3, 5.34, 0.026, rim)
  ring(2.39, 2.45, 0.026, drain)
  ring(2.63, 2.67, 0.027, rim)
  const grille = metal(0x767570, 0.34, 0.32)
  grille.map = art(64, 64, (c) => {
    c.fillStyle = '#a7a59e'
    c.fillRect(0, 0, 64, 64)
    c.fillStyle = '#161618'
    for (let i = 0; i < 8; i++) {
      c.fillRect(i * 8 + 1, 2, 3.7, 26)
      c.fillRect(i * 8 + 1, 33, 3.7, 27)
    }
  })
  grille.side = T.DoubleSide
  deck.add(
    new T.Mesh(
      sheet(168, (t, k) => at(turn * t, 5.033 + k * 0.24, 0.027), 84),
      grille,
    ),
  )

  const nozzle = new T.CylinderGeometry(0.093, 0.095, 0.012, 12)
  const inset = new T.CylinderGeometry(0.069, 0.07, 0.017, 12)
  const lamp = new T.CylinderGeometry(0.048, 0.05, 0.019, 12)
  const nozzleCount = 40
  for (let i = 0; i < nozzleCount; i++) {
    const p = at((turn * i) / nozzleCount, 2.27, 0.031)
    for (const [shape, m] of [
      [nozzle, rim],
      [inset, drain],
      [lamp, glass],
    ] as const) {
      const obj = new T.Mesh(shape, m)
      obj.position.copy(p)
      deck.add(obj)
    }
  }
  w.batch(deck)

  const time = { value: 0 },
    night = { value: 0 }
  const g = new T.BufferGeometry()
  const perJet = w.mobile ? 128 : 256
  const base = new Float32Array(nozzleCount * perJet * 3)
  const jets = new Float32Array(nozzleCount * perJet * 4)
  let seed = 4326
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < nozzleCount; i++) {
    for (let j = 0; j < perJet; j++) {
      const k = i * perJet + j
      const angle = (turn * i) / nozzleCount
      base.set([Math.cos(angle), angle, Math.sin(angle)], 3 * k)
      jets.set([(j + random()) / perJet, random(), random(), random()], k * 4)
    }
  }
  g.setAttribute('position', new T.BufferAttribute(base, 3))
  g.setAttribute('seed', new T.BufferAttribute(jets, 4))
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 4)
  const spray = new T.Points(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time, night },
      vertexShader: `
      uniform float time;
      uniform float night;
      attribute vec4 seed;
      varying float lightness;
      varying float alpha;
      void main() {
        float phase=position.y;
        float u=fract(seed.x + time * (.59+.04*seed.z));
        float launch=time-u/.61;
        float level=.89+.07*sin(.94*launch+3.*phase)+.04*sin(2.3*launch+5.*phase);
        float h=(2.07+.43*seed.w)*level*4.*u*(1.-u);
        float drift=u*u*(.11+seed.w*.22);
        float radius=2.27+.015*sin(seed.w*6.28)+drift*(seed.z*2.-1.);
        vec2 p=radius*position.xz+drift*vec2(sin(seed.y*6.28),cos(seed.y*6.28));
        p+=.009*vec2(sin(seed.y*14.),cos(seed.w*15.));
        vec4 mv=modelViewMatrix*vec4(p.x,h+.048,p.y,1.);
        gl_Position=projectionMatrix*mv;
        float width=.5+seed.z*.67+.46*u;
        gl_PointSize=clamp(21.*projectionMatrix[1][1]*width/max(.12,-mv.z),1.05,11.);
        lightness=.64+.39*seed.y+.33*smoothstep(.68,1.,h*.48)+.22*night;
        alpha=(.37+.43*seed.z)*(1.-.64*u);
      }`,
      fragmentShader: `
      uniform float night;
      varying float alpha;
      varying float lightness;
      void main(){
        vec2 xy=gl_PointCoord*2.-1.;
        xy.x*=1.32;
        float r=dot(xy,xy);
        if(r>1.)discard;
        vec3 tint=mix(vec3(.62,.77,.87),vec3(.59,.81,1.),night);
        gl_FragColor=vec4(tint*lightness,alpha*(1.-r));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  )
  w.scene.add(spray)
  // Bright unbroken water under the airborne droplets, one instanced mesh.
  const plume = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: { time, night },
    vertexShader: `
     uniform float time;
     varying float gain;
     void main(){
       float a=float(gl_InstanceID)*6.2831853/40.;
       float u=position.y+.5;
       float h=(.90+.07*sin(.94*(time-.5)+3.*a)+.04*sin(2.3*(time-.5)+5.*a))*2.17;
       vec2 radial=vec2(cos(a),sin(a));
       vec2 pt=radial*(2.27+.014*u*sin(time*5.+a*21.))+position.xz*(.033+.046*u);
       pt+=u*u*.033*vec2(sin(u*16.-time*9.+a),cos(u*19.-time*13.+a));
       vec4 v=modelViewMatrix*vec4(pt.x,u*h+.048,pt.y,1.);
       gl_Position=projectionMatrix*v;
       gain=(1.-smoothstep(.64,1.,u))*(.49+.12*sin(a*10.+u*26.-time*21.));
     }`,
    fragmentShader: `
     varying float gain;
     uniform float night;
     void main(){
       gl_FragColor=vec4(mix(vec3(.76,.84,.87),vec3(.88,.98,1.),night),gain);
     }`,
  })
  const streams = new T.InstancedMesh(new T.CylinderGeometry(0.5, 0.5, 1, 5, 11, true), plume, 40)
  streams.frustumCulled = false
  streams.renderOrder = 2
  w.scene.add(streams)
  streams.name = 'fountain/jets'
  spray.name = 'fountain/spray'
  const flow = { value: 0 },
    flood = { value: 0 }
  const basin = new T.Mesh(
    new T.CircleGeometry(4.99, 112),
    new T.ShaderMaterial({
      uniforms: { night, time, flow, flood },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 xz;
      void main(){
        xz=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 xz;
      uniform float time,night,flow,flood;
      void main(){
        float r=length(xz);
        float a=atan(xz.y,xz.x);
        float d=abs(r-2.27);
        float glow=exp(-3.6*d);
        float splash=pow(max(0.,cos(d*49.-time*7.+sin(a*27.+time)+sin(xz.x*21.+time))),4.);
        float spikes=pow(.5+.5*cos(40.*a+.12*sin(time*3.+19.*a)),6.);
        float wave=.34*splash+.66*glow+(.82+.4*splash)*spikes;
        float extent=2.94+2.05*flood; float rim=1.-smoothstep(extent-.14,extent,r);
        float light=wave*exp(-1.7*d);
        vec3 water=mix(vec3(.13,.24,.34),vec3(.016,.04,.09),night);
        vec3 led=mix(vec3(.54,.69,.71),vec3(.51,.75,.98),night);
        vec3 color=water+led*light*(.7+.6*night)+.065*splash;
        gl_FragColor=vec4(color,flow*rim*(.21+.28*flood+.6*min(1.,light)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  )
  basin.position.y = 0.052
  basin.rotation.x = -Math.PI * 0.5
  basin.renderOrder = 1
  spray.renderOrder = 3
  w.scene.add(basin)
  const mist = lights(w, 10, halo, 0xbce3ff)
  for (let i = 0; i < 10; i++) {
    mist.put(at((i * turn) / 10, 2.27, 0.18), 3.4, 2.6)
  }
  const litGlass = new T.Color(0xd8f0ff)
  w.tick((seconds) => {
    night.value = w.illumination
    granite.emissiveIntensity = 0.025 * w.illumination
    glass.color.setHex(0x9cb1bd).lerp(litGlass, w.illumination)
    time.value = seconds
    spray.visible = streams.visible = basin.visible = w.flow > 0
    spray.scale.y = streams.scale.y = w.flow
    flow.value = w.flow
    flood.value = w.flood
    mist.material.opacity = w.flow * (0.07 + 0.22 * w.illumination)
  })
}
