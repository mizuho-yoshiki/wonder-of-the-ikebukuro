import test from 'node:test'
import assert from 'node:assert/strict'
import { checkPlan } from '../tools/check-parallel.mjs'

const task = (id, deps, files) =>
  `| ${id} | N | 北 | 角 | ${deps} | ${files} | 制作中 | モデル | 未計測 |`
test('分担時の二重編集・担当範囲の逸脱・循環する依存を検知', () => {
  const one = task('A', '—', 'shops/one')
  const plan = (file) => one + '\n' + task('B', 'A', file)
  assert.deepEqual(checkPlan(plan('shops/one2')), { tasks: 2, paths: 2 })
  for (const row of ['  ' + task('B', 'A', 'shops/one'), task('B', 'A', 'shops/one').slice(1, -1)])
    assert.throws(() => checkPlan(one + '\n' + row), /編集先が重複/)
  for (const file of ['shops', 'shops/one', 'shops/one/mod.py', '—', '../other', 'shops/../shop'])
    assert.throws(() => checkPlan(plan(file)))
  assert.throws(() => checkPlan(task('A', 'B', 'a')), /依存先なし/)
  assert.throws(() => checkPlan(task('A', 'B', 'a') + '\n' + task('B', 'A', 'b')), /循環依存/)
})
