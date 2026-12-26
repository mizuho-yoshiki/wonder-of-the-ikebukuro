import { glassFinish, outerGlass, reflection } from './westFinish'
import { plazaDirectory } from './plazaDirectory.ts'
import * as T from 'three'
import type { World } from './world'
import { Batch, light, metal, tile } from './shops/mesh'
import { gateYaw, lower, stationAt } from './west'
import {
  PlazaLift,
  booth,
  stairs,
  steps,
  tread,
  run,
  squareBounds,
  transition,
  parkFlight,
  parkingHoop,
} from './square'
import {
  brick,
  brushed,
  enamel,
  inside,
  paving,
  stairBoard,
  panelSign,
  placard,
  plaque,
  squareMaterial,
} from './squareArt'
import { garden, plazaBatch } from './squareGarden'

const steel = 0xb7b9b8,
  charcoal = 0x384042,
  milk = 0xf4eeda,
  gold = 0xffefc8,
  blue = 0x354859
const turn = Math.PI / 2

// A shallow return at the end of the modelled flight. The rail coincides
// with squareBounds. Do not imply a connection between the two basements.
function lowerLanding(b: Batch, end: number, z: number, s: number) {
  const box = b.box.bind(b)
  const mid = end + s * 1.18
  box(0x777571, mid, lower - 0.079, z, 2.4, 0.14, 3.14, paving)
  box(0x9c978b, mid, -1.08, z, 2.41, 0.44, 3.14, inside)
  box(0x756f61, end + s * 2.36, -2.73, z, 0.14, 3.27, 3.18, enamel)
  for (const dx of [0.38, 1.81]) {
    box(0x555652, end + s * dx, -1.34, z, 0.2, 0.08, 2.17)
    box(0xfff1ce, end + s * dx, -1.39, z, 0.156, 0.043, 2.04, light)
  }
  for (const a of [-1, 1]) {
    box(0xaba591, mid, -2.73, z + a * 1.51, 2.4, 3.27, 0.17, enamel)
    box(0x4b453e, mid, lower + 0.16, z + a * 1.41, 2.4, 0.32, 0.04)
    b.pot(steel, end, lower + 0.45, z + a * 1.21, 0.047, 0.9, 1, metal)
  }
  for (const y of [0.43, 0.88])
    b.rod(steel, [end, lower + y, z - 1.23], [end, lower + y, z + 1.23], 0.033, metal)
}

function stairhouses(b: Batch, g: Batch) {
  const box = b.box.bind(b)
  for (const f of stairs) {
    const { direction: s, lip, z, x, index } = f
    const parkSide = index === 1
    const roadside = f.destination !== 'hope'
    const north = f.destination === 'parking'
    const cap = 0xe5dcbe
    // The treads run from each open end. Low tiled cheek walls, lights and
    // parallel rails follow the slope down to the public landing.
    for (const side of [-1, 1]) {
      const d = z + side * 1.54
      box(0xdbd5bc, x, -1.715, d, 8.04, 5.06, 0.196, enamel)
      box(0xbab59c, x, 0.79, d, 8.084, 0.116, 0.259, brushed)
      box(0xdadad0, x, 0.863, d, 8.13, 0.057, 0.29)
      box(0xc5c1ad, x, -0.076, d + side * 0.099, 8.09, 0.303, 0.038)
      for (const dy of [0.66, 0.934]) {
        const q = z + side * 1.253
        b.rod(steel, [lip - 0.17 * s, dy, q], [lip + 0.023 * s, dy, q], 0.033, brushed)
        b.rod(steel, [lip, dy, q], [lip + run * s, dy + lower, q], 0.035, brushed)
        b.rod(steel, [lip + run * s, dy + lower, q], [lip + 7.59 * s, dy + lower, q], 0.036, brushed)
        for (let j = 0; j <= 6; j++) {
          const t = j / 6,
            a = lip + t * run * s,
            y = dy + t * lower
          b.rod(charcoal, [a, y, q], [a, y - 0.122, d], 0.019)
        }
      }
      box(cap, x, 2.868, d, 8.183, 0.14, 0.119, metal)
      // Linear fixtures sit in trays on the underside, clear of the beams.
      const lamps = d - side * 0.212
      for (const offset of [-2.52, 0, 2.52]) {
        box(0x8c8c81, x + offset, 2.859, lamps, 2.36, 0.105, 0.179)
        box(0xfff4d9, x + offset, 2.79, lamps, 2.28, 0.043, 0.111, light)
      }
      const postSpans = 2
      for (let j = 0; j <= postSpans; j++) {
        const u = x - 3.893 + (7.786 * j) / postSpans
        box(cap, u, 1.836, d, 0.092, 2.07, 0.107, brushed)
        box(steel, u, 1.279, d + side * 0.062, 0.043, 0.706, 0.033)
        box(0x9a998c, u, 0.952, d, 0.155, 0.124, 0.176, metal)
        box(cap, u, 2.787, d, 0.188, 0.062, 0.158)
      }
      box(0xf5edd6, x, 3.016, z + side * 1.78, 8.49, 0.185, 0.143)
      box(0xbcb59c, x, 2.935, z + side * 1.773, 8.46, 0.068, 0.158)
      box(0xf5edd6, x + side * 4.196, 3.002, z, 0.089, 0.21, 3.565)
      box(0x716e63, x + side * 4.189, 2.895, z, 0.105, 0.045, 3.579)
    }
    box(0xbcbfbb, x, 2.989, z, 8.369, 0.161, 3.574)
    box(0xd5c9ac, x, 3.114, z, 8.48, 0.093, 3.658, metal)
    if (roadside) {
      for (let j = -12; j <= 12; j++) box(0x777770, x + j * 0.326, 2.9, z, 0.016, 0.021, 3.469)
    } else {
      for (let j = -2; j <= 2; j++) {
        box(0x777770, x + j * 1.38, 2.9, z, 0.015, 0.021, 3.469)
        box(0xb2a989, x + j * 1.38, 3.167, z, 0.036, 0.024, 3.65)
      }
      box(0x777770, x, 2.9, z, 8.369, 0.017, 0.019)
    }
    // The open end is opposite the direction of descent. A narrower sign
    // hangs between posts on the three roofs nearest the station facade.
    const edge = x - 3.91 * s
    const span = roadside ? (north ? 2.24 : 1.97) : 1.78
    const height = roadside ? 0.565 : 0.414
    const y = 2.35 + height / 2
    box(0x665c50, edge, y, z, 0.103, height, span, metal)
    b.sign(
      placard(north ? 1 : roadside ? 4 : 0),
      edge - s * 0.063,
      y,
      z,
      span - 0.049,
      height - 0.034,
      -turn * s,
    )
    box(steel, edge, 2.337, z, 0.137, 0.035, span + 0.043, metal)
    if (!roadside) {
      box(0xb8b5aa, edge + s * 0.054, y, z, 0.018, height - 0.041, span - 0.047)
      for (const side of [-1, 1]) {
        const at = z + side * 0.612
        box(steel, edge, 2.841, at, 0.035, 0.179, 0.035, metal)
        box(charcoal, edge + s * 0.069, y, at, 0.029, height + 0.02, 0.033)
        box(steel, edge, 2.767, at, 0.155, 0.037, 0.071, metal)
      }
    }
    const end = x + 3.93 * s
    box(0xb0ada4, end, 0.345, z, 0.141, 0.86, 3.051, enamel)
    box(steel, end, 0.798, z, 0.203, 0.067, 3.11, metal)
    if (!roadside) g.box(0x95b2ae, end, 1.56, z, 0.037, 1.5, 2.922)
    if (!roadside) box(cap, end, 2.31, z, 0.093, 0.074, 3.092, metal)
    if (!roadside) for (const dz of [-0.73, 0.73]) box(cap, end, 1.55, z + dz, 0.068, 1.51, 0.062, metal)
    const board = stairBoard(f.destination)
    box(board ? 0xb0ada4 : 0x464341, end, -0.458, z, 0.205, 0.823, 3.196, board ? enamel : 0)
    if (board) {
      // Keep the bottom edge above the landing. The white panel sits on
      // the parapet, directly over the orange panel on the lintel.
      const face = end - s * 0.126
      const width = 2.32
      box(0x45413d, end - s * 0.09, -0.109, z, 0.062, 1.45, width + 0.072, metal)
      b.sign(board.rail, face, 0.242, z, width, 0.674, -turn * s)
      b.sign(board.hope, face, -0.46, z, width, 0.674, -turn * s)
    } else {
      b.sign(placard(0), end - s * 0.114, -0.46, z, 2.822, 0.664, -turn * s)
    }
    // Rolled top rail, panel clips, drainage seams and a narrow fascia.
    for (const side of [-1, 1]) {
      box(0x878274, x, 3.123, z + side * 1.82, 8.482, 0.039, 0.029, brushed)
      for (const du of [-3.893, 0, 3.893]) {
        const sx = x + du,
          sd = z + side * 1.54
        box(0xb5ae9c, sx, 2.762, sd, 0.282, 0.069, 0.201, brushed)
        for (const h of [1.01, 2.744]) box(0x726d5d, sx, h, sd + side * 0.079, 0.04, 0.038, 0.027, metal)
      }
      for (let j = 1; j < 8; j++) box(0x8d8475, x + j - 4, 3.011, z + side * 1.853, 0.012, 0.156, 0.006)
      for (const h of [0.66, 0.934]) {
        const dz = z + side * 1.253
        b.rod(
          steel,
          [lip - 0.166 * s, h, dz],
          [lip - 0.166 * s, h - 0.069, dz + side * 0.213],
          0.032,
          brushed,
        )
      }
    }
    if (!roadside) {
      // Cream infills at the top and sides of the suspended name panel.
      box(0xd4cab2, edge + s * 0.088, 2.619, z, 0.051, 0.536, 3.022, enamel)
      box(0x766e61, edge - s * 0.011, 2.318, z, 0.156, 0.022, 3.07, brushed)
      for (const h of [1.316, 2.223]) box(steel, end, h, z, 0.078, 0.036, 3.037, brushed)
    }
    for (let j = 0; j < steps; j++) {
      const u = lip + s * (j + 0.5) * tread,
        y = (lower * (j + 1)) / steps
      box(0xb5b2a9, u, y - 0.105, z, tread + 0.006, 0.21, 2.963)
      box(0x494943, u - s * tread * 0.37, y + 0.004, z, 0.042, 0.015, 2.899)
      for (const k of [-1, 1]) box(0xddd7bc, u + k * 0.086, y + 0.007, z, 0.011, 0.014, 2.93)
      if (j % 4 === 0)
        for (const sign of [-1, 1]) box(0xffebbd, u, y + 0.235, z + sign * 1.435, 0.184, 0.053, 0.043, light)
    }
    box(0x928a72, lip - s * 0.263, 0.003, z, 0.443, 0.01, 2.848)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 34; j++)
        b.pot(0xc9a346, lip - s * (0.083 + i * 0.071), 0.012, z - 1.31 + j * 0.079, 0.014, 0.012, 1, 0, 5)
    box(0xbfb5a5, end - 0.231 * s, lower - 0.069, z, 1.156, 0.131, 3.061, paving)
    if (roadside) {
      // Only the end facing the taxi rank carries a suspended sign.
      // Seams, the cream soffit and the recessed pipes are visible from the street.
      for (const side of [-1, 1]) {
        const dz = z + side * 1.54
        b.rod(0xaba38a, [edge + s * 0.14, 0.902, dz], [edge + s * 0.14, 2.9, dz], 0.033)
        for (const h of [1.25, 2.48]) box(0x837d71, edge + s * 0.139, h, dz, 0.091, 0.033, 0.09, brushed)
        for (let j = -6; j <= 6; j++)
          box(0xaca18b, x + j * 0.6, 0.363, dz + side * 0.099, 0.009, 0.735, 0.007)
      }
      if (north) {
        const { u, d, width } = parkingHoop
        const radius = width / 2 - 0.025
        for (const a of [-1, 1]) b.pot(steel, u, 0.176, d + a * radius, 0.026, 0.352, 1, brushed)
        const arc = (j: number): [number, number, number] => [
          u,
          0.351 + radius * Math.sin((j * Math.PI) / 12),
          d + radius * Math.cos((j * Math.PI) / 12),
        ]
        for (let j = 0; j < 12; j++) b.rod(steel, arc(j), arc(j + 1), 0.026, brushed)
        box(0x53322a, u, 0.318, d, 0.046, 0.243, width - 0.05)
        box(0xe4d4bf, u, 0.441, d, 0.052, 0.016, width - 0.049, metal)
      }
      // Shallow metal roof with perimeter drip edge.
      for (let j = -6; j <= 6; j++) box(0xa8abac, x, 3.187, z + j * 0.271, 8.45, 0.024, 0.021, metal)
      box(0xbfc3c3, x, 3.157, z, 8.45, 0.034, 3.615, brushed)
      lowerLanding(b, end, z, s)
    } else if (!parkSide) {
      // Only the park-side Hope entrance connects to the lift.
      box(0x22252b, end, -2.57, z, 0.154, 3.44, 3.052)
      for (let i = 0; i < 28; i++)
        box(i % 2 ? 0x797773 : 0x96948e, end - 0.096 * s, -4.143 + i * 0.102, z, 0.066, 0.096, 2.855, metal)
      b.sign(placard(3), end - 0.141 * s, -1.621, z, 2.741, 0.48, -turn * s)
    }
  }
}

const tint = 0x68a99a,
  mullion = 0x2c4a49

function entranceArch(b: Batch, g: Batch) {
  const { u, d } = booth
  const box = b.box.bind(b)
  const radius = 1.438,
    spring = 2.033,
    plane = d + 2.087,
    canopyRadius = 1.695,
    bay = 0.158
  // Outer arch with steel springings. The two tubular ribs, green glass
  // edges and service screen are visible independently from the exit.
  const bow = (a: number): [number, number, number] => [
    u + radius * Math.sin(a),
    spring + radius * Math.cos(a),
    plane,
  ]
  for (let j = -16; j < 16; j++)
    b.rod(0x394d60, bow((j * Math.PI) / 32), bow(((j + 1) * Math.PI) / 32), 0.041, brushed, 8)
  for (const side of [-1, 1]) {
    const px = u + side * radius
    b.rod(0x394d60, [px, 0.42, plane], [px, spring + 0.013, plane], 0.041, brushed, 10)
    for (const y of [0.5, 1.07, 2.43]) box(steel, px, y, d + 1.982, 0.108, 0.063, 0.268, brushed)
    for (const distance of [-2.6, -1.48, -0.34, 0.79, 1.91]) {
      for (const y of [0.594, 2.322])
        box(0x9fa6a2, u + side * 1.611, y, d + distance, 0.04, 0.097, 0.119, brushed)
    }
    for (let i = 0; i < 7; i++)
      box(0x669c9b, u + side * 1.102, 2.78 + i * 0.054, d + 0.3, 0.035, 0.021, 2.648, brushed)
  }
  // Rounded glass canopy, end ribs and the ventilation louvres above the door.
  for (let j = -9; j <= 9; j++) {
    const a = j * 0.125
    const x = u + canopyRadius * Math.sin(a),
      y = spring + canopyRadius * Math.cos(a)
    g.box(0x7db3a8, x, y, d - 0.34, 0.218, 0.035, 4.68, outerGlass, 0, 0, -a)
    for (const z of [d - 2.646, d - 1.49, d + 0.02, d + 1.27, d + 1.975]) {
      box(mullion, x, y + 0.027, z, 0.224, 0.067, 0.057, brushed, 0, 0, -a)
      if (z > d + 1.94 || z < d - 2.64) box(steel, x, y + 0.068, z, 0.22, 0.018, 0.066, metal, 0, 0, -a)
    }
    const upper = spring + Math.sqrt(canopyRadius ** 2 - (bay * j) ** 2)
    for (const z of [d - 2.59, d + 1.949])
      g.box(tint, u + j * bay, (upper + 2.58) / 2, z, bay + 0.001, upper - 2.58, 0.021, outerGlass)
  }
  for (const z of [d - 2.602, d + 1.522]) {
    box(0x374646, u, 2.907, z, 2.575, 0.61, 0.111)
    for (let j = 0; j < 12; j++) box(0xc6c7b7, u, 2.638 + j * 0.05, z, 2.594, 0.019, 0.175, brushed)
  }
}

export function forecourt(w: World) {
  const lift = new PlazaLift()
  squareBounds(w)
  const skin = squareMaterial(w)
  const b = plazaBatch(w.mobile),
    g = new Batch(0, w.mobile)
  const box = b.box.bind(b)
  const anchor = stationAt(0, 0)
  function install(batch: Batch, name: string, m: T.Material = skin) {
    const mesh = batch.mesh(m)
    mesh.name = 'square/' + name
    mesh.rotation.y = gateYaw
    mesh.position.set(anchor[0], 0.19, anchor[1])
    w.scene.add(mesh)
    return mesh
  }
  stairhouses(b, g)
  garden(w, b)
  plazaDirectory(b)
  // B1 public landing. The walls and upper-level pavement overlap in plan.
  const { door, u, d, w: width, l: depth, span } = booth
  const length = door - transition
  const hall = (door + transition) * 0.5
  box(0xbbb6a0, hall, lower - 0.06, parkFlight.z, length + 0.05, 0.12, 3.18, paving)
  box(0xd9d5ca, hall, -1.213, parkFlight.z, length + 0.045, 0.153, 3.153, inside)
  for (const sign of [-1, 1]) {
    const dz = parkFlight.z + sign * 1.55
    box(0xd7d3c7, hall, -2.615, dz, length + 0.074, 3.48, 0.17, tile)
    box(0x63544c, hall, lower + 0.098, dz - sign * 0.089, length, 0.186, 0.076)
    box(0x975c39, hall, lower + 0.974, dz - sign * 0.091, length, 0.045, 0.031)
    for (let j = 0; j < 3; j++) {
      const a = hall + 1.39 * (j - 1)
      box(0x243536, a, -2.745, dz - sign * 0.131, 1.106, 1.746, 0.096)
      b.sign(
        plaque(j + (sign > 0 ? 0 : 3)),
        a,
        -2.513,
        dz - sign * 0.183,
        1.008,
        0.717,
        sign > 0 ? Math.PI : 0,
      )
      b.sign(placard(sign > 0 ? 6 : 2), a, -3.121, dz - sign * 0.184, 0.976, 0.243, sign > 0 ? Math.PI : 0)
    }
    for (let j = -2; j <= 2; j++)
      box(milk, hall + j * 0.877, -1.305, d + sign * 0.921, 0.813, 0.043, 0.132, light)
  }
  box(0x3b3634, hall, -1.595, d, 0.158, 0.523, 2.25)
  b.sign(placard(2), hall - 0.087, -1.59, d, 2.167, 0.455, -turn)
  b.sign(placard(6), hall + 0.087, -1.59, d, 2.167, 0.455, turn)
  // Ground floor: a ribbed, transparent barrel vault runs towards the station.
  // The two landings have perpendicular thresholds, with one moving car.
  const { front } = booth
  const end = u + width / 2,
    back = d - depth / 2
  for (const side of [-1, 1]) {
    const x = u + 1.57 * side
    box(0x855644, x, 0.19, d - 0.35, 0.36, 0.387, 4.62, brick)
    box(0x604d42, x, 0.389, d - 0.35, 0.38, 0.046, 4.69, metal)
    box(0x294b46, x, 2.591, d - 0.35, 0.115, 0.143, 4.641, brushed)
    box(steel, x, 2.487, d - 0.35, 0.119, 0.046, 4.646, metal)
    for (let k = 0; k <= 4; k++) {
      const z = d - 2.61 + k * 1.131
      box(mullion, x, 1.523, z, 0.067, 2.265, 0.069, brushed)
      // Thin seals on both sides of the stainless cap. Stay within the clamps.
      box(0x182d2d, x + side * 0.017, 1.501, z, 0.052, 2.173, 0.094)
      box(0x8b9b96, x + side * 0.044, 1.501, z, 0.014, 2.161, 0.041, brushed)
      for (const y of [0.48, 2.454]) box(steel, x, y, z, 0.104, 0.09, 0.093, metal)
      if (k < 4) g.box(tint, x, 1.532, z + 0.566, 0.017, 2.244, 1.116, outerGlass)
    }
    for (const z of [d - 2.59, d + 1.924]) {
      box(mullion, u, 2.58, z, 3.19, 0.061, 0.068, brushed)
      box(steel, u + 1.481 * side, 1.54, z, 0.065, 2.19, 0.047, metal)
    }
    // The brick curb returns on both sides of the sliding doors.
    box(0x82513e, u + 1.269 * side, 0.182, d + 1.83, 0.663, 0.361, 0.226, brick)
    box(0x715d51, u + 1.269 * side, 0.377, d + 1.83, 0.685, 0.035, 0.244)
    g.box(tint, u + side * 1.278, 1.509, d + 1.849, 0.514, 2.218, 0.018, outerGlass)
    box(0x3f5556, u + side * 1.485, 1.753, front - 0.048, 0.084, 2.837, 0.095, brushed)
    for (let j = 0; j <= 3; j++) {
      box(mullion, u + 1.53 * side, 1.48, d - 2.36 + 1.19 * j, 0.092, 2.185, 0.119, metal)
    }
  }
  entranceArch(b, g)
  box(0x864d39, u, 0.18, d - 2.581, 3.277, 0.37, 0.32, brick)
  g.box(tint, u, 1.496, d - 2.591, 3.09, 2.173, 0.027, outerGlass)
  for (let i = -2; i <= 2; i++) box(mullion, u + i * 0.62, 1.48, d - 2.59, 0.041, 2.226, 0.069)
  for (const dx of [-1.19, 1.19]) box(mullion, u + dx, 1.55, d - 2.05, 0.119, 2.92, 0.152, brushed)
  for (const y of [0.43, 2.52, 3.23]) box(mullion, u, y, d - 1.993, 2.78, 0.065, 0.09)
  // Shaft liner is below the paving. Keep the head of the lift translucent.
  box(0x284445, end, -2.2, d, 0.146, 4.39, depth)
  box(0x315654, u, -2.2, back, width, 4.39, 0.121)
  g.box(tint, door, 1.439, d, 0.021, 2.847, depth)
  box(0x253237, door, -0.983, d, 0.176, 2.008, depth)
  box(0x314e4c, u, -2.19, front, width, 4.37, 0.137)
  box(0x345353, u, 2.553, d, width, 0.146, depth)
  for (const s of [-1, 1]) {
    const x = u + s * 1.562
    for (const y of [0.49, 1.228, 2.239, 2.783]) box(mullion, x, y, d, 0.092, 0.059, depth, metal)
    for (let i = 0; i < 3; i++) {
      g.box(0x547a7a, x, 1.597, d + (i - 1) * 0.96, 0.024, 2.252, 0.919)
    }
  }
  const glazing = new T.MeshPhongMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.215,
    depthWrite: false,
    shininess: 101,
    specular: 0xb9e5e6,
  })
  const glassNight = { value: 0 }, glassWet = { value: 0 }
  glazing.customProgramCacheKey = () => 'west/laminated'
  glazing.onBeforeCompile = (p) => {
    Object.assign(p.uniforms, { glassNight, glassWet })
    p.vertexShader = 'attribute float surface;varying vec4 glassSide;\n' +
      p.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nglassSide=vec4(position,surface);')
    p.fragmentShader = reflection + 'varying vec4 glassSide;uniform float glassNight,glassWet;\n' +
      p.fragmentShader.replace('#include <opaque_fragment>', glassFinish + '\n#include <opaque_fragment>')
  }
  function glazed(batch: Batch, name: string, order: number) {
    const pane = install(batch, name, glazing)
    // The opaque batches use baked lighting, so only glass needs normals.
    pane.geometry.computeVertexNormals()
    pane.renderOrder = order
    return pane
  }
  const doors: { mesh: T.Mesh; level: number; side: number }[] = []
  for (const level of [0, lower]) {
    const ground = level === 0
    // Horizontal offsets are measured along each landing's door frame.
    const point = (offset: number, out: number): [number, number] =>
      ground ? [u + offset, front + out] : [door - out, d + offset]
    function jamb(
      batch: Batch,
      c: number,
      h: number,
      y: number,
      out: number,
      w: number,
      height: number,
      thick: number,
      k = 0,
    ) {
      const [x, z] = point(h, out)
      batch.box(c, x, level + y, z, ground ? w : thick, height, ground ? thick : w, k)
    }
    jamb(b, steel, 0, 0.005, 0, 1.683, 0.015, 0.289, metal)
    jamb(b, 0x386766, 0, 2.376, 0, 2.82, 0.314, 0.127, brushed)
    jamb(b, steel, 0, 2.244, 0.075, 1.78, 0.064, 0.167, metal)
    jamb(b, milk, 0, 2.198, 0.074, 1.52, 0.017, 0.088, light)
    if (!ground) {
      box(blue, door - 0.157, level + 2.728, d, 0.351, 0.446, 2.83)
      b.sign(placard(2), door - 0.342, level + 2.735, d, 2.712, 0.419, -turn)
    } else {
      box(0x2b4546, u, 2.407, front + 0.076, 1.48, 0.258, 0.039)
      b.sign(placard(2), u, 2.407, front + 0.1, 1.461, 0.236)
    }
    for (const side of [-1, 1]) {
      if (ground) {
        jamb(g, tint, side * 1.139, 1.113, -0.071, 0.81, 2.238, 0.021)
        jamb(b, 0x89b4ae, side * 1.366, 1.113, -0.071, 0.052, 2.238, 0.082, metal)
        for (const y of [0.56, 1.13, 1.646, 2.206])
          jamb(b, steel, side * 1.116, y, -0.089, 0.67, 0.031, 0.046, brushed)
      } else jamb(b, 0xb4bdb7, side * 1.139, 1.113, 0, 0.81, 2.238, 0.163, brushed)
      jamb(b, steel, side * (span / 2 + 0.047), 1.123, 0.089, 0.078, 2.254, 0.131, metal)
      // Sliding leaves have genuine openings. Move panes and seals through
      // the same transform on both floors so the car is visible on arrival.
      const leaf = new Batch(0, w.mobile),
        pane = new Batch(0, w.mobile)
      const at = (side * span) / 4,
        half = span / 4 - 0.003
      for (const dir of [-1, 1]) {
        jamb(leaf, 0xadb1b0, at + (dir * (half + 0.139)) / 2, 1.109, 0, half - 0.139, 2.218, 0.068, brushed)
        jamb(leaf, 0x37403e, at + dir * 0.137, 1.21, 0, 0.018, 1.447, 0.076)
        jamb(leaf, 0x37403e, at, 1.21 + dir * 0.719, 0, 0.273, 0.018, 0.076)
      }
      jamb(leaf, 0xadb1b0, at, 0.247, 0, 0.279, 0.494, 0.068, brushed)
      jamb(leaf, 0xadb1b0, at, 2.073, 0, 0.279, 0.29, 0.068, brushed)
      jamb(leaf, 0x3d4241, side * 0.011, 1.109, 0, 0.016, 2.216, 0.066)
      jamb(pane, tint, at, 1.21, 0, 0.266, 1.425, 0.016)
      const mesh = install(leaf, 'lift-door'),
        windowPane = glazed(pane, 'lift-pane', 2)
      windowPane.position.set(0, 0, 0)
      windowPane.rotation.set(0, 0, 0)
      mesh.add(windowPane)
      doors.push({ mesh, level, side })
    }
    jamb(b, steel, 1.03, 1.371, 0.113, 0.329, 1.62, 0.105, brushed)
    jamb(b, 0x182d33, 1.03, 1.241, 0.173, 0.138, 0.447, 0.025)
    jamb(b, 0xffdf8a, 1.03, 1.128, 0.191, 0.085, 0.079, 0.031, light)
    jamb(b, steel, 1.03, 1.029, 0.191, 0.078, 0.029, 0.022, brushed)
    for (const y of [0.825, 0.867, 0.909]) jamb(b, charcoal, 1.03, y, 0.17, 0.14, 0.012, 0.019)
    for (let j = -2; j <= 2; j++) jamb(b, 0x655f57, 0, 0.014, j * 0.049, 1.45, 0.005, 0.008)
    const [x, z] = point(1.03, 0.181)
    b.sign(panelSign(ground ? 2 : 1), x, level + 1.796, z, 0.268, 0.482, ground ? 0 : -turn)
  }
  const car = new Batch(0, w.mobile),
    cab = car.box.bind(car)
  cab(0x9d9586, u, -0.053, d, width - 0.123, 0.105, depth - 0.123, paving)
  cab(0xd4d3c7, u, 2.272, d, 2.99, 0.096, 3.01, inside)
  cab(milk, u, 2.206, d, 1.72, 0.055, 1.976, light)
  const carGlass = new Batch(0, w.mobile)
  carGlass.box(tint, end - 0.166, 1.11, d, 0.023, 2.249, 2.978)
  carGlass.box(tint, u, 1.115, back + 0.169, 2.905, 2.257, 0.022)
  for (const x of [door + 0.11, end - 0.161]) {
    for (const z of [back + 0.152, front - 0.164]) cab(steel, x, 1.11, z, 0.087, 2.268, 0.087, brushed)
  }
  for (const y of [0.177, 0.914, 2.089]) {
    cab(0x647e7d, end - 0.166, y, d, 0.073, y < 0.5 ? 0.352 : 0.079, 2.986, brushed)
    cab(0x647e7d, u, y, back + 0.169, 2.915, y < 0.5 ? 0.352 : 0.079, 0.092, brushed)
  }
  // Stainless frame and the upper machinery screen behind the green glazing.
  for (const x of [door + 0.24, end - 0.24]) {
    for (const z of [back + 0.147, front - 0.211]) box(mullion, x, 1.658, z, 0.113, 3.269, 0.121, brushed)
  }
  for (let i = 0; i < 7; i++) {
    box(0x6d8988, u, 2.735 + i * 0.052, back + 0.46, 2.4, 0.026, 0.151, metal)
  }
  for (const side of [-1, 1]) {
    cab(0xa8b1ad, u + side * 1.111, 1.113, front - 0.148, 0.715, 2.25, 0.082, brushed)
    cab(0xa8b1ad, door + 0.137, 1.113, d + side * 1.111, 0.082, 2.25, 0.716, brushed)
    car.sign(panelSign(side === 1 ? 0 : 1), u + side * 0.197, 1.289, back + 0.24, 0.311, 0.534)
  }
  cab(0x315454, u, 1.447, back + 0.229, 1.14, 1.073, 0.028)
  car.sign(placard(2), u, 1.75, back + 0.255, 1.087, 0.239)
  car.sign(placard(2), end - 0.238, 1.57, d, 1.72, 0.316, -turn)
  cab(0x949797, end - 0.286, 0.917, d, 0.057, 0.047, 2.671, brushed)
  cab(0x949797, u, 0.917, back + 0.292, 2.773, 0.048, 0.051, brushed)
  box(0x202e31, u, lower - 0.186, d, width, 0.119, depth)
  const cabin = install(car, 'car')
  const shell = install(b, 'street')
  b.mount(w, shell, 60)
  glazed(g, 'glass', 3)
  const carWindows = glazed(carGlass, 'car-glass', 1)
  shell.castShadow = true
  let visible: boolean | undefined
  w.tick(() => {
    glassNight.value = w.illumination
    glassWet.value = w.wetness
    const nearby = w.walker.x > 32 && w.walker.z < -4
    // Only the moving parts inside the lift are local. The plaza shell and
    // glazing remain in long views, including elevated and follow cameras.
    if (nearby !== visible) {
      visible = nearby
      for (const a of doors) a.mesh.visible = nearby
      cabin.visible = carWindows.visible = nearby
    }
    if (!nearby) return
    for (const a of doors) {
      const shift = a.level === lift.height ? a.side * span * 0.52 * lift.slide : 0
      a.mesh.position.x = anchor[0] + (a.level === 0 ? Math.cos(gateYaw) : Math.sin(gateYaw)) * shift
      a.mesh.position.z = anchor[1] + (a.level === 0 ? -Math.sin(gateYaw) : Math.cos(gateYaw)) * shift
    }
    cabin.position.y = 0.19 + lift.height
    carWindows.position.y = cabin.position.y
  })
  return lift
}
