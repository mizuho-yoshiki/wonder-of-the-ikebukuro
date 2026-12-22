import {stationAnchor} from './west'
import { actor } from './avatar/people'
import * as T from 'three'
import type { World } from './world'
import { Batch, metal, wood, light, tile, print } from './shops/mesh'
import { coffee, counterPoint, hatchAngle, stationAt, atStation, gateYaw, inRoastery } from './west'
import { trading } from './timetable'
import {
  lettering,
  menu,
  mural,
  emblem,
  insert,
  pickup,
  order,
  ticket,
  bag,
  band,
  coffeeArt,
} from './coffeeArt'

const iron = 0x262725,
  walnut = 0x714432,
  oak = 0xbb8050,
  cream = 0xf5e6cb,
  green = 0x185344,
  steel = 0xbbbbb5,
  ember = 0xffdc9c,
  half = Math.PI / 2
function finish(w: World) {
  const m = new T.MeshBasicMaterial({ vertexColors: true, map: coffeeArt() })
  const lit = { value: 1 },
    dusk = { value: 0 }
  w.tick(() => {
    lit.value = w.business.light('cafe')
    dusk.value = w.illumination
  })
  m.customProgramCacheKey = () => 'stationAt/coffee'
  m.onBeforeCompile = (p) => {
    p.uniforms.shopLight = lit
    p.uniforms.sunset = dusk
    p.vertexShader =
      'attribute float surface; varying vec4 room;\n' +
      p.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nroom=vec4(position,surface);',
      )
    p.fragmentShader =
      'uniform float shopLight,sunset; varying vec4 room;\n' +
      p.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec3 a=room.xyz;
    float k=room.w;
    vec3 env=mix(vec3(.43,.417,.39),vec3(.063,.071,.09),sunset);
    float pool=.5+.5*cos((a.x-.71)*2.92)*cos((a.z+4.65)*1.94);
    float shade=.76+.23*pool+.16*smoothstep(.0,1.46,a.y);
    if(abs(k-1.)<.1){
      float grain=a.z*111.+a.y*149.+sin(a.x*4.+a.y*9.)*2.;
      shade*=.937+.062*sin(grain)+.059*sin(a.x*17.+a.y*6.);
    }
    if(abs(k-2.)<.1)shade*=1.23+.37*cos(a.x*11.+a.y*9.);
    if(abs(k-4.)<.1||abs(k-7.)<.1){
      vec2 s=abs(fract(vec2(a.x+a.z,a.y)*vec2(3.6,8.3))-.5);
      shade*=1.-.23*smoothstep(.455,.5,max(s.x,s.y));
    }
    if(abs(k-12.)<.1){
      vec2 s=abs(fract(a.xz/.56)-.5);
      shade*=1.-.23*smoothstep(.478,.5,max(s.x,s.y));
      shade*=.58+.42*smoothstep(.0,.8,abs(a.z+10.38));
      shade*=.59+.41*smoothstep(.0,1.1,abs(a.z+5.06));
      shade*=.59+.41*smoothstep(.0,1.,abs(a.x-1.56));
    }
    if(k>13.5){
      vec2 wall=vec2(a.x+a.z,a.y);
      vec2 grid=wall*vec2(1.38,3.);
      grid.x+=.5*mod(floor(grid.y),2.);
      float grain=fract(sin(dot(floor(wall*145.),vec2(13.79,71.47)))*713.7);
      shade*=.85+.19*grain+.051*cos(wall.y*4.+sin(wall.x*12.));
      if(k<14.5){
        shade*=.95+.095*sin(dot(floor(grid),vec2(4.8,2.1)));
        shade*=1.-.18*step(.489,max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5)));
      }
    }
    vec3 light=mix(env,vec3(1.27,1.146,.986),shopLight);
    if(abs(k-3.)<.1 || abs(k-5.)<.1){
       light=mix(env,vec3(1.28,1.23,1.15),shopLight);
       shade=1.;
    }
    diffuseColor.rgb*=light*shade;
    `,
      )
  }
  return m
}

export function stationCafe(w: World) {
  const { left, right, front, back, door, width } = coffee
  const cx = (left + right) * 0.5,
    cz = (front + back) * 0.5,
    W = right - left,
    D = front - back
  const main = new Batch(0, w.mobile),
    detail = new Batch(0, w.mobile),
    glass = new Batch(0, w.mobile)
  const box = main.box.bind(main),
    part = detail.box.bind(detail)
  let onHatch = false
  const hit = (x: number, z: number, dx: number, dz: number) => {
    const p = onHatch ? counterPoint(x, z) : [x, z]
    w.box(...stationAt(p[0], p[1]), dx, dz, gateYaw + (onHatch ? hatchAngle : 0))
  }
  const mat = finish(w)
  const pane = new T.MeshPhongMaterial({
    transparent: true,
    color: 0xb6dacf,
    opacity: 0.127,
    specular: 0xf0f7f7,
    depthWrite: false,
    shininess: 72,
  })
  function set(b: Batch, m: T.Material, name: string) {
    const o = b.mesh(m)
    o.position.set(stationAnchor[0], 0.19, stationAnchor[1])
    o.rotation.y = gateYaw
    o.name = 'stationAt-coffee/' + name
    w.scene.add(o)
    return o
  }
  // The square faces the pickup window. The glazed return has
  // a real opening, with two moving leaves sliding behind fixed panes.
  hit(cx, front, W, 0.134)
  hit(left, cz, 0.19, D)
  hit(cx, back, W, 0.16)
  box(0x8d806f, cx, 0.006, cz, W, 0.012, D, 12)
  box(0x393631, cx, 3.542, cz, W, 0.192, D)
  box(0xd6bc93, cx, 1.78, back, W, 3.56, 0.13, tile)
  box(0x2a5242, left, 1.81, cz, 0.16, 3.62, D)
  // Square-facing kiosk. The red returns sit forward of the service
  // window. Keep the glass, sill and equipment at different depths.
  const red = 0x843f34,
    stone = 0x403c3b
  const hatch = 7.983
  box(0x433936, 2.31, 1.897, front, 4.44, 3.795, 0.254)
  for (let i = 0; i < 5; i++) box(0x312c2c, 0.106 + i * 0.878, 1.895, front + 0.133, 0.029, 3.77, 0.025)
  box(0xdcd3ba, 3.284, 1.493, front + 0.135, 0.372, 0.244, 0.017)
  for (let j = 0; j < 4; j++)
    part(iron, 3.28, 1.562 - j * 0.043, front + 0.148, 0.32 - j * 0.021, 0.008, 0.013)
  // Transform the whole assembly together, down to the pastry bags, glass and queue rails.
  box(walnut, 4.81, 1.824, -2.385, 0.23, 3.64, 2.78, wood)
  hit(4.81, -2.385, 0.23, 2.78)
  box(0x332e2c, 7.87, 3.567, -2.767, 6.34, 0.114, 1.821)
  box(0x392a24, 5.815, 3.566, -1.612, 2.29, 0.114, 0.676)
  box(walnut, 7.745, 1.695, -5.9, 5.979, 3.379, 0.147, wood)
  main.sign(mural, 7.58, 1.926, -6.048, 3.96, 1.921, -Math.PI)
  const layers = [main, glass, detail]
  const starts = layers.map((layer) => layer.position.length)
  onHatch = true
  for (const x of [4.98, 10.91]) {
    const wide = x < 7 ? 1.172 : 0.525
    box(red, x, 1.861, front - 0.036, wide, 3.741, 0.746, 15)
    box(0x352f2e, x, 0.05, front + 0.013, wide + 0.013, 0.1, 0.681, metal)
    hit(x, front - 0.036, wide, 0.746)
  }
  box(stone, hatch, 3.016, front, 5.221, 1.516, 0.392, 14)
  box(0x534e4f, hatch, 0.486, front - 0.094, 5.202, 0.968, 0.522, 14)
  box(0x292726, hatch, 0.044, front + 0.166, 5.235, 0.089, 0.035, metal)
  for (let j = 0; j < 4; j++) box(0x252323, 6.05 + j * 1.31, 0.48, front + 0.172, 0.014, 0.96, 0.013)
  box(0x978b7b, hatch, 0.897, front + 0.186, 5.153, 0.032, 0.037, metal)
  box(iron, hatch, 0.857, front + 0.172, 5.153, 0.017, 0.014)
  box(0x392a23, hatch, 0.972, front - 0.047, 5.26, 0.108, 0.772, wood)
  box(oak, hatch, 1.031, front - 0.048, 5.272, 0.031, 0.801, wood)
  hit(hatch, front - 0.941, 5.419, 2.629)
  // Folded canvas awning, roller, and short shop name above the left end.
  box(0xc3bbae, hatch, 2.517, front + 0.271, 5.207, 0.107, 0.174, metal)
  box(0xaa9981, hatch, 2.401, front + 0.405, 5.141, 0.074, 0.373, 0, 0, 0.419)
  box(0x9b8f7b, hatch, 2.289, front + 0.564, 5.123, 0.136, 0.037)
  for (const x of [5.423, 10.548]) box(steel, x, 2.457, front + 0.327, 0.041, 0.198, 0.284, metal)
  box(0x241f1d, 6.977, 2.788, front + 0.213, 2.812, 0.37, 0.081)
  main.sign(lettering, 6.977, 2.793, front + 0.256, 2.796, 0.356)
  // Glazed sliding sashes, fixed side lights, brass lower tracks.
  for (const x of [5.599, 6.273, 8.478, 9.14, 10.385])
    box(iron, x, 1.657, front - 0.017, 0.038, 1.233, 0.048, metal)
  for (const y of [1.059, 2.245]) box(0x988555, hatch, y, front - 0.022, 5.101, 0.037, 0.111, metal)
  glass.box(cream, 5.944, 1.655, front - 0.011, 0.682, 1.191, 0.015)
  glass.box(cream, 9.39, 1.655, front - 0.011, 1.936, 1.191, 0.015)
  glass.box(cream, 8.811, 1.655, front + 0.025, 0.653, 1.191, 0.017)
  // The room behind the hatch is separate from the walk-in area.
  box(walnut, 7.745, 1.695, -5.9, 5.979, 3.379, 0.147, wood)
  box(0x24483a, 7.745, 1.608, -5.996, 5.973, 2.749, 0.087)

  for (const x of [4.94, 10.587]) box(walnut, x, 1.66, -4.874, 0.147, 3.35, 2.11, wood)
  box(iron, 8.02, 1.992, -5.761, 4.05, 1.103, 0.151)
  main.sign(menu, 8.02, 1.999, -5.676, 3.939, 1.021)
  box(0x4c2f1f, 7.888, 0.508, -5.52, 4.76, 0.973, 0.554, wood)
  box(steel, 7.888, 1.009, -5.52, 4.822, 0.063, 0.613, metal)
  box(ember, 7.871, 2.687, -5.44, 4.885, 0.032, 0.1, light)
  for (let j = 0; j < 11; j++) {
    const x = 5.83 + j * 0.367
    part(oak, x, 1.174, -5.482, 0.24, 0.253, 0.118)
    detail.sign(bag(j), x, 1.174, -5.41, 0.24, 0.253)
  }
  // The outside photo shows a lit two-tier display behind the left
  // pane and pumps between the till and pickup, all on the angled sill.
  box(0x2e3032, 5.935, 1.379, front - 0.35, 0.61, 0.694, 0.05, metal)
  for (const y of [1.078, 1.39, 1.714]) {
    box(0x393633, 5.935, y, front - 0.196, 0.609, 0.028, 0.338)
    part(ember, 5.935, y - 0.016, front - 0.057, 0.585, 0.011, 0.019, light)
    if (y > 1.4) continue
    for (let i = -1; i <= 1; i++) {
      const x = 5.935 + i * 0.183
      part(cream, x, y + 0.05, front - 0.039, 0.127, 0.06, 0.013, 0, 0, -0.14)
      if (y < 1.2) {
        detail.oval(0xc17d32, x, y + 0.083, front - 0.181, 0.083, 0.067, 0.109)
      } else {
        part(oak, x, y + 0.115, front - 0.158, 0.133, 0.197, 0.086)
        detail.sign(bag(i + 1), x, y + 0.115, front - 0.109, 0.13, 0.193)
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = 7.489 + i * 0.137
    detail.pot(i % 2 ? 0x804329 : 0xb37235, x, 1.186, front - 0.178, 0.053, 0.293, 0.81)
    detail.pot(cream, x, 1.225, front - 0.178, 0.051, 0.113)
    detail.pot(steel, x, 1.389, front - 0.178, 0.017, 0.117, 1, metal)
    part(cream, x, 1.445, front - 0.202, 0.028, 0.02, 0.087)
  }
  for (const x of [6.42, 6.57, 6.72, 8.155, 8.311, 8.48]) {
    const h = x < 7 ? 1 : 0
    for (let j = 0; j < 5 + 5 * h; j++)
      detail.pot(cream, x, 1.121 + j * 0.027, front + 0.073, 0.054, 0.154, 1.15)
  }
  for (let j = 0; j < 4; j++) cup(8.85 + 0.204 * j, 1.043, front - 0.11, true)
  box(0x262a27, 7.133, 1.114, front + 0.082, 0.084, 0.18, 0.09)
  box(iron, 7.133, 1.285, front + 0.098, 0.414, 0.261, 0.067, 0, 0, -0.188)
  part(0xa1c0b8, 7.133, 1.286, front + 0.138, 0.362, 0.226, 0.012, 0, 0, -0.188)
  for (let j = 0; j < 3; j++) {
    const x = 7.555 + j * 0.16
    part(0xb08259, x, 1.174, front + 0.102, 0.132, 0.218, 0.097)
    detail.sign(bag(j), x, 1.174, front + 0.161, 0.132, 0.218)
  }
  box(0x191918, 9.853, 1.249, front - 0.093, 0.494, 0.401, 0.397)
  main.sign(insert, 9.853, 1.268, front + 0.113, 0.359, 0.377)
  // Stainless queue stanchions and the freestanding drink board.
  for (const x of [5.58, 7.112]) {
    main.pot(steel, x, 0.033, -2.19, 0.16, 0.052, 0.697, metal, 12)
    main.pot(steel, x, 0.451, -2.19, 0.027, 0.862, 1, metal)
    main.pot(iron, x, 0.908, -2.19, 0.046, 0.136, 1, metal)
    hit(x, -2.19, 0.254, 0.254)
  }
  box(iron, 6.346, 0.928, -2.19, 1.496, 0.056, 0.016)
  hit(6.346, -2.19, 1.51, 0.072)
  box(iron, 10.024, 0.632, -2.627, 0.821, 1.016, 0.08, 0, -0.193, -0.155)
  main.sign(insert, 10.017, 0.66, -2.57, 0.748, 0.862, -0.193, -0.155)
  for (const x of [9.673, 10.374]) {
    for (const side of [-1, 1])
      main.rod(iron, [x, 1.129, -2.723], [x, 0.018, -2.727 + side * 0.269], 0.023)
  }
  hit(10.01, -2.675, 0.879, 0.693)
  for (const [r, depth, color] of [
    [0.357, 0.355, 0x221f1e],
    [0.339, 0.382, 0x175239],
  ]) {
    main.rod(color, [4.985, 1.885, front + 0.331], [4.985, 1.885, front + depth], r, 0, 32)
  }
  main.add(
    new T.CircleGeometry(1, 36),
    0xffffff,
    [4.985, 1.885, front + 0.385],
    [0.313, 0.313, 1],
    print,
    [0, 0, 0],
    emblem,
  )
  layers.forEach(({ position }, i) => {
    for (let j = starts[i]; j < position.length; j += 3) {
      const [u, d] = counterPoint(position[j], position[j + 2])
      position[j] = u
      position[j + 2] = d
    }
  })
  onHatch = false
  // An entrance on the return keeps the interior explorable. Its layout
  // is an interpretation, as the reference only shows the outside corner.
  box(stone, right, 3.22, cz, 0.242, 0.939, D + 0.2, 14)
  main.sign(lettering, right + 0.131, 3.064, door, 3.205, 0.419, half)
  box(0x806749, right + 0.073, 2.765, cz, 0.15, 0.037, D + 0.19, metal)
  box(red, right, 1.832, -4.908, 0.34, 3.68, 2.46, 15)
  for (const [a, b] of [
    [back, door - width / 2],
    [door + width / 2, -6.11],
  ]) {
    const z = (a + b) * 0.5,
      len = b - a
    hit(right, z, 0.166, len)
    box(iron, right, 0.12, z, 0.146, 0.24, len)
    glass.box(cream, right, 1.475, z, 0.02, 2.49, len)
    for (let i = 0; i <= 3; i++) box(iron, right, 1.447, a + (i * len) / 3, 0.152, 2.76, 0.067, metal)
    for (let j = 0; j < len / 0.22; j++)
      box(0xe7dbc6, right + 0.016, 1.29, a + 0.08 + j * 0.22, 0.008, 0.039, 0.097)
  }
  hit(right, -4.888, 0.38, 2.54)
  box(iron, right, 2.579, door, 0.21, 0.317, width + 0.21)
  main.sign(ticket, right + 0.113, 2.579, door, 1.345, 0.227, half)
  box(0x322d27, right - 0.56, 0.018, door, 1.49, 0.021, 2.1)
  for (let j = -6; j <= 6; j++) part(0x635c49, right - 0.56, 0.032, door + j * 0.142, 1.44, 0.008, 0.013)
  const doors = [-1, 1].map((s) => {
    const b = new Batch(0, w.mobile),
      g = new Batch(0, w.mobile)
    const a = right + 0.138,
      z = door + s * width * 0.25
    for (const side of [-1, 1]) b.box(iron, a, 1.214, z + (side * width) / 4, 0.068, 2.421, 0.042, metal)
    for (const h of [0.089, 2.347]) b.box(iron, a, h, z, 0.068, 0.16, width / 2, metal)
    b.box(green, a, 1.141, z, 0.034, 0.086, width / 2)
    b.sign(band, a + 0.021, 1.141, z, 0.488, 0.081, half)
    g.box(cream, a, 1.215, z, 0.016, 2.176, width / 2)
    return { s, parts: [set(b, mat, 'door' + s), set(g, pane, 'glass' + s)] }
  })
  // Round wall plaques and framed coffee card.
  const disc = new T.CircleGeometry(1, 36)
  const badge = (x: number, y: number, d: number, r: number, yaw: number) => {
    main.add(disc, 0xffffff, [x, y, d], [r, r, 1], print, [0, yaw, 0], emblem)
  }

  badge(right + 0.182, 1.964, -5.051, 0.346, half)
  box(iron, right + 0.27, 0.667, door + 1.73, 0.143, 1.006, 0.873)
  main.sign(insert, right + 0.351, 0.693, door + 1.73, 0.772, 0.817, half)
  box(iron, right + 0.27, 0.12, door + 1.73, 0.436, 0.151, 0.916)
  hit(right + 0.27, door + 1.73, 0.436, 0.916)
  // Service counter with timber fins, return counter and pastry case.
  hit(5.12, -11.827, 9.79, 3.016)
  box(0x4b3025, 4.83, 0.486, -10.91, 8.95, 0.959, 1.034, wood)
  box(0xefe0c0, 4.83, 0.979, -10.91, 9.094, 0.091, 1.164)
  box(0x362c25, 4.83, 0.088, -10.374, 8.96, 0.167, 0.089)
  box(ember, 4.83, 0.893, -10.361, 8.92, 0.029, 0.05, light)
  for (let i = 0; i < 95; i++)
    box([0x966246, 0xa6734d, 0x966343][i % 3], 0.444 + i * 0.093, 0.51, -10.35, 0.068, 0.69, 0.114, wood)
  box(0x294739, 5.47, 1.89, back + 0.105, 10.71, 3.26, 0.121, tile)
  box(walnut, 4.952, 0.52, -12.766, 9.246, 1.018, 0.773, wood)
  box(cream, 4.952, 1.067, -12.766, 9.366, 0.088, 0.844)
  box(iron, 5.42, 2.552, back + 0.31, 5.543, 1.487, 0.174)
  main.sign(menu, 5.42, 2.552, back + 0.403, 5.453, 1.436)
  for (const x of [3.137, 7.74]) {
    box(iron, x, 2.674, -10.661, 1.23, 0.285, 0.053)
    main.sign(x > 6 ? order : pickup, x, 2.674, -10.63, 1.2, 0.252)
    for (const s of [-0.461, 0.461]) main.pot(iron, x + s, 3.122, -10.66, 0.009, 0.64, 1, metal)
  }
  for (const x of [1.518, 9.49]) {
    box(0x593522, x, 1.911, -12.978, 1.83, 2.422, 0.216, wood)
    for (let j = 0; j < 4; j++) {
      const y = 1.184 + j * 0.498
      box(oak, x, y, -12.724, 1.874, 0.053, 0.563, wood)
      box(ember, x, y + 0.03, -12.482, 1.78, 0.016, 0.018, light)
      for (let i = 0; i < 7; i++) {
        const u = x - 0.762 + i * 0.254
        part(0x764a2f, u, y + 0.183, -12.625, 0.205, 0.303, 0.146)
        detail.sign(bag(i + j), u, y + 0.183, -12.548, 0.205, 0.303)
      }
    }
  }
  function cup(x: number, y: number, z: number, cap = false) {
    detail.pot(cream, x, y + 0.068, z, 0.04, 0.136, 1.19)
    detail.pot(green, x, y + 0.071, z, 0.045, 0.035, 1.04)
    detail.pot(cap ? iron : 0x472919, x, y + 0.139, z, 0.049, 0.011, 1.01)
  }
  for (const x of [1.9, 3.38]) {
    box(steel, x, 1.33, -10.958, 1.203, 0.568, 0.533, metal)
    box(iron, x, 1.33, -10.678, 1.116, 0.335, 0.047)
    box(steel, x, 1.411, -10.623, 1.114, 0.107, 0.072, metal)
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 0.195
      part(0x88b899, u, 1.527, -10.677, 0.069, 0.028, 0.032, light)
      detail.pot(cream, u, 1.673, -10.883, 0.068, 0.111, 0.837)
      if (j % 2 === 0) detail.rod(iron, [u, 1.39, -10.551], [u + 0.037, 1.375, -10.34], 0.022)
    }
  }
  for (let j = 0; j < 4; j++) cup(0.64 + j * 0.162, 1.027, -10.567, true)
  for (const x of [4.36, 4.58, 4.8])
    for (let i = 0; i < 12; i++) detail.pot(cream, x, 1.086 + i * 0.022, -10.961, 0.049, 0.13, 1.185)
  box(0x274034, 8.192, 1.172, -10.833, 0.107, 0.39, 0.117)
  box(iron, 8.192, 1.412, -10.821, 0.571, 0.419, 0.104, 0, 0, -0.18)
  part(0x76a991, 8.192, 1.421, -10.754, 0.521, 0.329, 0.018, 0, 0, -0.18)
  box(iron, 8.82, 1.065, -10.53, 0.181, 0.085, 0.206)
  box(0x274238, 6.29, 1.046, -10.796, 2.22, 0.086, 0.813)
  box(cream, 6.29, 1.914, -10.796, 2.232, 0.073, 0.828)
  glass.box(cream, 6.29, 1.477, -10.411, 2.197, 0.828, 0.022)
  for (const x of [5.2, 7.38]) box(steel, x, 1.489, -10.41, 0.033, 0.829, 0.04, metal)
  for (let j = 0; j < 3; j++) {
    const y = 1.097 + j * 0.273
    box(walnut, 6.29, y, -10.787, 2.17, 0.042, 0.747)
    box(ember, 6.29, y + 0.218, -10.473, 2.17, 0.022, 0.03, light)
    for (let i = 0; i < 8; i++) {
      const x = 5.42 + i * 0.247
      part(cream, x, y + 0.042, -10.572, 0.148, 0.058, 0.024)
      if (j === 1) {
        part(cream, x, y + 0.108, -10.793, 0.174, 0.166, 0.209)
        part(0xad6232, x, y + 0.196, -10.793, 0.174, 0.019, 0.208)
      } else {
        detail.oval(
          j ? 0xc58238 : 0x99542c,
          x,
          y + 0.098,
          -10.765,
          0.097,
          0.066,
          0.137,
          0.11,
          0.3,
          0,
          true,
        )
        for (const side of [-1, 1])
          detail.oval(0xdba451, x + side * 0.057, y + 0.115, -10.764, 0.026, 0.046, 0.076, side * 0.19)
      }
    }
  }
  // A counter and banquette behind the kiosk, clear of the return door.
  box(oak, 2.458, 1.017, -4.106, 4.202, 0.082, 0.626, wood)
  hit(4.62, -4.84, 8.59, 1.916)
  for (let i = 0; i < 3; i++) {
    const x = 1.08 + i * 1.184,
      z = -5.017
    box(0x59382a, x, 0.724, z, 0.483, 0.092, 0.423, wood)
    box(green, x, 1.022, z - 0.203, 0.474, 0.307, 0.065)
    for (const s of [-1, 1]) {
      box(iron, x + 0.181 * s, 0.558, z - 0.178, 0.032, 0.988, 0.03, metal)
      box(iron, x + 0.181 * s, 0.366, z + 0.178, 0.031, 0.69, 0.03, metal)
    }
    box(iron, x, 0.29, z, 0.401, 0.02, 0.027)
    if (i % 3 === 0) cup(x, 1.059, -4.109)
  }
  box(oak, 0.678, 0.285, -8.015, 0.947, 0.54, 3.913, wood)
  box(0x244336, 0.29, 0.792, -8.015, 0.238, 0.974, 3.918)
  main.sign(mural, left + 0.093, 2.361, -8.055, 3.905, 1.991, half)
  hit(1.038, -8.05, 1.99, 3.96)
  for (const d of [-9.19, -8.04, -6.86]) {
    main.pot(iron, 1.519, 0.358, d, 0.048, 0.701, 1, metal)
    main.pot(oak, 1.519, 0.727, d, 0.413, 0.057, 1, wood, 18)
    cup(1.49, 0.76, d)
  }
  for (const [x, z] of [
    [10.34, -12.23],
    [0.916, -6.09],
  ]) {
    hit(x, z, 0.741, 0.723)
    main.pot(0x995f42, x, 0.31, z, 0.229, 0.606, 1.29, wood)
    main.pot(0x342e22, x, 0.621, z, 0.278, 0.031, 1)
    for (let j = 0; j < 14; j++) {
      const c = Math.cos(j * 2.4),
        s = Math.sin(j * 2.4),
        h = 0.858 + j * 0.051
      detail.rod(0x395829, [x, 0.61, z], [x + 0.26 * c, h, z + 0.26 * s], 0.012)
      detail.oval(
        j % 2 ? 0x48783d : 0x315b31,
        x + 0.273 * c,
        h,
        z + 0.273 * s,
        0.163,
        0.232,
        0.062,
        -c * 0.997,
        j * 2.4,
      )
    }
  }
  for (let j = 0; j < 38; j++) box(walnut, 0.328 + j * 0.284, 3.381, cz, 0.107, 0.142, D, wood)
  for (const z of [-4.478, -7.301, -10.17]) {
    for (const x of [1.751, 3.77, 5.786, 7.81, 9.93]) {
      if (z === -4.478 && x > 4.64) continue
      const y = z === -4.478 ? 2.232 : 2.616
      main.pot(iron, x, (3.377 + y) / 2, z, 0.013, 3.377 - y)
      main.pot(0x9a603d, x, y, z, 0.211, 0.246, 0.475, metal, 12)
      main.pot(ember, x, y - 0.125, z, 0.203, 0.024, 1, light, 12)
      main.pot(0xf9e6b2, x, y - 0.15, z, 0.076, 0.059, 0.89, light, 8)
    }
  }
  // A short opaque return hides the workroom entrance. The same
  // barista walks behind it at closing and walks out again at opening.
  box(walnut, 0.928, 1.746, -11.396, 1.663, 3.49, 0.136, wood)
  box(oak, 0.931, 2.112, -11.31, 1.208, 1.412, 0.035, wood)
  main.sign(insert, 0.931, 2.112, -11.285, 1.134, 1.215)
  const room = set(main, mat, 'store'),
    dishes = set(detail, mat, 'products'),
    windows = set(glass, pane, 'windows')
  const team = [
    {
      name: 'barista',
      z: -11.984,
      home: 0.58,
      register: 4.26,
      other: 7.98,
      along: 0.58,
      stride: 0,
      pace: 0,
    },
    {
      name: 'hatch',
      z: -4.553,
      home: 5.29,
      register: 7.493,
      other: 8.947,
      along: 5.29,
      stride: 0,
      pace: 0,
    },
  ]
  const workers: ReturnType<typeof actor>[] = []

  let open = 0
  w.tick((t, dt) => {
    const { x, z } = w.walker
    const dist = Math.hypot(x - 117, z + 98)
    room.visible = windows.visible = dist < 90
    dishes.visible = dist < 34
    if (dist < 39 && w.residents && workers.length < team.length) {
      const i = workers.length,
        task = team[i]
      const person = actor(
        w.residents,
        false,
        w.season,
        i ? '#14523e' : '#e5dfd5',
        42 + i,
        i ? 4 : 10,
        undefined,
        true,
      )
      person.root.name = 'stationAt-coffee/' + task.name
      person.root.rotation.y = gateYaw + Math.PI
      task.along = trading('cafe', w.minute) ? task.register : task.home
      workers.push(person)
    }
    for (const [i, person] of workers.entries()) {
      const slot = team[i]
      if (dist > 39) {
        person.root.visible = false
        continue
      }
      person.dress(w.season)
      const working = trading('cafe', w.minute) && w.business.phase('cafe') > 0.04
      const destination = working
        ? Math.sin(t * 0.273 - 2 * i) > 0.3
          ? slot.other
          : slot.register
        : slot.home
      const move =
        Math.sign(destination - slot.along) * Math.min(dt * 1.04, Math.abs(destination - slot.along))
      slot.along += move
      slot.stride += Math.abs(move) * 4.8
      slot.pace +=
        (Math.min(1, Math.abs(move) / Math.max(0.001, dt)) - slot.pace) * (1 - Math.exp(-dt * 11))
      const { root } = person
      root.visible = dist < 36 && slot.along > slot.home + 0.046
      if (!root.visible) continue
      const [xx, zz] = i === 1 ? stationAt(...counterPoint(slot.along, slot.z)) : stationAt(slot.along, slot.z)
      root.position.set(xx, 0.207, zz)
      const angle =
        gateYaw +
        (i === 1 ? hatchAngle : 0) +
        (Math.abs(move) > 0.001 ? -Math.sign(move) * half : Math.PI) -
        root.rotation.y
      root.rotation.y += Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-dt * 10))
      person.pose(
        slot.stride,
        slot.pace,
        0,
        t,
        Math.hypot(x - xx, z - zz),
        false,
        slot.pace < 0.1 ? 2 : 0,
      )
    }
    const [u, d] = atStation(x, z)
    const permitted = trading('cafe', w.minute) || inRoastery(x, z)
    const target = permitted && Math.abs(u - right) < 2.24 && Math.abs(d - door) < 1.71 ? 1 : 0
    open += Math.sign(target - open) * Math.min(Math.abs(target - open), dt * 4.7)
    for (const { s, parts } of doors) {
      for (const part of parts) {
        part.visible = room.visible
        const [xx, zz] = stationAt(0, s * open * (width / 2 + 0.05))
        part.position.set(xx, 0.19, zz)
      }
    }
  })
}
