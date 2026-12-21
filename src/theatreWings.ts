import * as T from 'three'
import { angle, hall } from './district.ts'
import { eastCovers, sideCovers } from './theatreCourt.ts'
import type { Batch } from './shops/mesh.ts'
import { shrub } from './squareGarden.ts'
import type { World } from './world'

type Finishes = Record<'stone' | 'bronze' | 'truss' | 'chrome' | 'darkWindow', T.MeshStandardMaterial>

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
  function box(m: T.Material, u: number, y: number, v: number, width: number, h: number, d: number) {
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
      uv.setXY(i, (uv.getX(i) * (side ? d : width)) / 5, (uv.getY(i) * (horizontal ? d : h - base)) / 5)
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
    mesh(new T.CylinderGeometry(1.03, 1.03, 2.1, 24), truss, 41.6, 50.48, v).rotation.z = Math.PI / 2
    mesh(new T.CircleGeometry(0.89, 24), midnight, 40.52, 50.48, v).rotation.y = Math.PI / 2
    mesh(new T.TorusGeometry(0.98, 0.09, 6, 24), chrome, 40.53, 50.48, v).rotation.y = Math.PI / 2
  }

  // West wall and upper ribbon in the 2011 northwest view. The recessed
  // entrance and glazed marquise follow the public 1F and parking diagrams.
  wall(-4, 12.4, 41.5, 47, 36.83)
  wall(12.4, 25.2, 41.5, 46.3, 36.83)
  wall(12.4, 25.2, 46.3, 47, 36.83, 5.34)
  wall(25.2, 42.4, 41.5, 47, 36.83)
  wall(42.4, 48.2, 41.5, 47.15, 37.07)
  wall(48.2, 57.5, 42.65, 49.1, 62.57)
  wall(57.5, 104.7, 42.68, 49.52, 56.77)
  for (const [u, y, width, h, n, rows] of [
    [18.8, 15.65, 19.3, 11.1, 10, 8],
    [17.4, 24.2, 21.2, 1.49, 11, 1],
  ]) {
    box(bronze, u, y, 47.12, width + 0.27, h + 0.31, 0.32)
    box(darkWindow, u, y, 47.29, width, h, 0.09)
    for (let j = 1; j < n; j++) box(bronze, u - width / 2 + (width * j) / n, y, 47.38, 0.08, h, 0.13)
    for (let j = 1; j < rows; j++) box(truss, u, y - h / 2 + (h * j) / rows, 47.36, width, 0.064, 0.11)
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
  const shell = new T.ExtrudeGeometry(bay, { depth: 1, bevelEnabled: false, curveSegments: 5 }).rotateX(
    -Math.PI / 2,
  )
  const shaft = mesh(shell, stone, 0, 0, 0)
  shaft.scale.y = 30.11
  block(33.88, 48.5, 6.24, 3)
  for (const side of [-1, 1]) {
    box(darkWindow, 33.88 + side * 1.04, 15.34, 50.015, 1.96, 21, 0.12)
    box(truss, 33.88 + side * 1.04, 15.34, 50.09, 0.064, 21, 0.07)
  }
  for (let k = 0; k < 22; k++) box(chrome, 33.88, 4.86 + k, 50.1, 4.18, 0.075, 0.16)
  // The small round grilles are one course above the two portholes.
  for (const u of [26.68, 29.06]) {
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
    mesh(new T.CircleGeometry(0.94, 24), darkWindow, u, 2.29, 47.035).rotation.y = Math.PI
    mesh(new T.TorusGeometry(0.947, 0.084, 6, 24), bronze, u, 2.29, 47.07).rotation.y = Math.PI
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
  const westGlass = darkWindow.clone()
  const light = new T.MeshBasicMaterial({ color: 0xece3cc })
  w.light((night) => {
    westGlass.emissive.set(night ? 0x856447 : 0x12212a)
    light.color.set(night ? 0xffe9bf : 0xa79c83)
  })
  box(bronze, 18.8, 2.615, 46.32, 12.78, 5.25, 0.12)
  box(westGlass, 18.8, 2.48, 46.4, 12.38, 4.91, 0.085)
  block(18.8, 46.41, 12.8, 0.22)
  for (let j = 0; j <= 10; j++) {
    const u = 12.6 + j * 1.24
    box(chrome, u, 2.51, 46.48, 0.085, 5.02, 0.136)
    box(bronze, u, 4.02, 46.57, 0.135, 2.57, 0.14)
    if (j % 2 === 1)
      for (const k of [-1, 1]) {
        box(chrome, u + k * 0.14, 1.13, 46.586, 0.032, 0.69, 0.039)
        for (const y of [0.84, 1.42]) box(chrome, u + k * 0.14, y, 46.5, 0.035, 0.045, 0.15)
      }
    if (j < 10) {
      box(chrome, u + 0.62, 0.97, 46.49, 1.148, 0.037, 0.038)
      for (let k = 1; k <= 5; k++) box(light, u + k * 0.207, 1.49, 46.49, 0.042, 0.042, 0.013)
    }
  }
  for (const h of [0.083, 2.7, 4.94]) box(chrome, 18.8, h, 46.536, 12.4, 0.094, 0.133)
  for (let i = 0; i < 5; i++) box(light, 13.81 + i * 2.49, 5.275, 46.78, 1.4, 0.075, 0.157)
  box(truss, 18.8, 0.029, 46.78, 12.78, 0.047, 0.57)
  // Above the closed doors the transoms reflect the underside of the roof.
  for (let i = 0; i < 10; i++) {
    const u = 13.22 + i * 1.24
    box(darkWindow, u, 3.86, 46.454, 1.097, 2.1, 0.016)
    box(light, u, 4.59, 46.481, 0.94, 0.057, 0.015)
    box(truss, u, 2.41, 46.51, 0.56, 0.061, 0.077)
    if (i % 2 === 0) box(bronze, u, 2.61, 46.51, 1.18, 0.148, 0.125)
  }

  // The paired hedges are split by the drop-off lane. The through sidewalk
  // at v=52.8..55.3 stays open across the full length of the canopy.
  function hedge(u0: number, u1: number, v: number) {
    const width = u1 - u0,
      count = Math.ceil(width * 2.12)
    planting.box(0x695f56, (u0 + u1) / 2, 0.082, v, width, 0.164, 1.03)
    for (const k of [-1, 1]) {
      planting.box(0xb6b2a5, (u0 + u1) / 2, 0.094, v + k * 0.499, width, 0.188, 0.086)
      for (let i = 0; i < count; i++)
        shrub(planting, u0 + 0.27 + (i * (width - 0.54)) / (count - 1), 0.33, v + k * 0.174, i, k + 1)
    }
    block((u0 + u1) / 2, v, width, 1.08)
  }
  hedge(8.02, 26.9, 56.05)
  hedge(2.2, 11.1, 50.89)
  hedge(25.78, 31.2, 50.89)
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
  const [north, south, rear, street] = sideCovers[0]
  const pitch = Math.atan2(5.21, street - rear)
  const length = Math.hypot(5.21, street - rear)
  box(roof, (north + south) / 2, 9.785, (rear + street) / 2, south - north, 0.048, length).rotation.x =
    -pitch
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
  for (let k = 0; k <= 10; k++) {
    const u = 12.4 + k * 1.28
    box(bronze, u, 9.78, 51, 0.09, 0.12, length).rotation.x = -pitch
    if (k % 2 === 0) {
      beam(bronze, point(u, 7.18, 47), point(u, 7.18, 55), 0.105)
      beam(bronze, point(u, 6.12, 47), point(u, 6.12, 53), 0.08)
      beam(bronze, point(u, 6.12, 53), point(u, 7.18, 55), 0.08)
      for (let j = 0; j < 6; j++) {
        beam(bronze, point(u, j % 2 ? 6.12 : 7.18, 47 + j), point(u, j % 2 ? 7.18 : 6.12, 48 + j), 0.066)
        beam(truss, point(u, 7.18, 48 + j), point(u, 12.39 - (5.21 * (j + 1)) / 8, 48 + j), 0.055)
      }
    }
  }
  for (let k = 0; k <= 8; k++) box(bronze, 18.8, 12.39 - (5.21 * k) / 8, 47 + k, 12.9, 0.09, 0.11)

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
  for (const [u, v, width] of [
    [45.8, -4.29, 3.87],
    [52.81, -6.46, 5.2],
  ]) {
    block(u, v - 0.092, width, 0.208)
    box(bronze, u, 1.75, v - 0.04, width, 3.7, 0.124)
    for (let j = 0; j < 25; j++) box(truss, u, 0.079 + j * 0.138, v - 0.123, width - 0.17, 0.051, 0.103)
    for (const offset of [-0.5, 0, 0.5])
      box(chrome, u + offset * width, 1.77, v - 0.141, 0.055, 3.75, 0.112)
  }
  // A triangular metal hood on the east wall and projecting steel
  // galleries with circular cutouts in their suspension brackets.
  function projection(section: T.Shape, mat: T.Material, u: number, length: number) {
    const g = new T.ExtrudeGeometry(section, { depth: length, bevelEnabled: false, curveSegments: 9 })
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
    for (let j = 0; j <= 16; j++) box(chrome, 57.67 + j * 1.305, y + 0.7, -11.048, 0.061, 1.31, 0.092)
    for (const u of [57.68, 78.52]) {
      box(chrome, u, y + 1.35, -9.1, 0.126, 0.121, 4.01)
      box(roof, u, y + 0.8, -9.05, 0.027, 0.97, 3.9)
      for (let k = 0; k < 3; k++) box(chrome, u, y + 0.69, -7.2 - k * 1.26, 0.087, 1.35, 0.074)
    }
  }
  wall(78.6, 82.08, -8.74, -7.05, 29.07)

  // 98b7ddab is a deck over the walk. View from the park shows the half
  // landing and upper stairs. The return flight beneath it is inferred.
  // The first two footprints are horizontal; the third is the stairwell.
  function slab(u0: number, u1: number, v0: number, v1: number, y: number) {
    const width = u1 - u0,
      depth = v1 - v0,
      u = (u0 + u1) / 2,
      v = (v0 + v1) / 2
    box(stone, u, y - 0.31, v, width, 0.62, depth)
    box(bronze, u, y - 0.59, v, width - 0.012, 0.09, depth - 0.012)
    for (let i = 1; i < width; i++) box(truss, u0 + i, y - 0.654, v, 0.038, 0.065, depth - 0.08)
  }
  function rail(start: number, v: number, end: number, t: number, y: number, h = y) {
    const n = Math.ceil(Math.hypot(end - start, t - v) / 1.65)
    for (let j = 0; j <= n; j++) {
      const f = j / n
      box(chrome, start + (end - start) * f, y + (h - y) * f + 0.46, v + (t - v) * f, 0.069, 1.16, 0.071)
    }
    for (const offset of [0.13, 0.92, 1.05])
      beam(
        chrome,
        point(start, y + offset, v),
        point(end, h + offset, t),
        offset === 1.05 ? 0.114 : 0.074,
      )
  }
  const deck = 6.53,
    landing = 3.62,
    turn = 35.85
  const [main, link, stair] = eastCovers
  slab(...main, deck)
  slab(...link, deck)
  slab(stair[0], turn, stair[2], stair[3], landing)
  rail(42.48, -13.91, 42.48, -4.3, deck)
  rail(42.5, -18.28, 48.83, -18.28, deck)
  rail(48.83, -18.28, 48.83, -10.95, deck)
  rail(48.96, -10.95, 57.51, -10.95, deck)
  rail(33.1, -18.52, 33.1, -13.98, landing)
  for (const v of [-18.52, -13.98]) rail(33.12, v, turn, v, landing)
  const run = stair[1] - turn
  for (const [v, h, count] of [
    [-17.42, deck, 19],
    [-15.08, 0, 22],
  ]) {
    for (let j = 0; j < count; j++) {
      const y = landing + ((h - landing) * (j + 0.5)) / count
      box(bronze, turn + (run * (j + 0.5)) / count, y - 0.187, v, run / count, 0.374, 2.32)
    }
    for (const a of [v - 1.094, v + 1.094]) {
      rail(turn, a, stair[1], a, landing, h)
      beam(truss, point(turn, landing - 0.24, a), point(stair[1], h - 0.24, a), 0.36)
    }
  }
  // Only the low end of the return encroaches on headroom. Keep the
  // path crossing the flight at u≈37 clear below its soffit.
  block(40.36, -15.08, 4.42, 2.4)
  rail(42.51, -16.2, 42.51, -13.96, 0)
  for (const [u, v] of [
    [33.74, -17.85],
    [33.74, -14.74],
    [43.26, -17.55],
    [48.14, -17.55],
    [48.15, -10.26],
    [56.92, -10.17],
  ]) {
    const top = (u < turn ? landing : deck) - 0.59
    box(stone, u, (top - 0.35) / 2, v, 0.64, top + 0.35, 0.64)
    block(u, v, 0.64, 0.64)
  }
}
