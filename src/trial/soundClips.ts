// Bake a small mono palette once, after the gesture. A heel, toe and the
// floor's short resonances then need only one source at contact time.
const rate = 24000
// One locally hosted, generated ambience without intelligible dialogue.
// Decode it only after an explicit opt-in to C/D audio. Keep only the
// excerpt buffers, so a 48 or 96 kHz device doesn't retain the full take.
export async function roomTone(ctx: BaseAudioContext, signal: AbortSignal) {
  const file = await fetch(new URL('../models/cafeMurmur.mp3', import.meta.url), { signal })
  if (!file.ok) throw Error('cafe ambience unavailable')
  const decoded = await ctx.decodeAudioData(await file.arrayBuffer())
  if (decoded.numberOfChannels !== 1 || decoded.duration < 7.7) throw Error('incomplete cafe ambience')
  return decoded
}

export function soundClips(ctx: BaseAudioContext, random: () => number, room: AudioBuffer) {
  function clip(seconds: number, write: (samples: Float32Array) => void) {
    const buffer = ctx.createBuffer(1, Math.floor(rate * seconds), rate)
    const samples = buffer.getChannelData(0)
    write(samples)
    let peak = 0
    for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
    if (!Number.isFinite(peak) || peak <= 0) throw Error('invalid cafe audio')
    for (let i = 0; i < samples.length; i++)
      samples[i] *= Math.min(1, i / 24, (samples.length - i - 1) / 240) / peak
    return buffer
  }

  // Damped impulse, or noise through a resonant band for textured impacts.
  function strike(samples: Float32Array, at: number, hz: number, decay: number, level: number, q = 0) {
    const omega = (2 * Math.PI * hz) / rate
    const pole = q ? Math.exp(-omega / (2 * q)) : 1
    const a = 2 * pole * Math.cos(omega),
      b = pole * pole
    const drive = Math.sqrt(2 * (1 - b)) * Math.sin(omega)
    const fade = Math.exp(-1 / (rate * decay))
    let prev = 0,
      current = q ? 0 : Math.sin(omega)
    for (let i = Math.floor(at * rate); i < samples.length && level > 0.0001; i++) {
      const next = a * current - b * prev + (q ? drive * (2 * random() - 1) : 0)
      samples[i] += current * level
      prev = current
      current = next
      level *= fade
    }
  }
  const stone = clip(0.2, (s) => {
    strike(s, 0, 172, 0.023, 1, 1.2)
    strike(s, 0, 1460, 0.009, 0.32, 1)
    strike(s, 0.043, 485, 0.015, 0.36, 1.2)
    strike(s, 0.056, 2140, 0.021, 0.18, 1.8)
  })
  const timber = clip(0.26, (s) => {
    strike(s, 0, 118, 0.031, 0.54)
    strike(s, 0, 275, 0.027, 0.88, 3.7)
    strike(s, 0.002, 619, 0.015, 0.46)
    strike(s, 0.048, 925, 0.017, 0.29, 1.5)
  })
  // The fitted interior planks (atelier/cafe.py) have a shorter, less
  // hollow response than the exposed deck outside the sliding doors.
  const oak = clip(0.23, (s) => {
    strike(s, 0, 221, 0.021, 0.83, 1.6)
    strike(s, 0, 1490, 0.008, 0.36, 1.4)
    strike(s, 0.003, 438, 0.019, 0.28)
    strike(s, 0.027, 1020, 0.016, 0.19, 1.3)
    strike(s, 0.052, 324, 0.022, 0.29, 1.7)
  })
  const splash = clip(0.21, (s) => {
    strike(s, 0.006, 3420, 0.023, 0.62, 1.8)
    strike(s, 0.05, 1980, 0.034, 0.4, 1.3)
    for (let i = 0; i < 9; i++) strike(s, 0.01 + random() * 0.115, 1410 + random() * 3330, 0.002, 0.24)
  })
  const cup = clip(0.25, (s) => {
    strike(s, 0, 317, 0.023, 0.69, 2.2)
    strike(s, 0, 1125, 0.011, 0.42, 1.5)
    strike(s, 0.003, 1711, 0.038, 0.37)
    strike(s, 0.003, 2833, 0.021, 0.2)
    strike(s, 0.022, 607, 0.014, 0.32, 3)
  })

  // Different moments of the murmur for the three conversational beats
  // and for ambient groups. Avoid repeating the order at a nearby table.
  const step = room.sampleRate / rate
  const bed = room.getChannelData(0)
  function excerpt(start: number, duration: number) {
    return clip(duration, (s) => {
      for (let i = 0; i < s.length; i++) {
        const t = i / rate
        const k = Math.min(1, t / 0.08, (duration - t) / 0.18)
        const pos = start * room.sampleRate + i * step,
          a = Math.floor(pos)
        const sample = bed[a] + (bed[a + 1] - bed[a]) * (pos - a)
        s[i] = sample * (0.5 - 0.5 * Math.cos(Math.PI * k))
      }
    })
  }
  const voices = [excerpt(2.87, 0.91), excerpt(0.18, 0.86), excerpt(4.63, 1.03)]
  const tables = [excerpt(1.37, 1.01), excerpt(3.67, 1.04), excerpt(6.54, 1.07)]
  return { stone, timber, oak, splash, cup, voices, tables }
}
