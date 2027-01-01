import * as T from 'three'
import { complexion, hairUV, lidWeight } from './complexion'

// A crowd of 26 people used to require up to 14 draw calls per pedestrian.
// Bind the rigid sections to a single indexed skin. Keep the original joint
// groups addressable for the guitar player and the people in the office.
// The foreground fade reaches opacity 0.16. Keep the cutout threshold below
// it, so solid fabric survives when the camera crosses a pedestrian.
const fabric = new T.MeshLambertMaterial({
  map: complexion,

  vertexColors: true,
  side: T.DoubleSide,
  alphaTest: 0.135,
})
// Approximate shop light on the skin and garments, without six extra real-time lights.
type Receiver = NonNullable<import('../world.ts').World['cafeTrial']>['pedestrian']
function skinMaterial(inside: boolean, far: boolean, receiver?: Receiver) {
  const mat = fabric.clone()
  mat.customProgramCacheKey = () =>
    (receiver ? 'terrace-' : 'street-') + Number(inside) + '-' + Number(far)
  const mix = { value: 0 },
    amount = { value: 1 },
    lobby = { value: 0 }
  mat.userData = { mix, amount, lobby }
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.meshBlend = mix
    shader.uniforms.amount = amount
    shader.uniforms.lobby = lobby
    shader.vertexShader =
      'varying float shopBounce;uniform float lobby;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      vec3 spot=(modelMatrix*vec4(transformed,1.)).xyz;
      float front=1.-smoothstep(1.,6.,abs(spot.x-42.4));
      shopBounce=${inside ? '0.72' : '0.065+front*.32+lobby*.44'};
    `,
      )
    shader.fragmentShader =
      'varying float shopBounce;uniform float meshBlend, amount;\n' +
      shader.fragmentShader
        // Unmapped cloth uses the reserved UV (0,0). Some WebKit renderers
        // sample black for a constant UV under anisotropic filtering. Still
        // sample unconditionally so the face and hair retain valid gradients.
        .replace(
          '#include <map_fragment>',
          `
          #ifdef USE_MAP
            vec4 garment=diffuseColor;
            #include <map_fragment>
            if(all(equal(vMapUv,vec2(0.)))) diffuseColor=garment;
          #endif
          `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      float noiseD=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(${far ? 'noiseD>=meshBlend' : 'noiseD<meshBlend'}||fract(noiseD*7.3)>amount)discard;
      outgoingLight+=diffuseColor.rgb*shopBounce*vec3(1.,.84,.69);
      #include <opaque_fragment>
    `,
        )
    receiver?.(shader, inside)
  }
  mat.userData.owned = true
  return mat
}
export function dressPedestrian(root: T.Group, joints: T.Group[], legs: T.Group[], indoor = false) {
  root.updateWorldMatrix(true, true)
  const local = root.matrixWorld.clone().invert()
  const bones: T.Bone[] = [],
    inverses: T.Matrix4[] = []
  const meshes: T.Mesh[] = []
  let count = 0,
    indices = 0
  for (const joint of joints) {
    const bone = new T.Bone()
    joint.add(bone)
    bones.push(bone)
    inverses.push(joint.matrixWorld.clone().invert().multiply(root.matrixWorld))
    for (const part of joint.children) {
      if (!(part instanceof T.Mesh)) continue
      meshes.push(part)
      count += part.geometry.attributes.position.count
      indices += part.geometry.index?.count ?? part.geometry.attributes.position.count
    }
  }
  const pos = new Float32Array(count * 3),
    normal = new Int16Array(count * 3),
    skin = new Uint8Array(count * 4),
    weight = new Uint8Array(count * 4),
    colors = new Uint8Array(count * 3),
    uv = new Uint16Array(count * 2),
    index = new Uint16Array(indices),
    v = new T.Vector3(),
    matrix = new T.Matrix4(),
    mat3 = new T.Matrix3()
  const distant: number[] = []
  const thighs = legs.map((l) => joints.indexOf(l))
  let offset = 0,
    idx = 0
  for (const part of meshes) {
    const bone = joints.indexOf(part.parent as T.Group)
    const g = part.geometry as T.BufferGeometry
    const start = idx
    const lid = part.userData.eyelids ? joints.indexOf(part.userData.eyelids) : -1
    const shoulder = part.userData.shoulder ? joints.indexOf(part.userData.shoulder) : -1
    const color = (part.material as T.MeshLambertMaterial).color
    const tint = g.attributes.color
    matrix.multiplyMatrices(local, part.matrixWorld)
    mat3.getNormalMatrix(matrix)
    const n = g.attributes.position.count
    for (let k = 0; k < n; k++) {
      const j = offset + k
      v.fromBufferAttribute(g.attributes.position, k)
        .applyMatrix4(matrix)
        .toArray(pos, j * 3)
      // applyNormalMatrix already normalises the transformed vector. WebGL2
      // accepts three tightly packed signed shorts with a zero stride.
      v.fromBufferAttribute(g.attributes.normal, k).applyNormalMatrix(mat3)
      normal[3 * j] = Math.round(v.x * 32767)
      normal[3 * j + 1] = Math.round(v.y * 32767)
      normal[3 * j + 2] = Math.round(v.z * 32767)
      colors[j * 3] = Math.round(Math.min(1, color.r * (tint ? tint.getX(k) : 1)) * 255)
      colors[j * 3 + 1] = Math.round(Math.min(1, color.g * (tint ? tint.getY(k) : 1)) * 255)
      colors[j * 3 + 2] = Math.round(Math.min(1, color.b * (tint ? tint.getZ(k) : 1)) * 255)
      skin[j * 4] = bone
      weight[j * 4] = 255
      if (lid >= 0) {
        const pos = g.attributes.position
        const influence = Math.round(255 * lidWeight(pos.getX(k), pos.getY(k), pos.getZ(k)))
        skin[j * 4 + 1] = lid
        weight[j * 4 + 1] = influence
        weight[j * 4] = 255 - influence
        uv[j * 2] = Math.round(65535 * g.attributes.uv.getX(k))
        uv[j * 2 + 1] = Math.round(65535 * g.attributes.uv.getY(k))
      }
      if (shoulder >= 0) {
        const share = Math.round(
          219 * T.MathUtils.smoothstep(g.attributes.position.getY(k), 0.005, 0.095),
        )
        skin[j * 4 + 1] = shoulder
        weight[j * 4 + 1] = share
        weight[j * 4] = 255 - share
      }
      if (part.userData.fibre && g.userData.grid) {
        const [columns, rows] = g.userData.grid
        const strip = part.userData.tuft || 0
        const u = (k % (columns + 1)) / columns,
          v = Math.floor(k / (columns + 1)) / rows
        hairUV(uv, j * 2, strip, part.userData.knot, u, v)
      }
      // Let the moving thighs take up the cloth below the hip. Hold the
      // centre of the panel between the legs rather than splitting the coat.
      if (part.userData.hem) {
        const x = pos[j * 3],
          y = pos[j * 3 + 1]
        const drape = Math.round(211 * T.MathUtils.smoothstep(0.91 - y, 0, 0.177))
        const left = Math.round(drape * T.MathUtils.smoothstep(-x, -0.084, 0.084))
        weight[j * 4] = 255 - drape
        skin[j * 4 + 1] = thighs[0]
        weight[j * 4 + 1] = left
        skin[j * 4 + 2] = thighs[1]
        weight[j * 4 + 2] = drape - left
      }
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) index[idx++] = offset + g.index.getX(k)
    else for (let k = 0; k < n; k++) index[idx++] = offset + k
    // Reuse the same vertex buffer for both distances. Beyond the crossing
    // omit small fittings and retain every other ring on continuous surfaces.
    const grid = g.userData.grid
    if (grid) {
      const [cols, rows, flip] = grid
      // The undercoat stays closed when face and scalp are simplified.
      // Omit the fine fringe cards at the far side of the crossing.
      const cap = part.userData.fibre && !part.userData.knot
      if (!part.userData.tuft && (cols >= 4 || rows >= 5)) {
        const sx = cap || lid >= 0 || (cols >= 16 && rows <= 4) ? 2 : 1,
          sy = cap || (rows >= 4 && !flip) ? 2 : 1
        for (let y = 0; y < rows; y += sy)
          for (let x = 0; x < cols; x += sx) {
            const a = offset + y * (cols + 1) + x,
              b = a + Math.min(sx, cols - x)
            const rise = (cols + 1) * Math.min(sy, rows - y)
            if (flip) distant.push(a, a + rise, b, a + rise, b + rise, b)
            else distant.push(a, b, a + rise, a + rise, b, b + rise)
          }
      }
    } else if (
      part.scale.x > 0.055 ||
      part.scale.y > 0.8 ||
      (part.scale.x >= 0.03 && part.scale.y > 0.1)
    ) {
      for (let k = start; k < idx; k++) distant.push(index[k])
    }
    offset += n
    part.removeFromParent()
  }
  const geo = new T.BufferGeometry()
  const packed = new Uint16Array(indices + distant.length)
  packed.set(index)
  packed.set(distant, indices)
  geo.setIndex(new T.BufferAttribute(packed, 1))
  geo.setDrawRange(0, indices)
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  geo.setAttribute('normal', new T.BufferAttribute(normal, 3, true))
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2, true))
  geo.setAttribute('color', new T.BufferAttribute(colors, 3, true))
  geo.setAttribute('skinIndex', new T.BufferAttribute(skin, 4))
  geo.setAttribute('skinWeight', new T.BufferAttribute(weight, 4, true))
  let receiver: Receiver | undefined
  root.traverseAncestors((o) => {
    receiver ??= o.userData.parkLighting
  })
  const suit = new T.SkinnedMesh(geo, skinMaterial(indoor, false, receiver))
  // Conservative envelope for a complete step, including an open umbrella.
  suit.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.64)
  suit.bind(new T.Skeleton(bones, inverses), new T.Matrix4())
  root.add(suit)
  // Both LODs share attributes, index buffer and bone texture. During the
  // transition each screen pixel belongs to just one of the two surfaces.
  const lowGeo = new T.BufferGeometry()
  for (const [name, attr] of Object.entries(geo.attributes)) lowGeo.setAttribute(name, attr)
  lowGeo.setIndex(geo.index)
  lowGeo.setDrawRange(indices, distant.length)
  const low = new T.SkinnedMesh(lowGeo, skinMaterial(indoor, true, receiver))
  low.boundingSphere = suit.boundingSphere
  low.bind(suit.skeleton, new T.Matrix4())
  root.add(low)
  return (distance: number, density: number, interior: boolean) => {
    const blend = T.MathUtils.smoothstep(distance, 17, 24)
    suit.visible = blend < 1
    low.visible = blend > 0
    for (const layer of [suit, low]) {
      layer.material.userData.mix.value = blend
      layer.material.userData.amount.value = density
      layer.material.userData.lobby.value = Number(interior)
    }
  }
}
