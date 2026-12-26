// Summarise only matching renders, recorded by compare.mjs. Deliberately
// exclude software frame times and the two versions' layer-count metadata.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ranges, retailViews, retailStop } from '../../src/shops/retailViews.ts'
import { readMinute } from '../../src/timetable.ts'

const [left, right, ...ids] = process.argv.slice(2)
assert.ok(
  left && right && left !== right,
  'node workbench/shopkit/report.mjs BEFORE AFTER [view ...]',
)
const phone = process.env.PHONE === '1'
const sky = process.env.SKY || 'dusk'
const allowed = new Set(['day', 'dusk', 'rain', 'night'])
assert.ok(allowed.has(sky))
const root = process.env.ROOT || 'workbench/shopkit/output'
async function result(version, id) {
  const file = join(root, version, (phone ? 'compact-' : '') + sky + '-' + id + '.json')
  const row = JSON.parse(await readFile(file, 'utf8'))
  assert.equal(row.version, version, file)
  assert.equal(row.mobile, phone, file)
  const query = new URLSearchParams(row.link)
  assert.equal(query.get('sky'), sky, file)
  assert.equal(query.get('season'), 'autumn', file)
  assert.equal(query.get('people'), 'off', file)
  assert.equal(row.minute, readMinute(query.get('at')), file)
  assert.ok(row.calls > 0 && row.triangles > 0, file)
  return row
}
const table = [
  '| 視点 | 描画命令（' + left + ' → ' + right + '） | 三角形（同順） |',
  '| --- | ---: | ---: |',
]
const format = new Intl.NumberFormat('ja-JP')
const pair = (a, b) => format.format(a) + ' → ' + format.format(b)
let reference
for (const id of ids.length ? ids : retailViews.map((v) => v.id)) {
  const view = retailStop(id)
  assert.ok(view, id)
  const [a, b] = await Promise.all([result(left, id), result(right, id)])
  reference ??= a
  for (const row of [a, b]) {
    assert.deepEqual(row.viewport, reference.viewport, id)
    assert.equal(row.minute, reference.minute, id)
  }
  assert.equal(a.link, b.link, id)
  for (const k of ['yaw', 'pitch', 'fov']) assert.ok(Math.abs(a[k] - b[k]) < 0.00001, id + ' ' + k)
  assert.ok(
    a.at.length === 3 && a.at.every((v, i) => Math.abs(v - b.at[i]) < 0.001),
    id + ' position',
  )
  table.push(
    '| ' +
      view.title +
      '・' +
      ranges[view.range] +
      ' | ' +
      pair(a.calls, b.calls) +
      ' | ' +
      pair(a.triangles, b.triangles) +
      ' |',
  )
}
console.log(table.join('\n'))
