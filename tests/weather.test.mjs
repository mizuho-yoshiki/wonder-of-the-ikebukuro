import { BusinessDay } from '../src/daylight.ts'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { times } from '../src/calendar.ts'
import { clockAt, preset } from '../src/timetable.ts'
import { placeLink } from '../src/placeLink.ts'
import {
  cycleWater,
  damp,
  dryingSeconds,
  officesAt,
  parseDamp,
  twilight,
  waterLeft,
} from '../src/streetWeather.ts'
import { clipGround, pavementRuns, pavingMask, waterFrame } from '../src/pavementWater.ts'
import { rainStops } from '../src/rainStops.ts'
import { warning, tactile } from '../src/tactile.ts'
import { bays, west, stationAt } from '../src/west.ts'

test('入夜と明け方の空、深夜の残灯が日付の境で飛ばない', () => {
  assert.deepEqual(twilight(1054), { from: 'dusk', to: 'night', t: 0 })
  assert.ok(twilight(1092).t > 0 && twilight(1092).t < 1)
  assert.equal(twilight(1140).t, 1)
  assert.equal(twilight(1439).to, twilight(0).from)
  assert.ok(officesAt(1184) > officesAt(1260))
  assert.ok(officesAt(1260) > officesAt(1400))
  assert.ok(officesAt(0) > 0)
  assert.equal(officesAt(1439), officesAt(0))
})

test('どの天気から始めても、ひと晩の雨がやみ、朝の路面が乾く', () => {
  for (const t of times) {
    let last,
      after = false,
      showers = false,
      dry = false
    for (let i = 0; i < 3600; i++) {
      const elapsed = i / 10
      const { water, rain } = cycleWater(t, elapsed)
      assert.ok(water >= rain && rain >= 0 && water <= 1)
      if (last) {
        assert.ok(Math.abs(last.water - water) < 0.02)
        assert.ok(Math.abs(last.rain - rain) < 0.06)
      }
      if (rain === 1) showers = true
      if (showers && rain === 0 && water > 0.65) after = true
      if (after && water === 0 && clockAt(t, elapsed) < preset.day) dry = true
      last = { water, rain }
    }
    assert.ok(dry, t)
  }
  assert.equal(cycleWater('morning', 0).water, 0)
  assert.equal(cycleWater('morning', 180).water, 0.81)
  assert.deepEqual(
    [0, dryingSeconds / 2, dryingSeconds, dryingSeconds + 10].map(waterLeft),
    [1, 0.5, 0, 0],
  )
})

test('雨上がりと乾燥中のリンクは時刻と残った水を保存し、不正な値を持ち越さない', () => {
  for (const val of [null, '0', 'NaN', '1.22', '3', '.0011', '-8', 'x'])
    assert.equal(parseDamp(val), damp)
  const link = (sky, water) =>
    new URL(
      placeLink('https://test.invalid/?wet=88&bad=true', {
        spot: 'crossreturn',
        season: 'autumn',
        minute: 1017,
        sky,
        water,
        detail: true,
        people: true,
        third: false,
      }),
    ).searchParams
  const fixed = link('day', damp)
  assert.equal(fixed.get('sky'), 'after')
  assert.equal(fixed.get('at'), '16:57')
  assert.equal(fixed.has('bad'), false)
  assert.equal(fixed.has('wet'), false)
  assert.equal(parseDamp(link('day', 0.231718).get('wet')), 0.232)
  assert.equal(link('day', 0).get('sky'), 'day')
  assert.equal(link('rain', 1).get('sky'), 'rain')
})

test('濡れマスクは屋根の下と隙間、信号待ちの警告ブロックと分岐を分ける', () => {
  const { data, width } = pavingMask(pavementRuns()).image
  const { left, top, metres } = waterFrame
  const read = (x, z, k = 0) =>
    data[2 * (width * Math.floor((z - top) / metres) + Math.floor((x - left) / metres)) + k]
  assert.equal(read(-191.22, -205.98), 255)
  assert.equal(read(-191.22, -201.76), 0)
  for (const stop of Object.values(rainStops))
    for (const p of stop.places) assert.equal(read(...p), 255, String(p))
  assert.equal(read(-5, -39), 255)
  assert.equal(read(-5, -37.7), 0)
  assert.equal(read(-13, -39), 0)
  assert.equal(read(...west(bays[0].u, bays[0].d)), 255)
  assert.equal(read(...stationAt(8, -2)), 255)
  assert.equal(read(...stationAt(8, 4)), 0)
  for (const [x, z] of [...warning, ...tactile.flat()])
    assert.equal(read(x, z, 1), 255, [x, z].join(','))
})

test('水面からの反射では地下だけが近クリップ面より外になる', () => {
  for (const y of [0, 0.19, 0.35, -0.08])
    for (const pitch of [0, 0.28, 0.87]) {
      const cam = new PerspectiveCamera(72, 1.5, 0.055, 515)
      cam.position.set(0, y - 1.73, 0)
      cam.rotation.x = pitch
      cam.updateMatrixWorld()
      clipGround(cam, y)
      const z = (h) => new Vector3(0, y + h, -5).project(cam).z
      assert.ok(z(-0.25) < -1)
      assert.ok(z(0.5) > -1 && z(0.5) < 1)
    }
})

test('深夜から夕景の比較に入っても、元の消灯・シャッターの進みは変えない', () => {
  const day = new BusinessDay()
  day.step(1190, 0)
  day.step(30, 7.5)
  const state = day.phase('game')
  assert.ok(state > 0 && state < 1)
  day.compare(1054)
  day.step(1054, 8)
  assert.equal(day.phase('game'), 1)
  day.compare(30)
  assert.equal(day.phase('game'), 0)
  day.compare(null)
  assert.equal(day.phase('game'), state)
})
