// The orthographic wall views see only the thin metal end of a projecting
// sign. The survey ties the Blender positions to the distance layer. The two faces of a box read left-to-right from either side.
import type { FrontSite } from './frontSites.ts'

export function gokoBoards() {
  const boards = [
    { face: 1, label: 'sushi', x: 5.388, y: -0.638, z: 5.285, width: 0.703, height: 2.493 },
  ]
  function stack(x: number, labels: string[]) {
    labels.forEach((label, index) => {
      if (label)
        boards.push({
          face: 0,
          label,
          x,
          y: -0.693,
          z: 5.343 + index * 3.244,
          width: 0.767,
          height: 2.65,
        })
    })
  }
  stack(0.85, ['eyelash', '', 'gym', 'japan'])
  stack(15.889, ['sushi', 'clinic', 'gym', 'japan', 'models'])
  return boards
}

// 24-hour hotel and the smaller station light box below, both outside
// the tiled C1b opening. Match the case rather than just the letter plane.
export function annexBoards() {
  return [
    { face: 0, label: 'blade', x: 0.21, y: -0.798, z: 14.127, width: 1.32, height: 8.04 },
    { face: 0, label: 'subway', x: 0.241, y: -0.742, z: 4.169, width: 0.892, height: 1.061 },
  ]
}

// Negative sheet.w reserves -2…-3 for plain metal, -4…-11 for these lights.
// The clinic sign is above the sushi shop's, but switches off earlier.
export const circuits: Record<string, number> = {
  eyelash: -4,
  clinic: -5,
  sushi: -6,
  gym: -7,
  models: -8,
  japan: -9,
  blade: -10,
  subway: -11,
}
export const boardLight = `
  if(sheet.w < -3.5){
    float power=sheet.w > ${circuits.eyelash - 0.5} ? state.y :
                sheet.w > ${circuits.clinic - 0.5} ? upstairs.x :
                sheet.w > ${circuits.sushi - 0.5} ? upstairs.y :
                sheet.w > ${circuits.gym - 0.5} ? upstairs.z :
                sheet.w > ${circuits.models - 0.5} ? upstairs.w :
                sheet.w > ${circuits.japan - 0.5} ? 0. : state.y;
    vec3 ambient=mix(vec3(.715,.707,.68),vec3(.071,.079,.119),night);
    vec3 lamp=mix(vec3(1.,.99,.96),vec3(.95,.913,.854),night);
    diffuseColor.rgb=baked*mix(ambient,lamp,power);
  }
`

export function projectBoards(
  site: FrontSite,
  metal: (points: number[][], tint: number, shade: number) => void,
  print: (points: number[][], label: string) => void,
) {
  for (const { face, label, x, y, z, width, height } of site.boards ?? []) {
    const { l, r, width: span } = site.faces[face]
    const c = (r[0] - l[0]) / span,
      s = (r[1] - l[1]) / span
    const point = (u: number, v: number, h: number) => [l[0] + c * u + s * v, h, l[1] + s * u - c * v]
    const out = y - width / 2,
      back = y + width / 2
    const lo = z - height / 2,
      hi = z + height / 2
    // Each face includes its own narrow rim. No coplanar quad on its back.
    for (const side of [1, -1]) {
      const edge = x + side * 0.098
      const [a, b] = side > 0 ? [out, back] : [back, out]
      print([point(edge, a, lo), point(edge, b, lo), point(edge, b, hi), point(edge, a, hi)], label)
      const h = z + side * height * 0.32
      // Mounting arms are only a pixel high across the street.
      for (const offset of [-0.036, 0.036]) {
        const u = x + offset
        metal(
          [
            point(u, back, h - 0.031),
            point(u, 0, h - 0.031),
            point(u, 0, h + 0.031),
            point(u, back, h + 0.031),
          ],
          0x464548,
          0.82,
        )
      }
      const pair = (d: number, h: number) => point(x + d * 0.098, side > 0 ? out : back, h)
      metal([pair(-1, lo), pair(1, lo), pair(1, hi), pair(-1, hi)], 0xb5b3af, 0.49)
      const end = (u: number, v: number) => point(x + u * 0.098, v, side > 0 ? hi : lo)
      metal([end(-1, out), end(1, out), end(1, back), end(-1, back)], 0xb5b3af, side > 0 ? 0.83 : 0.33)
    }
  }
}
