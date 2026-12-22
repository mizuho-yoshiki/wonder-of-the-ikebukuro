import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gameContext, bootProblem } from '../src/startup.ts'

const gl = { isContextLost: () => false, getContextAttributes: () => ({}) }

function attempt(results, lite = false) {
  const calls = []
  let retries = 0
  const canvas = {
    getContext(type, options) {
      assert.equal(type, 'webgl2')
      calls.push(options)
      return results.shift() ?? null
    },
  }
  const done = gameContext(canvas, lite, () => retries++)
  return { calls, done, retries: () => retries }
}

test('通常起動では一度だけ高画質を要求し、軽量指定では最初から負荷を下げる', async () => {
  for (const lite of [false, true]) {
    const { calls, done, retries } = attempt([gl], lite)
    assert.deepEqual(await done, { context: gl, reduced: lite })
    assert.equal(calls.length, 1)
    assert.equal(calls[0].antialias, !lite)
    assert.equal(calls[0].powerPreference, lite ? 'default' : 'high-performance')
    assert.equal(retries(), 0)
  }
})

test('最初の設定が通らないとき、軽量で取得できたコンテキストをそのまま利用する', async () => {
  const { calls, done, retries } = attempt([null, gl])
  assert.deepEqual(await done, { context: gl, reduced: true })
  assert.equal(calls[1].antialias, false)
  assert.equal(retries(), 1)
})

test('即時の要求が両方失敗しても、時間を置いて既定値で復帰できる', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { calls, done } = attempt([null, null, gl])
  assert.equal(calls.length, 2)
  t.mock.timers.tick(400)
  assert.deepEqual(await done, { context: gl, reduced: true })
  assert.equal(calls.length, 3)
  assert.equal(calls[2], undefined)
})

test('喪失・属性取得失敗・拒否が続いても自動再試行は有限', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { calls, done, retries } = attempt([
    { isContextLost: () => true },
    { ...gl, getContextAttributes: () => null },
  ])
  t.mock.timers.tick(400)
  await Promise.resolve()
  t.mock.timers.tick(1200)
  assert.equal(await done, null)
  assert.equal(calls.length, 4)
  assert.equal(retries(), 1)
})

test('描画・地図・画面・街の処理の失敗を区別する', () => {
  assert.match(bootProblem('graphics', true).detail, /Chrome/)
  assert.doesNotMatch(bootProblem('graphics', false).detail, /Chrome/)
  for (const stage of ['ui', 'map', 'data', 'scene']) {
    const problem = bootProblem(stage, true)
    assert.equal(problem.code, stage.toUpperCase())
    assert.doesNotMatch(problem.detail, /WebGL|Chrome/)
  }
})
