// Offline comparison sheet. Rebuild with the original, unannotated
// compare.mjs captures. No photos, account data or external dependencies
// are embedded in the distributable HTML.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { studyPoints, studyPose } from '../../src/shops/studyViews.ts'
import { versions } from '../../src/shops/study.ts'
import { preset } from '../../src/timetable.ts'

const input = process.env.OUTPUT || 'workbench/atelier/output/comparison'
const target = process.env.GUIDE || 'design/views/1.5.6.2.html'
const cache = 'workbench/atelier/output/thumbs'
const main = ['terrace', 'medfront', 'izakaya-1']
const scenes = ['day', 'dusk', 'night', 'rain']
const pictures = {}
const subset = process.argv.includes('--available')
mkdirSync(cache, { recursive: true })
const manifest = studyPoints.map((row, shop) =>
  row.map(({ stop, label }) => ({ id: stop.id, label, main: main[shop] === stop.id })),
)
for (const screen of ['pc', 'phone']) {
  const phone = screen === 'phone'
  for (const level of ['normal', 'lite']) {
    for (const { stop } of studyPoints.flat()) {
      const wide = main.includes(stop.id)
      for (const sky of wide ? scenes : ['dusk']) {
        const group = [screen, level, stop.id, sky].join('_')
        let baseline
        for (const mode of versions) {
          const id = group + '_' + mode
          const image = join(input, id + '.jpg')
          const file = join(input, id + '.json')
          if (subset && !existsSync(file)) continue
          const current = JSON.parse(readFileSync(file, 'utf8'))
          const pose = studyPose(stop, phone)
          assert(current.clear && current.modeOK && current.minute === preset[sky], id)
          assert.equal(current.reflected, sky === 'rain', id)
          const { x, y, z, yaw, pitch, fov, minute, wet, sky: light, canvas } = current
          for (const k of Object.keys(pose))
            assert(Math.abs(pose[k] - current[k]) < 0.00001, id + ' ' + k)
          const same = { x, y, z, yaw, pitch, fov, minute, wet, light, canvas }
          if (!baseline) baseline = same
          assert.deepEqual(same, baseline, id)
          assert.equal(new URLSearchParams(current.link).get('atelier'), mode)
          const quality = level === 'lite' ? 58 : wide ? 70 : 60
          const size = phone
            ? level === 'lite'
              ? '262x578>'
              : '308x680>'
            : level === 'lite'
              ? '540x338>'
              : wide
                ? '840x525>'
                : '740x463>'
          const thumb = join(cache, id + '.webp')
          const key = join(cache, id + '.source')
          const dimensions = size + ',' + quality
          const source = readFileSync(image)
          // A local thumbnail cache avoids compressing the entire series when
          // a single stop changes. Content equality is checked before reuse.
          const signature = createHash('sha256').update(dimensions).update(source).digest()
          if (!existsSync(thumb) || !existsSync(key) || !readFileSync(key).equals(signature)) {
            execFileSync('convert', [
              image,
              '-strip',
              '-resize',
              size,
              '-quality',
              String(quality),
              thumb,
            ])
            writeFileSync(key, signature)
          }
          pictures[id] = readFileSync(thumb).toString('base64')
        }
      }
    }
  }
}
const count = Object.keys(pictures).length
const expected =
  4 * (studyPoints.flat().length + main.length * (scenes.length - 1)) * versions.length
console.log(
  count + '/' + expected + ' frames',
  Object.values(pictures).reduce((s, i) => s + i.length, 0),
  'base64 bytes',
)
if (!subset) {
  assert.equal(count, expected)
  const html = readFileSync(new URL('guide.html', import.meta.url), 'utf8')
    .replace('/*POINTS*/[]', () => JSON.stringify(manifest))
    .replace('/*PICTURES*/{}', () => JSON.stringify(pictures, null, 1))
  writeFileSync(target, html)
  console.log(target, Buffer.byteLength(html))
}
