import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, PerspectiveCamera, Ray, Vector3, Vector4 } from 'three'
import city from '../public/city.json' with { type: 'json' }
import inspection from './fixtures/kaname.json' with { type: 'json' }
import guide from '../design/reviews/routes/replay/1.6.17.json' with { type: 'json' }
import { walks } from '../design/walks.mjs'
import { surveyRetail } from '../design/retail.mjs'
import { Bounds, edgeDistance } from '../src/bounds.ts'
import {
  rikkyoAxis,
  rikkyoStop,
  rikkyoEdge,
  newFootways,
  kanameMasts,
  approachMast,
  kanameCrossings,
  forkMedian,
  firstFork,
  forkArms,
} from '../src/kanamePlan.ts'
import { junctionMasts } from '../src/junctionPlan.ts'
import { accessBounds } from '../src/junctionAccess.ts'
import { network, crossings } from '../src/traffic/network.ts'
import { crosswalks, hotelStripe } from '../src/crosswalks.ts'
import { cartography } from '../src/guide.ts'
import { kanameRibs, warning, refugeTiles } from '../src/tactile.ts'
import { hedgeBounds, junctionTrees } from '../src/junctionGarden.ts'
import { junctionRails } from '../src/junctionKerbs.ts'
import { officeTrees } from '../src/kanameGarden.ts'
import { kanameBounds, parked, officeCovers, posts } from '../src/kanameKerbs.ts'
import { retailPose, retailViews } from '../src/shops/retailViews.ts'
import { spots, spotKey } from '../src/shots.ts'
import {
  atAnnex,
  atOffice,
  officeCases,
  officeCanopy,
  officeShade,
  officeCut,
  annexLocal,
  annexCut,
  annexFlight,
  annexLanding,
  annexCanopy,
  dryAnnex,
} from '../src/shops/junctionSites.ts'
import { tenantLights, streetHours } from '../src/shops/frontHours.ts'
import { addresses } from '../src/shops/frontSites.ts'
import { elevation, pavement } from '../src/pavement.ts'
import { World } from '../src/world.ts'
import { pavingMask, waterFrame } from '../src/pavementWater.ts'
import { layout, unpack, visitFace } from './fronts.check.mjs'
import { shopRoofs } from '../src/shops/frontSites.ts'
import { covered } from '../src/district.ts'
import { forkWalks, procession } from '../src/routes.ts'

const { w } = surveyRetail()
const road = new Bounds(),
  rails = new Bounds()
const roads = newFootways(city.roads)
for (const { type, p } of roads) if (type.startsWith('車')) road.polygon(p)
kanameBounds(w)
junctionRails(w)
junctionRails(rails)
hedgeBounds(w)
accessBounds(w)
for (const [x, z] of junctionTrees) w.disc(x, z, 0.61)
for (const pt of [...kanameMasts.flat(), approachMast, ...junctionMasts.flat()]) w.disc(...pt, 0.14)
function sample(path, check) {
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i],
      n = Math.ceil(Math.hypot(u - x, v - z) / 0.06)
    for (let j = 0; j <= n; j++) check(x + ((u - x) * j) / n, z + ((v - z) * j) / n)
  }
}
test('散策ガイドの試遊リンクは車道や縁石ぎりぎりを避け、歩道に着地する', () => {
  const cards = Object.entries(guide)
  assert.equal(cards.length, 47)
  for (const [key, link] of cards) {
    const [x, z] = new URLSearchParams(link).get('here').split(',').map(Number)
    assert.ok(w.clear(x, z, 0.35) && road.clear(x, z, 0.35), key + ' ' + [x, z])
  }
})

test('五差路〜二又で新旧を見比べる31地点はPC・縦画面とも同じ足元から撮れる', () => {
  assert.equal(Object.keys(inspection).length, 31)
  for (const [id, { pose, portrait }] of Object.entries(inspection)) {
    assert.deepEqual(pose.slice(0, 2), portrait.slice(0, 2), id)
    const [x, z] = pose
    assert.ok(edgeDistance(x, z) > 0.35 && w.clear(x, z, 0.35), id)
  }
})

const area = new Set(['azalea-west', 'yokocho', 'kaneko', 'c1b', 'futamata', 'rikkyo', 'it-west'])
test('五差路と二又を結ぶ両歩道、立教通りと横丁の8経路を往復。新旧街区の境でも幅を確保', () => {
  const rows = walks.filter((k) => area.has(k.spot))
  assert.equal(rows.length, 8)
  for (const { title, path } of rows)
    for (const line of [path, path.toReversed()])
      sample(line, (x, z) => {
        assert.ok(edgeDistance(x, z) > 0.43 && w.clear(x, z, 0.43), title + ' ' + [x, z])
      })
  const eyes = spots.filter((s, i) => area.has(spotKey(i)))
  const tour = retailViews.filter((v) => area.has(v.spot))
  assert.equal(eyes.length, 7)
  assert.equal(tour.length, 45)
  const locate = cartography({ buildings: [], roads: [] })
  const fromPin = spots.find((_, i) => spotKey(i) === 'futamata')
  for (const [x, z] of [[fromPin.x, fromPin.z], ...kanameRibs[6], kanameCrossings[2][0]]) {
    assert.ok(locate(x, z, 0).includes('現在地　池袋二又交番前'), String([x, z]))
  }
  const [bagX, bagZ] = inspection.bags.pose
  assert.ok(locate(bagX, bagZ, 0).includes('現在地　立教通り　ランドセル館前'))
  for (const [group, label] of [
    ['fukushin fuku-door chuka', '福しん前'],
    ['butayama buta-door noodle-bar', 'ラーメン豚山前'],
    ['curry-shop', '日乃屋カレー前'],
  ]) {
    for (const key of group.split(' ')) {
      const { x, z } = tour.find((s) => s.id === key).pose
      assert.ok(locate(x, z, 0).includes('現在地　要町通り　' + label), key)
    }
  }
  for (const { x, z } of [...eyes, ...tour.map((v) => v.pose)]) {
    assert.ok(w.clear(x, z, 0.45) && road.clear(x, z, 0.35), String([x, z]))
  }
  for (const {
    at: [x, z],
    yaw,
  } of parked) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    for (let u = -0.875; u <= 0.875; u += 0.033)
      for (const v of [-0.263, 0.263])
        assert.ok(rails.clear(x + u * c + v * s, z + v * c - u * s, 0.02), String([x, z]))
  }
})
test('立教通りのすり付け区間と拡幅した両歩道で縁石が車道の端と一致する', () => {
  // Cut transverse sections every 5 cm from the fork to the west limit.
  // Intersect the actual pavement and road polygons independently, including
  // the short returns and PLATEAU's internal seam across the carriageway.
  const [[x, z], [a, b]] = rikkyoAxis
  const length = Math.hypot(a - x, b - z),
    c = (a - x) / length,
    s = (b - z) / length
  const edges = roads
    .filter((r) => r.p.some(([u, v]) => u < -169 && u > -217 && v < -145 && v > -182))
    .map(({ type, p }) => ({
      walk: type === '歩道部',
      line: p.map(([u, v]) => [(u - x) * c + (v - z) * s, (u - x) * s - (v - z) * c]),
    }))
  for (let k = -120; k <= 540; k++) {
    const d = k / 20,
      kerbs = [],
      paving = []
    for (const { walk, line } of edges)
      for (let i = 0; i < line.length; i++) {
        const [p, q] = line[i],
          [u, v] = line.at(i - 1)
        if (d < Math.min(p, u) || d >= Math.max(p, u)) continue
        const y = q + ((d - p) * (v - q)) / (u - p)
        if (Math.abs(y) < 8) (walk ? paving : kerbs).push(y)
      }
    // Cancel paired intersections on both the pavement and carriageway.
    // An internal PLATEAU seam cannot validate a kerb.
    const exposed = (cuts) => cuts.filter((y) => cuts.filter((v) => Math.abs(y - v) < 1e-6).length === 1)
    const edge = exposed(kerbs)
    const side = (n) =>
      exposed(paving)
        .filter((v) => v * n > 0)
        .map(Math.abs)
        .sort((a, b) => a - b)
    const south = side(1),
      north = side(-1)
    // The north pavement turns towards the police box. Beyond its bend
    // the full kerb-to-lot width can be measured on both sides.
    assert.ok(south[1] - south[0] >= 2.46, 'south ' + d)
    for (const y of k >= -20 ? [-north[0], south[0]] : [south[0]]) {
      assert.ok(
        edge.some((v) => Math.abs(y - v) < 1e-6),
        'seam ' + [d, y],
      )
    }
    if (k >= 140) assert.ok(north[1] - north[0] >= 2.91, 'north ' + d)
    if (k >= 100) assert.ok(Math.abs(north[0] + south[0] - 4.5) < 0.026, 'lane ' + [d, north, south])
  }
})

test('3本の信号横断とホテル前の無信号横断。白線が車道に収まり、誘導路と信号柱が分離する', () => {
  assert.deepEqual(crossings.slice(firstFork), kanameCrossings.slice(0, 3))
  const all = crosswalks(roads, crossings)
  for (const [id, n] of [16, 10, 6, 6].entries()) {
    const group = all.filter(({ i }) => i === (id === 3 ? hotelStripe : firstFork + id))
    assert.equal(group.length, n)
    for (const { x, z, width, depth, angle } of group)
      for (let i = 0; i <= 10; i++)
        for (let j = 0; j <= 12; j++) {
          const u = width * (i / 10 - 0.5),
            v = depth * (j / 12 - 0.5)
          assert.ok(
            !road.clear(
              x + u * Math.cos(angle) - v * Math.sin(angle),
              z + u * Math.sin(angle) + v * Math.cos(angle),
              0,
            ),
          )
        }
  }
  // The entire stop bar must be on the rebuilt, narrower carriageway.
  const [[x0, z0], [x1, z1]] = rikkyoAxis
  const angle = Math.atan2(z1 - z0, x1 - x0),
    c = Math.cos(angle),
    s = Math.sin(angle)
  for (const u of [rikkyoStop - 0.185, rikkyoStop + 0.185]) {
    const edge = (v) => [x0 + u * c - v * s, z0 + u * s + v * c]
    sample([edge(-rikkyoEdge - 0.062), edge(rikkyoEdge + 0.062)], (x, z) =>
      assert.ok(!road.clear(x, z, 0), String([x, z])),
    )
  }
  for (const p of [...kanameMasts.flat(), approachMast]) assert.ok(road.clear(...p, 0.32))
  for (const line of kanameRibs)
    sample(line, (x, z) => {
      assert.ok(road.clear(x, z, 0.32) && w.clear(x, z, 0.385), String([x, z]))
    })
})
test('北側ホテル前で信号柱の建物側から横断待ちの位置まで幅1.2mの歩行帯が続く', () => {
  const [x, z] = kanameMasts[0][0]
  // The post sits at the kerb, so continue behind it and approach the
  // crossing from the west. Do not treat the gutter as a second footpath.
  sample(
    [
      [x + 0.78, z - 1.78],
      [x + 0.32, z - 1.62],
      [x - 0.1, z - 1.35],
      [x - 1.36, z - 0.28],
      kanameCrossings[0][0],
    ],
    (u, v) => {
      assert.ok(w.clear(u, v, 0.6) && road.clear(u, v, 0.6) && edgeDistance(u, v) > 0.6, String([u, v]))
    },
  )
})
test('二又の歩行者信号は全方向同時に切り替わる。青信号で渡る人と車の進入を分離', () => {
  for (const phone of [false, true]) {
    const n = network(phone)
    const gates = n.signals.filter((g) => forkArms(g.i))
    const group = n.pedestrians.filter((a) => forkArms(a.g.i))
    assert.equal(group.length, 6)
    let green = 0
    for (let i = 0; i < 1350; i++) {
      n.step(0.09)
      const [main, side, approach] = gates
      assert.equal(main.walk, approach.walk)
      assert.equal(main.walk, side.walk)
      if (main.walk) green++
      if (main.lamp === 0) assert.notEqual(side.lamp, 0)
      for (const a of group) {
        assert.ok(w.clear(a.x, a.z, 0.353), String([a.g.i, a.x, a.z]))
        if (a.active) for (const car of n.cars) assert.ok(car.clearance(a.x, a.z) > 0.27)
      }
    }
    assert.ok(green > 200 && group.every((a) => a.laps > 0))
  }
})
test('劇場通りの左折車が要町側へ抜ける。東側は横断帯を増やさず実際の停止線を使う', () => {
  const n = network(true),
    tracks = [...new Set(n.cars.map((c) => c.track))]
  const west = tracks.find(({ stops }) => stops.filter(({ g }) => g.i === firstFork).length === 2)
  const east = tracks.find(({ stops }) => stops[0]?.g.i === firstFork)
  assert.ok(west && east && east !== west)
  const [bar, zebra] = west.stops.filter(({ g }) => g.i === firstFork)
  assert.equal(west.paired.get(bar), zebra)
  assert.ok(zebra.s > bar.s + 25)
  const at = west.spline.getPointAt((bar.s - 4.51) / west.length)
  const [[a, b], [x, z]] = forkMedian
  assert.ok(Math.abs((at.x - x) * (x - a) + (at.z - z) * (z - b)) / Math.hypot(x - a, z - b) < 0.01)
  const foot = new Bounds()
  for (const r of roads) if (r.type === '歩道部') foot.polygon(r.p)
  for (let j = 0; j <= 900; j++) {
    const pos = west.spline.getPointAt(j / 900),
      dir = west.spline.getTangentAt(j / 900)
    // Include the cab overhang and both mirrors through the turn.
    for (const along of [-2.31, 0, 2.31])
      for (const side of [-1.12, 1.12]) {
        const u = pos.x + along * dir.x + side * dir.z,
          v = pos.z + along * dir.z - side * dir.x
        if (edgeDistance(u, v) < 0.1) continue
        assert.ok(foot.clear(u, v, 0) && !road.clear(u, v, 0) && rails.clear(u, v, 0), [u, v].toString())
      }
  }
})
test('14棟の室内の雨を共用マスクで遮る。点字のチャンネルと建物の隙間は保持', () => {
  const roofs = shopRoofs(city.buildings)
  assert.equal(roofs.length, 15) // 14 buildings plus the adjoining Izumi entry
  const { left, top, metres } = waterFrame
  const { width, height } = pavingMask([]).image
  const at = ([x, z]) => 2 * (Math.floor((z - top) / metres) * width + Math.floor((x - left) / metres))
  const start = at(atOffice(2.4, 1))
  const outside = at(atOffice(2.4, -1))
  const texture = pavingMask([((start + 1) << 10) >>> 0, (outside << 10) >>> 0], roofs)
  const { data } = texture.image
  assert.equal(data.length, width * height * 2)
  assert.equal(data[start], 254)
  assert.equal(data[start + 1], 255)
  assert.equal(data[outside], 255)
  const lobby = at(atAnnex(1.78, 1.42))
  const protectedMask = pavingMask([(lobby << 10) >>> 0, (start << 10) >>> 0], roofs)
  assert.equal(protectedMask.image.data[lobby], 255)
  assert.equal(protectedMask.image.data[start], 255)
  assert.equal(protectedMask.image.data[at(atAnnex(1.78, 4.12))], 254)
  protectedMask.dispose()
  assert.equal(data[at(atAnnex(7.76, 10.27))], 254)
  assert.equal(data[at(atAnnex(-1.08, 3.95))], 0)
  for (const pt of [
    [-205.125, -165.125],
    [-208.625, -164.125],
    [-194.375, -153.625],
  ])
    assert.equal(data[at(pt)], 254)
  for (const p of roofs) {
    // A horizontal sweep and an independent vertical ray must agree.
    // Check from the centre of each sampled texel.
    for (const [x, z] of p) {
      assert.ok(
        x > left + metres &&
          z > top + metres &&
          x < left + width * metres - metres &&
          z < top + height * metres - metres,
      )
    }
    const xs = p.map(([x]) => x),
      zs = p.map(([, z]) => z)
    let checks = 0
    for (
      let i = Math.ceil((Math.min(...xs) - left) / metres);
      i < Math.min(width, (Math.max(...xs) - left) / metres);
      i += 3
    )
      for (
        let j = Math.ceil((Math.min(...zs) - top) / metres);
        j < Math.min(height, (Math.max(...zs) - top) / metres);
        j += 3
      ) {
        const x = left + (i + 0.5) * metres,
          z = top + (j + 0.5) * metres
        let inside = false
        for (let k = 0; k < p.length; k++) {
          const [a, b] = p[k],
            [u, v] = p[(k + 1) % p.length]
          if (a > x !== u > x && z < b + ((v - b) * (x - a)) / (u - a)) inside = !inside
        }
        if (!inside) continue
        checks++
        assert.equal(data[at([x, z])], 254, [x, z].join(','))
      }
    assert.ok(checks > 0)
  }
  texture.dispose()
})

test('店巡りの西玄関。画面を回しても手前の5列と両端の手すりを収める', () => {
  const view = retailViews.find((v) => v.id === 'escalators')
  for (const aspect of [16 / 9, 1.45, 4 / 3, 5 / 4, 1.1, 1, 3 / 4, 390 / 844, 360 / 800, 9 / 21]) {
    const { x, z, pitch, yaw, fov } = retailPose(view, aspect < 1, aspect)
    assert.ok(w.clear(x, z, 0.45) && road.clear(x, z, 0.35), String([x, z]))
    const camera = new PerspectiveCamera(fov, aspect, 0.1, 200)
    camera.position.set(x, 1.61, z)
    camera.rotation.set(pitch, -yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const points = [4.812, 6.292, 7.772, 9.252, 10.732].map((u) => [u, 4.61, 0.47])
    // Outermost edge of the rubber strip including its curved return.
    for (const u of [4.177, 11.367])
      for (let j = 0; j <= 8; j++) {
        const t = (j * Math.PI) / 8
        points.push([u, 4.7 - 0.42 * Math.sin(t), 0.587 + 0.42 * Math.cos(t)])
      }
    for (const [u, d, h] of points) {
      const [a, b] = atOffice(u, d)
      const pos = new Vector3(a, h, b).project(camera)
      assert.ok(
        Math.abs(pos.x) < 0.98 && Math.abs(pos.y) < 1 && pos.z > 0 && pos.z < 1,
        String([aspect, u, pos.x, pos.y]),
      )
    }
  }
})

test('IT tower西側の黄棒の下を、塗装面を含めて表示どおり3.20m通せる', async () => {
  const tower = layout.sites.find((s) => s.name === 'tower')
  const { scene, dispose } = await unpack(tower)
  try {
    scene.updateMatrixWorld(true)
    // Probe each lane centre, its lateral edges and the white paint.
    const probes = [22.933, 26.217].flatMap((x) =>
      [-1.368, -1, 0, 1, 1.368].map((dx) => ({
        origin: new Vector3(x + dx, 1.5, -1.437),
        base: -Infinity,
        head: Infinity,
      })),
    )
    const ray = new Ray(),
      hit = new Vector3(),
      up = new Vector3(0, 1, 0),
      down = new Vector3(0, -1, 0)
    visitFace(scene, tower, 4, ({ a, b, c }) => {
      if (
        Math.max(a.x, b.x, c.x) < 21.5 ||
        Math.min(a.z, b.z, c.z) > -1.437 ||
        Math.max(a.z, b.z, c.z) < -1.437
      )
        return
      for (const p of probes) {
        if (ray.set(p.origin, down).intersectTriangle(a, b, c, false, hit))
          p.base = Math.max(p.base, hit.y)
        if (ray.set(p.origin, up).intersectTriangle(a, b, c, false, hit))
          p.head = Math.min(p.head, hit.y)
      }
    })
    for (const { origin, base, head } of probes) {
      assert.ok(
        base > 0.034 && base < 0.05 && head - base >= 3.2 && head - base < 3.22,
        [origin.x, base, head].join(','),
      )
    }
  } finally {
    dispose()
  }
})

test('IT tower西側の満空表示と車寄せの足元が車道に出ない', async () => {
  const edge = roads.find((b) => b.id.startsWith('traf_474a7450')).p.filter(([x]) => x > -161)
  assert.equal(edge.length, 2)
  const [[ax, az], [bx, bz]] = edge
  const tower = layout.sites.find((s) => s.name === 'tower')
  const { scene, dispose } = await unpack(tower)
  try {
    scene.updateMatrixWorld(true)
    let sign = false,
      minimum = Infinity
    visitFace(scene, tower, 4, ({ a, b, c }) => {
      for (const v of [a, b, c]) {
        if (v.x < 17.5 || v.x > 29.8 || v.y > 3.45 || v.y < 0.05 || v.z < -1.64) continue
        const [x, z] = atOffice(v.x, -v.z)
        const curb = ax + ((bx - ax) * (z - az)) / (bz - az)
        minimum = Math.min(minimum, x - curb)
        if (v.x > 28.1 && v.x < 29.4 && v.y > 2.8 && v.z > -0.41) sign = true
      }
    })
    assert.ok(sign, 'independent sign at the garage')
    assert.ok(minimum > 0.36, 'clearance ' + minimum)
  } finally {
    dispose()
  }
})

test('西玄関の両側に角形の植穴を置き、2枚の点検蓋は案内板の手前で通行可能', () => {
  assert.equal(officeTrees.length, 5)
  assert.equal(officeCovers.length, 2)
  assert.equal(officeCases.length, 5)
  for (const { u, depth } of officeCases) {
    assert.ok(!w.clear(...atOffice(u, -depth + 0.02), 0.01), 'case ' + u)
  }
  // Continue behind the tree pits to the south walking limit.
  // The last tree and the low planter by the driveway are scenery.
  sample([atOffice(12.2, -1.62), atOffice(16.8, -1.59)], (x, z) =>
    assert.ok(w.clear(x, z, 0.33), 'west side path ' + [x, z]),
  )
  const [[ax, az], [bx, bz]] = roads
    .find((b) => b.id.startsWith('traf_474a7450'))
    .p.filter(([x]) => x > -161)
  const a = atOffice(0, 0),
    b = atOffice(1, 0),
    c = atOffice(0, 1)
  function corners([x, z], half, depth, r = 0.025) {
    for (const u of [-half, half])
      for (const d of [-depth, depth]) {
        const px = x + u * (b[0] - a[0]) + d * (c[0] - a[0])
        const pz = z + u * (b[1] - a[1]) + d * (c[1] - a[1])
        if (edgeDistance(px, pz) >= 0) assert.ok(road.clear(px, pz, r), 'kerb ' + [px, pz])
        else {
          const curb = ax + ((bx - ax) * (pz - az)) / (bz - az)
          assert.ok(px > curb + 0.2, 'southern frame over road')
        }
        assert.ok(Math.hypot(px - posts.oneWay[0], pz - posts.oneWay[1]) > 0.12, 'one way sign')
      }
  }
  for (const { at } of officeTrees) {
    corners(at, 0.697, 0.59)
    assert.ok(!w.clear(...at, 0.1))
    assert.ok(Math.hypot(at[0] - posts.oneWay[0], at[1] - posts.oneWay[1]) > 0.94)
    const u = (at[0] - a[0]) * (b[0] - a[0]) + (at[1] - a[1]) * (b[1] - a[1])
    assert.ok(u < 0 || u > 5.928, 'Tree in front of doors')
    for (const lid of officeCovers) assert.ok(Math.hypot(at[0] - lid[0], at[1] - lid[1]) > 1.48)
  }
  for (const lid of officeCovers) {
    corners(lid, 0.404, 0.386)
    assert.ok(w.clear(...lid, 0.49))
    assert.ok(!officeCanopy(...lid))
  }
  for (let u = 1.98; u <= 3.88; u += 0.115)
    sample([atOffice(u, -4.42), atOffice(u, -0.68)], (x, z) =>
      assert.ok(w.clear(x, z, 0.32), 'door path ' + [x, z]),
    )
})

test('IT tower西玄関の黒い庇だけが雨を遮る。案内板は開口より左', () => {
  for (const [u, d] of [
    [0.2, -1.85],
    [5.88, -0.36],
    [3, -0.94],
  ]) {
    const pt = atOffice(u, d)
    assert.ok(officeCanopy(...pt))
    assert.ok(covered(...pt))
  }
  for (const [u, d] of [
    [-0.11, -1.24],
    [6.02, -0.9],
    [3, -2.01],
  ]) {
    assert.ok(!officeCanopy(...atOffice(u, d)))
  }
  assert.match(officeShade(0.35), /world.y < 8\.377/)
  assert.match(officeShade(0.35), /world.y < 3\.721/)
  assert.ok(!w.clear(...atOffice(0.54, -0.819), 0.18))
  for (let u = 1.94; u < 4.2; u += 0.08) assert.ok(w.clear(...atOffice(u, -0.87), 0.345))
})

test('C1bの階段、エレベーター前とホテル玄関を別の開口にする。庇の内外で雨が切り替わる', () => {
  for (const u of [1.58, 4.949, 7.423]) {
    const p = atAnnex(u, 1.46)
    assert.ok(w.clear(...p, 0.39) && covered(...p))
    assert.ok(!covered(...atAnnex(u, -0.52)))
    assert.ok(!w.clear(...atAnnex(u, 2.91), 0.1))
    assert.ok(Math.abs(annexLocal(...p)[0] - u) < 0.001)
  }
  // Keep the nominal flight within the opening. Probe the packed treads below.
  assert.equal(annexFlight.near, 2.78)
  assert.ok(annexFlight.far - (2.789 + 0.301 * 16) > 1.8)
  for (const u of [0.21, 1.782, 3.33]) {
    for (let step = 0; step < 16; step++) {
      const d = 2.789 + 0.301 * (step + 0.5)
      assert.ok(
        u > annexFlight.left && u < annexFlight.right && d > annexFlight.near && d < annexFlight.far,
      )
    }
    assert.ok(annexCanopy(...atAnnex(u, 2.799)))
    assert.ok(!annexCanopy(...atAnnex(u, 2.82)))
  }
  for (const u of [0.259, 3.298]) {
    assert.ok(w.clear(...atAnnex(u, 2.19), 0.04))
    assert.ok(!w.clear(...atAnnex(u, 2.347), 0.04))
  }
  assert.ok(!w.clear(...atAnnex(6.12, 1.1), 0.08))
  // The clipped shrubs under the C1b blade leave Veloce's service door
  // and the pedestrian route across the two thresholds accessible.
  assert.ok(!w.clear(...atAnnex(-1.07, 0.52), 0.18))
  assert.ok(w.clear(...atAnnex(-2.64, 0.54), 0.32))
  for (let i = -4; i <= 7; i += 0.08) assert.ok(w.clear(...atAnnex(i, -0.54), 0.32))
})
// Inspect the numeric limits emitted for the shaders, independently of
// whitespace and decimal formatting. Include the broad world-space bounds.
function readMask(shader, first, second, project = atAnnex, minRects = 2) {
  const values = (s, name) =>
    [...s.matchAll(/([a-z]+\.[xyz])\s*[<>]=?\s*(-?[\d.]+)/g)]
      .filter(([, n]) => n === name)
      .map(([, , v]) => Number(v))
  const [xmin, xmax] = values(shader, first),
    [zmin, zmax] = values(shader, second)
  const u = values(shader, 'st.x'),
    d = values(shader, 'st.y')
  assert.equal(u.length, d.length)
  assert.ok(u.length >= minRects * 2 && u.length % 2 === 0)
  for (let i = 0; i < u.length; i += 2) {
    for (const a of u.slice(i, i + 2))
      for (const b of d.slice(i, i + 2)) {
        const [x, z] = project(a, b)
        assert.ok(xmin < x && x < xmax && zmin < z && z < zmax)
      }
  }
  return (a, b) => u.some((l, i) => i % 2 === 0 && l < a && a < u[i + 1] && d[i] < b && b < d[i + 1])
}

test('IT towerの地下へ下りる3列は道路の下まで開き、手前の板・上階用の2列・奥の床を保つ', () => {
  const hole = readMask(officeCut, 'pt.x', 'pt.y', atOffice, 1)
  for (const u of [4.102, 4.197, 4.812, 6.292, 7.772, 8.428, 8.51, 9.252, 10.732]) {
    assert.ok(!hole(u, 5.07) && !hole(u, 13.201))
    for (let i = 0; i < 27; i++) {
      assert.equal(hole(u, 5.23 + 0.3 * i), u > 4.117 && u < 8.47)
    }
  }
})

test('C1bの階段とEV奥の折り返しで路面と雨を除外し、地上の床とEVの下を残す', () => {
  const hole = readMask(annexCut, 'pt.x', 'pt.y')
  const level = elevation(...atAnnex(0, 0))
  const shelter = dryAnnex(level)
  assert.equal(level, elevation(...atAnnex(5.8, 9.49)))
  assert.match(shelter, /world.y<3\.362/)
  assert.match(dryAnnex(0.25), /world.y<3\.262/)
  const dry = readMask(shelter, 'world.x', 'world.z')
  assert.ok(annexLanding.near < 7.713 && annexLanding.right > 5.88)
  for (const u of [0.18, 1.78, 3.38, 3.425, 4.93, 5.87]) {
    assert.ok(!hole(u, 2.76) && dry(u, 2.76))
    for (const d of [2.81, 5, 7.63, 7.72, 8.51, 9.49]) {
      const inside = u < 3.4 || d >= 7.713
      assert.equal(hole(u, d), inside, String([u, d]))
      if (inside) assert.ok(dry(u, d))
    }
  }
  assert.ok(!dry(1.78, -0.2) && !hole(6.1, 8.1))
})

test('C1bの配信用GLBで16段の手前と奥、EVの裏の踊り場を実測し路面の穴と照合', async () => {
  const site = layout.sites.find((s) => s.name === 'superhotel')
  const { scene, dispose } = await unpack(site)
  try {
    scene.updateMatrixWorld(true)
    const hole = readMask(annexCut, 'pt.x', 'pt.y')
    const ray = new Ray(),
      down = new Vector3(0, -1, 0),
      hit = new Vector3(),
      points = []
    function sample(u, d, target) {
      points.push({ origin: new Vector3(u, 0.14, -d), target, top: -Infinity })
    }
    for (const u of [0.39, 1.782, 3.16]) {
      for (let j = 0; j < 16; j++)
        for (const offset of [0.04, 0.262])
          sample(u, 2.789 + 0.301 * j + offset, 0.027 - 0.161 * (j + 1))
      sample(u, 2.73, 0.028)
    }
    for (const u of [0.52, 1.782, 3.16, 3.75, 4.95, 5.58])
      for (const d of [7.99, 8.5, 9.17]) sample(u, d, -2.549)
    visitFace(scene, site, 0, ({ a, b, c }) => {
      if (Math.min(a.y, b.y, c.y) > 0.14 || Math.max(a.z, b.z, c.z) < -9.2) return
      const x0 = Math.min(a.x, b.x, c.x),
        x1 = Math.max(a.x, b.x, c.x),
        z0 = Math.min(a.z, b.z, c.z),
        z1 = Math.max(a.z, b.z, c.z)
      for (const p of points) {
        const { x, z } = p.origin
        if (x < x0 || x > x1 || z < z0 || z > z1) continue
        if (ray.set(p.origin, down).intersectTriangle(a, b, c, false, hit))
          p.top = Math.max(p.top, hit.y)
      }
    })
    for (const { origin, top, target } of points) {
      const tag = [origin.x, -origin.z, top, target].join(', ')
      assert.ok(Math.abs(top - target) < 0.012, tag)
      assert.equal(hole(origin.x, -origin.z), top < 0, tag)
    }
    assert.equal(points.length, 117)
  } finally {
    dispose()
  }
})

test('同じ棟でも、昼の診療所、地下の飲食店、たこ焼店、ラーメン店と階段は別々の時間に点灯', () => {
  const lights = (k, h, m = 0) => tenantLights(new Vector4(), k, h * 60 + m).toArray()
  const shop = (name, h) =>
    streetHours(
      addresses.find((a) => a.name === name),
      h * 60,
    )
  assert.deepEqual(lights('rikkyo', 14), [1, 0, 0, 0])
  assert.deepEqual(lights('rikkyo', 20), [0, 1, 1, 1])
  assert.deepEqual(lights('rikkyo', 23), [0, 1, 0, 1])
  assert.deepEqual(lights('rikkyo', 0, 30), [0, 1, 0, 0])
  assert.equal(shop('rikkyo', 20), 0)
  for (const key of ['yajima', 'fukushin']) {
    assert.equal(shop(key, 1), 1)
    assert.equal(shop(key, 2), 0)
    assert.equal(shop(key, 12), 1)
  }
  assert.deepEqual(lights('yajima', 18), [1, 0.26, 0, 0])
  assert.deepEqual(lights('yajima', 23), [0, 0.26, 0, 0])
  assert.deepEqual(lights('sato', 2).slice(0, 3), [0, 1, 0])
  assert.deepEqual(lights('sato', 16).slice(0, 3), [0, 1, 1])
  assert.equal(shop('kandaya', 20), 0)
  assert.equal(lights('kandaya', 20)[0], 1)
})
test('駅出口、茶舗、鞄店とオフィス前の歩行者は、雨天も車道へ出ずに店先を往復する', () => {
  const sim = procession(w, true)
  const ids = new Set(forkWalks.map((t) => t.actor))
  const people = sim.agents.filter((a) => ids.has(a.tour.actor))
  const skip = new Set(sim.agents.map((a) => a.tour.actor).filter((id) => !ids.has(id)))
  assert.equal(people.length, 4)
  const reached = people.map(() => new Set())
  for (let step = 0; step < 1240; step++) {
    if (step === 615) sim.weather(true)
    sim.step(0.093, [55, -112], false, skip, 730)
    for (const [i, a] of people.entries()) {
      reached[i].add(a.index)
      assert.ok(road.clear(...a.p, 0.072) && w.clear(...a.p, 0.247), a.tour.actor + ' ' + a.p)
    }
  }
  for (const [i, a] of people.entries())
    assert.equal(reached[i].size, a.stops.length, a.tour.actor + ' ' + Array.from(reached[i]))
})

test('点字列の警告板は往復で丸い突起を復元し、遠くの突起だけを省く', () => {
  const scene = new World(false)
  pavement(scene)
  const mesh = scene.scene.getObjectByName('Tactile / warning studs')
  const mat = new Matrix4()
  mesh.geometry.computeBoundingBox()
  const { min, max } = mesh.geometry.boundingBox
  assert.ok(
    Math.abs(min.y) < 1e-7 &&
      Math.abs(max.y - 0.0058) < 1e-6 &&
      Math.max(-min.x, max.x) < 0.275 &&
      Math.max(-min.z, max.z) < 0.16,
  )
  const sample = (x, z, halves) => {
    scene.walker.set(x, elevation(x, z), z)
    scene.frame(1, 0.1)
    assert.equal(mesh.visible, mesh.count > 0)
    let close = 0
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, mat)
      const m = mat.elements
      const gap = Math.hypot(m[12] - x, m[14] - z)
      assert.ok(gap <= 18.2 && m[5] > 0 && m[5] <= 1)
      if (gap < 0.18) {
        assert.equal(m[5], 1)
        assert.ok(Math.abs(m[13] + max.y - elevation(x, z) - 0.0268) < 1e-5)
        close++
      }
    }
    assert.equal(close, halves, [x, z].join('/'))
  }
  for (const p of warning) sample(...p, 2)
  for (const p of refugeTiles) sample(p.x, p.z, p.rows === 7 ? 2 : 1)
  sample(1000, 1000, 0)
  sample(...kanameCrossings[1][1], 2)
})
