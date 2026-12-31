import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { guideTarget } from '../tools/dev/guide-target.mjs'
import { readPose } from '../src/placeLink.ts'
import { closedEntry } from '../src/daylight.ts'
import { atGameShutter, front, gameDoor, insideGame } from '../src/nishiike.ts'
import { Bounds } from '../src/bounds.ts'
import { initialStudyStop } from '../src/shops/studyViews.ts'

test('比較ガイドは区画か店舗を指定する。未指定のまま楽器店を表示しない', () => {
  for (const place of [undefined, null, 'not-a-place', {}, { retail: 'not-a-shop' }])
    assert.throws(() => guideTarget(place))
  assert.deepEqual(guideTarget('guitar'), { spot: 'guitar' })
  assert.deepEqual(guideTarget({ retail: 'curry' }), { retail: 'curry' })
})

test('各版の比較ガイドから、表示名と保存した画角を保って街へ戻れる', (t) => {
  const root = 'design/reviews/routes'
  const files = readdirSync(root).filter((file) => /^\d+\.\d+\.\d+\.json$/.test(file))
  assert.ok(files.length)
  const bounds = new Bounds()
  const hasPages = existsSync('design/views')
  let count = 0
  for (const file of files) {
    const { area, cards, version } = JSON.parse(readFileSync(root + '/' + file, 'utf8'))
    assert.equal(version + '.json', file)
    const replay = JSON.parse(readFileSync(root + '/replay/' + file, 'utf8'))
    assert.ok(cards.length)
    assert.deepEqual(
      Object.keys(replay),
      cards.map(([key]) => key),
      file,
    )
    if (hasPages) {
      const page = readFileSync('design/views/' + version + '.html', 'utf8')
      const links = [...page.matchAll(/href="https:\/\/wonder-of-the-ikebukuro\.vercel\.app\/(\?[^"]+)"/g)]
      assert.deepEqual(
        links.map(([, link]) => link.replaceAll('&amp;', '&')),
        Object.values(replay),
        file,
      )
    }
    for (const [key, , , place = area] of cards) {
      const q = new URLSearchParams(replay[key])
      const { spot, retail } = guideTarget(place)
      const [, quality, season, sky] = /^(pc|phone)-/.test(key)
        ? key.split('-')
        : ['pc', 'normal', 'autumn', 'day']
      assert.equal(q.get('sky'), sky, key)
      assert.equal(q.get('season'), season, key)
      assert.equal(q.get('lite'), quality === 'lite' ? '1' : null, key)
      assert.equal(q.get('spot'), spot ?? null, file)
      assert.equal(q.get('retail'), retail ?? null, file)
      assert.equal(initialStudyStop(q, undefined, true)?.id, retail, file)
      const p = readPose(q.get('here'), (x, z) => bounds.clear(x, z))
      assert.ok(p, file)
      assert.match(q.get('at'), /^([01]\d|2[0-3]):[0-5]\d$/, key)
      const [h, m] = q.get('at').split(':').map(Number)
      assert.equal(closedEntry(h * 60 + m, 0, 0, p.x, p.z), undefined, file)
      count++
    }
  }
  t.diagnostic(
    `試遊先・時刻・通行を${count}件検査。${hasPages ? 'HTMLと照合済み' : 'HTMLは配信ビルド対象外'}`,
  )
})

test('ゲームセンターの入口はガラス戸の外でも閉店後のシャッター位置を避ける', () => {
  const [x, z] = front(gameDoor, 0.55)
  assert.ok(atGameShutter(x, z))
  assert.equal(insideGame(x, z), false)
  assert.equal(closedEntry(9 * 60, 0, 0, x, z), 'game')
  assert.equal(closedEntry(12 * 60, 0, 0, x, z), undefined)
  assert.equal(closedEntry(0, 0, 0, x, z), 'game')
  assert.equal(closedEntry(0, 0, 0, ...front(gameDoor, 0.8)), undefined)
})

// The walk combines several editions. Check the real play links against
// the recorded day/night cameras without opening the game or any photo site.
if (existsSync('design/views')) {
  test('西口の比較散策は保存した73地点から同じ目線・時刻・画質を開く', () => {
    const archive = JSON.parse(readFileSync('design/reviews/data/v1.6.15-tour.json', 'utf8'))
    const html = readFileSync('design/views/west-1.6.15.html', 'utf8')
    const cards = JSON.parse(/const list = (\[.+\])/.exec(html)[1])
    const bounds = new Bounds()
    const used = new Set()
    assert.equal(cards.length, 20)
    for (const card of cards) {
      const ids = new Set()
      for (const [view, profile] of [
        ['pc', 'pc-normal'],
        ['phone', 'phone-lite'],
      ]) {
        for (const [sky, clock] of Object.entries(archive.conditions)) {
          const [, , target, width, height] = card.pics[view][sky]
          const { origin, searchParams: q } = new URL(target)
          assert.equal(origin, 'https://wonder-of-the-ikebukuro.vercel.app')
          guideTarget(q.get('spot'))
          assert.equal(q.get('lite'), view === 'phone' ? '1' : null)
          assert.deepEqual([width, height], archive.profiles[profile].size)
          assert.equal(q.get('at'), clock)
          assert.equal(q.get('sky'), sky)
          assert.equal(q.get('season'), archive.season)
          const pose = q.get('here')
          const place = readPose(pose, (x, z) => bounds.clear(x, z))
          assert.ok(place, card.label)
          const [h, m] = clock.split(':').map(Number)
          assert.equal(closedEntry(h * 60 + m, 0, 0, place.x, place.z), undefined, card.label)
          const expected = pose.split(',').map(Number)
          assert.equal(expected.length, 5)
          const matches = Object.entries(archive.cameras).filter(([, camera]) =>
            (camera[profile] ?? camera).slice(1).every((n, i) => n === expected[i]),
          )
          assert.equal(matches.length, 1, card.label)
          ids.add(matches[0][0])
        }
      }
      assert.equal(ids.size, 1, card.label)
      used.add([...ids][0])
    }
    assert.equal(used.size, cards.length)
  })
}
