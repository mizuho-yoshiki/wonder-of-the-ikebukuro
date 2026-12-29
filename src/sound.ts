import { inPorch, inRoastery } from './west.ts'
import { covered, inCafe, inHall } from './district.ts'
import { rng } from './avatar/textures.ts'
import type { cafeSound, TrialSound } from './trial/sound.ts'

// No microphone. The ordinary city uses local synthesis. Only C/D load a
// short, generated room ambience after an explicit request to hear sound.
export function ambience(seed?: number) {
  const ctx = new AudioContext(),
    master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  // The sample count varies by device. Keep the event sequence independent
  // of both sample rate and the city's animation and population random streams.
  const white = seed === undefined ? Math.random : rng(seed ^ 0xa21f)
  const random = seed === undefined ? Math.random : rng(seed ^ 0x6311)
  const weather = seed === undefined ? Math.random : rng(seed ^ 0x49c2)
  const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 4.8), ctx.sampleRate)
  const channel = noise.getChannelData(0)
  for (let j = 0; j < channel.length; j++) channel[j] = white() * 2 - 1
  let scene: ReturnType<typeof cafeSound> | undefined
  let loading: { ticket: AbortController; job: Promise<void> } | undefined
  function cancelPreparation() {
    loading?.ticket.abort()
    loading = undefined
  }
  async function prepare(active: boolean) {
    if (!active || scene) return
    if (loading) return loading.job
    const ticket = new AbortController()
    const job = import('./trial/sound.ts')
      .then(async ({ cafeSound, roomTone }) => {
        const room = await roomTone(ctx, ticket.signal)
        // A decoder can finish after cancellation. Only this attempt
        // may connect nodes or clear the shared in-flight request.
        if (ticket.signal.aborted) throw Error('cancelled cafe audio')
        scene = cafeSound(ctx, master, seed ?? 206, room)
      })
      .finally(() => {
        if (loading?.ticket === ticket) loading = undefined
      })
    loading = { ticket, job }
    return job
  }
  const tails = new Set<AudioScheduledSourceNode>()
  function keep(source: AudioScheduledSourceNode, gain: GainNode) {
    tails.add(source)
    source.onended = () => {
      tails.delete(source)
      source.disconnect()
      gain.disconnect()
    }
  }
  const levels: AudioParam[] = []
  let cue = 0,
    origin = 0
  const filtered = (hz: number, q: number) => {
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = hz
    f.Q.value = q
    return f
  }
  function bed(hz: number, q: number) {
    const node = ctx.createBufferSource(),
      gain = ctx.createGain(),
      filter = filtered(hz, q),
      stereo = ctx.createStereoPanner()
    gain.gain.value = 0
    node.buffer = noise
    node.loop = true
    node.connect(filter).connect(gain).connect(stereo).connect(master)
    const offset = random() * 4
    let started = false
    levels.push(gain.gain, stereo.pan)
    let output: AudioNode = master
    return (value: number, pan = 0, target: AudioNode = master) => {
      // Don't consume the seeded loop while waiting at the trial start screen.
      if (!started) {
        node.start(cue, offset)
        started = true
      }
      if (target !== output) {
        stereo.disconnect()
        stereo.connect(target)
        output = target
      }
      gain.gain.setTargetAtTime(value, cue, 0.23)
      stereo.pan.setTargetAtTime(pan, cue, 0.18)
    }
  }
  const traffic = bed(121, 0.72),
    plaza = bed(491, 1.03),
    drops = bed(3210, 0.72),
    water = bed(1520, 0.82),
    spray = bed(4122, 1.13),
    fans = bed(254, 2.48)
  function tap(
    hz: number,
    vol: number,
    fall: number,
    at: number,
    target: AudioNode = master,
    offset = random(),
  ) {
    const node = ctx.createBufferSource(),
      f = filtered(hz, 1.14),
      g = ctx.createGain()
    node.buffer = noise
    node.connect(f).connect(g).connect(target)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vol, at + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, at + fall)
    keep(node, g)
    node.start(at, offset * 3.8, fall + 0.01)
  }
  function tone(hz: number, strength: number, delay: number, duration: number) {
    const f = ctx.createOscillator(),
      g = ctx.createGain(),
      at = cue + delay
    f.frequency.value = hz
    f.frequency.exponentialRampToValueAtTime(hz * 1.006, at + duration)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(strength, at + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    f.connect(g).connect(master)
    keep(f, g)
    f.start(at)
    f.stop(at + duration)
  }
  let enabled = false,
    resuming = false,
    prior = -Infinity,
    foot = -1,
    nextDrip = 0,
    nextGate = 1,
    nextChime = 0,
    nextShoe = 0,
    lastX = 0,
    lastZ = 0,
    lastTime = -Infinity,
    enhanced = false
  let wasCafe: boolean | undefined
  let suspending = false
  function clear() {
    const now = ctx.currentTime
    for (const param of [master.gain, ...levels]) {
      param.cancelScheduledValues(now)
      param.setValueAtTime(0, now)
    }
    for (const source of tails) {
      source.stop()
      source.disconnect()
    }
    tails.clear()
    scene?.reset()
    cue = 0
    lastTime = prior = -Infinity
    nextDrip = nextShoe = nextChime = 0
    nextGate = 1
    foot = -1
    wasCafe = undefined
  }
  let gap = false
  let missing: number | undefined
  // In Safari a resume must be requested in the tap handler. Keep a
  // second guard in update for a delayed suspend or an OS interruption.
  function wake() {
    if (!enabled || resuming || (ctx.state === 'running' && !suspending)) return
    resuming = true
    void ctx
      .resume()
      .catch(() => {
        gap = true
        enabled = false
      })
      .finally(() => {
        resuming = false
      })
  }
  let peak = 0
  function silence() {
    if (!enabled || suspending || (lastTime === -Infinity && ctx.state !== 'running')) return
    clear()
    suspending = true
    void ctx
      .suspend()
      .catch(() => {
        enabled = false
      })
      .finally(() => {
        suspending = false
      })
  }
  function update(
    x: number,
    z: number,
    yaw: number,
    phase: number,
    power: number,
    rain: number,
    paused: boolean,
    flow: number,
    residents?: import('three').Group,
    trial?: TrialSound,
  ) {
    if (!enabled) return
    if ((trial && paused) || document.hidden) return silence()
    if (trial && (suspending || ctx.state !== 'running')) {
      missing ??= trial.time
      if (trial.time - missing >= 0.1) gap = true
    } else missing = undefined
    if (suspending) return
    if (ctx.state !== 'running') {
      if (lastTime !== -Infinity) {
        gap = true
        clear()
      }
      wake()
      return
    }
    if (trial?.active && !scene) {
      if (lastTime !== -Infinity) clear()
      if (!loading) void prepare(true).catch(cancelStart)
      return
    }
    const time = trial?.time ?? ctx.currentTime
    const active = !!trial?.active
    if (
      lastTime !== -Infinity &&
      (enhanced !== active || time < lastTime || (x - lastX) ** 2 + (z - lastZ) ** 2 > 4)
    )
      clear()
    // In the fixed-step trial use a common audio clock with a small lead.
    // Never queue a long catch-up burst after a stall or an interruption.
    const now = ctx.currentTime
    if (trial) {
      const drift = origin + time - now
      if (lastTime === -Infinity || drift < -0.075 || drift > 0.05) origin = now + 0.012 - time
      cue = Math.max(cue, now, origin + time)
    } else cue = now
    if (lastTime === -Infinity) master.gain.setTargetAtTime(0.48, cue, 0.21)
    enhanced = active
    lastTime = time
    lastX = x
    lastZ = z
    const porch = inPorch(x, z),
      ringCafe = inCafe(x, z),
      cafe = ringCafe || inRoastery(x, z),
      hall = inHall(x, z),
      shelter = covered(x, z)
    const stride = Math.floor(phase / Math.PI)
    const strike = !paused && stride === foot + 1 && foot >= 0 && power > 0.09
    const refresh = time >= prior + 0.071
    const field =
      trial?.active && scene
        ? scene.frame(
            { x, z, yaw, aperture: trial.aperture },
            trial,
            stride,
            strike ? power : 0,
            refresh,
            cue,
            residents,
          )
        : undefined
    if (!active && strike) {
      tap(hall ? 228 : cafe ? 145 : 176, 0.396 * power, 0.182, cue)
      tap(shelter ? 1630 : 1360 + rain * 1470, (0.067 + 0.058 * rain) * power, 0.124, cue + 0.039)
      if (hall || porch) tap(412, 0.074 * power, 0.317, cue + 0.145)
    }
    if (trial) peak = Math.max(peak, 6 + tails.size + (scene?.voices ?? 0))
    foot = stride
    if (!refresh) return
    prior = time
    const air = field?.air ?? master
    const dist = Math.hypot(x, z),
      outside = ringCafe && field ? field.water.gain : cafe ? 0.237 : porch ? 0.41 : hall ? 0.055 : 1
    const fountain = (flow * outside) / (1 + (dist / 10) ** 2)
    const pan =
      field?.water.pan ??
      Math.max(-0.88, Math.min(0.88, (-x * Math.cos(yaw) - z * Math.sin(yaw)) / Math.max(2, dist)))
    traffic(
      outside *
        (0.132 + 0.11 * Math.exp(-Math.abs(z + 46) / 15)) *
        (0.84 + 0.16 * Math.sin(prior * 0.74)),
      0,
      air,
    )
    const station = Math.exp(-Math.hypot(x - 109, z + 106) / 21)
    if (!paused && prior > nextGate && station > 0.34) {
      nextGate = prior + 2.3 + random() * 5.8
      tone(1118, 0.017 * station, 0, 0.17)
      tone(1562, 0.009 * station, 0.085, 0.184)
    }
    let crowd = field?.crowd ?? 0,
      nearest = 6
    if (!paused && !field && residents?.visible) {
      for (const actor of residents.children) {
        if (!actor.visible || actor.userData.moving === undefined) continue
        const dx = actor.position.x - x,
          dz = actor.position.z - z
        const d = Math.hypot(dx, dz)
        if (d > 18) continue
        crowd += 1 - d / 18
        if (actor.userData.moving) nearest = Math.min(nearest, d)
      }
    }
    const hum = 1 - Math.exp(-crowd / 5)
    plaza(
      ((0.022 + 0.063 * station) * outside + hum * 0.103 * (field && ringCafe ? outside : 1)) *
        (1 + 0.17 * Math.cos(prior * 0.34)),
      field && ringCafe ? pan : 0,
      air,
    )
    if (nearest < 5 && prior > nextShoe) {
      nextShoe = prior + 0.12 + random() * 0.24
      tap(205 + random() * 117, 0.085 * (1 - nearest / 5), 0.115, cue)
    }
    water(0.124 * fountain * (1 + 0.18 * Math.sin(prior * 1.21)), pan, air)
    spray(0.069 * fountain * (1 + 0.31 * Math.cos(prior * 1.75)), pan, air)
    const indoors = field && ringCafe
    drops(0.071 * rain * (indoors ? outside : shelter ? 0.24 : 1), indoors ? pan : 0, air)
    fans(porch ? 0.147 : cafe ? 0.134 : hall ? 0.069 : 0.012)
    if (!paused && cafe && (trial ? wasCafe === false && prior >= nextChime : !wasCafe)) {
      nextChime = prior + 1
      tone(1318, 0.034, 0, 0.78)
      tone(1760, 0.012, 0.109, 0.85)
    }
    wasCafe = cafe
    if (!paused && prior > nextDrip) {
      nextDrip = prior + 0.074 + weather() * 0.447
      if (rain > 0.012)
        tap(
          2010 + weather() * 3110,
          0.072 * rain * (indoors ? outside : shelter ? 0.29 : 1),
          0.088,
          cue,
          air,
          weather(),
        )
      if (fountain > 0.258) tone(617 + weather() * 630, 0.006 * fountain, 0, 0.11)
    }
  }
  let attempt = 0
  function cancelStart() {
    cancelPreparation()
    attempt++
    enabled = false
    clear()
    if (ctx.state === 'running') void ctx.suspend().catch(() => {})
  }
  async function toggle() {
    const current = ++attempt
    if (enabled) {
      enabled = false
      clear()
      await ctx.suspend()
    } else {
      await ctx.resume()
      // A browser can fulfill a blocked resume on the next tap. Never let
      // that stale promise turn on sound after "start muted" was chosen.
      if (current === attempt) enabled = true
      else if (attempt === current + 1 && !enabled) void ctx.suspend().catch(() => {})
    }
    return enabled
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence()
  })
  return {
    prepare,
    wake,
    get awake() {
      return !suspending && ctx.state === 'running'
    },
    silence,
    update,
    toggle,
    cancelStart,
    cancelPreparation,
    get interrupted() {
      return gap || missing !== undefined
    },
    diagnostics() {
      const stamp = typeof ctx.getOutputTimestamp === 'function' ? ctx.getOutputTimestamp() : null
      return {
        sampleRate: ctx.sampleRate,
        baseLatency: ctx.baseLatency ?? null,
        outputLatency: ctx.outputLatency ?? null,
        outputContextTime: stamp?.contextTime ?? null,
        outputPerformanceTime: stamp?.performanceTime ?? null,
        recentCue: cue,
        gameTime: Number.isFinite(lastTime) ? lastTime : null,
        pcmBytes: noise.length * 4 + (scene?.clipBytes ?? 0),
        peakSources: peak,
        interrupted: gap || missing !== undefined,
      }
    },
    get on() {
      return enabled
    },
  }
}
