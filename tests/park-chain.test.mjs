import test from 'node:test'
import assert from 'node:assert/strict'
import { chainSag, runs } from '../src/traffic/rails.ts'
import { komeMark } from '../src/shops/diningArt.ts'

test('短い鎖は隣の長い区間と同じ勾配にする', () => {
  assert.ok(Math.abs(chainSag(0.71) / 0.71 - chainSag(1.51) / 1.51) < 0.0001)
  assert.equal(chainSag(1.98), 0.212)
})
test('公園の東縁で鎖の両端は既設の支柱に収まり二重にならない', () => {
  for (const [a, b] of [
    [
      [31.68, -6.38],
      [31.71, -4.87],
    ],
    [
      [31.28, 9.03],
      [31.19, 9.73],
    ],
  ]) {
    const match = (x, y) => x[0] === y[0] && x[1] === y[1]
    assert.equal(runs.filter(([l, r, kind]) => kind === 'chain' && match(l, a) && match(r, b)).length, 1)
    for (const p of [a, b]) {
      const meet = runs.filter(([l, r]) => match(l, p) || match(r, p))
      assert.equal(meet.length, 2)
      assert.ok(meet.every(([, , kind]) => kind === 'chain'))
    }
  }
})

test('看板と暖簾のこめ屋は文字ごとに異なる筆跡を幅に合わせ、描画状態を戻す', () => {
  const marks = new Set()
  for (const letter of 'こめ屋') {
    const pen = []
    const fake = Object.fromEntries(
      [
        'save',
        'restore',
        'beginPath',
        'closePath',
        'fill',
        'translate',
        'scale',
        'moveTo',
        'lineTo',
        'quadraticCurveTo',
        'bezierCurveTo',
      ].map((k) => [k, (...a) => pen.push([k, ...a])]),
    )
    komeMark(fake, letter, 67, 55, 44, 84, '#303')
    assert.deepEqual(pen.slice(0, 4), [
      ['save'],
      ['translate', 45, 13],
      ['scale', 0.44, 0.84],
      ['beginPath'],
    ])
    assert.deepEqual(pen.slice(-2), [['fill'], ['restore']])
    assert.ok(pen.filter(([k]) => k.endsWith('CurveTo')).length >= 2)
    assert.ok(pen.every(([, ...args]) => args.every(Number.isFinite)))
    marks.add(JSON.stringify(pen))
  }
  assert.equal(marks.size, 3)
})
