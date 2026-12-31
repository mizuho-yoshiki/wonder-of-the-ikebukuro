import assert from 'node:assert/strict'
import { test } from 'node:test'
import { closedEntry, closedStationStop, closedText } from '../src/daylight.ts'
import { placeLink, readPose } from '../src/placeLink.ts'
import { retailStop } from '../src/shops/retailViews.ts'
import { cafePoints } from '../src/shops/studyViews.ts'
import { spots, start } from '../src/shots.ts'
import { stationAt } from '../src/west.ts'

for (const [shop, spot, inside, opens, closes] of [
  ['cafe', 'roastery', stationAt(9.25, -8.88), 420, 1320],
  ['travel', 'viewplaza', stationAt(-2.33, -2.9), 540, 1140],
]) {
  test(spot + ' は保存位置が営業時間外の店内なら同じ店の前へ戻す', () => {
    const [x, z] = inside
    const outside = spots[start('https://game.invalid/?spot=' + spot).i]
    for (const minute of [0, opens - 1, closes, 1439]) {
      const link = placeLink('https://game.invalid/', {
        spot: 'gosaro',
        pose: { x, z, yaw: 1, pitch: 0, fov: 64 },
        sky: 'rain',
        season: 'autumn',
        minute,
        people: false,
        third: false,
        detail: true,
      })
      const saved = readPose(new URL(link).searchParams.get('here'), () => true)
      assert.deepEqual(closedStationStop(minute, saved), { spot, message: closedText[shop] })
      assert.equal(closedStationStop(minute, outside), undefined)
      assert.equal(closedEntry(minute, ...inside, outside.x, outside.z), undefined)
      assert.equal(closedEntry(minute, outside.x, outside.z, ...inside), shop)
    }
    for (const minute of [opens, closes - 1])
      assert.equal(closedStationStop(minute, { x, z }), undefined)
  })
}

test('従来の店内地点は駅の店前へ、公園・劇場・ゲーム店・比較視点は従来の判定に任せる', () => {
  const counter = spots[start('https://game.invalid/?spot=coffeebar').i]
  assert.equal(closedStationStop(1320, counter).spot, 'roastery')
  for (const id of ['order', 'library', 'brasserie', 'pils', 'claw']) {
    assert.equal(closedStationStop(190, retailStop(id).pose), undefined, id)
  }
  for (const { stop } of cafePoints) assert.equal(closedStationStop(190, stop.pose), undefined, stop.id)
})
