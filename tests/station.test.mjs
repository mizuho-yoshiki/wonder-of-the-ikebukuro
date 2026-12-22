import { test } from 'node:test'
import assert from 'node:assert/strict'
import city from '../public/city.json' with { type: 'json' }
import { Bounds, edgeDistance } from '../src/bounds.ts'
import {
  entry,
  localEntry,
  coffee,
  tobuCenter,
  stairHeight,
  stationHeight,
  stair,
  subway,
  lower,
  mid,
  foot,
  stationPath,
  west,
  stationAt,
  atStation,
  localWest,
  inPorch,
  arcade,
  winterLights,
  stationWalk,
  entrances,
  garage,
  median,
  exits,
  rank,
  gateYaw,
  facade,
  sideLane,
  gateAxes,
  bays,
  underShelter,
} from '../src/west.ts'
import { journeys, traveller, stationDensity } from '../src/passages.ts'
import { booth } from '../src/square.ts'
import { network, crossings } from '../src/traffic/network.ts'
import { spots, references, start, spotKey } from '../src/shots.ts'

const station = city.buildings.find((b) => b.id.startsWith('bldg_fb241b42'))
const dist = ([x, z], [a, b]) => Math.hypot(x - a, z - b)
test('正面3本は同じ面、中央と右は階段上まで同じ軸に並び、右の通路幅が残る', () => {
  const front = facade.pillars.map((u) => stationAt(u, facade.frontRow))
  assert.equal(front.length, 3)
  assert.deepEqual(gateAxes, facade.pillars.slice(1))
  const axis = front[2].map((v, j) => v - front[0][j])
  for (const [i, u] of gateAxes.entries()) {
    const along = stationAt(u, facade.rearRow).map((v, j) => v - front[i + 1][j])
    assert.ok(Math.abs(along[0] * axis[0] + along[1] * axis[1]) < 1e-8)
  }
  assert.ok(sideLane - gateAxes[1] - 0.74 >= 0.8)
  assert.ok(facade.wall - 0.13 - sideLane >= 0.8)
})
test('駅舎の両端はPLATEAUの外周に合い、中央の開口から地下まで歩行できる', () => {
  const src = structuredClone(station.p)
  for (const [u, corner] of [
    [-20.6, [123.05, -126.32]],
    [27.7, [104.35, -81.75]],
  ]) {
    assert.ok(dist(west(u, 0), corner) < 0.05)
    assert.ok(src.some((p) => dist(p, corner) < 0.01))
    assert.ok(dist(localWest(...west(u, 2)), [u, 2]) < 1e-9)
  }
  const b = new Bounds()
  b.polygon(arcade(station.p))
  assert.deepEqual(station.p, src)
  assert.ok(inPorch(...entry(3, -4.8)) && b.clear(...entry(3, -4.8)))
  assert.ok(!inPorch(...west(3, 4)))
  assert.ok(b.clear(...entry(3, -18)) && inPorch(...entry(3, -18)))
  assert.ok(!b.clear(...entry(3, subway.end - 0.5)))
  assert.ok(!b.clear(...entry(9, -11)))
  for (const id of entrances) assert.ok(city.buildings.some((b) => b.id.startsWith('bldg_' + id)))
})

test('公園から駅までの歩行案内と全ての駅前の散策地点が範囲に収まる', () => {
  const b = new Bounds()
  b.polygon(arcade(station.p))
  let len = 0
  for (let i = 1; i < stationWalk.length; i++) {
    const p = stationWalk[i - 1],
      q = stationWalk[i]
    len += dist(p, q)
    assert.ok(dist(b.move(...p, q[0] - p[0], q[1] - p[1]), q) < 0.001)
  }
  assert.ok(len > 196 && len < 197)
  assert.ok(inPorch(...stationWalk.at(-1)))
  assert.equal(spots.length, 175)
  assert.equal(references.length, 12)
  for (const [id, ref] of Object.entries({
    station: '042',
    steps: '',
    concourse: '050',
    forecourt: '',
    landing: '',
    roastery: '',
    coffeebar: '',
    takeout: '',
    westexit: '',
    square: '',
    lift: '',
    hope: '',
    owls: '040',
    beds: '',
    viewplaza: '',
    jrfront: '',
    plazafront: '',
    lights: '029',
    rotary: '',
    taxi: '',
    parking: '',
    zebra: '',
    westview: '',
    panorama: '',
    'cycle-north': '',
    'cycle-south': '',
    piers: '',
    rotaryapproach: '',
    appointment: '',
    taito: '',
    games: '',
    prizes: '',
    rush: '',
    porch: '',
    avenue: '',
    towest: '',
  })) {
    const { i, compare } = start('https://example.org/?spot=' + id + '&compare=1')
    assert.equal(spotKey(i), id)
    assert.equal(spots[i].ref, ref)
    assert.equal(compare, Boolean(ref))
    assert.ok(b.clear(spots[i].x, spots[i].z))
  }
})

test('通勤客は待ち合わせと折り返しの前後を連続して歩く', () => {
  assert.equal(journeys.length, 18)
  const b = new Bounds()
  b.polygon(arcade(station.p))
  for (let id = 0; id < 30; id++) {
    let a = traveller(id, 0),
      stopped = false,
      moved = false
    for (let t = 0.05; t < journeys[id % journeys.length].duration * 2 + 0.1; t += 0.05) {
      const p = traveller(id, t)
      assert.ok(Number.isFinite(p.yaw) && Number.isFinite(p.stride))
      assert.ok(Math.hypot(a.x - p.x, a.z - p.z) < 0.08)
      assert.ok(edgeDistance(p.x, p.z) > 0.15 && b.clear(p.x, p.z, 0.15))
      if (p.moving) moved = true
      else stopped = true
      a = p
    }
    assert.ok(stopped && moved)
  }
  assert.ok(stationDensity(480) > stationDensity(780) && stationDensity(780) > stationDensity(120))
})
test('冬のイルミネーションの点灯と消灯', () => {
  for (const m of [990, 1200, 1439]) assert.ok(winterLights('winter', m))
  for (const m of [0, 989, 1440]) assert.ok(!winterLights('winter', m))
  for (const s of ['spring', 'summer', 'autumn']) assert.ok(!winterLights(s, 1200))
})
test('両画質で駅前までの信号と車、横断者を用意する', () => {
  assert.equal(crossings.length, 6)
  for (const mobile of [false, true]) {
    const n = network(mobile)
    assert.equal(n.cars.length, mobile ? 18 : 21)
    assert.equal(n.walkers.length, mobile ? 16 : 23)
  }
})

test('西口の階段は駅に向かって下り、踊り場と地下では水平になる', () => {
  const w = new Bounds()
  w.polygon(arcade(station.p))
  const line = [stationWalk.at(-1), ...stationPath]
  for (const path of [line, [...line].reverse()]) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      assert.ok(dist(w.move(...a, b[0] - a[0], b[1] - a[1]), b) < 0.002)
    }
  }
  for (const u of [-0.85, 2.64, 5.1]) {
    let prev = 0
    for (let i = 0; i <= 500; i++) {
      const d = stair.lip - i * 0.046,
        pt = entry(u, d)
      const h = stationHeight(...pt)
      assert.ok(h <= prev + 1e-5 && prev - h < 0.026)
      assert.ok(inPorch(...pt))
      prev = h
    }
    assert.equal(prev, lower)
  }
  assert.equal(stairHeight(mid - 0.5), lower / 2)
  assert.equal(stairHeight(foot - 0.02), lower)
  assert.equal(stationHeight(...stationAt(12, -13)), 0)
  assert.ok(
    journeys.filter(({ pts }) => pts.some((p) => stationHeight(...p) === lower)).length >= 4,
  )
})

test('階段は東武側に開き、上り切って右にカフェと広場がある', () => {
  const [u, d] = atStation(...entry(2.64, stair.lip))
  assert.ok(Math.abs(u - tobuCenter) < 0.01 && d < -13)
  assert.ok(coffee.right < u - 5 && coffee.front > d && coffee.door > d)
  assert.ok(dist(localEntry(...entry(1.3, -24)), [1.3, -24]) < 0.001)
  assert.equal(stationHeight(...stationAt(2.64, -11)), 0)
  assert.ok(stationHeight(...stationAt(tobuCenter, d - 2)) < -0.9)
  assert.equal(stationHeight(...stationAt(tobuCenter, d + 1)), 0)
})

test('乗車口の先頭は順に発車し、駐車場の壁と分離帯の外を周回する', () => {
  const route = new Bounds()
  route.box(
    ...west((garage.lip + garage.back) / 2, garage.d),
    garage.lip - garage.back + 0.16,
    garage.half * 2 + 0.58,
    gateYaw,
  )
  route.polygon(median.map((p) => west(...p)))
  const n = network()
  const cabs = n.cars.filter((c) => c.rankIndex >= 0)
  assert.ok(cabs.every((c) => c.kind === 'cab' && c.track.stops.length === 0))
  const visits = new Set()
  for (let i = 0; i < 2800; i++) {
    n.step(0.055)
    for (const c of cabs) {
      if (c.dwell > 0) {
        assert.equal(c.v, 0)
        assert.ok(dist([c.p.x, c.p.z], west(rank.u, rank.d)) < 0.01)
        visits.add(c.rankIndex)
      }
      for (const end of [-1, 0, 1])
        for (const side of [-1, 1]) {
          const x = c.p.x + (end * c.dir.x * c.l) / 2 + (side * c.dir.z * c.width) / 2
          const z = c.p.z + (end * c.dir.z * c.l) / 2 - (side * c.dir.x * c.width) / 2
          assert.ok(route.clear(x, z, 0.052))
        }
    }
    if (i === 60) {
      assert.equal(cabs[0].travel, 0)
      // Trailing cabs close the initial 17 cm of spare room per car.
      for (let j = 1; j < 4; j++)
        assert.ok(cabs[j].v < 0.01 && Math.abs(cabs[j].travel - 0.17 * j) < 0.005)
    }
  }
  assert.deepEqual([...visits], [0, 1, 2, 3, 4])
})
test('ロータリーは駐車場階段と地下通路の間にタクシー乗り場が一つあり、分離帯には乗り場や撮影地点がない', () => {
  for (const { u, d } of bays) {
    assert.ok(underShelter(...west(u, d)))
    assert.ok(!underShelter(...west(u, d + 2)))
  }
  const park = spots.find((s) => s.caption === 'UNDERGROUND PARKING')
  const [u, d] = localWest(park.x, park.z)
  assert.ok(u > garage.lip && d < 25.1 && d > 22)
  assert.equal(bays.length, 1)
  const [north, south] = exits.slice(3).map((p) => localWest(...stationAt(...p)))
  assert.ok(north[0] + 4 < bays[0].u - 4.5 && south[0] - 4 > bays[0].u + 4.5)
  for (const p of median) assert.ok(!underShelter(...west(...p)))
  const b = new Bounds()
  b.polygon(median.map((p) => west(...p)))
  for (const p of spots) assert.ok(b.clear(p.x, p.z))
  assert.ok(Math.abs(localWest(...stationAt(tobuCenter, 0))[0] - 33.51) < 0.01)
  assert.ok(Math.abs(atStation(...west(14, 7))[0]) < 0.5)
})

test('駅前の7つの屋根は各PLATEAU外形の近くにあり、駅舎の移動で車道側がずれない', () => {
  // Photo alignment can differ from the roof-outline centre. Allow at most
  // one metre by the kerb. Photo 5 places the cabin left of the middle column.
  const roofs = [
    ['d2a4191c', stationAt(...exits[0]), 1],
    ['1b2a73d1', stationAt(...exits[1]), 2.2],
    ['5afeed75', stationAt(...exits[2]), 1],
    // Photo 5 shifts the cabin towards JR. Require overlap with the roof footprint too.
    ['455dcb31', stationAt(booth.u, booth.d), 2.85],
    ['5655440b', stationAt(...exits[3]), 1],
    ['eda76564', west(bays[0].u, bays[0].d), 1],
    ['c1fbe727', stationAt(...exits[4]), 1],
  ]
  assert.deepEqual(new Set(roofs.map(([id]) => id)), entrances)
  for (const [id, pos, tolerance] of roofs) {
    const { p } = city.buildings.find((b) => b.id.startsWith('bldg_' + id))
    const center = [0, 1].map((i) => p.reduce((total, v) => total + v[i], 0) / p.length)
    assert.ok(dist(center, pos) < tolerance, id)
    if (id === '455dcb31') {
      const glass = new Bounds()
      glass.box(...stationAt(booth.u, booth.d - 0.34), 3.44, 4.7, gateYaw)
      assert.ok(
        p.some((pt) => !glass.clear(...pt, 0.01)),
        'EV footprint overlap',
      )
    }
  }
})

test('タクシー用車線の中央分離帯で横断歩道・歩行経路が途切れない', () => {
  const island = new Bounds()
  island.polygon(median.map((p) => west(...p)))
  for (const path of [...crossings, ...journeys.map((j) => j.pts)]) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, d] = path[i]
      for (let j = 0; j <= 100; j++)
        assert.ok(island.clear(x + ((u - x) * j) / 100, z + ((d - z) * j) / 100, 0.35))
    }
  }
})
