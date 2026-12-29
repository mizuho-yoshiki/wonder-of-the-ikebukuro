import type { WebGLRenderer } from 'three'
import type { World } from '../world.ts'
import { visitTime } from '../appointment.ts'
import type { appointment } from '../appointment.ts'
import type { ambience } from '../sound.ts'
import {
  guide,
  fixed,
  hasLife,
  hasLight,
  rows,
  type Condition,
  type Options,
  type Mark,
} from './walk.ts'
import { Recorder, type Entry } from './record.ts'
import { Profile, transfers } from './profile.ts'

type Sound = ReturnType<typeof ambience>
type Kit = {
  world: World
  reduced: boolean
  sound: () => Sound
  jump: (destination: Mark) => boolean
  release: () => void
}

async function bounded(request: Promise<unknown>, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      request,
      new Promise<never>((_, fail) => {
        timer = setTimeout(() => fail(Error('trial preparation timeout')), ms)
      }),
    ])
  } finally {
    clearTimeout(timer)
  }
}

type Card = {
  tag: string
  row: number
  guided: boolean
  audio?: boolean
  choice?: number
  entries: Entry[]
}
function sheet(o: Options, lite: boolean): Card {
  const tag = [__GAME_VERSION__, o.repeat, o.time, o.sky, o.season, o.seed, lite, o.measure].join('/')
  // The browser keeps the unfinished card on this history entry. No
  // answers, randomization or device details travel in the URL.
  const saved = history.state?.cafeWalk as Card | undefined
  if (!o.direct && saved?.tag === tag && Array.isArray(saved.entries)) return saved
  const row = crypto.getRandomValues(new Uint8Array(1))[0] % 4
  return { tag, row, guided: !matchMedia('(prefers-reduced-motion: reduce)').matches, entries: [] }
}

export class Session {
  readonly walk = guide()
  readonly stats = new Recorder()
  readonly profile?: Profile
  private snapshot?: ReturnType<Sound['diagnostics']>
  readonly card: Card
  readonly series: string
  readonly index: number
  condition: Condition
  guided: boolean
  sound?: Sound
  running = false
  pending = false
  ready = false
  ended = false
  tick = 0
  dirty = true
  private carry = 0
  private last?: number
  private visible = true
  private soundAtStart = false
  private waitUntil = 0
  private served = false
  readonly rig: NonNullable<World['cafeTrial']>
  get blind() {
    return !this.options.direct
  }
  get seconds() {
    return this.tick * fixed
  }
  get voice() {
    return this.sound?.on ?? false
  }
  constructor(
    readonly options: Options,
    readonly kit: Kit,
  ) {
    this.rig = kit.world.cafeTrial!
    if (options.measure) this.profile = new Profile()
    this.card = sheet(options, kit.reduced)
    // A reload (including retrying a failed asset) must replay the same row.
    if (this.blind) history.replaceState({ cafeWalk: this.card }, '')
    this.series = options.direct ?? (options.repeat ? 'AA' : rows[this.card.row])
    this.index = this.card.entries.length
    this.condition = (options.direct ?? this.series[this.index] ?? 'A') as Condition
    this.guided = options.open && this.card.guided
  }
  async select(c: Condition) {
    const light = hasLight(c),
      life = hasLife(c)
    try {
      await bounded(
        Promise.all([light ? this.rig.prepare() : null, this.voice && this.sound?.prepare(life)]),
        45000,
      )
    } catch (error) {
      this.sound?.cancelPreparation()
      throw error
    }
    this.rig.on = light
    this.rig.service = life
    if (this.condition !== c && this.tick) this.stats.mixed = true
    this.condition = c
    this.dirty = true
    if (!this.blind) {
      const url = new URL(location.href)
      url.searchParams.set('trial', c)
      history.replaceState(null, '', url)
    }
  }
  async listen(want: boolean) {
    if (want === this.voice) return
    const at = performance.now()
    const sound = (this.sound ??= this.kit.sound())
    try {
      await bounded(Promise.all([sound.toggle(), sound.prepare(want && this.rig.service)]), 6000)
      if (this.voice !== want) throw Error('audio')
    } catch (error) {
      sound.cancelStart()
      throw error
    }
    if (want) this.stats.audioReadyMs ??= Math.round(performance.now() - at)
    if (this.tick) this.stats.mixed = true
  }
  begin() {
    if (!this.tick) {
      this.card.guided = this.guided
      this.card.audio ??= this.voice
      this.soundAtStart = this.voice
    }
    this.sound?.wake()
    this.waitUntil = performance.now() + 1200
    this.last = undefined
    this.running = true
    this.dirty = true
  }
  suspend() {
    if (this.running) this.snapshot = this.sound?.diagnostics()
    this.running = false
    this.sound?.silence()
    this.stats.pause()
    this.kit.release()
  }
  manual() {
    this.guided = false
    this.kit.release()
    if (this.tick) this.stats.mixed = true
  }
  visibility(active: boolean) {
    this.visible = active
    this.last = undefined
    this.stats.pause()
    if (!active) this.sound?.silence()
  }
  // Clamp work after a background stall. Never skip a contact or an order
  // stage to make up lost time. Measure the original rAF interval separately.
  frames(now: number) {
    if (!this.running || !this.visible || this.pending) return 0
    // Let the context settle before moving. On a blocked device let
    // the person continue and exclude the silent round from contrasts.
    if (this.last === undefined && this.voice && !this.sound?.awake && now < this.waitUntil) return 0
    const elapsed = this.last === undefined ? fixed : Math.max(0, (now - this.last) * 0.001)
    this.carry += Math.min(0.1, elapsed)
    this.last = now
    const steps = Math.floor((this.carry + 1e-10) / fixed)
    this.carry -= steps * fixed
    return steps
  }
  advance(visitor: Pick<ReturnType<typeof appointment>, 'inWay' | 'customer'>) {
    this.tick++
    if (!this.guided) return
    this.walk.step(
      this.tick,
      this.served || !this.options.people || !visitTime(this.options.time),
      visitor.inWay,
      this.options.people ? visitor.customer() : undefined,
    )
    if (this.walk.leg === 'end') this.ended = true
    return this.walk.sight
  }
  log(leg: string, hold: boolean, aperture: number, placed: boolean, power: number) {
    const t = this.seconds
    const w = this.kit.world
    if (leg !== 'done') this.stats.record(leg, t)
    if (hold) this.stats.record('yield', t)
    if (this.guided) this.stats.record('walk/' + this.walk.leg, t)
    else this.stats.stand(t, power > 0.09, w.walker.x, w.walker.z)
    if (aperture > 0.92) this.stats.record('door', t)
    if (placed) this.stats.record('cup', t)
    if (leg === 'leave' && this.stats.events.order !== undefined) this.served = true
  }
  beforeDraw(gpu: WebGLRenderer, start: number) {
    if (this.running && this.visible && !this.pending) this.profile?.begin(gpu, start)
  }
  draw(now: number, gpu: WebGLRenderer) {
    if (this.running && this.visible && !this.pending) {
      const stage = this.guided ? this.walk.leg : 'manual'
      this.profile?.end(gpu, stage)
      this.stats.frame(now, gpu, stage)
    }
  }
  report() {
    return {
      ...this.stats.report(),
      simSeconds: +this.seconds.toFixed(3),
      audio: this.snapshot,
      viewport: {
        width: innerWidth,
        height: innerHeight,
        touch: matchMedia('(pointer:coarse)').matches,
      },
      network: transfers(),
      profile: this.profile?.report(),
    }
  }
  score(scores: (number | null)[], note: string, choice?: number) {
    const item: Entry = {
      condition: this.condition,
      scores,
      note,
      heard: this.soundAtStart && this.voice && !this.sound?.interrupted,
      guided: this.guided,
      finished: this.ended,
      stats: this.report(),
    }
    this.card.entries[this.index] = item
    this.card.choice = choice
    history.replaceState({ cafeWalk: this.card }, '')
    return this.card.entries.length === this.series.length
  }
  reset() {
    history.replaceState(
      {
        cafeWalk: {
          ...this.card,
          row: (this.card.row + 1) % 4,
          entries: [],
          audio: undefined,
          choice: undefined,
        },
      },
      '',
    )
    location.reload()
  }
}
export { trialLighting } from './light.ts'
