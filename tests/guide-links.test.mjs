import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { guideTarget } from '../tools/dev/guide-target.mjs'
import { readPose } from '../src/placeLink.ts'
import { closedEntry } from '../src/daylight.ts'
import { atGameShutter, front, gameDoor, insideGame } from '../src/nishiike.ts'
import { Bounds } from '../src/bounds.ts'
import { initialStudyStop } from '../src/shops/studyViews.ts'

const root = 'design/reviews/routes'
const files = readdirSync(root).filter((file) => /^\d+\.\d+\.\d+\.json$/.test(file))
const walk = 'west-1.6.15'
const requiredPages = [...files.map((file) => file.replace(/\.json$/, '.html')), walk + '.html']

// A Git deployment can leave empty directories behind after .vercelignore.
// Only omit the HTML cross-check for an entirely absent set of guides.
function hasGuides(entries) {
  const missing = requiredPages.filter((name) => !entries.includes(name))
  if (missing.length === requiredPages.length) return false
  assert.deepEqual(missing, [], 'Incomplete set of comparison guides')
  return true
}
const hasPages = hasGuides(existsSync('design/views') ? readdirSync('design/views') : [])

test('配信ビルドの空フォルダーと、比較資料の一部欠落を区別する', () => {
  assert.equal(hasGuides([]), false)
  assert.equal(hasGuides(['development']), false)
  assert.equal(hasGuides(requiredPages), true)
  for (const name of requiredPages) {
    assert.throws(() => hasGuides(requiredPages.filter((file) => file !== name)), /Incomplete set/)
  }
})

test('比較ガイドは区画か店舗を指定する。未指定のまま楽器店を表示しない', () => {
  for (const place of [undefined, null, 'not-a-place', {}, { retail: 'not-a-shop' }])
    assert.throws(() => guideTarget(place))
  assert.deepEqual(guideTarget('guitar'), { spot: 'guitar' })
  assert.deepEqual(guideTarget({ retail: 'curry' }), { retail: 'curry' })
})

test('各版の比較ガイドから、表示名と保存した画角を保って街へ戻れる', (t) => {
  assert.ok(files.length)
  const bounds = new Bounds()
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

// The gallery combines views from several releases. Keep the selected
// camera, place and caption in Git even when the pictures are excluded.
test('西口の比較散策は保存した73地点から同じ目線・時刻・画質を開く', (t) => {
  const archive = JSON.parse(readFileSync('design/reviews/data/v1.6.15-tour.json', 'utf8'))
  const stops = JSON.parse(readFileSync(root + '/replay/' + walk + '.json', 'utf8'))
  assert.equal(Object.keys(archive.cameras).length, 73)
  assert.deepEqual(archive.conditions, { day: '12:04', night: '19:44' })
  assert.equal(stops.length, 20)
  assert.equal(new Set(stops.map(([id]) => id)).size, stops.length)
  let cards
  if (hasPages) {
    const html = readFileSync('design/views/' + walk + '.html', 'utf8')
    cards = JSON.parse(/const list = (\[.+\])/.exec(html)[1])
    assert.equal(cards.length, stops.length)
  }
  const bounds = new Bounds()
  let count = 0
  for (const [i, [id, spot, label]] of stops.entries()) {
    const camera = archive.cameras[id]
    assert.ok(camera, id)
    assert.deepEqual(guideTarget(spot), { spot })
    if (cards) assert.equal(cards[i].label, label)
    for (const [view, profile] of [
      ['pc', 'pc-normal'],
      ['phone', 'phone-lite'],
    ]) {
      const pose = (camera[profile] ?? camera).slice(1)
      assert.equal(pose.length, 5)
      const here = pose.join(',')
      const matches = Object.entries(archive.cameras)
        .filter(([, other]) => (other[profile] ?? other).slice(1).join(',') === here)
        .map(([key]) => key)
      assert.deepEqual(matches, [id], label + ' ' + profile)
      const place = readPose(here, (x, z) => bounds.clear(x, z))
      assert.ok(place, label)
      for (const [sky, at] of Object.entries(archive.conditions)) {
        const [h, m] = at.split(':').map(Number)
        assert.equal(closedEntry(h * 60 + m, 0, 0, place.x, place.z), undefined, label)
        const link = new URL('https://wonder-of-the-ikebukuro.vercel.app/')
        link.search = new URLSearchParams({ spot, sky, season: archive.season, at, here })
        if (view === 'phone') link.searchParams.set('lite', '1')
        if (cards) {
          const [, , target, width, height] = cards[i].pics[view][sky]
          assert.equal(target, link.href, label)
          assert.deepEqual([width, height], archive.profiles[profile].size)
        }
        count++
      }
    }
  }
  assert.equal(count, 80)
  t.diagnostic(`比較散策の試遊先${count}件を検査。${hasPages ? 'HTMLと照合済み' : 'HTMLは配信ビルド対象外'}`)
})
