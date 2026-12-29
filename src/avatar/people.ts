import { carriesUmbrella, UmbrellaMotion } from '../umbrella'
import { registerCanopy } from './canopySpace'
import { registerServiceRig } from './cafeRig'
import { inHall, inCafe } from '../district'
import { clothes, editorId, checksPhone } from './wardrobe'
import { physique } from './physique'
import type { Season } from '../calendar'
import { initialStyle, tint } from './life/styleData'
import { frames, sleeveTrim } from './life/styleModel'
import * as T from 'three'
import { box, bake, group, rod, tube, round, ball, pi, part } from './model'
import { rng, canvas, texture } from './textures'
import { ankle } from './gait'
import { dressPedestrian } from './crowd'
import { heroBoot, jacket, satchel, scarf, tailoring, trimDetails } from './traveler'
import { identity, lids, skinTone } from './complexion'
import { portrait, neck } from './portrait'
import { hand, layers, luggage, openCanopy, shoe } from './rainwear'
import { customerId } from '../appointment'
import { readerId } from '../parkWalk'
const fabricCanvas = canvas(256)
const rand = rng(47)
const fibers = fabricCanvas.createImageData(256, 256)
for (let i = 0; i < 256; i++)
  for (let j = 0; j < 256; j++) {
    const v = Math.round(211 + ((i + j) % 3) * 7 + rand() * 32)
    const k = (j * 256 + i) * 4
    fibers.data[k] = fibers.data[k + 1] = fibers.data[k + 2] = v
    fibers.data[k + 3] = 255
  }
fabricCanvas.putImageData(fibers, 0, 0)
const fabric = texture(fabricCanvas, true)
const weave = new T.MeshStandardMaterial({
  map: fabric,
  vertexColors: true,
  roughness: 0.64,
  metalness: 0.17,
})
const skinFinish = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 })
const shade = canvas(80),
  grad = shade.createRadialGradient(40, 40, 0, 40, 40, 40)
grad.addColorStop(0, '#00000ef0')
grad.addColorStop(0.48, '#02040db1')
grad.addColorStop(1, '#08041200')
shade.fillStyle = grad
shade.fillRect(0, 0, 80, 80)
const shadowMat = new T.MeshBasicMaterial({
  map: texture(shade),
  transparent: true,
  depthWrite: false,
})
const softShadow = shadowMat.clone()
softShadow.opacity = 0.47
// The outer transform belongs to the pedestrian controller. Only the
// clothing rig is replaced, leaving gait, routes, seats and positions intact.
export function actor(
  parent: T.Object3D,
  hero: boolean,
  season: Season,
  ...args: Parameters<typeof rig> extends [T.Object3D, boolean, Season, UmbrellaMotion, ...infer R]
    ? R
    : never
) {
  const root = group(parent)
  const gear = new UmbrellaMotion(args[1] ?? 0)
  let outfit = rig(root, hero, season, gear, ...args)
  function dress(next: Season) {
    if (next === season) return
    const old = outfit.root
    outfit = rig(root, hero, next, gear, ...args)
    season = next
    old.removeFromParent()
    old.traverse((m) => {
      if (!(m instanceof T.Mesh)) return
      // Rig geometry is baked per person. The mapped skin and cloth materials
      // are shared. Only the transparent umbrella fabric owns its material.
      m.geometry.dispose()
      if (m instanceof T.SkinnedMesh) m.skeleton.dispose()
      if (m.material.userData.owned) m.material.dispose()
      if (m.material instanceof T.MeshPhongMaterial && m.material.transparent) m.material.dispose()
    })
  }
  return { root, dress, pose: (...p: Parameters<typeof outfit.pose>) => outfit.pose(...p) }
}

function rig(
  parent: T.Object3D,
  hero: boolean,
  season: Season,
  gear: UmbrellaMotion,
  color = '#242838',
  index = 0,
  likeness?: number,
  style = initialStyle,
  staff = false,
  seated = false,
) {
  likeness ??= hero ? style.face : identity(hero, index)
  const root = group(parent),
    body = group(root),
    chest = group(body, 0, 0.92, 0)
  const {
    height,
    joint,
    torso: frameWidth,
    hips,
    depth: frameDepth,
    arm: armWidth,
    bend,
  } = physique(index, likeness, hero)
  const choice = clothes(index, season)
  const commuter = !staff && !hero
  const bulk = commuter ? choice.bulk : 1
  const torso = frameWidth * bulk,
    depth = frameDepth * bulk,
    thickness = armWidth * bulk
  body.scale.y = seated ? 1 : height
  chest.scale.set(torso, 1, depth)
  root.userData.stature = height
  const summer = season === 'summer',
    winter = season === 'winter',
    spring = season === 'spring'
  const palette = summer
    ? ['#e2efef', '#b7ccde', '#fff0ce', '#95bbaf', '#f3e2e3']
    : spring
      ? ['#d4e8cf', '#f0e5cf', '#a0bdda', '#ffd9c9', '#b5a9b9']
      : winter
        ? ['#313841', '#4b4541', '#26334a', '#5a3d44', '#373e3b']
        : ['#ae6738', '#82462c', '#535027', '#794039', '#d59857']
  const coat = staff
      ? color
      : '#' +
        new T.Color(hero ? tint(style, 'fabric') : color)
          .lerp(
            new T.Color(commuter ? choice.colour : palette[index % 5]),
            commuter
              ? choice.weight
              : summer
                ? 0.25 + 0.16 * (index % 4)
                : spring
                  ? 0.51
                  : winter
                    ? 0.64
                    : 0.37,
          )
          .getHexString(),
    jeans = hero
      ? '#272e3c'
      : commuter
        ? choice.trousers
        : ['#272839', '#454654', '#39302d', '#244054'][index % 4],
    dark = '#10121a',
    skin = skinTone(likeness)
  const arms: T.Group[] = [],
    elbows: T.Group[] = [],
    legs: T.Group[] = [],
    shins: T.Group[] = [],
    boots: T.Group[] = []
  const shadow = part(root, new T.PlaneGeometry(1.47, 0.94), shadowMat, 0, 0.028, 0)
  shadow.rotation.x = -pi / 2
  shadow.visible = !staff
  const umbrella = !staff && !seated && carriesUmbrella(index)
  const joints: T.Group[] = []
  function batch(p: T.Group, face = false) {
    trimDetails(p, hero)
    if (!hero) {
      joints.push(p)
      return
    }
    bake(p)
    p.children.forEach((child) => {
      const o = child as T.Mesh
      if (o.material instanceof T.MeshLambertMaterial && !o.material.map)
        o.material = face ? skinFinish : weave
    })
  }
  const flare = Math.max(1, (hips * 0.91) / torso),
    hemDepth = Math.max(1, 0.915 / depth)
  tailoring(
    chest,
    [
      [-0.048, 0.231 * flare, 0.173 * hemDepth],
      [-0.042, 0.239 * flare, 0.175 * hemDepth],
      [-0.024, 0.24 * flare, 0.174 * hemDepth],
      [-0.01, 0.237 * flare, 0.172 * hemDepth],
      [0.014, 0.236 * flare, 0.171 * hemDepth],
      [0.043, 0.233 * flare, 0.165 * hemDepth],
      [0.076, 0.231 * (0.47 + 0.53 * flare), 0.161 * (0.5 + 0.5 * hemDepth)],
      [0.117, 0.221, 0.155],
      [0.146, 0.209, 0.149],
      [0.168, 0.22, 0.149],
      [0.21, 0.224, 0.146],
      [0.245, 0.212, 0.145],
      [0.29, 0.225, 0.15],
      [0.342, 0.235, 0.15, -0.009],
      [0.389, 0.247, 0.151, -0.01],
      [0.433, 0.25, 0.144, -0.015],
      [0.469, 0.252, 0.134, -0.01],
      [0.502, 0.229, 0.116, -0.018],
      [0.521, 0.181, 0.104, -0.017],
      [0.544, 0.114, 0.096, -0.02],
      [0.55, 0.085, 0.066],
    ],
    coat,
    hero,
    1.55,
    hero ? 16 : 12,
  )
  neck(chest, skin, hero)
  ball([chest, jeans, 0, -0.039, 0, 0.424 * flare, 0.144, 0.258 * hemDepth])
  if (hero && !summer) jacket(chest, style)
  else if (staff) {
    const apron = ['#24334a', '#6d3325', '#24514c', '#34383c'][index % 4]
    round([chest, apron, 0, 0.129, -0.15, 0.36, 0.489, 0.055])
    round([chest, apron, 0, 0.006, -0.01, 0.49, 0.111, 0.344])
    round([chest, '#fcf3d9', 0.093, 0.286, -0.183, 0.124, 0.053, 0.014])
    for (const side of [-1, 1])
      rod(chest, apron, [0.13 * side, 0.332, -0.161], [0.106 * side, 0.508, -0.117], 0.016)
  } else if (summer || (spring && !choice.jacket)) {
    const trim = summer ? '#f5f0e6' : palette[(index + 1) % 5]
    tailoring(
      chest,
      [
        [0.503, 0.136, 0.114, -0.013],
        [0.527, 0.116, 0.104, -0.015],
        [0.55, 0.101, 0.098, -0.012],
        [0.565, 0.076, 0.081],
      ],
      trim,
      true,
      0,
      12,
    )
    if (spring || index % 3 === 1) {
      for (const side of [-1, 1]) {
        const collar = round([chest, trim, side * 0.055, 0.488, -0.147, 0.071, 0.095, 0.019])
        collar.rotation.z = side * 0.46
      }
      for (let i = 0; i < 5; i++)
        ball([chest, '#fdf2cd', 0, 0.4 - i * 0.077, -0.163, 0.013, 0.013, 0.012])
      round([chest, trim, -0.112, 0.326, -0.141, 0.083, 0.083, 0.014]).rotation.y = 0.32
    }
  } else {
    layers(chest, index, coat, choice.bag, choice.pack)
    if (choice.scarf) {
      const wool = ['#995047', '#d3bc9a', '#547e81', '#c58f51', '#574b6c'][index % 5]
      tailoring(
        chest,
        [
          [0.434, 0.154, 0.158, -0.02],
          [0.465, 0.174, 0.18, -0.022],
          [0.521, 0.153, 0.158, -0.013],
          [0.529, 0.168, 0.148, -0.01],
          [0.561, 0.151, 0.134],
          [0.584, 0.112, 0.124],
          [0.591, 0.073, 0.091],
        ],
        wool,
        true,
        0.47,
        12,
      )
      if (index % 3 !== 0) {
        const tail = round([chest, wool, -0.063, 0.323, -0.171, 0.102, 0.34, 0.036])
        tail.rotation.z = -0.16
        for (const y of [0.173, 0.19])
          box([chest, '#e6d1a9', -0.086, y, -0.19, 0.098, 0.006, 0.003]).rotation.z = -0.16
      }
    }
  }
  if (commuter && choice.bag && !choice.jacket) luggage(chest, choice.pack, index)
  if (commuter && index === editorId) {
    // The small red ticket case stays clipped to the strap all day.
    round([chest, '#bd4334', 0.124, 0.337, -0.164, 0.068, 0.103, 0.02])
    box([chest, '#fce6bf', 0.124, 0.345, -0.176, 0.047, 0.044, 0.004])
  }
  // Match the cafe regular and park visitor across seasons.
  if (!hero && !staff && (index === customerId || index === readerId)) {
    const teal = index === readerId
    for (const side of [-1, 1]) {
      const s = 0.137 * side
      rod(chest, '#66412a', [s, 0.461, 0.128], [s, 0.506, -0.109], 0.019)
      rod(chest, '#784731', [s, 0.506, -0.109], [s, 0.19, -0.151], 0.018)
      rod(chest, '#66412a', [s, 0.19, -0.151], [s * 1.53, 0.096, 0.107], 0.015)
    }
    round([chest, teal ? '#123c45' : '#ab551f', 0, 0.24, 0.216, 0.348, 0.429, 0.185])
    round([chest, teal ? '#1d958f' : '#ed9929', 0, 0.264, 0.252, 0.331, 0.377, 0.14])
    round([chest, teal ? '#227479' : '#de7e1c', 0, 0.152, 0.322, 0.276, 0.155, 0.046])
    box([chest, '#613d26', 0, 0.194, 0.347, 0.241, 0.012, 0.011])
    box([chest, '#fff0d5', 0, 0.34, 0.326, 0.073, 0.049, 0.013])
  }
  batch(chest)
  const pack = hero ? group(chest) : null
  if (pack) {
    satchel(pack, style)
    batch(pack)
  }
  const head = group(chest, 0, 0.557, 0),
    features = group(head, 0, -0.557, 0)
  head.position.y += hero ? 0.027 : 0.018
  head.scale.x = (hero ? 0.89 : 0.906 + 0.03 * Math.sin(index * 4.79)) / torso
  head.scale.y = hero ? 0.918 : 0.922 + 0.044 * Math.cos(index * 1.96)
  head.scale.z = 0.916 / depth
  if (!seated) head.scale.y /= Math.sqrt(height)
  const eyes = group(head, 0, 0.693 - 0.557, 0)
  portrait(features, eyes, hero, skin, index, likeness, style)
  if (hero) frames(features, style)
  else if ([3, 6, 11, 13].includes(likeness) || index === editorId || index % 13 === 2)
    frames(features, { ...style, glasses: likeness === 13 || index === editorId ? 1 : 2 })
  batch(features, true)
  batch(eyes, true)
  const eyelids = hero ? lids(features) : null
  const tail = hero && winter ? scarf(chest, style) : null
  for (const s of [-1, 1]) {
    const arm = group(body, s * joint, 1.344, -0.01)
    arm.scale.set(0.77 * thickness, 1, 0.88 * thickness)
    arms.push(arm)
    if (summer)
      tailoring(
        arm,
        [
          [-0.327, 0.047, 0.051],
          [-0.273, 0.054, 0.057],
          [-0.214, 0.063, 0.066],
          [-0.132, 0.073, 0.076],
        ],
        skin,
        true,
        0.1,
        10,
      )
    const sleeve = tailoring(
      arm,
      [
        ...(summer
          ? ([
              [-0.186, 0.069, 0.071],
              [-0.183, 0.089, 0.094],
              [-0.168, 0.088, 0.092],
            ] as [number, number, number][])
          : ([
              [-0.324, 0.051, 0.065],
              [-0.31, 0.077, 0.076],
              [-0.285, 0.07, 0.077],
              [-0.244, 0.077, 0.081],
              [-0.204, 0.076, 0.085],
              [-0.17, 0.079, 0.088],
            ] as [number, number, number][])),
        [-0.146, 0.086, 0.088],
        [-0.08, 0.084, 0.093],
        [-0.024, 0.092, 0.106],
        [0.028, 0.089, 0.104],
        [0.055, 0.078, 0.094, 0, -0.008 * s],
        [0.079, 0.061, 0.081, 0, -0.022 * s],
        [0.091, 0.048, 0.051, 0, -0.043 * s],
        [0.098, 0.001, 0.001, 0, -0.063 * s],
      ],
      coat,
      hero,
      1.2,
      hero ? 16 : 12,
    )
    // Anchor the cap of a skinned sleeve to the shoulder seam.
    if (!hero) sleeve.userData.shoulder = chest
    if (hero && !summer && style.coat) sleeveTrim(arm, s, style.coat)
    else if (hero && !summer) {
      rod(arm, '#7df9ff', [s * 0.093, -0.036, -0.054], [s * 0.096, -0.094, 0.008], 0.012)
      rod(arm, '#7df9ff', [s * 0.096, -0.094, 0.008], [s * 0.091, -0.076, 0.056], 0.012)
      tube([arm, '#141923', 0, -0.143, 0, 0.188, 0.056, 0.206])
      tube([arm, s > 0 ? '#bdc4cf' : '#39edff', 0, -0.133, 0, 0.19, 0.012, 0.209])
      round([arm, '#252439', s * 0.074, -0.088, 0, 0.032, 0.087, 0.112])
    }
    if (summer) ball([arm, skin, 0, -0.293, 0, 0.106, 0.12, 0.111])
    else ball([arm, coat, 0, -0.293, 0, 0.153, 0.158, 0.153])
    batch(arm)
    const elbow = group(arm, 0, -0.292, 0)
    elbows.push(elbow)
    if (summer)
      tailoring(
        elbow,
        [
          [-0.315, 0.033, 0.037],
          [-0.268, 0.033, 0.036],
          [-0.213, 0.038, 0.041],
          [-0.118, 0.051, 0.054],
          [-0.064, 0.054, 0.057],
          [0.018, 0.05, 0.053],
        ],
        skin,
        true,
        0.04,
        10,
      )
    else
      tailoring(
        elbow,
        [
          [-0.29, 0.042, 0.053],
          [-0.276, 0.055, 0.064],
          [-0.253, 0.059, 0.067],
          [-0.234, 0.066, 0.07],
          [-0.221, 0.062, 0.068],
          [-0.2, 0.063, 0.067],
          [-0.166, 0.064, 0.07],
          [-0.15, 0.068, 0.074],
          [-0.105, 0.074, 0.081],
          [-0.063, 0.07, 0.08],
          [-0.025, 0.076, 0.081],
          [0.015, 0.072, 0.075],
          [0.046, 0.057, 0.066],
        ],
        coat,
        hero,
        1.1,
      )
    if (summer) {
      if (s < 0 && index % 2 === 0) tube([elbow, dark, 0, -0.251, 0, 0.079, 0.022, 0.08])
    } else if (hero) tube([elbow, dark, 0, -0.271, 0, 0.117, 0.047, 0.13])
    else tube([elbow, dark, 0, -0.28, 0, 0.127, 0.041, 0.144])
    if (hero && !summer && s < 0) tube([elbow, '!#37f4fe', 0, -0.266, 0, 0.12, 0.012, 0.132])
    if (winter && (hero || (commuter && index % 3 === 1))) hand(elbow, s, false, dark, true)
    else hand(elbow, s, umbrella && s < 0, skin)
    batch(elbow)
    const leg = group(body, s * 0.098 * hips, 0.92, 0)
    leg.scale.set(hips, 1, 0.92 + (depth - 0.9) * 0.46)
    legs.push(leg)
    tailoring(
      leg,
      [
        [-0.451, 0.073, 0.074],
        [-0.415, 0.084, 0.088],
        [-0.382, 0.078, 0.083],
        [-0.345, 0.09, 0.093],
        [-0.305, 0.088, 0.095],
        [-0.277, 0.093, 0.096],
        [-0.226, 0.094, 0.11],
        [-0.18, 0.099, 0.11],
        [-0.133, 0.096, 0.116],
        [-0.071, 0.098, 0.109],
        [-0.012, 0.076, 0.091],
        [0.009, 0.063, 0.071],
      ],
      jeans,
      hero,
      1.3,
    )
    if (hero) {
      round([leg, '#292c3c', s * 0.088, -0.213, 0.015, 0.054, 0.167, 0.178])
      round([leg, '#171a25', s * 0.106, -0.16, 0.022, 0.043, 0.048, 0.183])
      tube([leg, dark, 0, -0.306, 0, 0.198, 0.028, 0.216])
      rod(leg, '#373e4b', [s * 0.094, -0.087, 0.045], [s * 0.083, -0.348, 0.027], 0.007)
    }
    ball([leg, jeans, 0, -0.421, 0, 0.161, 0.159, 0.166])
    batch(leg)
    const shin = group(leg, 0, -0.421, 0)
    shins.push(shin)
    tailoring(
      shin,
      [
        [-0.396, 0.048, 0.049],
        [-0.35, 0.057, 0.066],
        [-0.339, 0.068, 0.076],
        [-0.324, 0.069, 0.074],
        [-0.304, 0.063, 0.07],
        [-0.282, 0.069, 0.068],
        [-0.261, 0.062, 0.072],
        [-0.217, 0.069, 0.078],
        [-0.163, 0.071, 0.082],
        [-0.121, 0.075, 0.082],
        [-0.087, 0.073, 0.081],
        [-0.053, 0.081, 0.084],
        [-0.012, 0.082, 0.083],
        [0.046, 0.074, 0.079],
      ],
      jeans,
      hero,
      1.45,
    )
    // Keep the sole width independent of the cut of the trousers.
    if (commuter && choice.relaxed)
      for (const panel of shin.children) {
        if (!(panel instanceof T.Mesh)) continue
        const g = panel.geometry as T.BufferGeometry
        const pos = g.attributes.position
        for (let j = 0; j < pos.count; j++) {
          const b = 1 + 0.34 * T.MathUtils.smoothstep(-pos.getY(j), 0.08, 0.33)
          pos.setX(j, pos.getX(j) * b)
          pos.setZ(j, pos.getZ(j) * b)
        }
        g.computeVertexNormals()
      }
    batch(shin)
    const foot = group(shin, 0, -0.388, 0)
    foot.scale.x = 0.89 / hips
    boots.push(foot)
    if (hero) heroBoot(foot, s, style)
    else shoe(foot, index, commuter && choice.sneakers)
    batch(foot)
  }
  const canopy = umbrella ? group(elbows[0], 0, -0.343, 0) : null
  let frame: T.Group | undefined
  if (canopy) {
    const ribs = new T.Group()
    openCanopy(canopy, ribs, hero ? 3 : index)
    // Translucent vinyl keeps the view through the player's umbrella clear.
    // Keep the handle, shaft and ribs opaque when batching the rest.
    const fabric = hero ? (ribs.children[0] as T.Mesh) : null
    fabric?.removeFromParent()
    // The shaft keeps its diameter. Only the ribs and runner move around
    // the ferrule. Bind one additional joint on the pedestrian's existing skin.
    batch(canopy)
    batch(ribs)
    canopy.add(ribs)
    registerCanopy(parent, ribs)
    canopy.name = 'umbrella/grip'
    ribs.name = 'umbrella/ribs'
    frame = ribs
    if (fabric) {
      fabric.material = new T.MeshPhongMaterial({
        color: 0xbed2de,
        transparent: true,
        opacity: 0.26,
        side: T.DoubleSide,
        depthWrite: false,
        shininess: 63,
      })
      ribs.add(fabric)
    }
  }
  // The booklet is part of the same skin as the reader. Its spine follows
  // the hands as their grip rises, with no extra per-page draw calls.
  const programme = seated ? group(body, 0, 1.16, -0.469) : null
  if (programme) {
    for (const side of [-1, 1]) {
      const page = group(programme, side * 0.065, 0, 0.011)
      page.rotation.y = -side * 0.18
      box([page, index % 2 ? '#18494c' : '#9b4635', 0, 0, -0.009, 0.135, 0.18, 0.009])
      box([page, '#fcf2d4', 0, 0, 0, 0.13, 0.176, 0.01])
      box([page, '#524235', 0, 0.056, 0.006, 0.084, 0.012, 0.001])
      for (let j = 0; j < 10; j++)
        box([
          page,
          '#7c7063',
          0,
          0.039 - 0.009 * j,
          0.006,
          0.082 + 0.014 * Math.cos(j),
          0.003,
          0.001,
        ])
      if (side > 0) {
        box([page, '#e9bb80', 0, 0.053, -0.015, 0.102, 0.013, 0.003])
        box([page, '#e9bb80', 0, 0.034, -0.015, 0.071, 0.006, 0.003])
      }
    }
    // Place the booklet in a single rigid batch before binding its joint.
    bake(programme)
    joints.push(programme)
  }
  // Only people who use a phone need this joint. Keep it on the right
  // wrist so the left hand can still hold a wet, folded umbrella.
  const device =
    !hero && !staff && !seated && checksPhone(index)
      ? group(elbows[1], -0.059, -0.352, -0.077)
      : null
  if (device) {
    box([device, '#1d2530', 0, 0, 0, 0.093, 0.016, 0.136])
    box([device, '#bfdbdc', 0, 0.009, 0, 0.081, 0.003, 0.114])
    for (let i = 0; i < 3; i++)
      box([device, '#428389', 0.006, 0.011, -0.026 + i * 0.022, 0.05, 0.001, 0.009])
    batch(device)
  }
  let reachPhone = 0
  const detail = hero ? null : dressPedestrian(root, joints, legs, staff)
  if (!hero && index === customerId)
    registerServiceRig(parent, { body, chest, head, arms, elbows, legs, shins, boots, joint })
  const feet = [ankle(), ankle()]
  let sprint = 0,
    reading = 0,
    previous = -1
  const wrist = new T.Quaternion(),
    upper = new T.Quaternion()
  let binding = true
  const pose = (
    stride: number,
    power: number,
    run: number,
    t: number,
    distance = 0,
    wet = false,
    gesture = 0,
    density = 1,
    sitting = 1,
    grade = 0,
    slope = 0,
  ) => {
    if (device) {
      const hold = Number(gesture === 2 && gear.carry < 0.05)
      const dt = t - previous
      reachPhone =
        dt < 0 || dt > 0.25 ? hold : reachPhone + (hold - reachPhone) * (1 - Math.exp(-dt * 9))
      device.scale.setScalar(Math.max(0.0001, reachPhone))
    }
    if (canopy && frame) {
      const { x, z } = parent.position
      if (!binding) gear.update(t, x, z, wet)
      const { carry, raised, spread } = gear
      parent.userData.umbrella = spread
      parent.userData.carry = carry
      const k = Math.max(0.0001, carry)
      canopy.visible = carry > 0 && gesture !== 4
      canopy.scale.set(k / (0.77 * thickness), k * (0.62 + 0.38 * raised), k / (0.88 * thickness))
      // A folded rib runs down the shaft. Preserve its length as far as
      // possible instead of shrinking the whole umbrella into the hand.
      const radius = 0.069 + 0.931 * spread
      const length = Math.sqrt(1 + 5.84 * (1 - radius * radius))
      frame.scale.set(radius, length, radius)
      frame.position.y = 0.96 * (1 - length)
    }
    const { x, z } = parent.position
    const interior = inHall(x, z) || inCafe(x, z)
    density *= parent.userData.sight ?? 1
    detail?.(distance, density, interior)
    shadow.material = interior ? softShadow : shadowMat
    const taxi = gesture === 4
    shadow.visible =
      grade < 0.09 && gesture !== 3 && !taxi && !staff && density > 0.45 && distance < 39
    power = T.MathUtils.clamp(power, 0, 1)
    run = T.MathUtils.clamp(run, 0, 1)
    const dt = t - previous
    previous = t
    if (!hero || dt < 0 || dt > 0.2) sprint = run
    else sprint += (run - sprint) * (1 - Math.exp(-dt * 16))
    const turn: number = parent.userData.shoulder ?? 0
    const giveWay = Math.abs(turn)
    const lead = (parent.userData.lead ?? 0) as number
    const settle = (parent.userData.settle ?? 0) as number
    const fast = power * sprint,
      waiting = 1 - power
    // The film clock may jump or run backwards. Use held glances and uneven
    // blinks derived from that clock so a cut always restores the same pose.
    const rhythm = T.MathUtils.euclideanModulo(
      t + (hero ? 0 : index * 3.67 + 0.63),
      15.41 + 0.98 * Math.sin(index * 1.8),
    )
    const ramp = T.MathUtils.smoothstep
    const scan = ramp(rhythm, 3.67, 4.14) - ramp(rhythm, 5.06, 5.81)
    const check = ramp(rhythm, 8.91, 9.4) - ramp(rhythm, 10.08, 10.64)
    const glance = (scan - 0.76 * check) * (index % 2 ? -1 : 1)
    const attention = hero ? 0.144 * waiting : 0.087 + 0.248 * waiting
    const blink = rhythm - (rhythm < 2 ? 0.24 : rhythm < 6 ? 3.75 : rhythm < 10 ? 8.97 : 11.52)
    eyes.scale.y = 1 - 0.94 * (ramp(blink, -0.086, -0.012) - ramp(blink, 0.015, 0.138))
    const breathe = Math.sin(t * (1.83 + 0.3 * Math.sin(index * 1.24)) + index * 1.77)
    // Transfer weight between planted feet when waiting. Oppose the hip
    // shift at the ankles, compensating for the vertical reach lost to roll.
    const ease = waiting * Math.sin(t * 0.61 + index * 4.37)
    const balance = ease * (hero ? 0.034 : 0.046)
    const shift = Math.sin(stride - 0.4) * power
    const angle = Math.cos(stride - 0.1) * power
    const offset = balance + shift * (0.033 - 0.017 * sprint)
    const spread = 0.052 - 0.068 * power
    const roll = offset * 1.25
    const leftRise = 0.4 * (spread + roll) ** 2
    const rightRise = 0.4 * (spread - roll) ** 2
    // For walking the pelvis peaks as the foot passes under the body.
    // At a run the low point is later, as the supporting knee compresses.
    const hip = Math.min(
      0.913 -
        0.02 * power -
        0.011 * fast -
        Math.cos(stride * 2 - sprint * 1.17) * (0.023 * power + 0.019 * fast),
      feet[0].track(stride, -1, power, sprint, slope, grade) - leftRise,
      feet[1].track(stride, 1, power, sprint, slope, grade) - rightRise,
    )
    body.position.set(offset, hip - 0.92, 0)
    const impact = power * Math.cos(stride * 2 - 0.73)
    const lift = 0.0045 * breathe * waiting
    chest.rotation.set(
      -0.019 -
        bend -
        0.042 * power -
        0.14 * fast -
        0.052 * settle +
        lift -
        impact * (0.009 + 0.012 * sprint),
      -angle * (0.11 + 0.058 * sprint) +
        0.024 * ease +
        0.11 * attention * glance +
        0.42 * turn +
        0.075 * lead,
      -0.025 * shift + 0.023 * ease - 0.038 * turn,
      'YXZ',
    )
    chest.position.y = 0.92 + lift
    const nod = (hero ? 0.02 : index % 5 === 2 ? -0.103 * waiting : 0) - 0.047 * check * waiting
    head.rotation.x =
      nod + 0.53 * bend + power * 0.03 + fast * 0.133 + 0.011 * impact - 0.012 * breathe * waiting
    head.rotation.y = -0.8 * chest.rotation.y + attention * glance - 0.13 * turn + 0.28 * lead
    head.rotation.z = shift * 0.017 - 0.032 * ease + 0.027 * waiting * glance
    if (index === readerId && !hero) {
      reading += ((parent.userData.reading ? 1 : 0) - reading) * (1 - Math.exp(-dt * 5))
      head.rotation.y += reading * 0.24 * Math.sin(t * 1.65)
      head.rotation.x -= reading * (0.151 + 0.056 * Math.sin(t * 2.3))
    }
    if (pack) {
      // The load follows the torso a fraction of a step late.
      pack.rotation.y = 0.035 * power * Math.sin(stride - 0.7)
      pack.rotation.z = -0.024 * shift
      pack.position.y = 0.008 * power * Math.cos(2 * stride - 1.25) + 0.006 * fast
    }
    for (let j = 0; j < 2; j++) {
      const sign = j ? 1 : -1,
        step = sign * angle
      const foot = feet[j]
      foot.solve(hip + (j ? rightRise : leftRise))
      legs[j].rotation.set(foot.thigh, 0, sign * spread - roll, 'ZXY')
      shins[j].rotation.x = foot.knee
      boots[j].rotation.set(foot.ankle, -sign * 0.073 * waiting, -legs[j].rotation.z, 'XZY')
      const arm = arms[j]
      arm.position
        .set(sign * joint, 0.424 - sign * 0.006 * shift, -0.01)
        .applyQuaternion(chest.quaternion)
        .add(chest.position)
      const holding = canopy && gear.carry > 0 && !j
      if (!holding || gear.carry < 1) {
        // The wrist trails the upper arm, then the elbow folds on the drive
        // forward. At running pace the fist rises towards the lower chest.
        arm.rotation.set(
          -0.117 +
            0.037 * ease +
            sign * 0.06 * waiting -
            step * (0.351 + 0.617 * sprint) * (1 - 0.51 * giveWay) -
            fast * 0.205 +
            0.017 * breathe,
          sign * (0.068 * power + 0.184 * fast),
          sign * (0.202 + 0.013 * power - 0.05 * fast) - 0.012 * shift - sign * 0.102 * giveWay,
          'YXZ',
        )
        elbows[j].rotation.set(
          0.245 +
            0.17 * giveWay +
            0.159 * power +
            1.007 * fast +
            Math.max(0, -step) * (0.165 + 0.078 * sprint) -
            sign * 0.066 * shift,
          0,
          -sign * (0.125 - 0.065 * power - 0.03 * fast),
        )
      }
      if (holding) {
        if (gear.carry < 1) {
          upper.copy(arm.quaternion)
          wrist.copy(elbows[j].quaternion)
        }
        // Sweep the *closed* shaft in front of the body as the grip lifts.
        // Cancel the rotation of shoulder and forearm to steady the crown.
        const h = gear.raised,
          rest = 1 - h
        const flick = 4 * rest * h
        arm.rotation.set(
          0.12 + 0.15 * Math.abs(turn) + 0.042 * step - 0.16 * step * rest + 0.275 * flick,
          0,
          -0.212 - 0.11 * flick,
        )
        arm.quaternion.premultiply(chest.quaternion)
        elbows[j].rotation.set(
          0.66 + 1.312 * h + 0.17 * Math.abs(turn) - 0.044 * step + 0.027 * breathe,
          -0.26 * h,
          0,
          'YXZ',
        )
        if (gear.carry < 1) {
          arm.quaternion.slerp(upper, 1 - gear.carry)
          elbows[j].quaternion.slerp(wrist, 1 - gear.carry)
        }
        canopy.quaternion.multiplyQuaternions(arm.quaternion, elbows[j].quaternion).invert()
        canopy.rotateX(-2.88 * rest + 0.239 * h + 0.017 * breathe + 0.017 * angle - 0.07 * fast)
        canopy.rotateZ(-0.109 + 0.036 * ease + 0.013 * shift + 0.26 * rest - 0.2 * turn * h)
        canopy.rotateY(0.063 * glance + 0.045 * breathe)
      }
    }
    if (programme) programme.scale.setScalar(Math.max(0.0001, (sitting - 0.58) / 0.42))
    if ((programme || taxi) && sitting > 0) {
      const stand = (a: number, b: number) => a + (b - a) * sitting
      const glanceUp = 0.5 + 0.5 * Math.sin(t * 0.61 + index * 1.8)
      const duck = taxi ? Math.sin(Math.PI * sitting) : 0
      body.position.set(
        0.005 * ease,
        stand(body.position.y, taxi ? -0.403 : -0.317) - duck * 0.11,
        stand(0, 0.008),
      )
      chest.rotation.set(
        stand(chest.rotation.x, -0.145 + 0.017 * breathe) - 0.34 * Math.sin(Math.PI * sitting),
        0.027 * ease,
        0,
      )
      head.rotation.x = stand(
        head.rotation.x,
        taxi
          ? -0.05 + 0.03 * breathe - 0.22 * duck
          : -0.478 + 0.431 * glanceUp ** 9 + 0.02 * breathe,
      )
      head.rotation.y = 0.114 * ease
      if (programme) {
        programme.position.y = 1.153 + 0.015 * breathe
        programme.rotation.x = -0.644 + 0.029 * ease
      }
      for (let j = 0; j < 2; j++) {
        const sign = j ? 1 : -1
        legs[j].rotation.set(stand(legs[j].rotation.x, 1.341), 0, sign * 0.095 * sitting)
        shins[j].rotation.x = stand(shins[j].rotation.x, -1.374 + sign * 0.109)
        boots[j].rotation.set(
          stand(boots[j].rotation.x, 0.033 - sign * 0.109),
          -sign * 0.15 * sitting,
          -sign * 0.095 * sitting,
        )
        arms[j].position.set(sign * joint, 1.336, -0.069)
        arms[j].rotation.set(stand(arms[j].rotation.x, 0.393), 0, sign * 0.046)
        elbows[j].rotation.set(
          stand(elbows[j].rotation.x, 1.406 + 0.044 * breathe),
          sign * 0.237,
          0,
          'YXZ',
        )
      }
    } else if (gesture === 3) {
      // Fix the pelvis to the saddle and solve each leg to its pedal.
      body.position.set(0, 0.987 - height * 0.92, 0)
      chest.rotation.set(-0.32 + 0.017 * breathe, 0.01 * ease, 0)
      head.rotation.set(0.242, 0.054 * glance, 0)
      for (let j = 0; j < 2; j++) {
        const sign = j ? 1 : -1
        const forward = 0.128 + 0.146 * sign * Math.cos(stride),
          down = (0.987 - 0.414 - 0.146 * sign * Math.sin(stride)) / height
        const k = Math.acos(
          T.MathUtils.clamp(
            (down * down + forward * forward - 0.421 ** 2 - 0.388 ** 2) / (2 * 0.421 * 0.388),
            -1,
            1,
          ),
        )
        const a =
          Math.atan2(forward, down) + Math.atan2(0.388 * Math.sin(k), 0.421 + 0.388 * Math.cos(k))
        legs[j].rotation.set(a, 0, sign * 0.02)
        shins[j].rotation.x = -k
        boots[j].rotation.set(k - a, 0, 0)
        arms[j].position.set(sign * joint, 1.32, -0.127)
        arms[j].rotation.set(0.86, 0, sign * 0.084)
        elbows[j].rotation.set(0.584, 0, 0)
      }
    } else if (device && reachPhone > 0.002 && gear.carry < 0.05) {
      const h = reachPhone
      const tilt = 0.04 * Math.sin(t * 1.7 + index)
      head.rotation.x -= 0.36 * h
      chest.rotation.x -= 0.048 * h
      for (let j = 0; j < 2; j++) {
        const sign = j ? 1 : -1
        const arm = arms[j],
          forearm = elbows[j]
        const aim = (v: number, next: number) => v + (next - v) * h
        arm.rotation.set(
          aim(arm.rotation.x, 0.24 + tilt),
          aim(arm.rotation.y, sign * 0.29),
          aim(arm.rotation.z, sign * 0.045),
          'YXZ',
        )
        forearm.rotation.set(
          aim(forearm.rotation.x, 1.62 + tilt),
          aim(forearm.rotation.y, sign * 0.25),
          aim(forearm.rotation.z, sign * 0.13),
          'YXZ',
        )
      }
      device.rotation.set(-0.81, -0.44, 0.06)
    } else if (gesture === 2 && !(canopy && gear.carry > 0)) {
      const reach = 0.5 + 0.5 * Math.sin(t * 1.78 + index)
      head.rotation.x -= 0.197 * reach
      chest.rotation.x -= 0.092 * reach
      for (let j = 0; j < 2; j++) {
        const sign = j ? 1 : -1
        arms[j].rotation.set(0.235 + 0.118 * sign * reach, sign * 0.16, sign * 0.127)
        elbows[j].rotation.set(1.32 + sign * 0.19 * Math.sin(2.47 * t), 0, -sign * 0.35)
      }
    } else if (gesture === 1) {
      const beat = Math.max(0, Math.sin(t * 1.64 + index)) ** 2
      head.rotation.x += 0.103 * beat
      elbows[1].rotation.x += beat * 0.93
      arms[1].rotation.x += 0.21 * beat
    }
    eyelids?.(eyes.scale.y)
    tail?.(t, power, sprint)
  }
  pose(0, 0, 0, 0)
  binding = false
  return { root, pose }
}
