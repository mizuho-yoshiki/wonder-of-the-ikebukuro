import assert from 'node:assert/strict'
import { test } from 'node:test'
import { closedStationStop } from '../src/daylight.ts'
import { walkRecovery } from '../src/mobileRecovery.ts'
import { booth } from '../src/square.ts'
import { stationAt } from '../src/west.ts'

const key = 'ikebukuro.walk.v1'
const sample = {
  x: 15.22,
  z: -1.89,
  yaw: 0,
  pitch: -0.17,
  fov: 63.3,
  sky: 'rain',
  water: 0,
  at: 1320,
  chosen: 'local',
  third: true,
  walking: true,
  lite: true,
  lowResolution: false,
}

function tab() {
  const values = new Map()
  const store = {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: (k) => values.delete(k),
  }
  let now = 1000000
  function boot(previous, params = '') {
    return walkRecovery(
      new URLSearchParams(params),
      previous,
      () => store,
      now,
      () => now,
    )
  }
  const first = boot()
  return {
    values,
    store,
    first,
    boot,
    advance(ms) {
      now += ms
    },
  }
}

for (const reason of ['context', 'interrupted', 'reload']) {
  test(reason + ' は同じ履歴だけで一度再開し、選んだ季節・時刻・視点・画質を維持する', () => {
    const t = tab()
    t.first.save({ ...sample, url: 'private', name: 'arbitrary' }, reason)
    assert.equal(t.values.size, 1)
    assert.doesNotMatch(t.values.get(key), /private|arbitrary|url|name/)
    assert.equal(t.first.autoReload, reason === 'context')
    t.advance(100)
    const { entry, time, ...actual } = t.boot(t.first.entry, 'spot=2&other=ignore').resume
    assert.equal(entry, t.first.entry)
    assert.equal(time, 1000000)
    assert.deepEqual(actual, { ...sample, reason })
    assert.equal(t.values.size, 0)
    assert.equal(t.boot(entry).resume, undefined)
  })
}

test('新しい訪問、別の履歴、明示した位置と専用モードを上書きしない', () => {
  for (const query of [
    'here=1',
    'demo=exit',
    'atelier=old',
    'journey=bus',
    'compare=1',
    'cycle=1',
    'trial=blind',
  ]) {
    const t = tab()
    t.first.save(sample, 'context')
    assert.equal(t.boot(t.first.entry, query).resume, undefined, query)
    assert.equal(t.values.size, 0)
  }
  for (const previous of [undefined, 42, null, '1000000']) {
    const t = tab()
    t.first.save(sample, 'interrupted')
    assert.equal(t.boot(previous, 'spot=3&retail=spice').resume, undefined)
  }
})

test('歩き始める前の通常再読込では定点を優先。中断時は向きを正規化して復元', () => {
  const t = tab()
  const still = { ...sample, walking: false, yaw: Math.PI * 6 + 1, chosen: 'winter' }
  t.first.save(still, 'interrupted')
  t.first.save(still, 'reload')
  assert.equal(t.values.size, 0)
  t.first.save(still, 'context')
  const r = t.boot(t.first.entry).resume
  assert.equal(r.walking, false)
  assert.equal(r.chosen, 'winter')
  assert.ok(Math.abs(r.yaw - 1) < 1e-10)
})

test('期限切れ、未来の記録、壊れた値、散策範囲外、エレベーター内を拒否', () => {
  const t = tab()
  t.first.save(sample, 'interrupted')
  const base = JSON.parse(t.values.get(key))
  const [x, z] = stationAt(booth.u, booth.d)
  for (const bad of [
    { x, z },
    { x: 10000 },
    { z: null },
    { yaw: 4 },
    { pitch: -2 },
    { fov: 99 },
    { fov: '67' },
    { sky: 'unknown' },
    { third: 1 },
    { walking: 'false' },
    { lite: null },
    { chosen: 'locality' },
    { water: -0.01 },
    { at: 1440 },
    { at: '12:00' },
    { reason: 'mystery' },
    { time: base.time + 1 },
    { time: base.time - 300001 },
  ]) {
    t.values.set(key, JSON.stringify({ ...base, ...bad }))
    assert.equal(t.boot(t.first.entry).resume, undefined, JSON.stringify(bad))
  }
  for (const raw of ['{', 'null', '[]', '1'.repeat(1025)]) {
    t.values.set(key, raw)
    const page = t.boot(t.first.entry)
    assert.equal(page.resume, undefined)
    assert.equal(page.available, true)
    assert.equal(t.values.size, 0)
  }
})

test('乗車中は地上の最終位置を使い、期限を延長しない', () => {
  const t = tab()
  t.first.save(sample, 'interrupted')
  t.advance(250000)
  t.first.save(undefined, 'context')
  assert.equal(t.first.autoReload, true)
  const snapshot = JSON.parse(t.values.get(key))
  assert.equal(snapshot.x, sample.x)
  assert.equal(snapshot.time, 1000000)
  assert.equal(snapshot.reason, 'context')
  t.advance(50001)
  assert.equal(t.boot(t.first.entry).resume, undefined)
})

test('中断直後に再度描画を失っても自動リロードを繰り返さない', () => {
  for (const reason of ['context', 'interrupted']) {
    const t = tab()
    t.first.save(sample, reason)
    t.advance(500)
    const page = t.boot(t.first.entry)
    t.advance(60000)
    page.ready()
    page.save(sample, 'interrupted')
    assert.equal(t.values.size, 0)
    page.save(sample, 'context')
    assert.equal(page.autoReload, false)
    page.clear()
    t.advance(30000)
    page.save(sample, 'context')
    assert.equal(page.autoReload, reason !== 'context')
  }
})

test('保存領域の取得・読込・消去・書込に失敗しても自動リロードしない', () => {
  const fail = () => {
    throw Error('Storage blocked')
  }
  const unavailable = walkRecovery(new URLSearchParams(), undefined, fail)
  unavailable.save(sample, 'context')
  assert.equal(unavailable.available, false)
  for (const op of ['getItem', 'removeItem', 'setItem']) {
    const t = tab()
    t.first.save(sample, 'context')
    t.store[op] = fail
    const page = t.boot(t.first.entry)
    page.save(sample, 'context')
    assert.equal(page.available, false, op)
    assert.equal(page.autoReload, false)
    if (op !== 'setItem') assert.equal(page.resume, undefined)
  }
})

test('駅の閉店中の店内で中断した場合も営業時間による店先の選択に渡せる', () => {
  for (const [coords, spot] of [
    [stationAt(9.25, -8.88), 'roastery'],
    [stationAt(-2.33, -2.9), 'viewplaza'],
  ]) {
    const t = tab()
    const [x, z] = coords
    t.first.save({ ...sample, x, z }, 'context')
    const snapshot = t.boot(t.first.entry).resume
    assert.equal(closedStationStop(snapshot.at, snapshot).spot, spot)
  }
})
