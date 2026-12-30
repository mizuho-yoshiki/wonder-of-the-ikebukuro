import type { Group, Object3D } from 'three'
import { bar, floorHeight, inCafe } from '../district.ts'
import { cafePickup } from '../cafeDeck.ts'
import { rng } from '../avatar/textures.ts'
import { contact, path, type Listener } from './acoustics.ts'
import { soundClips } from './soundClips.ts'
export { roomTone } from './soundClips.ts'

export type TrialSound = {
  time: number
  active: boolean
  aperture: number
  wet: number
  placed: boolean
  order?: number
}

const [cupX, cupZ] = bar(cafePickup.x, cafePickup.z)
const counter = { x: cupX, z: cupZ }
const counterHeight = cafePickup.y - floorHeight(cupX, cupZ, false)

// Only C/D import this module. The common ambience retains the six original
// loops and routes the exterior ones through a single moving low-pass filter.
export function cafeSound(ctx: BaseAudioContext, master: GainNode, seed: number, room: AudioBuffer) {
  const clips = soundClips(ctx, rng(seed ^ 0x2568), room)
  const random = rng(seed ^ 0x4281)
  const air = ctx.createBiquadFilter()
  air.type = 'lowpass'
  air.Q.value = -3
  air.connect(master)
  const live = new Set<{
    priority: number
    actor?: Object3D
    track: (ear: Listener) => void
    stop: () => void
  }>()
  let steps = new WeakMap<Object3D, number>()
  let populated = false
  let previousTable = -1
  let cue = 0
  let placed: boolean | undefined,
    lastOrder: number | undefined,
    nextVoice = 0

  function play(
    buffer: AudioBuffer,
    ear: Listener,
    point: { x: number; z: number } | undefined,
    height: number,
    level: number,
    rate: number,
    priority: number,
    side = 0,
    actor?: Object3D,
  ) {
    // At most four local sources, including the separate wet sole. Preserve
    // the player's heel strike and cup even in a passing crowd.
    if (live.size >= 4) {
      let quietest
      for (const node of live) if (node.priority < (quietest?.priority ?? priority)) quietest = node
      if (!quietest) return
      quietest.stop()
    }
    const source = ctx.createBufferSource(),
      gain = ctx.createGain()
    const stereo = ctx.createStereoPanner(),
      filter = ctx.createBiquadFilter()
    source.buffer = buffer
    source.playbackRate.value = rate
    filter.type = 'lowpass'
    filter.Q.value = -3
    source.connect(filter).connect(gain).connect(stereo).connect(master)
    function track(listener: Listener, initial = false) {
      const p = point && path(listener, point.x, point.z, height)
      const set = (param: AudioParam, value: number) => {
        if (initial) param.value = value
        else param.setTargetAtTime(value, cue, 0.045)
      }
      set(gain.gain, p ? (level * p.gain) / (1 + (p.distance / 3.7) ** 2) : level)
      set(stereo.pan, p?.pan ?? side)
      set(filter.frequency, Math.min(p?.cutoff ?? 18000, ctx.sampleRate * 0.45))
    }
    function release() {
      live.delete(slot)
      source.disconnect()
      filter.disconnect()
      gain.disconnect()
      stereo.disconnect()
    }
    const slot = {
      priority,
      actor,
      track,
      stop() {
        source.stop()
        release()
      },
    }
    live.add(slot)
    source.onended = release
    track(ear, true)
    source.start(cue)
  }

  function shoe(ear: Listener, wet: number, power: number, stride: number, actor?: Object3D) {
    const p = actor?.position ?? ear
    // Keep the impact at the planted foot while the walker moves on.
    const point = actor ? { x: p.x, z: p.z } : undefined
    const { floor, water } = contact(p.x, p.z, wet)
    const rate = 0.92 + random() * 0.16
    const pan = stride % 2 ? -0.09 : 0.09
    const level = power * (actor ? 0.056 : 0.088)
    play(clips[floor], ear, point, 0, level, rate, actor ? 2 : 4, pan, actor)
    if (water > 0.02) play(clips.splash, ear, point, 0, level * water * 0.63, rate, 1, pan, actor)
  }

  function frame(
    ear: Listener,
    trial: TrialSound,
    stride: number,
    power: number,
    refresh: boolean,
    start: number,
    residents?: Group,
  ) {
    cue = start
    const { time, wet } = trial
    if (placed === undefined) nextVoice = time + 0.58
    if (trial.placed && placed === false && Math.hypot(ear.x - cupX, ear.z - cupZ) < 13)
      play(clips.cup, ear, counter, counterHeight, 0.15, 1, 4)
    placed = trial.placed
    if (power > 0.09) shoe(ear, wet, power, stride)
    if (populated && !residents?.visible) steps = new WeakMap()
    populated = !!residents?.visible
    for (const node of live) if (node.actor && !(populated && node.actor.visible)) node.stop()

    let crowd = 0,
      nearest = 5,
      talkDistance = 12,
      count = 0
    let walker: Object3D | undefined, talker: Object3D | undefined, barista: Object3D | undefined
    if (residents?.visible)
      for (const actor of residents.children) {
        if (refresh && trial.order !== undefined && actor.name === 'staff/cafe' && actor.visible)
          barista = actor
        if (actor.userData.moving === undefined || (!refresh && actor.userData.stride === undefined))
          continue
        const { x, z } = actor.position
        const d2 = (x - ear.x) ** 2 + (z - ear.z) ** 2
        if (!actor.visible || d2 > (refresh ? 18 * 18 : 5 * 5)) {
          steps.delete(actor)
          continue
        }
        const distance = Math.sqrt(d2)
        if (refresh) {
          if (!inCafe(x, z)) crowd += 1 - distance / 18
          if (distance < 12) {
            count++
            if (distance < talkDistance || actor.userData.visit === 'order') {
              talkDistance = actor.userData.visit === 'order' ? 0 : distance
              talker = actor
            }
          }
        }
        if (!actor.userData.moving || !Number.isFinite(actor.userData.stride) || distance >= 5) {
          steps.delete(actor)
          continue
        }
        const before = steps.get(actor),
          step = Math.floor(actor.userData.stride / Math.PI)
        steps.set(actor, step)
        if (before !== undefined && step === before + 1 && distance < nearest) {
          nearest = distance
          walker = actor
        }
      }
    if (walker) shoe(ear, wet, 1, steps.get(walker)!, walker)
    if (!refresh) return
    // A quiet exchange under the shared café noise floor. Link short
    // murmurs to the order, the barista's nod and the guest's departure.
    // On resume use the current clock, never replay an earlier utterance.
    if (trial.order !== undefined && talker?.userData.visit === 'order') {
      const age = trial.order
      const beat = [0.12, 1.21, 5.71].findIndex(
        (t) => lastOrder !== undefined && lastOrder < t && age >= t,
      )
      const speaker = beat === 1 ? barista : talker
      if (beat >= 0 && speaker && age - (lastOrder ?? age) < 0.18) {
        play(
          clips.voices[beat],
          ear,
          speaker.position,
          1.53,
          beat === 1 ? 0.062 : 0.048,
          0.99 + 0.036 * beat,
          3,
          0,
          speaker,
        )
      }
      nextVoice = time + 1.45
    } else if (talker && (count > 1 || talker.userData.visit === 'order') && time >= nextVoice) {
      nextVoice = time + 1.7 + random() * 3.2
      const index = Math.floor(random() * (clips.tables.length - (previousTable < 0 ? 0 : 1)))
      previousTable = previousTable < 0 || index < previousTable ? index : index + 1
      play(
        clips.tables[previousTable],
        ear,
        talker.position,
        1.53,
        0.042,
        0.91 + random() * 0.18,
        3,
        0,
        talker,
      )
    }
    lastOrder = trial.order
    for (const node of live) node.track(ear)
    const water = path(ear, 0, 0, 0.84)
    air.frequency.setTargetAtTime(Math.min(water.cutoff, ctx.sampleRate * 0.45), cue, 0.077)
    return { air, water, crowd }
  }

  function reset() {
    for (const node of live) node.stop()
    steps = new WeakMap()
    placed = undefined
    lastOrder = undefined
    air.frequency.cancelScheduledValues(ctx.currentTime)
  }
  const clipBytes = [
    clips.cup,
    clips.timber,
    clips.oak,
    clips.stone,
    clips.splash,
    ...clips.voices,
    ...clips.tables,
  ].reduce((n, clip) => n + clip.length * clip.numberOfChannels * 4, 0)
  return {
    frame,
    reset,
    clipBytes,
    get voices() {
      return live.size
    },
  }
}
