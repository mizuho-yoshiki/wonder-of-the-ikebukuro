import { editorId } from './wardrobe'
import * as T from 'three'
import { box, pi, rod, tube } from './model'
import { surface } from './portrait'
import { tailoring } from './traveler'

const tint = (color: string, gain: number) => new T.Color(color).multiplyScalar(gain)

// Built in wrist space. The ribs, runner and grip share a pivot with the fist.
export function openCanopy(p: T.Group, ribs: T.Group, i: number) {
  const shaft = i % 2 ? '#494048' : '#85878b'
  const r = 0.565 + 0.045 * Math.sin(5.43 * i)
  const panels = i % 2 ? 8 : 10
  const base = ['#23334e', '#932c41', '#495262', '#a4adb7', '#222030', '#30514e', '#735053'][i % 7]
  const hem = i % 3 ? tint(base, 0.43) : new T.Color('#d9c5aa')
  const crown = 0.96
  const rim = 0.742
  const radii = [r, r * 0.984, r * 0.79, r * 0.43, 0.009]
  const rise = [rim, rim + 0.013, 0.851, 0.935, crown]
  // Sewn gores bow inward at the rim. Give the wet nylon a bright band
  // across the shoulder and an integrated binding that can't z-fight.
  surface(ribs, 3 * panels, 4, (u, v, k, j) => {
    const a = u * 2 * pi,
      between = k % 3 !== 0
    const radius = radii[j] * (between ? 0.939 : 1)
    const y = rise[j] + (between ? 0.016 * (1 - v) : 0)
    const light = [0, 0.58, 1.22, 0.98, 0.48][j] * (between ? 1 : 0.74)
    const c = j === 0 ? hem : tint(base, light)
    if (j === 2 && between) c.lerp(new T.Color('#b9c9dc'), 0.04 + 0.036 * Math.cos(3 * a))
    return [radius * Math.sin(a), y, radius * Math.cos(a), c]
  })
  for (let k = 0; k < panels; k++) {
    const a = (k * 2 * pi) / panels,
      dx = Math.sin(a),
      dz = Math.cos(a)
    // The inner strut lands on the curved rib. A folded strip reads from
    // above and below without a cylinder per segment in a crowded scene.
    const rib = [
      [0, 0.946],
      [0.43, 0.921],
      [0.79, 0.838],
      [1.009, rim - 0.008],
    ]
    surface(ribs, 2, 3, (u, v, _k, j) => {
      const [d, h] = rib[j],
        s = r * d,
        w = 0.007 * (u - 0.5)
      return [
        s * dx + w * dz,
        h - 0.004 * Math.sin(u * pi),
        s * dz - w * dx,
        tint(shaft, u === 0 ? 2 : 0.75),
      ]
    })
    surface(ribs, 2, 1, (u, v) => {
      const w = 0.005 * (u - 0.5),
        s = r * 0.43 * v
      return [
        s * dx + w * dz,
        0.714 + 0.207 * v - 0.003 * Math.sin(u * pi),
        s * dz - w * dx,
        tint(shaft, 1.3),
      ]
    })
  }
  rod(p, shaft, [0, -0.056, 0], [0, crown + 0.038, 0], 0.011)
  tube([ribs, '#1f2027', 0, 0.715, 0, 0.027, 0.046, 0.027])
  tube([p, '#27232b', 0, 0.971, 0, 0.022, 0.038, 0.022])
  const grip = i % 3 ? '#654633' : '#2a2931'
  tube([p, '#ae9674', 0, 0.082, 0, 0.024, 0.01, 0.024])
  if (i % 5 === 1) {
    tube([p, grip, 0, 0.009, 0, 0.025, 0.142, 0.025])
  } else {
    // A continuous J section avoids cracks on the outside of the bend.
    surface(p, 5, 7, (u, v, _i, j) => {
      const a = u * 2 * pi,
        bend = pi * T.MathUtils.clamp((j - 1) / 5, 0, 1)
      const thick = j === 7 ? 0 : 0.0115
      const d = 0.033 + thick * Math.cos(a)
      const rise = j === 0 ? 0.147 : j === 7 ? 0.005 : 0
      return [
        thick * Math.sin(a),
        -0.066 - d * Math.sin(bend) + rise,
        0.033 - d * Math.cos(bend),
        tint(grip, 0.9 + 0.19 * Math.sin(a)),
      ]
    })
  }
}

export function hand(p: T.Group, side: number, hold: boolean, color: string, gloves = false) {
  // Model the palm off-centre, leaving the cylinder at -0.343 clear.
  const flesh = new T.Color(color)
  const blush = gloves
    ? flesh.clone().multiplyScalar(1.3)
    : flesh.clone().lerp(new T.Color('#bd6b56'), 0.25)
  const palm = hold
    ? [
        [-0.378, 0.002, 0.004, 0.014],
        [-0.37, 0.014, 0.03, 0.014],
        [-0.36, 0.019, 0.045, 0.02],
        [-0.323, 0.024, 0.045, 0.013],
        [-0.286, 0.024, 0.031, 0],
      ]
    : [
        [-0.374, 0.002, 0.01, 0],
        [-0.367, 0.014, 0.04, 0],
        [-0.351, 0.023, 0.048, 0],
        [-0.306, 0.025, 0.041, 0],
        [-0.279, 0.02, 0.029, 0],
      ]
  surface(p, 6, 4, (u, v, _k, j) => {
    const [y, w, d, x] = palm[j],
      a = u * 2 * pi
    return [
      x * side + Math.sin(a) * w,
      y,
      d * Math.cos(a),
      flesh.clone().multiplyScalar([0.55, 0.73, 1, 0.9, 0.62][j]),
    ]
  })
  // Sweep the phalanges around the grip. The free fingers curl inward in
  // succession. At distance the four-section strips drop out, retaining the palm.
  function finger(path: number[][], radius: number) {
    surface(
      p,
      3,
      4,
      (u, v, i) => {
        const [x, y, z] = path[i],
          a = 2 * pi * v + 0.34
        const before = path[Math.max(i - 1, 0)],
          after = path[Math.min(i + 1, 3)]
        const angle = Math.atan2(after[1] - before[1], after[0] - before[0])
        const r = radius * [0.91, 1, 0.89, 0.62][i]
        const t = r * Math.sin(a)
        const shade = 0.87 - 0.14 * Math.cos(2 * a) + (i === 1 ? 0.11 : 0)
        return [
          side * (x - t * Math.sin(angle)),
          y + t * Math.cos(angle),
          z + r * Math.cos(a),
          blush.clone().multiplyScalar(shade),
        ]
      },
      side < 0,
    )
  }
  for (let j = 0; j < 4; j++) {
    const z = (j - 1.5) * 0.0187
    const length = [0.91, 1, 0.94, 0.73][j]
    finger(
      hold
        ? [
            [0.024, -0.351 + 0.18 * z, z],
            [0.011, -0.368 + 0.18 * z, z],
            [-0.015, -0.362 + 0.18 * z, z],
            [-0.021, -0.341 + 0.18 * z, z - 0.002],
          ]
        : [
            [0, -0.35, z],
            [-0.001, -0.38, z],
            [-0.01, -0.355 - 0.057 * length, z * 0.96],
            [-0.024, -0.35 - 0.074 * length, z * 0.94],
          ],
      j === 3 ? 0.0105 : 0.0125,
    )
  }
  finger(
    hold
      ? [
          [0.01, -0.305, -0.016],
          [-0.011, -0.315, -0.034],
          [-0.029, -0.338, -0.038],
          [-0.022, -0.355, -0.017],
        ]
      : [
          [0, -0.31, -0.016],
          [-0.014, -0.326, -0.035],
          [-0.022, -0.343, -0.046],
          [-0.035, -0.362, -0.045],
        ],
    0.015,
  )
}

// A shaped piece of cloth. Each station gives the left and right cut,
// elevation and depth. Creases and rolled edges are in the vertex colours.
type Cut = [number, number, number, number, number?]
function panel(chest: T.Group, color: string, rows: Cut[], lift = 0.006, curved = true) {
  const cols = curved ? 4 : 3
  return surface(
    chest,
    cols,
    rows.length - 1,
    (u, v, i, j) => {
      const [a, b, y, z, slope = 0] = rows[j]
      // Return the outer edges into the torso. Across the shoulder and
      // hips a flat patch would float above the cloth in profile.
      const t = curved ? [0, 0.09, 0.58, 0.91, 1][i] : u
      const x = a + (b - a) * t
      const width = Math.abs(x)
      const depth = curved
        ? 0.228 * width + Math.max(0, width - 0.135) * 0.79 + (i === 0 || i === cols ? 0.039 : 0)
        : 0
      const gain = curved ? [0.26, 0.69, 1.08, 0.85, 0.32][i] : [0.42, 0.97, 1.12, 0.57][i]
      return [
        x,
        y + slope * t,
        z + depth - lift * Math.sin(pi * t),
        tint(color, gain * (0.84 + 0.16 * v)),
      ]
    },
    true,
  )
}
function lapels(chest: T.Group, coat: string, id: number, suit: boolean) {
  const shirt = suit ? '#e5e2da' : '#c7b39b'
  if (suit)
    tailoring(
      chest,
      [
        [0.517, 0.102, 0.11, -0.016],
        [0.547, 0.087, 0.097, -0.013],
        [0.556, 0.059, 0.056],
      ],
      shirt,
      false,
      0,
      8,
    )
  panel(chest, shirt, [
    [-0.01, 0.01, 0.235, -0.163],
    [-0.081, 0.081, 0.414, -0.178],
    [-0.097, 0.097, 0.495, -0.153],
    [-0.076, 0.076, 0.544, -0.115],
  ])
  if (suit && id % 3 !== 0) {
    panel(chest, id % 8 === 2 ? '#84424c' : '#495a74', [
      [-0.024, 0.024, 0.239, -0.176],
      [-0.012, 0.012, 0.448, -0.184],
      [-0.022, 0.022, 0.486, -0.168],
      [-0.019, 0.019, 0.51, -0.16],
    ])
  }
  const facing = tint(coat, 0.76).getStyle()
  for (const s of [-1, 1]) {
    panel(
      chest,
      facing,
      [
        [0, 0.008 * s, 0.217, -0.169],
        [0.049 * s, 0.14 * s, 0.355, -0.183, 0.049],
        [0.069 * s, 0.113 * s, 0.43, -0.189, 0.016],
        [0.071 * s, 0.158 * s, 0.442, -0.186, 0.008],
        [0.093 * s, 0.132 * s, 0.521, -0.15, -0.024],
      ],
      0.014,
    )
    if (suit)
      panel(chest, shirt, [
        [0.047 * s, 0.055 * s, 0.431, -0.194],
        [0.009 * s, 0.092 * s, 0.491, -0.179, 0.014],
        [0.023 * s, 0.073 * s, 0.537, -0.134],
      ])
  }
}

export function luggage(chest: T.Group, pack: boolean, id: number) {
  const hide = id === editorId ? '#13455a' : id % 8 === 1 ? '#733f2c' : '#32303a'
  const trim = id === editorId ? '#2a969e' : id % 8 === 1 ? '#ab6d48' : '#524e50'
  if (pack) {
    // The daypack has a recessed top and a separate zip pocket.
    for (const s of [-1, 1]) {
      panel(chest, hide, [
        [0.19 * s, 0.212 * s, 0.069, -0.164],
        [0.114 * s, 0.173 * s, 0.323, -0.18],
        [0.115 * s, 0.16 * s, 0.474, -0.182],
        [0.111 * s, 0.166 * s, 0.544, -0.113],
      ])
      rod(chest, hide, [0.14 * s, 0.531, -0.054], [0.14 * s, 0.413, 0.177], 0.041)
    }
    tailoring(
      chest,
      [
        [0.015, 0.133, 0.064, 0.173],
        [0.042, 0.19, 0.097, 0.184],
        [0.298, 0.178, 0.095, 0.179],
        [0.404, 0.155, 0.077, 0.166],
        [0.443, 0.099, 0.04, 0.16],
        [0.451, 0.004, 0.002, 0.156],
      ],
      hide,
      false,
      0,
      8,
    )
    box([chest, trim, 0, 0.14, 0.275, 0.246, 0.142, 0.055])
    box([chest, hide, 0, 0.184, 0.304, 0.222, 0.009, 0.005])
    box([chest, '#bea583', 0.092, 0.177, 0.308, 0.012, 0.032, 0.005])
  } else {
    panel(chest, hide, [
      [0.119, 0.154, 0.088, -0.195],
      [-0.002, 0.036, 0.295, -0.2],
      [-0.085, -0.047, 0.407, -0.215],
      [-0.161, -0.124, 0.525, -0.169],
      [-0.157, -0.12, 0.545, -0.092],
    ])
    panel(
      chest,
      hide,
      [
        [0.165, 0.197, 0.084, 0.115],
        [-0.069, -0.031, 0.4, 0.158],
        [-0.156, -0.122, 0.539, 0.07],
        [-0.157, -0.12, 0.545, -0.035],
      ],
      -0.012,
      false,
    )
    rod(chest, hide, [0.183, 0.091, 0.115], [0.243, 0.067, 0], 0.028)
    rod(chest, hide, [0.243, 0.067, 0], [0.189, 0.086, -0.148], 0.028)
    box([chest, hide, 0.14, 0.032, -0.169, 0.176, 0.14, 0.074])
    panel(
      chest,
      trim,
      [
        [0.073, 0.206, 0.024, -0.21],
        [0.051, 0.227, 0.045, -0.21],
        [0.051, 0.227, 0.104, -0.209],
      ],
      0.006,
      false,
    )
    box([chest, '#cc9d56', 0.14, 0.033, -0.218, 0.029, 0.022, 0.008])
  }
}

function muffler(chest: T.Group, id: number) {
  const wool = ['#8a3f4c', '#a57539', '#698389'][id % 3]
  surface(chest, 12, 6, (u, v, i, j) => {
    const a = 2 * pi * u
    const radius = [0.11, 0.162, 0.162, 0.155, 0.163, 0.141, 0.061][j]
    const y = [0.425, 0.451, 0.473, 0.49, 0.519, 0.561, 0.562][j] + 0.017 * Math.sin(a + v * 4)
    return [
      radius * Math.sin(a),
      y,
      radius * Math.cos(a) - 0.037 * (1 - v),
      tint(wool, [0.33, 0.85, 1.2, 0.57, 1.18, 0.89, 0.31][j]),
    ]
  })
  surface(
    chest,
    5,
    4,
    (u, v) => {
      return [
        0.006 + 0.101 * u + 0.017 * Math.sin(3 * v),
        0.191 + 0.276 * v + u * 0.015,
        -0.18 - 0.017 * v + 0.01 * Math.sin(12 * u),
        tint(wool, 0.81 + 0.29 * Math.sin(11 * u + v)),
      ]
    },
    true,
  )
  for (let j = 0; j < 6; j++) {
    const x = 0.011 + j * 0.016
    surface(
      chest,
      1,
      1,
      (u, v) => [
        x + u * 0.011,
        0.17 + 0.034 * v + x * 0.15,
        -0.18 + 0.006 * Math.sin(120 * x),
        tint(wool, 0.65 + 0.3 * v),
      ],
      true,
    )
  }
}

// Fit the jacket before it is bound into the skin. The coat is the first
// panel on the chest, a per-actor mesh from tailoring(). Keep the sleeves,
// neck and separate articulated details in their original joint space.
function fitJacket(chest: T.Group, style: number, pack: boolean) {
  const jacket = chest.children[0]
  if (!(jacket instanceof T.Mesh) || !jacket.geometry.userData.grid) return
  const { position, color } = jacket.geometry.attributes
  const cut = [0.045, -0.112, -0.064, 0.073][style]
  for (let k = 0; k < position.count; k++) {
    const x = position.getX(k),
      y = position.getY(k),
      z = position.getZ(k)
    const waist = Math.exp(-(((y - 0.185) / 0.128) ** 2))
    const low = 1 - T.MathUtils.smoothstep(y, -0.052, 0.046)
    const underarm = T.MathUtils.smoothstep(Math.abs(x), 0.118, 0.224)
    const collar = T.MathUtils.smoothstep(y, 0.333, 0.483)
    const shadow = 1 - 0.32 * underarm - 0.27 * collar - 0.17 * low - (pack && z > 0 ? 0.27 : 0)
    position.setXYZ(k, x * (1 + cut * waist + low * 0.04), y, z * (1 + low * 0.137))
    color.setXYZ(k, color.getX(k) * shadow, color.getY(k) * shadow, color.getZ(k) * shadow)
  }
  jacket.userData.hem = true
}

export function layers(chest: T.Group, id: number, coat: string, bag: boolean, pack: boolean) {
  const style = id % 4
  fitJacket(chest, style, pack)
  const long = style !== 0 && (id % 5 === 3 || id % 7 === 2 || id % 8 === 1)
  const hemColor = tint(coat, 0.64).getStyle()
  if (long) {
    const hem = tailoring(
      chest,
      [
        [-0.193, 0.26, 0.244],
        [-0.182, 0.261, 0.245],
        [-0.125, 0.256, 0.231],
        [-0.061, 0.25, 0.213],
        [0.014, 0.242, 0.184],
        [0.093, 0.21, 0.137],
      ],
      coat,
      true,
      0.45,
      12,
    )
    hem.userData.hem = true
  }
  // IDs 0, 4, 8 and 12 are also used for the office staff, the letter
  // carrier and musicians. Keep their chest badges and instruments visible.
  if (style === 0) {
    tailoring(
      chest,
      [
        [0.454, 0.17, 0.145, -0.013],
        [0.495, 0.154, 0.151, -0.009],
        [0.549, 0.12, 0.125],
        [0.556, 0.066, 0.066],
      ],
      hemColor,
      false,
      0,
      8,
    )
    if (id % 3 === 0)
      tailoring(
        chest,
        [
          [0.237, 0.066, 0.062, 0.116],
          [0.314, 0.143, 0.084, 0.139],
          [0.45, 0.179, 0.126, 0.081],
          [0.534, 0.148, 0.118, 0.059],
          [0.541, 0.096, 0.059, 0.043],
        ],
        coat,
        true,
        1.02,
        8,
      )
  } else if (style === 3) muffler(chest, id)
  else lapels(chest, coat, id, style === 2)
  const y = style === 0 ? 0.498 : style === 3 ? 0.441 : 0.222
  const closure = panel(chest, hemColor, [
    [-0.009, 0.009, -0.02, long ? -0.207 : -0.195],
    [-0.009, 0.009, 0.057, -0.174],
    [-0.009, 0.009, 0.215, -0.156],
    [-0.009, 0.009, y, style === 0 ? -0.164 : -0.175],
  ])
  closure.userData.hem = true
  if (style === 1 || style === 2) {
    for (let j = 0; j < 3; j++) {
      const z = 0.167 + j * 0.008
      surface(
        chest,
        2,
        2,
        (u, v) => [
          (u - 0.5) * (v === 0.5 ? 0.022 : 0.014),
          0.192 - j * 0.068 + (v - 0.5) * 0.021,
          -z + 0.007 * Math.abs(u - 0.5) + 0.015 * Math.abs(v - 0.5),
          tint('#29252b', 0.8 + 0.7 * v),
        ],
        true,
      )
    }
  }
  if (bag) luggage(chest, pack, id)
  for (const s of [-1, 1]) {
    if (style !== 1 || s < 0) {
      const slant = style === 2 ? 0.015 : 0.069
      panel(
        chest,
        hemColor,
        [
          [0.088 * s, 0.181 * s, 0.068, -0.176, slant],
          [0.088 * s, 0.181 * s, 0.088, -0.179, slant],
        ],
        0.005,
      )
    }
  }
}

export function shoe(p: T.Group, i: number, white: boolean) {
  const casual = i % 4 === 0 || i % 3 === 0
  const upper = white ? '#dedbd2' : ['#413027', '#2d2833', '#242537', '#39343b', '#545a61'][i % 5]
  const sole = casual ? '#beb5ac' : '#1e1e2a'
  // Broad toe box and heel, a distinct welt and a narrower neck that
  // disappears inside the trouser leg even as the ankle pitches forward.
  const rings = [
    [-0.114, 0, 0, -0.047],
    [-0.114, 0.061, 0.14, -0.047],
    [-0.09, 0.066, 0.143, -0.047],
    [-0.086, 0.064, 0.139, -0.047],
    [-0.048, 0.065, 0.132, -0.044],
    [0.008, 0.055, 0.074, -0.009],
    [0.051, 0.041, 0.044, 0],
  ]
  surface(p, 10, 6, (u, v, k, j) => {
    const [y, rx, rz, z0] = rings[j]
    const a = u * 2 * pi,
      x = Math.sin(a),
      z = Math.cos(a)
    const width = rx * (1 - 0.076 * z)
    const c = tint(j <= 2 ? sole : upper, [0.23, 0.66, 1.07, 0.39, 1.21, 0.91, 0.44][j])
    return [width * Math.sign(x) * Math.abs(x) ** 0.72, y, z0 + rz * z, c]
  })
  for (let j = 0; j < 3; j++) {
    surface(
      p,
      2,
      1,
      (u, v) => {
        const y = -0.032 + j * 0.012 + v * 0.005 + (u - 0.5) * 0.006
        return [
          (u - 0.5) * 0.063,
          y,
          -0.106 + 1.68 * y + 0.043 * Math.abs(u - 0.5),
          tint(casual ? '#d4cebf' : '#12121b', 0.62 + 0.4 * v),
        ]
      },
      true,
    )
  }
}
