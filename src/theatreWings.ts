import * as T from 'three'
import { westSigns } from './theatreWestSigns.ts'
import { westSteps } from './theatreWestFloor.ts'
import { apron } from './theatreEastAccess.ts'
import { eastCycles } from './theatreEastCycles.ts'
import { angle, hall } from './district.ts'
import { eastCovers, sideCovers } from './theatreCourt.ts'
import type { Batch } from './shops/mesh.ts'
import { theatreShrub as shrub } from './theatreGarden.ts'
import type { World } from './world'

type Finishes = Record<
  'stone' | 'bronze' | 'truss' | 'chrome' | 'darkWindow',
  T.MeshStandardMaterial
>

// Metres in the same frame as hall(). Heights and setbacks are reduced from
// c99df6f4 LOD2. Open structures b81b6dfb and 98b7ddab have separate roofs.
export function theatreWings(w: World, frame: T.Group, materials: Finishes, planting: Batch) {
  const { stone, bronze, truss, chrome, darkWindow } = materials
  const stoneJoint = new T.MeshStandardMaterial({ color: 0x868887, roughness: 0.84 })
  const tile = stone.clone()
  tile.map = stone.map!.clone()
  tile.map.wrapS = tile.map.wrapT = T.RepeatWrapping
  tile.map.needsUpdate = true
  const midnight = new T.MeshStandardMaterial({ color: 0x1b2b45, roughness: 0.35, metalness: 0.25 })
  const blue = new T.MeshStandardMaterial({ color: 0x28487b, roughness: 0.28, metalness: 0.27 })
  const roof = new T.MeshStandardMaterial({
    color: 0xa9ccdc,
    roughness: 0.2,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.54,
    depthWrite: false,
  })
  w.light((night, rain) => {
    blue.emissive.set(night ? 0x0c1224 : rain ? 0x10192e : 0x182745)
    roof.color.set(night ? 0x526585 : 0xa9ccdc)
  })
  const cube = new T.BoxGeometry()
  const point = (u: number, y: number, v: number) => new T.Vector3(-u, y, -v)
  function mesh(g: T.BufferGeometry, m: T.Material, u: number, y: number, v: number) {
    const o = new T.Mesh(g, m)
    o.position.copy(point(u, y, v))
    frame.add(o)
    return o
  }
  function box(
    m: T.Material,
    u: number,
    y: number,
    v: number,
    width: number,
    h: number,
    d: number,
  ) {
    const o = mesh(cube, m, u, y, v)
    o.scale.set(width, h, d)
    return o
  }
  const up = new T.Vector3(0, 1, 0)
  function beam(m: T.Material, a: T.Vector3, b: T.Vector3, r: number) {
    const mid = a.clone().lerp(b, 0.5)
    const o = box(m, -mid.x, mid.y, -mid.z, r, a.distanceTo(b), r)
    o.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize())
  }
  function block(u: number, v: number, width: number, depth: number) {
    w.box(...hall(u, v), width, depth, angle)
  }
  // Keep the same ceramic tile pitch on tall fly walls, narrow fins and returns.
  function wall(u0: number, u1: number, v0: number, v1: number, h: number, base = -0.3) {
    const width = u1 - u0,
      d = v1 - v0
    const g = new T.BoxGeometry(width, h - base, d)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      const side = i < 8,
        horizontal = i >= 8 && i < 16
      uv.setXY(
        i,
        (uv.getX(i) * (side ? d : width)) / 5,
        (uv.getY(i) * (horizontal ? d : h - base)) / 5,
      )
    }
    mesh(g, tile, (u0 + u1) / 2, (base + h) / 2, (v0 + v1) / 2)
    if (base <= 0) block((u0 + u1) / 2, (v0 + v1) / 2, width, d)
  }

  // Auditorium between the two side galleries. The faceted silver oriel
  // projects from a much larger blue screen, with two circular outlets above.
  wall(41.5, 42.8, -0.1, 41.5, 31.26)
  wall(42.8, 105.5, -0.5, 42.7, 58.82)
  wall(105.5, 133.75, -5, 49.6, 36.52)
  box(blue, 42.72, 44.96, 21.08, 0.2, 27.4, 43.15)
  for (let j = 1; j < 27; j++) box(midnight, 42.585, 44.96, j * 1.6 - 0.5, 0.073, 27.4, 0.072)
  for (let j = 1; j < 20; j++) box(midnight, 42.58, 31.26 + j * 1.37, 21.08, 0.07, 0.047, 43.15)
  for (const [edge, v] of [
    [41.98, 7.57],
    [41.62, 34.18],
  ]) {
    const a = Math.atan((edge - 39.64) / (v - 20.95))
    const d = Math.hypot(edge - 39.64, v - 20.95)
    const panel = (m: T.Material, y: number, h: number, t: number, b: number) => {
      box(m, (edge + 39.64) / 2 + t, y, (v + 20.95) / 2, b, h, d).rotation.y = a
    }
    panel(stone, 39.34, 16.26, 0.34, 0.68)
    for (let i = 0; i < 3; i++) {
      const y = 34.08 + i * 5.24
      panel(bronze, y, 2.02, -0.02, 0.12)
      panel(darkWindow, y, 1.82, -0.1, 0.08)
      for (let k = 1; k < 6; k++)
        box(
          bronze,
          39.48 + ((edge - 39.64) * k) / 6,
          y,
          20.95 + ((v - 20.95) * k) / 6,
          0.08,
          1.85,
          0.055,
        )
    }
    box(stone, 42.3, 39.37, v, 1.1, 16.16, 0.12)
  }
  for (const v of [19.48, 22.52]) {
    mesh(new T.CylinderGeometry(1.03, 1.03, 2.1, 24), truss, 41.6, 50.48, v).rotation.z =
      Math.PI / 2
    mesh(new T.CircleGeometry(0.89, 24), midnight, 40.52, 50.48, v).rotation.y = Math.PI / 2
    mesh(new T.TorusGeometry(0.98, 0.09, 6, 24), chrome, 40.53, 50.48, v).rotation.y = Math.PI / 2
  }

  // West wall and upper ribbon in the 2011 northwest view. The recessed
  // entrance and glazed marquise follow the public 1F and parking diagrams.
  wall(-4, 12.4, 41.5, 47, 36.83)
  wall(12.4, 25.2, 41.5, 44.72, 36.83)
  wall(12.4, 25.2, 44.72, 47, 36.83, 5.34)
  wall(25.2, 42.4, 41.5, 47, 36.83)
  wall(42.4, 48.2, 41.5, 47.15, 37.07)
  wall(48.2, 57.5, 42.65, 49.1, 62.57)
  wall(57.5, 104.7, 42.68, 49.52, 56.77)
  for (const [u, y, width, h, n, rows] of [
    [18.8, 7.72, 8.16, 4.69, 4, 4],
    [18.8, 15.65, 19.3, 11.1, 10, 8],
    [17.4, 24.2, 21.2, 1.49, 11, 1],
  ]) {
    box(bronze, u, y, 47.12, width + 0.27, h + 0.31, y < 10 ? 0.313 : 0.32)
    box(darkWindow, u, y, 47.29, width, h, 0.09)
    for (let j = 1; j < n; j++)
      box(bronze, u - width / 2 + (width * j) / n, y, 47.38, 0.08, h, 0.13)
    for (let j = 1; j < rows; j++)
      box(truss, u, y - h / 2 + (h * j) / rows, 47.36, width, 0.064, 0.11)
  }
  // Rounded stair bay and paired round lights at street level.
  const bay = new T.Shape()
  bay.moveTo(-30.76, 46.9)
  bay.lineTo(-30.76, 48.72)
  bay.quadraticCurveTo(-30.76, 50, -32.07, 50)
  bay.lineTo(-35.68, 50)
  bay.quadraticCurveTo(-37, 50, -37, 48.72)
  bay.lineTo(-37, 46.9)
  bay.closePath()
  const shell = new T.ExtrudeGeometry(bay, {
    depth: 1,
    bevelEnabled: false,
    curveSegments: 5,
  }).rotateX(-Math.PI / 2)
  const shaft = mesh(shell, stone, 0, 0, 0)
  shaft.scale.y = 30.11
  block(33.88, 48.5, 6.24, 3)
  for (const side of [-1, 1]) {
    box(darkWindow, 33.88 + side * 1.04, 15.34, 50.015, 1.96, 21, 0.12)
    box(truss, 33.88 + side * 1.04, 15.34, 50.09, 0.064, 21, 0.07)
  }
  for (let k = 0; k < 22; k++) box(chrome, 33.88, 4.86 + k, 50.1, 4.18, 0.075, 0.16)
  // Flared foot on the rounded stainless bay.
  for (let i = 0; i < 3; i++) {
    const u = 31.84 + i * 2.04
    box(truss, u, 4.21, 50.35, 2.039, 0.089, 1.63).rotation.x = -0.88
    box(chrome, u - 1.01, 4.23, 50.37, 0.062, 0.093, 1.63).rotation.x = -0.88
  }
  box(bronze, 33.88, 3.57, 50.87, 6.22, 0.094, 0.135)
  box(truss, 33.88, 1.78, 50.44, 6.21, 3.56, 0.89)
  block(33.88, 50.44, 6.21, 0.89)
  // Two large portholes on each side of the vestibule. The upper
  // air grilles are visible on the south (right) side only.
  const porthole = darkWindow.clone()
  porthole.color.setHex(0x202122)
  w.light((night) => {
    porthole.emissive.set(night ? 0x412e1f : 0x0c1018)
  })
  for (const u of [8.54, 10.92, 26.68, 29.06]) {
    mesh(new T.CircleGeometry(0.937, 32), porthole, u, 2.29, 47.035).rotation.y = Math.PI
    mesh(new T.TorusGeometry(0.947, 0.067, 6, 32), bronze, u, 2.29, 47.067).rotation.y = Math.PI
    mesh(new T.TorusGeometry(0.883, 0.023, 4, 32), chrome, u, 2.29, 47.096).rotation.y = Math.PI
    box(bronze, u, 2.29, 47.055, 1.79, 0.052, 0.03)
    if (u < 18) continue
    mesh(new T.CircleGeometry(0.39, 20), bronze, u, 4.86, 47.027).rotation.y = Math.PI
    mesh(new T.TorusGeometry(0.39, 0.032, 4, 20), stoneJoint, u, 4.86, 47.05).rotation.y = Math.PI
    for (let j = -3; j <= 3; j++)
      box(
        stoneJoint,
        u,
        4.86 + j * 0.092,
        47.059,
        2 * Math.sqrt(0.36 ** 2 - (j * 0.092) ** 2),
        0.044,
        0.038,
      )
  }
  // Large staggered joints are visible over the much finer ceramic
  // cladding on the solid returns and at both sides of the west door.
  function coursing(lo: number, hi: number, v: number, levels: number) {
    for (let k = 0; k < levels; k++) {
      const h = 3.36
      box(stoneJoint, (lo + hi) / 2, h * (k + 1), v, hi - lo, 0.027, 0.021)
      for (let u = lo + (k % 2 ? 1.27 : 2.54); u < hi - 0.12; u += 2.54)
        box(stoneJoint, u, h * (k + 0.5), v, 0.025, h - 0.02, 0.019)
    }
    box(stoneJoint, (lo + hi) / 2, 0.165, v, hi - lo, 0.335, 0.095)
  }
  coursing(-4, 12.4, 47.002, 10)
  coursing(25.2, 30.76, 47.002, 8)
  coursing(41.5, 48.58, -4.291, 9)
  coursing(48.6, 57.6, -6.461, 8)
  coursing(57.62, 78.58, -7.063, 8)
  // Floor diagram: the accessible door sits directly under this roof.
  // The other two west doors and their stairs are beyond the walk boundary.
  // Recess is an estimate. The closed leaves stop at the collision surface.
  // The side ramps run along the west wall, leaving a broad, shallow
  // flight in front of the glazed doors. Feet follow the continuous grade.
  {
    const { left, right, edge, run, riser, tread, count } = westSteps
    const landing = riser * count,
      entryWidth = right - left
    box(tile, 18.8, landing / 2, (edge + 46.31) / 2, entryWidth, landing, edge - 46.31)
    for (let i = 0; i < count; i++) {
      const y = (count - i) * riser,
        v = edge + tread * i
      box(stoneJoint, 18.8, y / 2, v + tread / 2, entryWidth, y, tread)
      box(bronze, 18.8, y - 0.031, v + tread + 0.003, entryWidth, 0.061, 0.01)
      planting.box(0xe4e0d1, 18.8, y + 0.003, v + tread - 0.043, entryWidth, 0.006, 0.065)
    }
    for (const side of [-1, 1]) {
      const start = side < 0 ? left : right
      const ramp = new T.BoxGeometry(run, landing, edge - 47)
      const p = ramp.attributes.position
      for (let i = 0; i < p.count; i++) if (p.getX(i) * side < 0) p.setY(i, -landing / 2)
      ramp.computeVertexNormals()
      mesh(ramp, stoneJoint, start + (side * run) / 2, landing / 2, (edge + 47) / 2)
      const sideV = edge - 0.05
      for (let j = 0; j <= 5; j++) {
        const u = start + (side * run * j) / 5
        box(chrome, u, landing * (1 - j / 5) + 0.412, sideV, 0.058, 0.864, 0.057)
      }
      for (const h of [0.67, 0.86]) {
        beam(chrome, point(start, h + landing, sideV), point(start + side * run, h, sideV), 0.056)
        beam(chrome, point(start, h + landing, sideV), point(start, h, edge + tread * count), 0.056)
      }
      box(chrome, start, 0.43, edge + tread * count, 0.06, 0.86, 0.06)
      block(start + (side * run) / 2, sideV, run, 0.09)
      block(start, edge + (tread * count) / 2, 0.09, tread * count + 0.12)
    }
  }
  const westGlass = darkWindow.clone()
  const frontPane = roof.clone()
  frontPane.side = T.FrontSide
  frontPane.opacity = 0.26
  frontPane.color.setHex(0x7599a9)
  const light = new T.MeshBasicMaterial({ color: 0xece3cc })
  w.light((night) => {
    westGlass.emissive.set(night ? 0x986b42 : 0x12212a)
    light.color.set(night ? 0xffe9bf : 0xd7ccb7)
  })
  // Recessed metal-framed doors with darker fanlights up to the roof.
  const westLabel = westSigns(frame, w.mobile)
  const face = 46.64
  for (const u of [13.56, 24.04]) wall(u - 1.16, u + 1.16, 44.72, 47, 5.34)
  // A second line of frames behind the projecting silver doors keeps
  // the vestibule legible as the viewer walks up the side ramp.
  box(bronze, 18.8, 2.84, 44.75, 8.16, 5.3, 0.11)
  box(stoneJoint, 18.8, 0.195, 45.52, 8.16, 0.39, 1.58)
  box(truss, 18.8, 2.93, 45.61, 8.16, 0.106, 1.79)
  for (let i = 0; i < 7; i++) {
    const u = 15.32 + 1.16 * i
    box(i === 0 || i === 6 ? truss : westGlass, u, 1.63, 44.83, 1.05, 2.36, 0.081)
    box(chrome, u, 1.32, 44.88, 1.06, 0.046, 0.066)
    if (i % 2) box(light, u, 2.86, 45.31, 0.95, 0.062, 0.13)
  }
  block(18.8, 46.55, 8.16, 0.27)
  for (let j = 0; j < 8; j++) {
    const u = 15.23 + j * 1.02
    box(frontPane, u, 1.6, 46.58, 0.977, 2.34, 0.021)
    box(darkWindow, u, 4.04, 46.424, 1.01, 2.47, 0.064)
    box(chrome, u, 0.47, face, 0.994, 0.117, 0.05)
    box(truss, u, 2.61, face, 1.004, 0.117, 0.06)
    for (let k = 0; k < 6; k++) box(light, u - 0.4 + k * 0.16, 1.44, face, 0.041, 0.041, 0.012)
    if (j % 2 === 1)
      for (const side of [-1, 1]) {
        const x = u - 0.51 + side * 0.13
        box(chrome, x, 1.47, face + 0.08, 0.035, 0.67, 0.04)
        for (const y of [1.16, 1.79]) box(chrome, x, y, face - 0.06, 0.034, 0.032, 0.29)
      }
    if (j % 2 === 0) box(light, u + 0.51, 4.52, 46.473, 0.83, 0.039, 0.02)
  }
  for (let j = 0; j <= 8; j++) {
    const u = 14.72 + j * 1.02
    box(chrome, u, 1.53, 46.56, 0.081, 2.31, 0.256)
    box(bronze, u, 4.02, 46.53, 0.093, 2.54, 0.212)
  }
  for (const h of [0.4, 2.81, 3.65, 5.23]) box(truss, 18.8, h, 46.592, 8.16, 0.105, 0.16)
  box(chrome, 18.8, 3.03, face, 8.16, 0.355, 0.18)
  westLabel('door', 18.8, 3.04, face + 0.099, 1.38, 0.305)
  westLabel('title', 12.66, 2.24, 47.034, 1.34, 0.33)

  // Red posts, guide and pavement in the two November street views.
  // These are against the side of the flight or inside the planting strip.
  const red = 0xbd1621
  for (const [u, v, height, width, mark] of [
    [24.73, 49.02, 2.57, 0.45, 'bus'],
    [30.17, 50.91, 3.45, 0.76, 'post'],
  ] as const) {
    const h = height - 0.24
    planting.box(red, u, 0.5 * height, v, width, height, 0.13)
    planting.box(0xc2bcb9, u, 0.14, v, width + 0.04, 0.28, 0.164)
    westLabel(mark, u, height - h / 2, v + 0.072, width, h)
    westLabel(mark, u, height - h / 2, v - 0.072, width, h, 0)
    block(u, v, width + 0.04, 0.21)
  }
  const pole = 4.91
  planting.pot(red, pole, 2.2, 55.76, 0.053, 4.4)
  planting.add(
    new T.CylinderGeometry(0.41, 0.41, 0.12, 24),
    red,
    [pole, 4.42, 55.76],
    [1, 1, 1],
    0,
    [0, 0, Math.PI / 2],
  )
  for (const side of [1, -1])
    westLabel('hydrant', pole - 0.063 * side, 4.42, 55.76, 0.81, 0.81, (side * Math.PI) / 2)
  block(pole, 55.76, 0.17, 0.17)
  const umber = 0x4b3b39
  planting.box(umber, 5.94, 1.77, 55.61, 0.118, 3.54, 0.118)
  for (const h of [2.62, 3.31]) planting.box(umber, 5.94, h, 54.75, 0.088, 0.067, 1.71)
  planting.box(umber, 5.94, 2.96, 54.26, 0.169, 0.74, 0.77)
  westLabel('guide', 5.85, 2.96, 54.26, 0.745, 0.711, Math.PI / 2)
  block(5.94, 55.61, 0.18, 0.18)
  planting.box(umber, 1.23, 0.92, 51.72, 0.13, 1.84, 0.98)
  westLabel('info', 1.159, 0.956, 51.72, 0.953, 1.729, Math.PI / 2)
  block(1.23, 51.72, 0.17, 1.02)
  // Slender bronze luminaire with an angled fin by the northwest corner.
  planting.box(0x6b6051, -2.9, 2.42, 50.1, 0.2, 4.84, 0.64)
  block(-2.9, 50.1, 0.22, 0.67)
  for (let j = 0; j < 5; j++) {
    planting.box(0x6b6051, -2.9, 3.88 - j * 0.32, 50.62, 0.22, 0.034, 0.42, 0, 0, 0.21)
    box(light, -2.9, 3.84 - j * 0.32, 50.64, 0.12, 0.017, 0.28).rotation.x = -0.21
  }

  // The straight portion of the ochre guide runs parallel to the two
  // hedge strips. End it at the directory and beyond the playable edge.
  const path = 52.99
  planting.box(0xc4a36c, 17.25, 0.008, path, 32.04, 0.014, 0.345)
  for (let i = 0; i < 4; i++)
    planting.box(0xddbd74, 17.25, 0.018, path + (i - 1.5) * 0.078, 32.04, 0.009, 0.029)
  planting.box(0xe0bd79, 1.23, 0.015, path, 0.55, 0.026, 0.56)
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++)
      planting.pot(0xf0cc80, 1.23 + i * 0.076, 0.031, path + j * 0.076, 0.016, 0.007, 1, 0, 6)

  // The paired hedges are split by the drop-off lane. The through sidewalk
  // at v=52.8..55.3 stays open across the full length of the canopy.
  function hedge(u0: number, u1: number, v: number) {
    const width = u1 - u0,
      count = Math.ceil(width * 2.12)
    planting.box(0x695f56, (u0 + u1) / 2, 0.082, v, width, 0.164, 1.03)
    for (const k of [-1, 1]) {
      planting.box(0xb6b2a5, (u0 + u1) / 2, 0.094, v + k * 0.499, width, 0.188, 0.086)
      for (let i = 0; i < count; i++)
        shrub(
          planting,
          u0 + 0.27 + (i * (width - 0.54)) / (count - 1),
          0.33,
          v + k * 0.174,
          i,
          k + 1,
          'hedge',
        )
    }
    block((u0 + u1) / 2, v, width, 1.08)
  }
  hedge(8.02, 26.9, 56.05)
  hedge(2.2, 11.1, 50.89)
  hedge(25.78, 31.2, 50.89)
  // The centre bed leaves a walk-in gap at either end of the steps.
  hedge(15.54, 22.87, 50.89)
  // Low bed and trunk between the first return and the turn of the stair.
  // Keep the approach between this bed and the foreground sculpture open.
  for (const v of [-8.61, -9.71, -10.81]) hedge(38.71, 41.38, v)
  for (const [u, width] of [
    [6.65, 8.9],
    [28.49, 5.42],
  ]) {
    for (let k = 0; k <= 5; k++)
      box(chrome, u - width / 2 + (k * width) / 5, 0.39, 51.46, 0.057, 0.78, 0.065)
    box(chrome, u, 0.77, 51.46, width, 0.066, 0.065)
  }

  // b81b6dfb: 8 m projection, 12.39 m wall edge and 7.18 m street edge.
  const [north, south, , street] = sideCovers[0]
  const rear = 47
  const pitch = Math.atan2(5.21, street - rear)
  const length = Math.hypot(5.21, street - rear)
  const canopy = roof.clone()
  canopy.depthWrite = true
  canopy.transparent = false
  canopy.opacity = 1
  canopy.color.setHex(0xa9ae99)
  box(
    canopy,
    (north + south) / 2,
    9.785,
    (rear + street) / 2,
    south - north,
    0.092,
    length,
  ).rotation.x = -pitch
  for (const u of [north, south]) {
    const side = new T.Shape()
    side.moveTo(-47, 7.18)
    side.lineTo(-47, 12.39)
    side.lineTo(-55, 7.18)
    side.closePath()
    const glassSide = new T.ShapeGeometry(side).rotateY(-Math.PI / 2)
    mesh(glassSide, roof, u, 0, 0)
    for (let j = 1; j <= 4; j++) {
      const run = 8 - j * 1.6
      box(bronze, u, 7.18 + j * 1.042, 47 + run / 2, 0.071, 0.073, run)
    }
  }
  // Silver space frame with a lower grid offset by half a panel.
  // Every lower node connects to all four corners of the grid above.
  const railPitch = (south - north) / 8
  for (let k = 0; k <= 8; k++) {
    const u = north + railPitch * k
    box(bronze, u, 9.785, 51, 0.084, 0.144, length).rotation.x = -pitch
    box(bronze, 18.8, 12.39 - (5.21 * k) / 8, 47 + k, 12.9, 0.134, 0.088)
    box(truss, u, 7.18, 51, 0.069, 0.08, 8.04)
    if (k % 2 === 0) {
      for (let j = 0; j < 5; j++) {
        const v = 47 + j * 1.6
        beam(truss, point(u, 7.18, v), point(u, 12.39 - 1.042 * j, v), 0.06)
        beam(truss, point(u, 7.18, v + 1.6), point(u, 12.39 - 1.042 * j, v), 0.062)
      }
    }
  }
  for (let j = 0; j <= 5; j++) {
    const v = 47 + j * 1.6
    box(bronze, 18.8, 7.18, v, 12.89, 0.11, 0.098)
    if (j === 5) break
    box(chrome, 18.8, 5.91, v + 0.8, 11.2, 0.064, 0.064)
    for (let i = 0; i < 8; i++) {
      const u = north + (i + 0.5) * railPitch
      if (!j) box(chrome, u, 5.91, 51, 0.057, 0.059, 6.4)
      for (const du of [-0.5, 0.5])
        for (const dv of [0, 1])
          beam(
            chrome,
            point(u, 5.91, v + 0.8),
            point(u + du * railPitch, 7.18, v + dv * 1.6),
            0.063,
          )
      if (!w.mobile) mesh(new T.IcosahedronGeometry(0.109, 1), truss, u, 5.91, v + 0.8)
    }
  }

  // A second open terrace, 9de1668d, is visible beyond the west limit.
  // The end of the avenue must remain visible under its leading edge.
  box(stone, 45.84, 5.33, 52.87, 7.02, 0.76, 11.44)
  box(stone, 54.21, 5.37, 56.07, 9.72, 0.68, 5.12)
  box(stone, 53.36, 5.32, 51.34, 8.02, 0.72, 4.35)
  box(bronze, 45.84, 4.9, 52.87, 7.08, 0.124, 11.51)
  for (const u of [43.04, 48.51]) {
    mesh(new T.CylinderGeometry(0.44, 0.46, 5.32, 12), stone, u, 2.32, 56.84)
  }
  rail(42.45, 47.29, 42.45, 58.4, 5.71)
  rail(42.48, 58.43, 59.02, 58.43, 5.71)
  box(roof, 42.48, 6.24, 52.82, 0.033, 0.93, 11.08)
  box(roof, 50.77, 6.24, 58.44, 16.38, 0.93, 0.033)
  const rearHood = new T.Shape()
  rearHood.moveTo(-47.13, 15.38)
  rearHood.lineTo(-50.49, 15.38)
  rearHood.lineTo(-47.13, 18.84)
  rearHood.closePath()
  projection(rearHood, chrome, 43.1, 4.27)
  // The dark galleries continue south from the terrace.
  for (const y of [12.94, 20.11, 27.36]) {
    box(bronze, 72.62, y, 51, 30.16, 0.62, 3.58)
    box(midnight, 72.62, y + 1.71, 49.58, 30.12, 3.13, 0.16)
    rail(57.61, 52.73, 87.66, 52.73, y + 0.27)
  }
  // Eastern return and galleries. The high canopy and the bay above it
  // are separate structures. Keep the pavement beneath the slab open.
  wall(41.5, 48.6, -4.29, -0.1, 31.27)
  wall(43.76, 48.65, -4.23, -0.36, 47.29, 31.2)
  wall(48.6, 57.62, -6.46, 0.15, 62.47)
  wall(57.62, 82.08, -7.06, 0.15, 56.77)
  wall(82.08, 105.5, -6.32, 0.24, 62.46)

  // Recessed grille and short dark fence at the foot of the tile wall.
  box(bronze, 41.464, 0.72, -3.08, 0.09, 1.12, 1.58)
  for (let j = 0; j < 11; j++) box(truss, 41.39, 0.25 + j * 0.088, -3.08, 0.093, 0.033, 1.47)
  for (let k = 0; k <= 20; k++) box(bronze, 41.21, 0.514, -3.08 - 0.131 * k, 0.035, 1.03, 0.032)
  box(bronze, 41.21, 1.025, -4.39, 0.052, 0.052, 2.72)
  block(41.21, -4.39, 0.074, 2.72)
  // Shadowed panels and slatted returns below the landing. These are
  // closed service fronts; no access to the interiors or upper deck.
  for (const [u, v, width] of [[52.81, -6.46, 5.2]]) {
    block(u, v - 0.092, width, 0.208)
    box(bronze, u, 1.75, v - 0.04, width, 3.7, 0.124)
    for (let j = 0; j < 25; j++)
      box(truss, u, 0.079 + j * 0.138, v - 0.123, width - 0.17, 0.051, 0.103)
    for (const offset of [-0.5, 0, 0.5])
      box(chrome, u + offset * width, 1.77, v - 0.141, 0.055, 3.75, 0.112)
  }
  // A triangular metal hood on the east wall and projecting steel
  // galleries with circular cutouts in their suspension brackets.
  function projection(section: T.Shape, mat: T.Material, u: number, length: number) {
    const g = new T.ExtrudeGeometry(section, {
      depth: length,
      bevelEnabled: false,
      curveSegments: 9,
    })
    mesh(g.rotateY(-Math.PI / 2), mat, u, 0, 0)
  }
  const hood = new T.Shape()
  hood.moveTo(4.26, 12.27)
  hood.lineTo(8.4, 12.27)
  hood.lineTo(4.26, 17.75)
  hood.closePath()
  projection(hood, chrome, 43.84, 4.02)
  for (let k = 0; k < 7; k++) {
    const depth = 4.14 * (1 - k / 7)
    box(truss, 45.85, 12.28 + (5.48 * k) / 7, -4.26 - depth / 2, 4.054, 0.056, depth)
  }
  box(darkWindow, 45.86, 9.29, -4.34, 3.58, 5.57, 0.13)
  for (let j = 0; j < 3; j++) box(truss, 44.1 + 1.76 * j, 9.29, -4.47, 0.095, 5.64, 0.17)
  const bracket = new T.Shape()
  bracket.moveTo(7, 27.75)
  bracket.lineTo(11.44, 27.75)
  bracket.lineTo(11.44, 28.14)
  bracket.lineTo(7, 32.76)
  bracket.closePath()
  const hole = new T.Path()
  hole.absarc(8.44, 29.21, 1.077, 0, 2 * Math.PI, true)
  bracket.holes.push(hole)
  for (let j = 0; j <= 6; j++) {
    const u = 57.79 + j * 3.44
    projection(bracket, bronze, u, 0.164)
    box(bronze, u + 0.082, 20.26, -11.25, 0.112, 15.8, 0.135)
  }
  for (const y of [6.15, 13.39, 20.52]) {
    box(midnight, 68.11, y + 2.11, -7.114, 20.6, 4.24, 0.16)
    for (let j = 1; j < 14; j++) box(truss, 57.62 + j * 1.5, y + 2.06, -7.25, 0.074, 4.25, 0.132)
    box(bronze, 68.11, y, -9.03, 20.98, 0.61, 4.08)
    box(chrome, 68.11, y - 0.28, -9.08, 21.08, 0.072, 4.12)
    box(chrome, 68.11, y + 1.35, -11.02, 20.96, 0.121, 0.126)
    box(roof, 68.11, y + 0.8, -11.04, 20.92, 0.97, 0.023)
    for (let j = 0; j <= 16; j++)
      box(chrome, 57.67 + j * 1.305, y + 0.7, -11.048, 0.061, 1.31, 0.092)
    for (const u of [57.68, 78.52]) {
      box(chrome, u, y + 1.35, -9.1, 0.126, 0.121, 4.01)
      box(roof, u, y + 0.8, -9.05, 0.027, 0.97, 3.9)
      for (let k = 0; k < 3; k++) box(chrome, u, y + 0.69, -7.2 - k * 1.26, 0.087, 1.35, 0.074)
    }
  }
  wall(78.6, 82.08, -8.74, -7.05, 29.07)

  // 98b7ddab. The upper run is street-side, the lower run faces the wall.
  // East-side references, Dec 2019 and Nov 2025, show a level forecourt
  // between the round columns and the porthole doors, above the footway.
  const concrete = new T.MeshStandardMaterial({ color: 0xa19d96, roughness: 0.85 })
  const lamp = new T.MeshBasicMaterial({ color: 0xbcb7a7 })
  w.light((night) => lamp.color.set(night ? 0xffe4ae : 0xbcb7a7))
  const fixture = new T.CylinderGeometry(0.127, 0.127, 0.034, 12)
  const lens = new T.CylinderGeometry(0.102, 0.102, 0.033, 12)
  function downlight(u: number, y: number, v: number) {
    mesh(fixture, chrome, u, y, v)
    mesh(lens, lamp, u, y - 0.011, v)
  }
  function slab(u0: number, u1: number, v0: number, v1: number, y: number) {
    const width = u1 - u0,
      depth = v1 - v0,
      u = (u0 + u1) / 2,
      v = (v0 + v1) / 2
    box(concrete, u, y - 0.31, v, width, 0.62, depth)
    box(truss, u, y - 0.602, v, width - 0.062, 0.109, depth - 0.062)
    const nx = Math.ceil(width / 1.27),
      nz = Math.ceil(depth / 1.43)
    for (let i = 1; i < nx; i++)
      box(bronze, u0 + (width * i) / nx, y - 0.66, v, 0.018, 0.012, depth - 0.08)
    for (let i = 1; i < nz; i++)
      box(bronze, u, y - 0.66, v0 + (depth * i) / nz, width - 0.08, 0.012, 0.018)
    for (let i = 1; i < nx; i += 2) {
      for (let j = 0; j < nz; j += 3)
        downlight(u0 + (width * (i + 0.5)) / nx, y - 0.667, v0 + (depth * (j + 0.5)) / nz)
    }
    // Concrete expansion joints run up the street-facing fascia.
    for (let i = 1; i < width / 1.8; i++)
      box(stoneJoint, u0 + i * 1.8, y - 0.18, v0, 0.017, 0.85, 0.02)
  }
  function rail(start: number, v: number, end: number, t: number, y: number, h = y) {
    const n = Math.ceil(Math.hypot(end - start, t - v) / 1.65)
    for (let j = 0; j <= n; j++) {
      const f = j / n
      box(
        chrome,
        start + (end - start) * f,
        y + (h - y) * f + 0.46,
        v + (t - v) * f,
        0.069,
        1.16,
        0.071,
      )
    }
    for (const offset of [0.13, 0.92, 1.05])
      beam(
        chrome,
        point(start, y + offset, v),
        point(end, h + offset, t),
        offset === 1.05 ? 0.114 : 0.074,
      )
  }
  {
    const deck = 6.53,
      landing = 3.62,
      turn = 35.85
    const [main, link, stair] = eastCovers
    slab(...main, deck)
    slab(...link, deck)
    slab(stair[0], turn, stair[2], stair[3], landing)
    for (const [a, v, b, z, y] of [
      [42.48, -13.91, 42.48, -4.3, deck],
      [42.5, -18.28, 48.83, -18.28, deck],
      [48.83, -18.28, 48.83, -10.95, deck],
      [48.96, -10.95, 57.51, -10.95, deck],
      [33.1, -18.52, 33.1, -13.98, landing],
      [33.12, -18.52, turn, -18.52, landing],
      [33.12, -13.98, turn, -13.98, landing],
    ]) {
      rail(a, v, b, z, y)
      const width = Math.abs(a - b),
        length = Math.abs(v - z)
      box(roof, (a + b) / 2, y + 0.575, (v + z) / 2, width || 0.021, 0.637, length || 0.021)
      box(concrete, (a + b) / 2, y + 0.117, (v + z) / 2, width || 0.178, 0.244, length || 0.178)
    }
    const run = stair[1] - turn
    for (const [v, h, count] of [
      [-17.42, deck, 19],
      [-15.08, apron.level, 20],
    ]) {
      const rise = h - landing,
        pitch = -Math.atan2(rise, run)
      function slope(mat: T.Material, offset: number, z: number, height: number, depth: number) {
        box(
          mat,
          turn + run / 2,
          landing + rise / 2 + offset,
          z,
          Math.hypot(run, rise),
          height,
          depth,
        ).rotation.z = pitch
      }
      slope(truss, -0.393, v, 0.32, 2.33)
      for (let j = 0; j < count; j++) {
        const y = landing + (rise * (j + (rise > 0 ? 1 : 0))) / count
        const x = turn + (run * (j + 0.5)) / count
        box(stoneJoint, x, y - 0.186, v, run / count, 0.372, 2.33)
        box(
          bronze,
          x - (Math.sign(rise) * (run / count - 0.046)) / 2,
          y - 0.011,
          v,
          0.052,
          0.033,
          2.25,
        )
        if (j % 4 === 0) {
          const low = landing + (rise * (j + 0.5)) / count - 0.58
          const seam = box(bronze, x, low + 0.011, v, 0.022, 0.038, 2.31)
          seam.rotation.z = pitch
          if (j % 8 === 0) downlight(x, low - 0.014, v)
        }
      }
      for (const a of [v - 1.094, v + 1.094]) {
        rail(turn, a, stair[1], a, landing, h)
        slope(concrete, -0.162, a, 0.743, 0.172)
        slope(roof, 0.584, a, 0.615, 0.021)
      }
    }
    // The first run lands flush on the plinth. The intervening gap in the
    // guardrails faces the landing; upper-storey traversal is out of scope.
    block(40.12, -15.08, 4.64, 2.4)
    const joint = apron.north - stair[1]
    box(stoneJoint, stair[1] + joint / 2, apron.level / 2, -15.08, joint, apron.level, 2.34)
    block(stair[1] + joint / 2, -15.08, joint, 2.34)
    // Round concrete piers, with the casting rings visible from the street.
    for (const [u, v, r] of [
      [33.74, -17.85, 0.31],
      [33.74, -14.74, 0.31],
      [43.08, -17.37, 0.358],
      [48.03, -17.37, 0.358],
      [48.15, -10.26, 0.32],
      [56.92, -10.17, 0.32],
    ]) {
      const top = (u < turn ? landing : deck) - 0.64
      mesh(new T.CylinderGeometry(r, r, top + 0.35, 18), concrete, u, (top - 0.35) / 2, v)
      for (let y = 1.92; y < top; y += 1.68)
        mesh(new T.CylinderGeometry(r + 0.006, r + 0.006, 0.027, 18), stoneJoint, u, y, v)
      mesh(new T.CylinderGeometry(r + 0.041, r + 0.041, 0.101, 18), bronze, u, top - 0.047, v)
      w.disc(...hall(u, v), r)
    }

    // Four shallow steps connect the street to the tiled approach, as in
    // the side view looking south. Keep the path along v=-20 unobstructed.
    const { north: lo, south: hi, toe, top, door, level, count } = apron
    const center = (lo + hi) / 2,
      width = hi - lo
    const tread = (top - toe) / count
    for (let i = 0; i < count; i++) {
      const y = (level * (i + 1)) / count
      const v = toe + i * tread
      box(stoneJoint, center, y / 2 - 0.056, v + tread / 2, width, y + 0.112, tread)
      box(bronze, center, y - 0.023, v + 0.019, width, 0.047, 0.046)
      planting.box(0xe0dcd0, center, y + 0.003, v + 0.051, width, 0.006, 0.042)
    }
    box(stoneJoint, center, level / 2 - 0.077, (top + door) / 2, width, level + 0.154, door - top)
    const pavers = Math.ceil((door - top) / 0.7)
    for (let j = 0; j < pavers; j++) {
      const l = (door - top) / pavers
      box(truss, center, level, top + j * l, width, 0.005, 0.012)
      for (let i = 0; i < 6; i++) {
        const u = lo + ((i + 0.5) * width) / 6
        if ((i * 7 + j * 13) % 9 < 3)
          box(concrete, u, level + 0.0005, top + (j + 0.5) * l, width / 6 - 0.015, 0.005, l - 0.017)
      }
    }
    for (let i = 1; i < 6; i++)
      box(truss, lo + (i * width) / 6, level + 0.003, (top + door) / 2, 0.011, 0.007, door - top)
    for (const u of [lo + 0.057, hi - 0.057]) {
      block(u, (toe + door) / 2, 0.136, door - toe)
      rail(u, toe, u, top, 0, level)
      rail(u, top, u, u > center ? -13.91 : -16.22, level)
      rail(u, -13.91, u, door, level)
      box(roof, u, level + 0.509, (-13.91 + door) / 2, 0.024, 0.746, 13.91 + door)
      box(concrete, u, level + 0.067, (-13.91 + door) / 2, 0.23, 0.169, 13.91 + door)
    }
    // Cool blue service cylinder just beyond the left-hand pier.
    const drum = new T.MeshStandardMaterial({ color: 0x7295ae, metalness: 0.25, roughness: 0.45 })
    mesh(new T.CylinderGeometry(0.774, 0.774, 6.46, 22), drum, 49.45, 2.902, -10.04)
    for (let i = 1; i < 4; i++)
      mesh(new T.CylinderGeometry(0.781, 0.781, 0.032, 22), truss, 49.45, 1.41 * i, -10.04)
    w.disc(...hall(49.45, -10.04), 0.774)
    // Short, dark pair of doors with circular windows and amber sidelights.
    // Their function cannot be resolved from the two supplied photographs.
    const eastGlass = new T.MeshStandardMaterial({ color: 0x8d725a, roughness: 0.36 })
    w.light((night) => eastGlass.emissive.set(night ? 0x9a6e43 : 0x2c2117))
    box(bronze, center, level + 1.44, -4.327, 3.08, 2.88, 0.128)
    block(center, -4.407, 3.09, 0.238)
    for (const s of [-1, 1]) {
      const a = center + s * 0.547
      box(midnight, a, level + 1.39, -4.402, 1.077, 2.78, 0.061)
      mesh(new T.CircleGeometry(0.264, 24), eastGlass, a, level + 1.415, -4.453)
      mesh(new T.TorusGeometry(0.266, 0.021, 5, 24), chrome, a, level + 1.415, -4.471)
      box(chrome, center + s * 0.113, level + 1.07, -4.492, 0.032, 0.616, 0.038)
      box(eastGlass, center + s * 1.305, level + 1.399, -4.4, 0.36, 2.8, 0.055)
      box(chrome, center + s * 1.119, level + 1.4, -4.421, 0.036, 2.8, 0.042)
    }
    box(bronze, center + 2.005, level + 1.46, -4.319, 0.541, 0.585, 0.054)
    for (let k = 0; k < 4; k++)
      box(
        chrome,
        center + 2.005,
        level + 1.58 - k * 0.071,
        -4.351,
        0.391 - 0.029 * (k % 3),
        0.014,
        0.016,
      )
    // The conifer in a dark container marks the south end of the steps.
    const potU = 49.52,
      potV = -13.3
    planting.pot(0x403939, potU, 0.223, potV, 0.387, 0.566, 1.19)
    planting.pot(0x392f29, potU, 0.5, potV, 0.47, 0.053)
    planting.pot(0x493a2b, potU, 1.185, potV, 0.058, 1.45)
    for (let j = 0; j < 6; j++) {
      const n = 6 - j
      for (let k = 0; k < n; k++) {
        const a = j * 1.48 + (k * Math.PI * 2) / n
        const r = 0.066 * (n - 1)
        shrub(planting, potU + Math.cos(a) * r, 0.81 + 0.258 * j, potV + Math.sin(a) * r, j, k)
      }
    }
    w.disc(...hall(potU, potV), 0.466)
    eastCycles(w, frame)
  }
}
