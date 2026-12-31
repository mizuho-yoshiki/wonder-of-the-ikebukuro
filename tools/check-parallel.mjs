// Check the live assignment table in this checkout before handing off edits.
import { readFileSync } from 'node:fs'
import { posix } from 'node:path'
import { pathToFileURL } from 'node:url'

export function checkPlan(text) {
  const rows = new Map(),
    paths = new Map()
  const list = (value) => (value === '—' ? [] : value.split(/\s+/))
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim()
    if (!line.includes('|')) continue
    const fields = line
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((v) => v.trim())
    if (fields[0] === 'ID' && fields[1] === '版') continue
    if (fields.every((v) => /^:?-+:?$/.test(v))) continue
    const [id, , owner, , needs, files, state] = fields
    if (fields.length !== 9 || fields.some((v) => !v) || !/^[A-Z]+$/.test(id) || rows.has(id))
      throw Error('作業IDまたは列の誤り ' + id)
    if (files === '—' && !['未着手', '完了'].includes(state)) throw Error('編集先未定 ' + id)
    rows.set(id, list(needs))
    for (const raw of list(files)) {
      const file = raw.replace(/\/$/, '')
      if (
        !file ||
        file.startsWith('/') ||
        /[\\*?]/.test(file) ||
        file.split('/').some((v) => v === '.' || v === '..') ||
        posix.normalize(file) !== file
      )
        throw Error('相対パスの誤り ' + file)
      for (const [key, task] of paths) {
        if (file === key || file.startsWith(key + '/') || key.startsWith(file + '/'))
          throw Error('編集先が重複 ' + task + ' ' + id + ' ' + key)
      }
      paths.set(file, id + ' ' + owner)
    }
  }
  if (!rows.size) throw Error('作業なし')
  const seen = new Set(),
    visiting = new Set()
  function visit(id) {
    if (!rows.has(id)) throw Error('依存先なし ' + id)
    if (visiting.has(id)) throw Error('循環依存 ' + id)
    if (seen.has(id)) return
    visiting.add(id)
    rows.get(id).forEach(visit)
    visiting.delete(id)
    seen.add(id)
  }
  rows.forEach((_, id) => visit(id))
  return { tasks: rows.size, paths: paths.size }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(checkPlan(readFileSync(new URL('../docs/parallel-board.md', import.meta.url), 'utf8')))
