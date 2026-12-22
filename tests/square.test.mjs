import test from 'node:test'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import {
  counterPoint,
  coffee,
  travelDoor,
  inTravel,
  gateYaw,
  stationAt,
  atStation,
  lower,
} from '../src/west.ts'
import { PlazaLift, squareBounds, squareHeight, booth, stairs, run } from '../src/square.ts'

const w = new Bounds()
squareBounds(w)
function advance(car, pos, meters, seconds, hz = 30, axis = gateYaw) {
  const n = Math.round(hz * seconds)
  for (let i = 0; i < n; i++) {
    car.update(...pos, 1 / hz)
    pos = car.move(w, ...pos, (Math.cos(axis) * meters) / n, (-Math.sin(axis) * meters) / n)
  }
  return pos
}

test('駅側3か所と駐車場・地下通路の階段は入口から下り、側面と奥の壁を通り抜けない', () => {
  for (const f of stairs) {
    for (const t of [0, 0.5, 1]) {
      const p = stationAt(f.lip + run * t * f.direction, f.z)
      assert.ok(w.clear(...p))
      assert.ok(Math.abs(squareHeight(...p) - lower * t) < 1e-7)
    }
    assert.equal(w.clear(...stationAt(f.x, f.z + 1.55)), false)
    assert.equal(w.clear(...stationAt(f.x + 3.95 * f.direction, f.z)), false)
    assert.equal(squareHeight(...stationAt(f.x, f.z + 2.1)), 0)
  }
})
test('地上の舗装と真下の通路を歩き分け、閉じた扉の前で待って乗る', () => {
  for (const hz of [15, 30, 60]) {
    const car = new PlazaLift()
    const plaza = stationAt(18.7, booth.d)
    let p = advance(car, plaza, 2, 1, hz)
    assert.equal(car.floor(...p), 0)
    assert.ok(!car.canRide(...p))
    p = advance(car, stationAt(stairs[1].lip - 1.8, booth.d), 10, 5, hz)
    assert.ok(car.basement)
    assert.equal(car.floor(...p), lower)
    p = advance(car, p, 6, 2, hz)
    assert.ok(atStation(...p)[0] < booth.door)
    assert.ok(!car.canRide(...p))
    p = advance(car, p, 5, 5, hz)
    assert.ok(car.canRide(...p))
    car.ride(...p)
    const halfway = advance(car, p, 4, 2, hz)
    assert.deepEqual(halfway, p)
    assert.ok(car.floor(...p) > lower && car.floor(...p) < 0)
    p = advance(car, p, 0, 3, hz)
    assert.equal(car.floor(...p), 0)
    p = advance(car, stationAt(booth.u, booth.d), 5, 3, hz, gateYaw - Math.PI / 2)
    assert.ok(!car.basement && !car.canRide(...p))
    assert.ok(atStation(...p)[1] > 11)
  }
})
test('エレベーターで下り、下りた階の扉から出て地上まで歩いて戻る', () => {
  const car = new PlazaLift()
  let p = advance(car, stationAt(booth.u, booth.d + 6), -6, 3, 30, gateYaw - Math.PI / 2)
  car.ride(...p)
  advance(car, p, 0, 5)
  assert.ok(car.basement)
  p = advance(car, p, -10, 6)
  assert.ok(!car.basement && car.floor(...p) > lower && car.floor(...p) < 0)
  p = advance(car, p, -6, 3)
  assert.equal(car.floor(...p), 0)
  assert.ok(!car.moving && car.height === lower)
  car.reset()
  assert.equal(car.height, 0)
  assert.equal(car.slide, 0)
})

test('広場を正面から見た時の店舗・地下入口・エレベーターの並び', () => {
  const [left, near] = counterPoint(4.985, coffee.front)
  const [right, far] = counterPoint(10.91, coffee.front)
  assert.ok(left > travelDoor.u + travelDoor.half && right > left)
  assert.ok(near - far > 2.3 && near - far < 2.6)
  assert.deepEqual(counterPoint(coffee.right, coffee.front), [coffee.right, coffee.front])
  assert.ok(inTravel(...stationAt(travelDoor.u, travelDoor.d - 0.5)))
  assert.ok(!inTravel(...stationAt(travelDoor.u, travelDoor.d + 0.5)))
  assert.ok(stairs[1].x + 4 < 19.65 && booth.door > 19.65 && booth.front > booth.d)
  assert.deepEqual(
    stairs.slice(3).map((f) => f.destination),
    ['parking', 'station'],
  )
  assert.equal(stairs.filter((f) => f.destination === 'hope').length, 3)
  assert.deepEqual(
    stairs.filter((f) => f.destination !== 'hope').map((f) => f.direction),
    [-1, 1],
  )
  for (const f of stairs) assert.equal(f.destination !== 'hope', f.z > booth.front + 8)
  assert.ok(!w.clear(...stationAt(booth.u, booth.d - 1.56)))
  assert.ok(!w.clear(...stationAt(booth.door, booth.d)))
  for (let d = 0; d < 16; d += 0.1) assert.ok(w.clear(...stationAt(19.65, d), 0.55))
})

test('階段の吊り下げ案内と奥の看板はそれぞれのテクスチャ範囲内に描く', async (t) => {
  const { squareArt, placard, stairBoard } = await import('../src/squareArt.ts')
  const labels = []
  const stack = []
  let x = 0,
    y = 0,
    sx = 1,
    sy = 1
  const context = new Proxy(
    {
      save() {
        stack.push([x, y, sx, sy])
      },
      restore() {
        ;[x, y, sx, sy] = stack.pop()
      },
      translate(a, b) {
        x += a * sx
        y += b * sy
      },
      scale(a, b) {
        sx *= a
        sy *= b
      },
      fillText(text, u, v) {
        labels.push([text, x + u * sx, y + v * sy])
      },
    },
    { get: (target, key) => target[key] ?? (() => {}) },
  )
  const original = globalThis.document
  t.after(() => {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  })
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  squareArt().dispose()
  const boards = stairs.map((flight) => stairBoard(flight.destination))
  assert.deepEqual(boards.slice(0, 3), [undefined, undefined, undefined])
  assert.ok(boards[3])
  assert.deepEqual(boards[4], boards[3], '南の池袋駅階段も北の駐車場階段と同じ二段看板')
  function words(index) {
    const [x, y, w, h] = typeof index === 'number' ? placard(index) : boards[4][index]
    return labels.filter(([, a, b]) => a > x && a < x + w && b > y && b < y + h).map(([word]) => word)
  }
  assert.deepEqual(words(1), ['P', '池 袋 西 口', '地下駐車場'])
  assert.deepEqual(words(4), ['池袋駅', 'Ikebukuro Sta.'])
  assert.deepEqual(words(5), [])
  assert.deepEqual(words('rail').filter((text) => text.endsWith('線')), [
    'JR線', '東武東上線', '西武池袋線', '丸ノ内線', '有楽町線', '副都心線',
  ])
  assert.deepEqual(words('hope'), ['TOBU', 'HOPE CENTER'])
})
