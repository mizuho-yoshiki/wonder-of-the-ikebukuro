// Replay the real visit, including the other pedestrians, on an offline
// audio clock. The test never opens an input or sends sound to a speaker.
import { chromium } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const directory = process.env.OUT
if (directory) await mkdir(directory, { recursive: true })
const rate = 48000
async function take(sky, trial) {
  const phone = sky === 'rain'
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const { p, errors } = await shopPage(browser, {
      phone,
      lite: phone,
      trial,
      sky,
      seed: 206,
      season: 'autumn',
      spot: null,
      view: null,
      people: true,
      traffic: true,
      viewport: phone ? { width: 390, height: 844 } : { width: 920, height: 560 },
    })
    const result = await p.evaluate(
      async ({ rate, exportWave }) => {
        let ctx, ear
        const timeline = []
        function observe(node) {
          const start = node.start.bind(node)
          node.start = (clock = 0, ...args) => {
            if (!node.loop && ear)
              timeline.push([
                ear,
                clock,
                node.buffer?.sampleRate ?? 0,
                node.buffer?.length ?? 0,
                ...args,
              ])
            return start(clock, ...args)
          }
          return node
        }
        window.AudioContext = class extends OfflineAudioContext {
          constructor() {
            super(2, rate * 82, rate)
            ctx = this
          }
          createBufferSource() {
            return observe(super.createBufferSource())
          }
          createOscillator() {
            return observe(super.createOscillator())
          }
          get state() {
            return 'running'
          }
          async resume() {}
        }
        const s = window.cafeWalk
        if (!s.ready || s.tick) throw Error('Unexpected start')
        await s.listen(true)
        const update = s.sound.update
        s.sound.update = (...args) => {
          const [x, z, yaw, phase, power, , , , group, trial] = args
          const around = group.children
            .filter(
              (actor) =>
                actor.visible &&
                (actor.name === 'staff/cafe' ||
                  actor.userData.visit === 'order' ||
                  (actor.userData.moving !== undefined &&
                    Math.hypot(x - actor.position.x, z - actor.position.z) < 5)),
            )
            .map((actor) => [actor.name, actor.position.x, actor.position.z, actor.userData.stride])
          ear = [trial.time, x, z, yaw, phase, power, trial.aperture, trial.order, around]
          update(...args)
        }
        s.begin()
        let output
        // Quantization to a render quantum applies to the clock only. The
        // original game schedules each event with its own sample-accurate lead.
        while (!s.ended && s.tick < 81 * 60) {
          window.walkTick(1 / 60)
          const target = ctx.suspend(s.seconds)
          if (!output) output = ctx.startRendering()
          else await OfflineAudioContext.prototype.resume.call(ctx)
          await target
        }
        await OfflineAudioContext.prototype.resume.call(ctx)
        const rendered = await output
        const length = Math.floor(s.seconds * rate)
        const data = new DataView(new ArrayBuffer(44 + length * 4))
        let peak = 0,
          power = 0
        for (let c = 0; c < 2; c++) {
          const samples = rendered.getChannelData(c)
          for (let i = 0; i < length; i++) {
            const x = samples[i]
            peak = Math.max(peak, Math.abs(x))
            power += x * x
            if (exportWave) data.setInt16(44 + i * 4 + 2 * c, Math.round(x * 32767), true)
          }
        }
        if (exportWave) {
          const bytes = new Uint8Array(data.buffer)
          const ascii = new TextEncoder()
          bytes.set(ascii.encode('RIFF'))
          bytes.set(ascii.encode('WAVEfmt '), 8)
          bytes.set(ascii.encode('data'), 36)
          for (const [offset, n] of [
            [4, bytes.length - 8],
            [16, 16],
            [24, rate],
            [28, rate * 4],
            [40, bytes.length - 44],
          ])
            data.setUint32(offset, n, true)
          for (const [offset, n] of [
            [20, 1],
            [22, 2],
            [32, 4],
            [34, 16],
          ])
            data.setUint16(offset, n, true)
          window.stereoBytes = bytes
        }
        return {
          timeline,
          duration: s.seconds,
          peak,
          rms: 10 * Math.log10(power / (2 * length)),
          events: s.stats.events,
          sound: s.sound.diagnostics(),
        }
      },
      { rate, exportWave: !!directory },
    )
    const { duration, events, sound, peak, rms } = result
    assert.ok(duration > 74 && duration < 80 && events.leave && events.door)
    const shots = result.timeline
    const served = trial === 'C' || trial === 'D'
    assert.equal(!!events.cup, served)
    assert.ok(shots.length > 100)
    if (served) {
      // Only the cup has this sample count. Actor cues stay tied to the
      // real order and emit at the same point even when light is enabled.
      const cup = shots.filter(([, , hz, n]) => hz === 24000 && n === 6000)
      const replies = shots.filter(([ear, , hz, n]) => hz === 24000 && n >= 20000 && ear[7] != null)
      assert.equal(replies.length, 3)
      assert.equal(cup.length, 1)
      assert.ok(Math.abs(cup[0][0][0] - events.cup) < 0.001)
    }
    const signature = createHash('sha256').update(JSON.stringify(shots)).digest('hex')
    assert.ok(sound.gameTime === duration && !sound.interrupted && sound.sampleRate === rate)
    assert.ok(peak > 0 && peak < 1 && Number.isFinite(rms))
    if (directory) {
      const wave = await p.evaluateHandle(() => window.stereoBytes)
      const length = await wave.evaluate((b) => b.length)
      const blocks = []
      for (let pos = 0; pos < length; pos += 393216) {
        const encoded = await wave.evaluate((b, pos) => {
          const part = b.subarray(pos, pos + 393216)
          let str = ''
          for (let i = 0; i < part.length; i += 16384)
            str += String.fromCharCode(...part.subarray(i, i + 16384))
          return btoa(str)
        }, pos)
        blocks.push(Buffer.from(encoded, 'base64'))
      }
      const audio = Buffer.concat(blocks)
      assert.equal(audio.length, length)
      assert.equal(audio.toString('ascii', 36, 40), 'data')
      assert.equal(audio.readUInt32LE(40), length - 44)
      await writeFile(directory + '/' + sky + '-' + trial + '.wav', audio)
      await writeFile(directory + '/' + sky + '-' + trial + '.json', JSON.stringify(result))
    }
    assert.deepEqual(errors, [])
    console.log(
      sky,
      trial,
      duration.toFixed(2) + ' s',
      rms.toFixed(3) + ' dBFS',
      'peak',
      peak.toFixed(3),
      'sources',
      sound.peakSources,
      shots.length,
      'events',
      signature.slice(0, 10),
    )
    return { duration, rms, events, signature }
  } finally {
    await browser.close()
  }
}
for (const sky of ['day', 'rain'].filter(
  (k) => process.argv.length === 2 || process.argv.slice(2).includes(k),
)) {
  const a = await take(sky, 'A'),
    c = await take(sky, 'C')
  const b = await take(sky, 'B'),
    d = await take(sky, 'D')
  assert.equal(a.signature, b.signature, 'A and B sounds differ')
  assert.equal(c.signature, d.signature, 'C and D sounds differ')
  assert.notEqual(a.signature, c.signature)
  for (const other of [b, c, d]) assert.equal(a.duration, other.duration)
  for (const mark of ['door', 'order', 'leave', 'walk/end']) assert.equal(a.events[mark], c.events[mark])
  assert.ok(Math.abs(a.rms - c.rms) < 1, 'Check the level before comparing')
}
