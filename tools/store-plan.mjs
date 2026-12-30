// Keep the pre-expansion timetable traceable even if the map is renumbered.
// The frontage catalogue and the shop tour have different units and overlap.
import { readFileSync } from 'node:fs'
import { catalogue } from '../design/retail.mjs'
import { retailFronts, retailViews } from '../src/shops/retailViews.ts'

const plan = readFileSync(new URL('../docs/roadmap/stores.md', import.meta.url), 'utf8')
const lines = plan.split('| 担当版 | 台帳キー | 店巡りの先頭視点ID |')[1]?.trim().split('\n\n')[0]
if (!lines) throw Error('店舗の割り当て表がありません')
const coverage = [
  { label: '台帳', ids: catalogue().map((entry) => entry.key) },
  { label: '店巡り', ids: retailFronts.map(({ views }) => views[0][0]) },
]
const rows = lines
  .split('\n')
  .slice(1)
  .map((line) => {
    const [version, ...sets] = line
      .split('|')
      .slice(1, -1)
      .map((s) => s.trim())
    if (!version || sets.length !== coverage.length) throw Error('不正な行 ' + line)
    return {
      version,
      sets: sets.map((s) =>
        s
          .replaceAll('`', '')
          .split(/\s+/)
          .filter((key) => key !== '—'),
      ),
    }
  })
for (const [index, { label, ids }] of coverage.entries()) {
  const missing = new Set(ids)
  if (missing.size !== ids.length) throw Error(label + 'の元データに重複があります')
  const assigned = new Map()
  for (const { version, sets } of rows) {
    for (const key of sets[index]) {
      if (assigned.has(key))
        throw Error(label + ' ' + key + ' が重複 ' + assigned.get(key) + ' / ' + version)
      if (!missing.delete(key)) throw Error(label + ' ' + key + ' は登録されていません ' + version)
      assigned.set(key, version)
    }
  }
  if (missing.size) throw Error(label + ' 未割当 ' + [...missing].join(', '))
}
if (
  retailFronts.some(({ views }) => views.length !== 3) ||
  new Set(retailViews.map((v) => v.id)).size !== retailViews.length
)
  throw Error('店巡りの各3視点と視点IDの重複を確認してください')
console.log(
  '店舗計画 OK',
  coverage[0].ids.length + '区画・地点',
  retailFronts.length + 'か所',
  retailViews.length + '視点',
)
