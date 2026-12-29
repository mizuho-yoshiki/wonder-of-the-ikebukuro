// Validate the links against the game's own URL, entry and camera logic.
import assert from 'node:assert/strict'
import { start, spotKey } from '../../../src/shots.ts'
import { retailStop, retailPose } from '../../../src/shops/retailViews.ts'
import { studyPoint, studyPose } from '../../../src/shops/studyViews.ts'
import { readPose } from '../../../src/placeLink.ts'
import { closedEntry } from '../../../src/daylight.ts'
export function checkGuide(html, pages, pic) {
  const urls = [...html.matchAll(/href="(https:\/\/wonder-of-the-ikebukuro\.vercel\.app\/\?[^"]+?)"/g)].map(
    (x) => x[1].replaceAll('&amp;', '&'),
  )
  assert.equal(urls.length, 27)
  for (const u of urls) {
    const q = new URL(u).searchParams
    if (q.has('spot')) assert.equal(spotKey(start(u).i), q.get('spot'), u)
    if (q.has('retail'))
      assert(q.has('atelier') ? studyPoint(q.get('retail')) : retailStop(q.get('retail')), u)
    if (q.has('here'))
      assert(
        readPose(q.get('here'), () => true),
        u,
      )
  }
  for (const p of pages) {
    const r = pic(p.key, p.id),
      u = r.live,
      q = new URL(u).searchParams
    const portrait = r.profile.startsWith('phone')
    const pose = q.has('here')
      ? readPose(q.get('here'), () => true)
      : q.has('atelier')
        ? studyPose(studyPoint(q.get('retail')).stop, portrait)
        : retailPose(retailStop(q.get('retail')), portrait)
    assert(urls.includes(u), u)
    assert.equal(start(u).weather, r.sky, u)
    assert.equal(q.get('season'), r.season)
    assert.equal(q.get('at'), r.clock)
    assert.equal(q.get('lite') === '1', r.profile.endsWith('-lite'))
    const [h, m] = r.clock.split(':').map(Number)
    assert(!closedEntry(h * 60 + m, 0, 0, pose.x, pose.z), u)
    const actual = [pose.x, pose.z, pose.yaw, pose.pitch, pose.fov],
      expected = r.pose.filter((_, i) => i !== 1)
    assert(
      actual.every((a, i) => Math.abs(a - expected[i]) < 0.0001),
      [u, actual, expected].join('\n'),
    )
  }
  console.log(urls.length, 'working in-game links,', pages.length, 'paired camera poses verified')
}
