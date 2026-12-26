// Compare the same sequence of views. In particular a reordered circuit can
// have a different residency window, even when the camera returns to a stop.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

function metric(row) {
  assert.ok(row.draws && row.render.length > 0)
  const times = row.render.map((s) => s.ms).sort((a, b) => a - b)
  const mid = (times[Math.floor(times.length / 2)] + times[Math.floor((times.length - 1) / 2)]) / 2
  const mean = (key) => row.render.reduce((sum, r) => sum + r[key], 0) / row.render.length
  const result = [row.bytes / 1048576, mean('triangles') / 1000, mean('calls'), mid]
  assert.ok(result.every((n) => Number.isFinite(n) && n > 0))
  return result
}

function conditions(row) {
  const { browser, profile, width, height, compact, pixels, key, sky, pos, minute, water } = row
  return {
    browser,
    profile,
    width,
    height,
    compact,
    pixels,
    key,
    sky,
    pos,
    minute,
    water,
    warm: row.warm.length,
    count: row.render.length,
  }
}

function report(before, after) {
  assert.ok(before.length && after.length)
  assert.deepEqual(before.map(conditions), after.map(conditions), '測定条件または巡回順序が異なります')
  const places = { parkfold: '公園', geigeki: '劇場', narrow: '路地', crossreturn: '駅前' }
  const lines = [
    '左が v' +
      before[0].version +
      '、右が v' +
      after[0].version +
      '。三角形数と描画回数は各地点の平均、時間は中央値。最下段は各行を等しく重み付けした平均です。',
  ]
  const profiles = new Set(before.map((r) => r.profile))
  for (const profile of profiles) {
    const base = before.filter((r) => r.profile === profile)
    const labels = base.map(
      ({ key, sky }) => (places[key] || key) + '・' + (sky === 'rain' ? '雨夜' : '昼'),
    )
    const rows = [base, after.filter((r) => r.profile === profile)].map((list) => {
      const values = list.map(metric)
      const average = values[0].map((_, i) => values.reduce((a, p) => a + p[i], 0) / values.length)
      return [...values, average]
    })
    const { width, height, pixels, compact } = base[0]
    lines.push(
      '',
      '### ' +
        (compact ? 'スマホ幅・軽量' : 'PC幅・通常') +
        '　' +
        width +
        '×' +
        height +
        '　描画 ' +
        pixels.join('×') +
        ' px',
      '',
      '| 地点 | 形状 MiB | 三角形 千枚 | 描画回数 | 読み戻し込み ms |',
      '| --- | ---: | ---: | ---: | ---: |',
    )
    labels.push('**平均**')
    for (const [i, label] of labels.entries()) {
      const cells = rows[0][i].map((a, j) => {
        const b = rows[1][i][j]
        const change = (b / a - 1) * 100
        return (
          a.toFixed(1) +
          ' → ' +
          b.toFixed(1) +
          (i === base.length ? ' (' + (change > 0 ? '+' : '') + change.toFixed(1) + '%)' : '')
        )
      })
      lines.push('| ' + [label, ...cells].join(' | ') + ' |')
    }
  }
  return lines.join('\n')
}

const load = (file) => JSON.parse(readFileSync(file, 'utf8'))
const [earlier, current] = process.argv.slice(2)
if (!current) throw Error('node tools/compare.mjs earlier.json current.json')
console.log(report(load(earlier), load(current)))
