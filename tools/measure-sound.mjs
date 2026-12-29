// node tools/measure-sound.mjs — exercise the actual graph in Chromium.
// No output device, game server, microphone or recorded files are involved.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

const seed = Number(process.argv[2] ?? 206)
assert(Number.isSafeInteger(seed))
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage()
  const origin = 'https://audio.invalid'
  const requests = new Set()
  await page.route('**/*', async (r) => {
    const url = new URL(r.request().url())
    if (url.origin !== origin) return r.abort()
    const path = url.pathname
    if (path === '/')
      return r.fulfill({
        contentType: 'text/html',
        body: '<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>',
      })
    let body
    if (path === '/src/models/cafeMurmur.mp3') {
      requests.add(path)
      return r.fulfill({ contentType: 'audio/mpeg', body: await readFile('.' + path) })
    }
    if (path.startsWith('/src/') && path.endsWith('.ts')) {
      requests.add(path)
      body = ts.transpileModule(await readFile('.' + path, 'utf8'), {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
      }).outputText
    } else if (['/three.module.js', '/three.core.js'].includes(path)) {
      body = await readFile('node_modules/three/build' + path)
    } else return r.abort()
    return r.fulfill({ contentType: 'text/javascript', body })
  })
  await page.goto(origin)
  await page.evaluate(async (seed) => {
    const { ambience } = await import('/src/sound.ts')
    const rate = 48000
    const dB = (power) => 10 * Math.log10(power)
    window.setup = async function (active, seconds, muteClips = false) {
      let context
      let memory = 0
      const clips = []
      window.AudioContext = class extends OfflineAudioContext {
        constructor() {
          super(2, Math.ceil(seconds * rate), rate)
          context = this
        }
        get state() {
          return 'running'
        }
        async resume() {}
        createBuffer(channels, samples, hz) {
          memory += channels * samples * 4
          const buffer = super.createBuffer(channels, samples, hz)
          if (hz === 24000) clips.push(buffer)
          return buffer
        }
      }
      const audio = ambience(seed)
      await Promise.all([audio.toggle(), audio.prepare(active)])
      if (muteClips) for (const buffer of clips) buffer.getChannelData(0).fill(0)
      return { context, audio, memory }
    }
    // Run a fixed two-second scene with one optional input at 1.4 s. Only
    // the test may suspend the offline clock while feeding the next frame.
    window.render = async function ({
      active = true,
      x = 19.87,
      z = -0.176,
      yaw = 0,
      aperture = 0,
      flow = 0,
      wet = 0,
      rain = 0,
      event = '',
      muteClips = false,
    }) {
      const { context, audio, memory } = await setup(active, 2, muteClips)
      const actors =
        event === 'voice'
          ? {
              visible: true,
              children: [16.2, 16.8].map((u) => ({
                visible: true,
                position: { x: u, z: -2.35 },
                userData: { moving: false },
              })),
            }
          : undefined
      const update = (later) =>
        audio.update(x, z, yaw, later && event === 'shoe' ? Math.PI : 0, 1, rain, false, flow, actors, {
          time: later ? 2.4 : 1,
          active,
          aperture,
          wet,
          placed: later && event === 'cup',
        })
      update(false)
      const wait = event ? context.suspend(1.4) : null
      const result = context.startRendering()
      if (wait) {
        await wait
        update(true)
        await OfflineAudioContext.prototype.resume.call(context)
      }
      const buffer = await result
      return { channels: [buffer.getChannelData(0), buffer.getChannelData(1)], memory }
    }
    // Subtract matched no-flow takes sample for sample. The seeded beds,
    // traffic and ventilation cancel, leaving only the fountain and spray.
    window.measure = async function (settings) {
      const silent = await render(settings)
      const fountain = await render({ ...settings, flow: 1 })
      const mono = new OfflineAudioContext(1, rate, rate)
      const input = mono.createBufferSource(),
        meter = mono.createAnalyser()
      meter.fftSize = 32768
      meter.smoothingTimeConstant = 0
      input.buffer = mono.createBuffer(1, rate, rate)
      const samples = input.buffer.getChannelData(0)
      let left = 0,
        right = 0,
        sum = 0,
        peak = 0
      for (let i = 0; i < rate; i++) {
        const l = fountain.channels[0][i + rate] - silent.channels[0][i + rate]
        const r = fountain.channels[1][i + rate] - silent.channels[1][i + rate]
        left += l * l
        right += r * r
        samples[i] = (l + r) / 2
        sum += samples[i] ** 2
        peak = Math.max(peak, Math.abs(l), Math.abs(r))
      }
      input.connect(meter).connect(mono.destination)
      input.start()
      await mono.startRendering()
      const spectrum = new Float32Array(meter.frequencyBinCount)
      meter.getFloatFrequencyData(spectrum)
      function band(lo, hi) {
        let energy = 0
        const bins = meter.fftSize / rate
        for (let i = Math.ceil(lo * bins); i < hi * bins; i++) energy += 10 ** (spectrum[i] / 10)
        return dB(energy)
      }
      const middle = band(250, 1000),
        high = band(2000, 6000)
      return {
        bytes: fountain.memory,
        peak,
        monoDbFS: dB(sum / rate),
        leftRightDb: dB(left / right),
        middleDb: middle,
        highDb: high,
        ratioDb: high - middle,
      }
    }
  }, seed)
  const measure = (params) => page.evaluate((p) => measure(p), params)
  const base = await measure({ active: false })
  const baseOpen = await measure({ active: false, aperture: 1 })
  for (const metric of Object.keys(base)) assert(Math.abs(base[metric] - baseOpen[metric]) < 0.001)
  assert(!requests.has('/src/trial/sound.ts') && !requests.has('/src/models/cafeMurmur.mp3'))
  const closed = await measure({})
  const midway = await measure({ aperture: 0.5 })
  const open = await measure({ aperture: 1 })
  const reverse = await measure({ aperture: 1, yaw: Math.PI })
  assert(requests.has('/src/trial/sound.ts') && requests.has('/src/models/cafeMurmur.mp3'))
  assert(closed.monoDbFS < midway.monoDbFS && midway.monoDbFS < open.monoDbFS)
  assert(open.monoDbFS - closed.monoDbFS > 6)
  assert(open.middleDb > -90 && open.highDb > -90)
  assert(open.ratioDb - closed.ratioDb > 10)
  assert(open.leftRightDb > 3 && Math.abs(open.leftRightDb + reverse.leftRightDb) < 0.05)
  const impacts = await page.evaluate(async () => {
    const results = {}
    for (const [name, x, z, event, wet, aperture = 1] of [
      ['stone', 7.65, -3.28, 'shoe', 0],
      ['wet', 7.65, -3.28, 'shoe', 1],
      ['deck', 16.474, -2.099, 'shoe', 0],
      ['oak', 19.532, 2.034, 'shoe', 0],
      ['cup', 19.532, 2.034, 'cup', 0],
      ['voice', 19.87, -0.176, 'voice', 0],
      ['muffled', 19.87, -0.176, 'voice', 0, 0],
    ]) {
      const silent = await render({ x, z, aperture, event, wet, muteClips: true })
      const action = await render({ x, z, aperture, event, wet })
      let peak = 0,
        energy = 0,
        short = 0
      for (let i = 67200; i < 96000; i++) {
        const sample = action.channels[0][i] - silent.channels[0][i]
        peak = Math.max(peak, Math.abs(sample))
        energy += sample ** 2
        if (i < 67200 + 2400) short += sample ** 2
      }
      results[name] = { peak, energy, first50ms: short / energy }
    }
    return results
  })
  for (const row of Object.values(impacts)) assert(row.peak > 0.0005 && row.peak < 0.5)
  assert(impacts.wet.energy > impacts.stone.energy)
  assert(impacts.voice.energy > impacts.muffled.energy * 2)
  const walk = await page.evaluate(async () => {
    const { guide, fixed } = await import('/src/trial/walk.ts')
    const { cafeEntry, cafeDoorAngle } = await import('/src/shops/openings.ts')
    const { polar } = await import('/src/cafeDeck.ts')
    const [doorX, doorZ] = polar(cafeEntry.radius, cafeDoorAngle)
    // Walk the same path without residents. Reproduce the slider control and
    // player cadence from the simulation. Run the audio updates on a single
    // clock, stopping between frames only where a target or impact can change.
    const route = guide(),
      frames = []
    let aperture = 0,
      phase = 0,
      power = 0
    for (let tick = 0; route.leg !== 'end'; tick++) {
      const before = route.metres
      route.step(tick, true, () => false)
      const step = Math.abs(route.metres - before)
      const { x, z, yaw } = route.sight
      const k = Math.max(0, Math.min(1, (3.2 - Math.hypot(x - doorX, z - doorZ)) / 1.55))
      aperture += Math.max(-1.7 * fixed, Math.min(3.4 * fixed, k * k * (3 - 2 * k) - aperture))
      power += (Math.min(1, step / (1.8 * fixed)) - power) * (1 - Math.exp(-15 * fixed))
      const foot = Math.floor(phase / Math.PI)
      phase += step * 4.1
      if (tick % 5 === 0 || foot !== Math.floor(phase / Math.PI))
        frames.push({ x, z, yaw, phase, power, aperture, time: tick * fixed })
    }
    const duration = frames.at(-1).time + 0.3
    // BS.1770 K-weighting at 48 kHz. Compare the full takes with no gate,
    // independent section normalization, or broadcast loudness target.
    function weighted(samples) {
      let a = 0,
        b = 0,
        c = 0,
        d = 0,
        sum = 0,
        peak = 0
      for (const x of samples) {
        peak = Math.max(peak, Math.abs(x))
        const pre = x * 1.53512485958697 + a
        a = b - 2.69169618940638 * x + 1.69065929318241 * pre
        b = 1.19839281085285 * x - 0.73248077421585 * pre
        const high = pre + c
        c = d - 2 * pre + 1.99004745483398 * high
        d = pre - 0.99007225036621 * high
        sum += high * high
      }
      return { power: sum / samples.length, peak }
    }
    async function take(active, rain) {
      const { context, audio } = await setup(active, duration)
      let done
      for (const { x, z, yaw, phase, power, aperture, time } of frames) {
        if (time) {
          const pause = context.suspend(time)
          if (!done) done = context.startRendering()
          else await OfflineAudioContext.prototype.resume.call(context)
          await pause
        }
        audio.update(x, z, yaw, phase, power, rain, false, 1, undefined, {
          active,
          time,
          aperture,
          wet: rain,
          placed: false,
        })
      }
      await OfflineAudioContext.prototype.resume.call(context)
      const result = await done
      const l = weighted(result.getChannelData(0)),
        r = weighted(result.getChannelData(1))
      return { weightedDb: 10 * Math.log10(l.power + r.power), peak: Math.max(l.peak, r.peak) }
    }
    const results = { duration }
    for (const [key, rain] of [
      ['dry', 0],
      ['rain', 1],
    ]) {
      const base = await take(false, rain),
        trial = await take(true, rain)
      results[key] = { base, trial, deltaDb: trial.weightedDb - base.weightedDb }
    }
    return results
  })
  console.log(
    JSON.stringify({ seed, rate: 48000, base, closed, midway, open, reverse, impacts, walk }, null, 2),
  )
  for (const run of [walk.dry, walk.rain]) {
    assert(run.base.peak < 1 && run.trial.peak < 1)
    assert(Math.abs(run.deltaDb) < 1)
  }
} finally {
  await browser.close()
}
