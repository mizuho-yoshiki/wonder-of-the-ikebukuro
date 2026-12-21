import { inPorch, inRoastery } from './west.ts'
import { covered, inCafe, inHall } from './district.ts'

// All sources are synthesized locally. No permission for the microphone,
// no audio download and no AudioContext before an explicit user gesture.
export function ambience() {
  const ctx = new AudioContext(),
    master = ctx.createGain()
  master.gain.value = 0.001
  master.connect(ctx.destination)
  const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 4.8), ctx.sampleRate)
  const channel = noise.getChannelData(0)
  for (let j = 0; j < channel.length; j++) channel[j] = Math.random() * 2 - 1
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
    node.start(0, Math.random() * 4)
    return (value: number, pan = 0) => {
      gain.gain.setTargetAtTime(value, ctx.currentTime, 0.23)
      stereo.pan.setTargetAtTime(pan, ctx.currentTime, 0.18)
    }
  }
  const traffic = bed(121, 0.72),
    plaza = bed(491, 1.03),
    drops = bed(3210, 0.72),
    water = bed(1520, 0.82),
    spray = bed(4122, 1.13),
    fans = bed(254, 2.48)
  function tap(hz: number, vol: number, fall: number, at: number) {
    const node = ctx.createBufferSource(),
      f = filtered(hz, 1.14),
      g = ctx.createGain()
    node.buffer = noise
    node.connect(f).connect(g).connect(master)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vol, at + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, at + fall)
    node.start(at, Math.random() * 3.8, fall + 0.01)
  }
  function tone(hz: number, strength: number, delay: number, duration: number) {
    const f = ctx.createOscillator(),
      g = ctx.createGain(),
      at = ctx.currentTime + delay
    f.frequency.value = hz
    f.frequency.exponentialRampToValueAtTime(hz * 1.006, at + duration)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(strength, at + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    f.connect(g).connect(master)
    f.start(at)
    f.stop(at + duration)
  }
  let enabled = false,
    prior = 0,
    foot = -1,
    nextDrip = 0,
    nextGate = 1,
    nextShoe = 0,
    wasCafe = false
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
  ) {
    if (!enabled || ctx.state !== 'running') return
    const porch = inPorch(x, z),
      cafe = inCafe(x, z) || inRoastery(x, z),
      hall = inHall(x, z),
      shelter = covered(x, z)
    const stride = Math.floor(phase / Math.PI)
    if (!paused && stride !== foot && foot >= 0 && power > 0.09) {
      const t = ctx.currentTime
      tap(hall ? 228 : cafe ? 145 : 176, 0.396 * power, 0.182, t)
      tap(shelter ? 1630 : 1360 + rain * 1470, (0.067 + 0.058 * rain) * power, 0.124, t + 0.039)
      if (hall || porch) tap(412, 0.074 * power, 0.317, t + 0.145)
    }
    foot = stride
    if (ctx.currentTime < prior + 0.071) return
    prior = ctx.currentTime
    const dist = Math.hypot(x, z),
      outside = cafe ? 0.237 : porch ? 0.41 : hall ? 0.055 : 1
    const fountain = (flow * outside) / (1 + (dist / 10) ** 2)
    const pan = Math.max(
      -0.88,
      Math.min(0.88, (-x * Math.cos(yaw) - z * Math.sin(yaw)) / Math.max(2, dist)),
    )
    traffic(
      outside *
        (0.132 + 0.11 * Math.exp(-Math.abs(z + 46) / 15)) *
        (0.84 + 0.16 * Math.sin(prior * 0.74)),
    )
    const station = Math.exp(-Math.hypot(x - 109, z + 106) / 21)
    if (!paused && prior > nextGate && station > 0.34) {
      nextGate = prior + 2.3 + Math.random() * 5.8
      tone(1118, 0.017 * station, 0, 0.17)
      tone(1562, 0.009 * station, 0.085, 0.184)
    }
    let crowd = 0,
      nearest = 6
    if (!paused && residents?.visible) {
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
    plaza(((0.022 + 0.063 * station) * outside + hum * 0.103) * (1 + 0.17 * Math.cos(prior * 0.34)))
    if (nearest < 5 && prior > nextShoe) {
      nextShoe = prior + 0.12 + Math.random() * 0.24
      tap(205 + Math.random() * 117, 0.085 * (1 - nearest / 5), 0.115, prior)
    }
    water(0.124 * fountain * (1 + 0.18 * Math.sin(prior * 1.21)), pan)
    spray(0.069 * fountain * (1 + 0.31 * Math.cos(prior * 1.75)), pan)
    drops(0.071 * rain * (shelter ? 0.24 : 1))
    fans(porch ? 0.147 : cafe ? 0.134 : hall ? 0.069 : 0.012)
    if (!paused && !wasCafe && cafe) {
      tone(1318, 0.034, 0, 0.78)
      tone(1760, 0.012, 0.109, 0.85)
    }
    wasCafe = cafe
    if (!paused && prior > nextDrip) {
      nextDrip = prior + 0.074 + Math.random() * 0.447
      if (rain > 0.012)
        tap(2010 + Math.random() * 3110, 0.072 * rain * (shelter ? 0.29 : 1), 0.088, prior)
      if (fountain > 0.258) tone(617 + Math.random() * 630, 0.006 * fountain, 0, 0.11)
    }
  }
  async function toggle() {
    if (enabled) {
      enabled = false
      await ctx.suspend()
    } else {
      await ctx.resume()
      enabled = true
      master.gain.setTargetAtTime(0.48, ctx.currentTime, 0.21)
    }
    return enabled
  }
  document.addEventListener('visibilitychange', () => {
    if (enabled) {
      if (document.hidden) void ctx.suspend()
      else void ctx.resume()
    }
  })
  return {
    update,
    toggle,
    get on() {
      return enabled
    },
  }
}
