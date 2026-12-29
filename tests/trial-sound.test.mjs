import test from 'node:test'
import assert from 'node:assert/strict'
import { ambience } from '../src/sound.ts'
import { contact, path } from '../src/trial/acoustics.ts'
import { cafeDoorAngle } from '../src/shops/openings.ts'
import { polar } from '../src/cafeDeck.ts'
import { fixed } from '../src/trial/walk.ts'

test('噴水と店内音は同じ開口を通り、開いた扉の手前と奥で方向・音量が飛ばない', () => {
  const ear = { x: 19.87, z: -0.176, yaw: 0, aperture: 0 }
  const outside = { x: 0, z: 0, yaw: 0, aperture: 0 }
  let last = path(ear, 0, 0)
  for (let i = 1; i <= 20; i++) {
    ear.aperture = outside.aperture = i / 20
    const water = path(ear, 0, 0)
    const reverse = path(outside, ear.x, ear.z)
    assert.equal(water.gain, reverse.gain)
    assert.equal(water.cutoff, reverse.cutoff)
    assert(water.gain > last.gain && water.gain <= 1)
    assert(water.cutoff > last.cutoff)
    assert(Math.abs(water.pan + path({ ...ear, yaw: Math.PI }, 0, 0).pan) < 1e-6)
    last = water
  }
  const onAxis = (r) => {
    const [x, z] = polar(r, cafeDoorAngle)
    return path({ ...ear, x, z }, 0, 0)
  }
  const deck = onAxis(18.87),
    oak = onAxis(18.89)
  assert.equal(deck.gain, 1)
  assert(oak.gain > 0.99)
  assert(Math.abs(deck.pan - oak.pan) < 0.03)
  assert(path({ ...ear, z: 6.4 }, 0, 0).gain < last.gain)
})

test('石畳から板張り、店内床へ切替。雨がやんでも残水で靴音を変える', () => {
  const stone = contact(13.274, -4.336, 0.75)
  const deck = contact(16.474, -2.099, 0.75)
  const oak = contact(20.096, -2.133, 0.75)
  assert.deepEqual([stone.floor, deck.floor, oak.floor], ['stone', 'timber', 'oak'])
  assert(stone.water > deck.water && deck.water > oak.water && oak.water > 0)
  assert(contact(13.62, -1.48, 0.75).water < deck.water)
  assert(contact(18.95, 6.401, 0.75).water < oak.water)
  assert.equal(contact(16.474, -2.099, 0).water, 0)
})

// Only model scheduling, routing and lifetimes here. The offline browser test
// renders the graph and checks frequency bands, levels and both channels.
async function fixture(t, active) {
  const param = () => ({
    value: 0,
    cancelScheduledValues() {},
    setValueAtTime(value) {
      this.value = value
    },
    setTargetAtTime(value) {
      this.value = value
    },
    exponentialRampToValueAtTime(value) {
      this.value = value
    },
  })
  const node = () => ({
    gain: param(),
    pan: param(),
    Q: param(),
    frequency: param(),
    playbackRate: param(),
    connect(to) {
      this.to = to
      return to
    },
    disconnect() {
      this.to = undefined
    },
    start(at, offset) {
      this.offset = offset
      this.at = at
      sources.push(this)
    },
    stop(time) {
      this.stopTime = time ?? 0
    },
  })
  const sources = [],
    buffers = []
  const doc = new EventTarget()
  const previous = { context: globalThis.AudioContext, document: globalThis.document }
  globalThis.document = doc
  let ctx
  globalThis.AudioContext = class {
    constructor() {
      ctx = this
      this.currentTime = 1
      this.sampleRate = 48000
      this.state = 'suspended'
      this.createBiquadFilter = this.createGain = this.createStereoPanner = node
      this.createBufferSource = this.createOscillator = node
    }
    async decodeAudioData() {
      const bed = new Float32Array(this.sampleRate * 8)
      for (let i = 0; i < bed.length; i++) bed[i] = Math.sin(i / 47)
      return { getChannelData: () => bed, sampleRate: this.sampleRate, duration: 8, numberOfChannels: 1 }
    }
    createBuffer(channels, length) {
      assert.equal(channels, 1)
      const data = new Float32Array(length)
      const buffer = { getChannelData: () => data, length, numberOfChannels: channels }
      buffers.push(buffer)
      return buffer
    }
    async suspend() {
      this.state = 'suspended'
    }
    async resume() {
      this.state = 'running'
    }
  }
  t.after(() => {
    globalThis.AudioContext = previous.context
    globalThis.document = previous.document
  })
  t.mock.method(Math, 'random', () => assert.fail('試遊音は街の乱数を消費しない'))
  const source = t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url.pathname.split('/').at(-1), 'cafeMurmur.mp3')
    return new Response(new Uint8Array([1]))
  })
  const sound = ambience(206)
  await Promise.all([sound.toggle(), sound.prepare(active), sound.prepare(active)])
  const send = ({
    clock,
    x = 19.87,
    z = -0.176,
    phase = 0,
    wet = 0,
    order,
    placed = false,
    paused = false,
    residents,
    aperture = 0,
    rain = 0,
  } = {}) => {
    ctx.currentTime = clock?.wall ?? ctx.currentTime + 0.1
    sound.update(x, z, 0, phase, 1, rain, paused, 1, residents, {
      active,
      aperture,
      wet,
      placed,
      order,
      time: clock?.simulation ?? ctx.currentTime,
    })
  }
  assert.equal(source.mock.callCount(), active ? 1 : 0)
  return { send, sound, ctx, doc, sources, buffers, source }
}

test('A・Bは既存の6系統と雑音だけ。屋内でオンにしても入店音を重ねない', async (t) => {
  const { send, sources, buffers, sound } = await fixture(t, false)
  assert.equal(sources.length, 0)
  send({ placed: true })
  send({ aperture: 1 })
  assert.equal(buffers.length, 1)
  assert.equal(sources.length, 6)
  assert(sources.every((s) => s.loop && s.buffer === buffers[0]))
  send({ phase: Math.PI })
  assert.equal(sources.length, 8)
  assert(sources[7].at > sources[6].at)
  assert.equal(await sound.toggle(), false)
  for (const s of sources.slice(6)) assert(s.stopTime === 0 && !s.to)
})

test('扉そのものの開閉は入店音を鳴らさず、敷居を往復しても二重発音しない', async (t) => {
  const { send, sources, sound, ctx } = await fixture(t, true)
  const pass = (r, aperture = 1) => {
    const [x, z] = polar(r, cafeDoorAngle)
    send({ x, z, aperture })
  }
  pass(18.7, 0)
  pass(18.7)
  assert.equal(sources.length, 6)
  pass(19.05)
  assert.equal(sources.length, 8)
  assert(sources[6].at > ctx.currentTime && sources[7].at > sources[6].at)
  pass(18.7)
  pass(19.05)
  assert.equal(sources.length, 8)
  sound.silence()
  assert(sources.slice(6).every((s) => s.stopTime === 0 && !s.to))
})

test('C・Dは接地時だけ足音、カップ着地の立上りに1度だけ。移動・中断・復帰で履歴を破棄', async (t) => {
  const { send, sources, buffers, sound, doc, ctx } = await fixture(t, true)
  assert.equal(buffers.length, 12)
  for (const clip of buffers.slice(1)) {
    const data = clip.getChannelData(0)
    assert(data.every((v) => Math.abs(v) <= 1) && data.some((v) => Math.abs(v) > 0.5))
    assert.equal(Math.abs(data[0]) + Math.abs(data.at(-1)), 0)
  }
  send()
  send({ phase: 3.13 })
  assert.equal(sources.length, 6)
  send({ phase: 3.15, wet: 0.8 })
  assert.deepEqual(
    sources.slice(6).map((s) => s.buffer),
    [buffers[3], buffers[4]],
  )
  send({ phase: 3.2, placed: true })
  send({ phase: 3.2, placed: true })
  assert.equal(sources.length, 9)
  assert.equal(sources.at(-1).buffer, buffers[5])
  doc.hidden = true
  doc.dispatchEvent(new Event('visibilitychange'))
  assert.equal(ctx.state, 'suspended')
  assert.equal(sound.on, true)
  for (const s of sources.slice(6)) assert(s.stopTime === 0 && !s.to)
  await new Promise(setImmediate)
  doc.hidden = false
  send({ phase: 6.4, placed: true })
  await new Promise(setImmediate)
  send({ phase: 6.4, placed: true })
  assert.equal(ctx.state, 'running')
  send({ x: 17, z: -3 })
  send({ placed: true })
  assert.equal(sources.length, 9)
  send({ paused: true })
  assert.equal(ctx.state, 'suspended')
})

test('来客が実際に一歩進む時だけ鳴り、非表示時に近接音を止める。同時に4音まで', async (t) => {
  const { send, sources, buffers } = await fixture(t, true)
  const actor = {
    visible: true,
    position: { x: 19.65, z: 0.25 },
    userData: { moving: true, stride: 2.1, visit: 'order' },
  }
  const residents = { visible: true, children: [actor] }
  for (let i = 0; i < 6; i++) send({ residents })
  assert.equal(sources.length, 6)
  actor.userData.stride = 3.2
  send({ residents, phase: 3.2, wet: 1 })
  assert(sources.some((s) => buffers.slice(6).includes(s.buffer)))
  const playing = () => sources.slice(6).filter((s) => s.to)
  assert.equal(playing().length, 4)
  residents.visible = false
  send({ residents, phase: 3.2, wet: 1 })
  assert(playing().length <= 2)
  residents.visible = true
  actor.userData.stride = 6.4
  const before = sources.length
  send({ residents, phase: 3.2 })
  assert.equal(sources.length, before)
})

test('注文、店員の会釈、受け取り後に別々の声。メニューからの復帰で繰り返さない', async (t) => {
  const { send, sources, buffers, sound } = await fixture(t, true)
  const customer = {
    name: 'walker/11',
    visible: true,
    position: { x: 19.8, z: 3.44 },
    userData: { visit: 'order', moving: false },
  }
  const worker = { name: 'staff/cafe', visible: true, position: { x: 21.5, z: 4.14 }, userData: {} }
  const residents = { visible: true, children: [customer, worker] }
  const talk = (order) => send({ residents, order, x: 19.3, z: 4.31 })
  const events = () =>
    sources.flatMap((v) => (buffers.slice(6).includes(v.buffer) ? [buffers.indexOf(v.buffer)] : []))
  for (let k = 0; k < 34; k++) talk(k / 10)
  assert.deepEqual(events(), [6, 7])
  sound.silence()
  await new Promise(setImmediate)
  talk(3.4)
  await new Promise(setImmediate)
  for (let k = 35; k < 65; k++) talk(k / 10)
  assert.deepEqual(events(), [6, 7, 8])
})
test('描画が毎回364 ms遅れても6刻みずつ進み、客・店員・客の声が抜けず重ならない', async (t) => {
  const { send, sources, buffers } = await fixture(t, true)
  const residents = {
    visible: true,
    children: [
      {
        name: 'walker/11',
        visible: true,
        position: { x: 19.8, z: 3.44 },
        userData: { visit: 'order', moving: false },
      },
      { name: 'staff/cafe', visible: true, position: { x: 21.5, z: 4.14 }, userData: {} },
    ],
  }
  for (let step = 0; step < 390; step++) {
    const order = step * fixed
    send({
      residents,
      order,
      x: 19.3,
      z: 4.31,
      clock: { wall: 1 + Math.floor(step / 6) * 0.364, simulation: 1 + order },
    })
  }
  const voices = sources.filter((node) => buffers.slice(6).includes(node.buffer))
  assert.deepEqual(
    voices.map((node) => buffers.indexOf(node.buffer)),
    [6, 7, 8],
  )
  assert.ok(voices[1].at > voices[0].at + 1 && voices[2].at > voices[1].at + 1)
})

test('再開に失敗した無音区間は初期化後も有効な聴取に数えない', async (t) => {
  const { send, sound, ctx } = await fixture(t, true)
  send()
  sound.silence()
  await new Promise(setImmediate)
  assert.ok(!sound.interrupted && !sound.awake)
  sound.wake()
  await new Promise(setImmediate)
  send()
  assert.ok(sound.awake && !sound.interrupted)
  sound.silence()
  await new Promise(setImmediate)
  let blocked = 0
  ctx.resume = () => {
    blocked++
    return new Promise(() => {})
  }
  sound.wake()
  for (let i = 0; i < 600; i++) send()
  assert.equal(blocked, 1)
  assert.ok(sound.on && !sound.awake && sound.interrupted)
  assert.equal(sound.diagnostics().interrupted, true)
  ctx.state = 'running'
  send()
  assert.ok(sound.interrupted)
})
test('音声開始を取り消した後の遅い許可で消音を解除しない', async (t) => {
  const { sound, ctx } = await fixture(t, false)
  assert.equal(await sound.toggle(), false)
  let finish
  const resume = ctx.resume
  ctx.resume = () =>
    new Promise((resolve) => {
      finish = () => {
        ctx.state = 'running'
        resolve()
      }
    })
  const late = sound.toggle()
  sound.cancelStart()
  finish()
  assert.equal(await late, false)
  assert.equal(ctx.state, 'suspended')
  ctx.resume = resume
  assert.equal(await sound.toggle(), true)
  assert.equal(sound.awake, true)
})
test('店内音の取得失敗は元の環境音を消さず再試行できる。無音の素材は採用しない', async (t) => {
  const { source, ctx, sound } = await fixture(t, false)
  source.mock.mockImplementationOnce(async () => new Response(null, { status: 503 }))
  await assert.rejects(sound.prepare(true), /unavailable/)
  assert.ok(sound.on)
  t.mock.method(ctx, 'decodeAudioData').mock.mockImplementationOnce(async () => ({
    sampleRate: 48000,
    duration: 8,
    numberOfChannels: 1,
    getChannelData: () => new Float32Array(8 * 48000),
  }))
  await assert.rejects(sound.prepare(true), /invalid cafe audio/)
  assert.ok(sound.on)
  await Promise.all([sound.prepare(true), sound.prepare(true)])
  assert.equal(source.mock.callCount(), 3)
})
test('初回の取得が保留されても次の試行が成功し、古い復号で上書きされない', async (t) => {
  const { sound, buffers, source, ctx } = await fixture(t, false)
  const waits = Promise.withResolvers()
  const old = Promise.withResolvers()
  const decode = t.mock.method(ctx, 'decodeAudioData')
  decode.mock.mockImplementationOnce(() => {
    waits.resolve()
    return old.promise
  })
  const attempt = sound.prepare(true)
  await waits.promise
  sound.cancelStart()
  assert.equal(source.mock.calls[0].arguments[1].signal.aborted, true)
  await Promise.all([sound.toggle(), sound.prepare(true)])
  const stats = sound.diagnostics()
  assert.equal(source.mock.callCount(), 2)
  assert.ok(sound.on && stats.pcmBytes > 921600)
  old.resolve({ numberOfChannels: 1, duration: 8, sampleRate: 24000 })
  await assert.rejects(attempt, /cancelled/)
  await sound.prepare(true)
  assert.equal(source.mock.callCount(), 2)
  assert.equal(buffers.length, 12)
  assert.equal(sound.diagnostics().pcmBytes, stats.pcmBytes)
})
test('通信が保留されたまま6秒を過ぎた場合も新しい取得で開始し直す', async (t) => {
  const { sound, source } = await fixture(t, false)
  const started = Promise.withResolvers()
  const pending = Promise.withResolvers()
  source.mock.mockImplementationOnce(() => {
    started.resolve()
    return pending.promise
  })
  const stale = sound.prepare(true)
  await started.promise
  sound.cancelStart()
  assert.ok(source.mock.calls[0].arguments[1].signal.aborted)
  await Promise.all([sound.toggle(), sound.prepare(true)])
  pending.reject(new Error('lost original connection'))
  await assert.rejects(stale, /lost original/)
  await sound.prepare(true)
  assert.ok(sound.on && sound.diagnostics().pcmBytes > 921600)
  assert.equal(source.mock.callCount(), 2)
})
