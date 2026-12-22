import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stationDensity } from '../src/passages.ts'
import { boardingU } from '../src/tactile.ts'
import { stationFlow } from '../src/stationFlow.ts'
import {
  atStation,
  inPorch,
  localWest,
  stationHeight,
  travelDoor,
  underShelter,
  west,
} from '../src/west.ts'
import { preset } from '../src/timetable.ts'

const group = (minute, mobile) =>
  Array.from({ length: Math.round(stationDensity(minute) * (mobile ? 20 : 36)) }, (_, i) =>
    stationFlow(i, mobile),
  )
test('早朝、朝のピーク、昼、夕のピーク、夜、深夜で駅前の人数が変わる', () => {
  const [dawn, morning, midday, evening, night, late] = [330, 480, 724, 1080, 1200, 120].map(
    stationDensity,
  )
  assert.ok(morning >= 0.95 && evening >= 0.9)
  assert.ok(Math.min(morning, evening) > midday + 0.25)
  assert.ok(midday > night && night > dawn && dawn > late)
  for (let i = 1; i <= 1440; i++) {
    const d = stationDensity(i)
    assert.ok(d > 0 && d <= 1 && Math.abs(d - stationDensity(i - 1)) < 0.02)
  }
  assert.equal(stationDensity(1440), stationDensity(0))
})

for (const mobile of [false, true]) {
  test(
    (mobile ? 'スマホ' : 'PC') + 'で朝は駅へ、夕方は広場へ。階段を通る人の偏りは折り返し後も続く',
    () => {
      for (const [minute, target] of [
        [480, 'in'],
        [1080, 'out'],
      ]) {
        const tracks = group(minute, mobile)
        const initial = tracks.map((p) => p.update(minute, 0, false))
        const stairs = initial.filter((p) => p.direction !== 'plaza')
        assert.ok(stairs.length >= tracks.length * 0.45)
        assert.ok(stairs.filter((p) => p.direction === target).length >= stairs.length * 0.7)
        for (const [i, p] of initial.entries())
          for (const q of initial.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > 0.8)
        let moving = 0,
          main = 0,
          steps = 0
        for (let j = 0; j < 360; j++)
          for (const track of tracks) {
            const a = track.update(minute, 1, false)
            if (a.moving && a.direction !== 'plaza') {
              moving++
              if (a.direction === target) main++
              const y = stationHeight(a.x, a.z)
              if (y < -0.1 && y > -4) steps++
            }
          }
        assert.ok(main > moving * 0.55 && steps > 100)
      }
    },
  )
}

test('昼は乗り場の庇で待つ人に連れが合流し、向き合ってから出発する', () => {
  const pair = [stationFlow(0, false), stationFlow(1, false)]
  const step = (dt) => pair.map((p) => p.update(724, dt, true))
  assert.deepEqual(
    step(0).map((p) => p.waiting),
    [true, false],
  )
  const [a, b] = step(6)
  for (const [self, other, u, d] of [
    [a, b, 6.88, 24.31],
    [b, a, 8.49, 24.28],
  ]) {
    assert.ok(self.waiting && self.sheltering && underShelter(self.x, self.z))
    const [x, z] = west(u, d)
    assert.ok(Math.hypot(self.x - x, self.z - z) < 0.01)
    assert.ok(
      Math.sin(self.yaw) * (self.x - other.x) + Math.cos(self.yaw) * (self.z - other.z) > 1.5,
    )
  }
  assert.ok(step(24).every((a) => a.moving))
})

test('時刻の飛び・雨天・足止めがあっても駅の歩行位置と歩幅は連続する', () => {
  for (const track of group(480, false)) {
    let a = track.update(480, 0, false)
    for (let i = 0; i < 1800; i++) {
      const minute = [480, 1080, 715, 120][Math.floor(i / 140) % 4]
      const wet = i % 127 < 48
      const dt = i % 13 ? 0.06 : 0
      const b = track.update(minute, dt, wet)
      assert.ok(Math.hypot(b.x - a.x, b.z - a.z) <= 2 * dt + 1e-8)
      assert.ok(
        Number.isFinite(b.yaw) && b.stride >= a.stride && b.stride - a.stride <= 12 * dt + 1e-8,
      )
      if (!dt) assert.deepEqual([a.x, a.z, a.stride], [b.x, b.z, b.stride])
      a = b
    }
  }
})
test('雨の夜は2人だけが入口と誘導路をよけて屋根に入り、晴れると別々に出発する', () => {
  const { rain } = preset
  for (const mobile of [false, true]) {
    const people = group(rain, mobile)
    const step = (dt, wet = true) => people.map((p) => p.update(rain, dt, wet))
    const paused = (state) => state.flatMap((a, i) => (a.rainPause ? [i] : []))
    assert.deepEqual(paused(step(7)), [])
    assert.deepEqual(paused(step(3)), [1])
    const atRoof = step(3)
    assert.deepEqual(paused(atRoof), [1, 6])
    const taxi = atRoof[1],
      jr = atRoof[6]
    assert.ok(underShelter(taxi.x, taxi.z))
    assert.ok(Math.abs(localWest(taxi.x, taxi.z)[0] - boardingU) > 0.6)
    assert.ok(inPorch(jr.x, jr.z))
    assert.ok(Math.abs(atStation(jr.x, jr.z)[0] - travelDoor.u) > travelDoor.half + 0.45)
    const later = step(60)
    assert.deepEqual(paused(later), [1, 6])
    assert.ok(later.filter((a) => a.moving).length >= Math.floor(people.length / 2))
    const dry = step(0.5, false)
    for (const i of [1, 6]) {
      const a = atRoof[i]
      assert.ok(a.sheltering && !a.moving)
      assert.deepEqual(later[i], a)
      assert.ok(!dry[i].rainPause && !dry[i].sheltering)
      assert.equal(dry[i].stride, a.stride)
    }
    const first = step(0.52, false)
    assert.ok(first[6].moving && !first[1].moving)
    const back = step(4, false)
    for (const i of [1, 6]) {
      assert.ok(back[i].moving && back[i].stride > atRoof[i].stride)
      assert.ok(Math.hypot(back[i].x - atRoof[i].x, back[i].z - atRoof[i].z) > 3)
    }
  }
})

test('屋根に入る直前や退出中に雨が変わっても待機位置に飛ばない', () => {
  for (const i of [1, 6]) {
    const p = stationFlow(i, false)
    let a = p.update(preset.rain, 0, true)
    for (let j = 0; j < 500; j++) {
      const wet = j < 145 || (j >= 174 && j < 240) || j > 287
      const q = p.update(preset.rain, 0.04, wet)
      const step = Math.hypot(a.x - q.x, a.z - q.z)
      assert.ok(step <= 0.08)
      // A frame that straddles a turn covers two short segments.
      const travelled = (q.stride - a.stride) / 4.22
      assert.ok(travelled >= step - 1e-8 && travelled - step < 0.012)
      if (q.rainPause) assert.ok(wet && q.sheltering && !q.moving)
      a = q
    }
  }
})
