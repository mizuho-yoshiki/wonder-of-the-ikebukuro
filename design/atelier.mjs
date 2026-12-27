// Author in metres. (+x, depth, h) in Blender maps to (+x, h, -depth) in the game.
// Project the three oblique fronts together, without rounding their shared corners.
import { cafeArc, cafeEntry, pubDoor } from '../src/shops/openings.ts'
import { readFileSync } from 'node:fs'
import { surveyRetail } from './retail.mjs'
import * as cafe from '../src/cafeDeck.ts'
import * as drug from '../src/shops/drugPlan.ts'
const data = JSON.parse(readFileSync(new URL('../public/city.json', import.meta.url)))
export function surveyGame() {
  const { w, rows } = surveyRetail()
  const pub = w.scene.getObjectByName('shop/izakaya')
  const roles = ['cafe', 'drug', 'izakaya']
  function place(origin, yaw, width) {
    return { origin, yaw, width }
  }
  function project({ origin, yaw }, x, z) {
    const dx = x - origin[0],
      dz = z - origin[2],
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    return [dx * c - dz * s, -dx * s - dz * c]
  }
  const entrance = drug.pharmacyEdge(0)
  const shop = place(entrance.origin.toArray(), entrance.yaw, entrance.width)
  const pubLot = rows.find((r) => r.key === 'izakaya').lot
  const [x, z] = cafe.terraceAt(cafeArc.radius, 0)
  const profiles = {
    cafe: {
      ...place([x, 0, z], cafe.terraceYaw - Math.PI / 2, 14.41),
      cafeRoof: cafe.cafeRoof,
      cone: cafe.cone,
      counterX: cafe.counterX,
      counters: cafe.counters,
      crates: cafe.crates,
      menuBoard: cafe.menuBoard,
      parasolX: cafe.parasolX,
      parasols: cafe.parasols,
      bulb: cafe.deckBulb,
      salonAngle: cafe.salonAngle,
      shadeWidth: cafe.shadeWidth,
      takeout: cafe.takeout,
      terraceYaw: cafe.terraceYaw,
      ...cafeArc,
      entry: cafeEntry,
    },
    drug: {
      ...shop,
      lot: drug.pharmacyId,
      belt: drug.pharmacyBelt,
      lip: drug.entranceLip,
      carts: drug.drugCarts,
      stair: drug.pharmacyStair,
      aisles: [drug.islandFront, drug.islandBack, drug.islandWidth],
      faces: drug.pharmacyCorners.slice(1).map((_, j) => {
        const { origin, yaw, width } = drug.pharmacyEdge(j)
        return [...project(shop, origin.x, origin.z), yaw - shop.yaw, width]
      }),
      rear: drug.pharmacyRear.map(([u, v]) => project(shop, u, v)),
    },
    izakaya: {
      ...place(pub.position.toArray(), pub.rotation.y, pub.userData.frontageWidth),
      lot: pubLot,
      door: [pubDoor.centre, pubDoor.span],
    },
  }
  for (const key of roles) {
    const site = profiles[key]
    if (site.lot) {
      const record = data.buildings.find((b) => b.id.slice(5, 13) === site.lot)
      site.height = record.h
      site.lotPoints = record.p.map(([u, v]) => project(site, u, v))
    }
  }
  return profiles
}
export const surveyText = (profiles) =>
  JSON.stringify(profiles, (_, v) => (typeof v === 'number' ? +v.toFixed(8) : v), 2) + '\n'
