import { busArm } from '../src/avenuePlan.ts'
import { northStreet, northTrees } from '../src/northStreet.ts'
import { atDial, clockBollards, clockCrossings, planeTrees } from '../src/clockWalk.ts'
import { finish } from '../src/fixtures.ts'
import { Batch } from '../src/shops/mesh.ts'
import { hands, streetClock } from '../src/streetClock.ts'
import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import city from '../public/city.json' with { type: 'json' }
import { Bounds, edgeDistance } from '../src/bounds.ts'
import { blocks } from '../src/blocks.ts'
import { crosswalks } from '../src/crosswalks.ts'
import { parkBoundaryBounds } from '../src/parkBoundary.ts'
import { parkAccessBounds } from '../src/parkAccess.ts'
import { plazaOutline } from '../src/pavingPlan.ts'
import { paintParkCrossing } from '../src/roadPaint.ts'
import { squareBounds } from '../src/square.ts'
import { cafeEast, cafeFork, shopDoor, shopTurn, southKerbs, southWalk } from '../src/southWalk.ts'
import { streetlife } from '../src/streetlife.ts'
import { ribs, tactile, warning, landingYaw } from '../src/tactile.ts'
import { crossings, signal, signalPost } from '../src/traffic/network.ts'
import { railings } from '../src/traffic/rails.ts'
import { west } from '../src/west.ts'

let street, clockScene
const asphalt = new Bounds()
const plaza = new Bounds()
for (const { type, p } of city.roads) if (type.startsWith('車')) asphalt.polygon(p)
plaza.polygon(plazaOutline.map((p) => west(...p)))
const onFootway = (p) => asphalt.clear(...p) || !plaza.clear(...p, 0)
const coords = (p) => '(' + p.map((v) => v.toFixed(2)).join(', ') + ')'

before(() => {
  // Only the canvas artwork is stubbed. Build the actual collision shapes,
  // including equipment placed by the shop selector and the curved park rail.
  const ctx = new Proxy(
    {
      createLinearGradient: () => ({ addColorStop() {} }),
      measureText: (s) => ({ width: s.length * 15 }),
    },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    const w = Object.assign(new Bounds(), {
      scene: new T.Scene(),
      mobile: true,
      tick() {},
      light() {},
    })
    blocks(w, city, new T.PerspectiveCamera())
    streetlife(w)
    streetClock(w)
    clockScene = w.scene
    northStreet(w)
    for (const p of northTrees) w.disc(...p, 0.61)
    railings(w)
    parkAccessBounds(w)
    parkBoundaryBounds(w)
    squareBounds(w)
    for (const i of crossings.keys()) {
      for (const end of [0, 1]) {
        const p = signalPost(signal(i), end)
        if (i === busArm && !end) {
          // Two pedestrian signals at different heights, one physical pole.
          assert.deepEqual(p, signalPost(signal(3), 0))
          assert.ok(!w.clear(...p, 0.01))
          continue
        }
        const radius = 0.119 // install() in traffic/signals.ts
        assert.ok(w.clear(...p, radius), '信号柱 ' + i + ' が設備と重なる ' + coords(p))
        w.disc(...p, radius)
      }
    }
    street = w.fork()
  } finally {
    delete globalThis.document
  }
})

test('街時計の針を描くキャンバスが支柱・花壇・鎖の色に掛からない', () => {
  const mesh = (name) => clockScene.getObjectByName('Service wall/' + name)
  const faces = mesh('Dials')
  assert.ok(faces.material.map.isCanvasTexture)
  assert.equal(faces.geometry.index.count, 4 * 6)
  for (const name of ['Clock', 'Clock chain']) {
    const obj = mesh(name)
    assert.equal(obj.material.map, null)
    assert.ok(obj.material.vertexColors)
    assert.ok(obj.geometry.attributes.color.count > 0)
  }
})

test('同じ図柄を屋内と屋外で使っても先に読み込んだ方の照明を引き継がない', () => {
  for (const [a, b] of [
    ['Service wall/park', 'shop'],
    ['shop', 'Service wall/park'],
  ]) {
    const w = { scene: new T.Scene(), tick() {} }
    const tex = new T.Texture()
    const make = (name) => {
      const batch = new Batch(0, true)
      batch.box(0x838373, 0, 1, 0, 1, 1, 1)
      return finish(w, batch, name, [0, 0], 0, 0, tex).material
    }
    const first = make(a)
    const second = make(b)
    assert.equal(first, make(a))
    assert.notEqual(first.customProgramCacheKey(), second.customProgramCacheKey())
  }
})

// The park corner is painted separately. Read both sources so the four
// unsignalled side roads are checked even though they have no NPC routes.
const paint = crosswalks(city.roads, crossings)
paintParkCrossing({
  save() {},
  restore() {},
  fillRect(x, z, width, depth) {
    paint.push({ i: 0, x: x + width / 2, z: z + depth / 2, width, depth, angle: 0 })
  },
})
const zebras = Object.groupBy(
  paint.filter((p) => p.depth > p.width),
  (p) => p.i,
)

function straight(a, b, label) {
  // Use the player's full collision radius and step length. A slide along
  // a fence or a shopfront must not count as reaching the intended point.
  assert.ok(street.clear(...a), label + ' 出発できない ' + coords(a))
  const landed = street.move(...a, b[0] - a[0], b[1] - a[1])
  assert.ok(
    Math.hypot(landed[0] - b[0], landed[1] - b[1]) < 1e-6,
    label + ' ' + coords(a) + ' → ' + coords(b) + ' の途中でずれた ' + coords(landed),
  )
}

test('カフェ東の誘導路は公園北側からエソラまでつながり、歩道上ですれ違える', () => {
  const footway = new Bounds()
  for (const { type, p } of city.roads) if (type.startsWith('歩')) footway.polygon(p)
  assert.ok(tactile.some((line) => line[0] === cafeEast && line[1] === cafeFork))
  const through = tactile.find((line) => line.includes(shopDoor))
  assert.deepEqual(through.slice(0, southWalk.length), [...southWalk].reverse())
  assert.ok(through.some(([x, z]) => x === 40 && z < -35))
  for (const point of [cafeEast, cafeFork, shopTurn, shopDoor]) assert.ok(warning.includes(point))
  for (let i = 1; i < southWalk.length; i++) {
    const [x, z] = southWalk[i - 1],
      [u, v] = southWalk[i]
    const count = Math.ceil(Math.hypot(u - x, v - z) * 10)
    for (let j = 0; j <= count; j++) {
      const a = x + ((u - x) * j) / count,
        b = z + ((v - z) * j) / count
      assert.ok(street.clear(a, b, 1.2) && asphalt.clear(a, b, 1.2), coords([a, b]))
      for (const offset of [-0.36, 0, 0.36]) assert.ok(!footway.clear(a + offset, b, 0))
    }
  }
  // Continue along both sides of the walking lane past the shop window.
  for (const side of [-0.6, 0.6]) {
    const start = [shopTurn[0] + side, shopTurn[1]],
      end = [34.29 + side, 45.39]
    straight(start, end, 'エソラ前')
    straight(end, start, 'エソラ前')
  }
})

test('メトロポリタン通り南の縁石は幅を含めて車道・柵を外し、横断帯では切り下げる', () => {
  const { x, z, dx, dz } = signal(1)
  const dropped = new Set()
  for (const { low, path, width = 0.205 } of southKerbs) {
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        [u, v] = path[i]
      const n = Math.ceil(Math.hypot(u - a, v - b) * 25)
      for (let j = 0; j <= n; j++) {
        const p = a + ((u - a) * j) / n,
          q = b + ((v - b) * j) / n
        assert.ok(street.clear(p, q, width / 2) && asphalt.clear(p, q, width / 2), coords([p, q]))
        if (Math.abs((p - x) * dz - (q - z) * dx) < 1.9) {
          assert.ok(low)
          dropped.add(p < 30 ? 'park' : 'shops')
        }
      }
    }
  }
  assert.equal(dropped.size, 2)
})

test('全横断歩道の中央と左右の通行帯を歩道から対岸まで往復できる', (t) => {
  for (const [i, bars] of Object.entries(zebras)) {
    const label = '横断歩道 ' + i
    const first = bars[0],
      last = bars.at(-1)
    const dx = Math.cos(first.angle),
      dz = Math.sin(first.angle)
    // The two kerbs may be oblique. Start at the outermost stripe on
    // each side, walking outwards until the player's footprint is on land.
    function landing(bar, sign, side) {
      for (let d = 0; ; d += 0.105) {
        const h = (bar.depth * side) / 4
        const p = [bar.x + sign * d * dx - h * dz, bar.z + sign * d * dz + h * dx]
        assert.ok(edgeDistance(...p) >= 0, label + ' 対岸が見つからない ' + coords(p))
        if (onFootway(p)) return p
      }
    }
    for (const side of [-1, 0, 1]) {
      const a = landing(first, -1, side),
        b = landing(last, 1, side)
      straight(a, b, label)
      straight(b, a, label)
    }
  }
  t.diagnostic('無信号の脇道を含む横断歩道 ' + Object.keys(zebras).length + ' か所')
})

test('信号付き横断の両岸で白線の中心軸が警告ブロックに通じ、全誘導路を歩ける', (t) => {
  const paths = [...ribs()]
  for (const [x, z, u, v] of paths) straight([x, z], [u, v], '点字ブロック')
  for (const i of crossings.keys()) {
    const bars = zebras[i]
    assert.ok(bars?.length, '横断歩道 ' + i + ' 白線なし')
    const ends = [bars[0], bars.at(-1)].map(({ x, z, angle }, end) => {
      const dx = Math.cos(angle),
        dz = Math.sin(angle)
      const distance = ([a, b]) => Math.hypot(a - x, b - z)
      // Find the nearest tactile node first. Otherwise a missing warning
      // could be masked by the next warning further down the same path.
      const tile = tactile.flat().sort((p, q) => distance(p) - distance(q))[0]
      const [u, v] = tile
      const label = '横断歩道 ' + i + ' の警告ブロック ' + coords(tile)
      assert.ok(
        warning.some(([a, b]) => a === u && b === v),
        label + ' がない',
      )
      const beyondStripe = ((u - x) * dx + (v - z) * dz) * (end ? 1 : -1)
      assert.ok(beyondStripe > 0 && onFootway(tile), label)
      // The actual studded plate in pavement.ts is 0.55 × 0.64 m.
      assert.ok(Math.abs((v - z) * dx - (u - x) * dz) <= 0.55 / 2, label + ' が横断軸から外れた')
      // The rotary-side route turns along the edge of the plaza, so its
      // next tile can be perpendicular to the crossing.
      const leadsAway = (p) => onFootway(p) && distance(p) > distance(tile)
      assert.ok(
        paths.some(
          ([a, b, c, d]) =>
            (a === u && b === v && leadsAway([c, d])) || (c === u && d === v && leadsAway([a, b])),
        ),
        label + ' と歩道の誘導路が接続していない',
      )
      return tile
    })
    straight(ends[0], ends[1], '横断歩道 ' + i)
  }
  t.diagnostic('信号付き横断 ' + crossings.length + ' か所、誘導路 ' + paths.length + ' 区間')
})

test('東武アネックスの角から円塔側へ車道に出ずに往復できる', () => {
  const path = [
    [23.15, 36.91],
    [21.48, 37.4],
    [17.84, 37.5],
    [14, 37.7],
    [10, 36.7],
    [7.15, 36.04],
  ]
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [a, b] = path[i]
    for (let n = 0; n <= 100; n++) {
      const px = x + ((a - x) * n) / 100,
        pz = z + ((b - z) * n) / 100
      assert.ok(street.clear(px, pz, 0.39) && asphalt.clear(px, pz, 0.39), coords([px, pz]))
    }
    straight(path[i - 1], path[i], '入口')
    straight(path[i], path[i - 1], '入口')
  }
  assert.ok(!street.clear(20.96, 41.6), '角柱')
  assert.ok(!street.clear(18.23, 52.49), '郵便ポスト')
})

test('時計下の花壇の四隅と鎖は通り抜けず、二つの横断口と最初の隙間は通れる', () => {
  for (const u of [0.525, 2.635])
    for (const v of [-0.505, 0.505]) {
      assert.equal(street.clear(...atDial(u, v), 0.255), false)
      assert.equal(street.clear(...atDial(u, v + Math.sign(v) * 0.31), 0.255), true)
    }
  for (let i = 1; i < clockBollards.length; i++) {
    const [a, c] = clockBollards[i - 1],
      [u, v] = clockBollards[i]
    assert.equal(street.clear((a + u) / 2, (c + v) / 2), i === 1)
  }
  for (const [a, b] of clockCrossings) {
    assert.ok(warning.includes(a) && warning.includes(b))
    const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
    for (const tile of [a, b]) assert.equal(landingYaw(tile), yaw)
    straight(a, b, '時計前の横断')
    straight(b, a, '時計前の横断')
  }
  for (const p of planeTrees.filter(([, z]) => z < 64))
    assert.ok(asphalt.clear(...p, 0.61) && street.clear(...p, 0.61), coords(p))
  assert.deepEqual(hands(720), [0, 0])
  assert.deepEqual(hands(180.71), [Math.PI / 2, 0])
  assert.ok(Math.abs(hands(755)[0] - (35 * Math.PI) / 360) < 1e-8)
})

test('公園北のバス停と並木の裏を歩けて、腰掛け・案内板・植栽帯は通り抜けない', () => {
  for (const [x, z] of [
    [9.71, -67.96],
    [11.89, -67.92],
    [0, -58.15],
    [12.56, -58],
    [16, -57.93], // 植栽帯
    [16, -39.8], // 公園側の柵
    [16, -67.3], // 店側の柵
  ]) {
    assert.equal(street.clear(x, z, 0.08), false, coords([x, z]))
  }
  for (const [a, b] of [
    [
      [16, -68.25],
      [16, -69.42],
    ],
    [
      [16, -69.42],
      [-6, -69.72],
    ],
    [
      [16, -69.42],
      [31.38, -69.42],
    ],
  ]) {
    straight(a, b, '北側の歩道')
    straight(b, a, '北側の歩道')
    for (let n = 0; n <= 300; n++) {
      const [x, z] = a.map((v, i) => v + ((b[i] - v) * n) / 300)
      assert.ok(street.clear(x, z, 0.4) && asphalt.clear(x, z, 0.4), coords([x, z]))
    }
  }
  for (const p of northTrees) assert.ok(asphalt.clear(...p, 0.61), coords(p))
})
