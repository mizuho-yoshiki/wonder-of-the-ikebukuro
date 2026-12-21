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
import { streetlife } from '../src/streetlife.ts'
import { ribs, tactile, warning } from '../src/tactile.ts'
import { crossings, signal, signalPost } from '../src/traffic/network.ts'
import { railings } from '../src/traffic/rails.ts'
import { west } from '../src/west.ts'

let street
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
    railings(w)
    parkAccessBounds(w)
    parkBoundaryBounds(w)
    squareBounds(w)
    for (const i of crossings.keys()) {
      for (const end of [0, 1]) {
        const p = signalPost(signal(i), end)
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

// The park corner is painted separately. Read both sources so the two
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
