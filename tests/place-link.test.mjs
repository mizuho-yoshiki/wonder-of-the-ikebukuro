import { test } from 'node:test'
import assert from 'node:assert/strict'
import { placeLink, readPose } from '../src/placeLink.ts'
import { walks, directionLink } from '../design/walks.mjs'
import { start, spotKey } from '../src/shots.ts'
import { Bounds } from '../src/bounds.ts'

test('位置リンクは立ち位置、方向と街の状態だけを取り出し、時刻を固定する', () => {
  const pose = { x: 25.5, z: -29.93, yaw: Math.PI * 2 + 0.7, pitch: -0.22, fov: 68.7 }
  const link = placeLink('https://game.invalid/?cycle=1&compare=1&unrelated=secret#fragment', {
    pose,
    spot: 'parkfold',
    sky: 'rain',
    season: 'summer',
    minute: 1260,
    people: false,
    third: true,
    detail: true,
  })
  const url = new URL(link)
  assert.equal(url.hash, '')
  const q = url.searchParams
  assert.deepEqual([...q.keys()], ['spot', 'sky', 'season', 'at', 'people', 'view', 'here'])
  assert.equal(q.get('at'), '21:00')
  assert.equal(q.get('people'), 'off')
  assert.equal(start(link).third, true)
  assert.deepEqual(
    readPose(q.get('here'), () => true),
    { ...pose, yaw: 0.7 },
  )
})
test('古い位置に障害物が増えた場合と範囲外・不正な値は基準地点に戻す', () => {
  const w = new Bounds()
  w.box(2, 3, 1, 1)
  for (const here of [
    '2,3,0,0,63',
    '12,NaN,0,1,60',
    '1,2,3,4,90',
    '3,2,1,0,0',
    '1,,0,0,50',
    '1,3,1,0,60,75',
    '999,3,0,0,55',
    null,
  ])
    assert.equal(readPose(here, w.clear.bind(w)), undefined)
})
test('点検表の各区間を両端から向き合って開ける', () => {
  for (const { spot, path } of walks)
    for (let i = 1; i < path.length; i++)
      for (const wet of [false, true]) {
        const a = path[i - 1],
          b = path[i]
        const poses = [directionLink(spot, a, b, wet), directionLink(spot, b, a, wet)].map(
          (link) => {
            assert.equal(spotKey(start(link).i), spot)
            assert.equal(start(link).weather, wet ? 'rain' : 'day')
            return readPose(new URL(link).searchParams.get('here'), () => true)
          },
        )
        assert.ok(Math.cos(poses[0].yaw - poses[1].yaw) < -0.999)
      }
})
