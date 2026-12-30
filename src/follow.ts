import type { PerspectiveCamera } from 'three'
import type { World } from './world'
import { chapters, type Chapter, type ResidentDay } from './errand'
import { turnAngle } from './pace'
import { berth } from './traffic/busExchange'
import { elevation } from './pavement'
import { floorHeight, inCafe, inHall } from './district'
import { formatMinute } from './timetable'

export const dailyMenu = `<section class="climate">
  <h3>紬の一日</h3>
  <p>青緑のリュックを背負った編集者を追います。朝から乗車まで約6分。途中からでも見られます。人物と日課は創作です。</p>
  <div class="clockSettings dayScenes">${chapters.map(([slug, minute, label]) => '<button data-trip="' + slug + '">' + formatMinute(minute) + '　' + label + '</button>').join('')}<button data-trip="rain">雨の待ち合わせ</button></div>
 </section>`

const section = document.getElementById('journal')!
const status = document.getElementById('dayNote')!
const title = document.getElementById('dayTitle')!
const next = document.getElementById('dayNext')!
const shower = document.getElementById('dayRain')!
export const closeDay = document.getElementById('dayClose')!

// The camera is independent of the player. A spectator on the bus must
// neither obstruct traffic nor carry the player into the road on exit.
export class Following {
  readonly trip: ResidentDay
  readonly chapter: Chapter
  rain: boolean
  orbit = 0
  pitch = 0
  zoom = 0
  private transition = 0
  private yaw = 0
  private boom = 0
  private first = true
  constructor(
    trip: ResidentDay,
    part: Chapter,
    rain: boolean,
    begin: (part: Chapter, rain: boolean) => void,
    change: (rain: boolean) => void,
  ) {
    this.trip = trip
    this.chapter = part
    this.rain = rain
    this.yaw = trip.person.yaw
    section.hidden = false
    document.getElementById('timeCut')!.style.opacity = '0'
    const press = () => shower.setAttribute('aria-pressed', String(this.rain))
    press()
    shower.onclick = () => {
      this.rain = !this.rain
      press()
      change(this.rain)
    }
    next.onclick = () => begin(this.next(), this.rain)
    closeDay.focus({ preventScroll: true })
  }
  time(m: number, dt: number) {
    const next = this.trip.advance(m)
    const overlay = document.getElementById('timeCut')!
    if (this.transition > 0) {
      const before = this.transition
      this.transition = Math.max(0, before - dt)
      overlay.style.opacity = String(
        Math.min(1, this.transition * 2.3, (1.25 - this.transition) * 2.25),
      )
      if (before > 0.68 && this.transition <= 0.68) return next
    } else if (next !== undefined && next - m >= 30) {
      this.transition = 1.25
      overlay.textContent =
        formatMinute(next) +
        '　' +
        (next === 724
          ? '昼の仕事'
          : next === 1054
            ? '夕方の約束'
            : next === 1120
              ? '開演前'
              : next === 1265
                ? '終演後'
                : '開演')
    } else return next
  }
  close() {
    document.getElementById('timeCut')!.style.opacity = '0'
    section.hidden = true
    next.onclick = shower.onclick = null
  }
  private next(): Chapter {
    if (this.chapter === 'late' && !this.trip.withBus) return 'bus'
    switch (this.trip.stage) {
      case 'commute':
      case 'enter':
        return 'work'
      case 'work':
        return this.chapter === 'meet' ? 'show' : 'meet'
      case 'leave':
      case 'meet':
      case 'chat':
        return 'show'
      case 'toHall':
      case 'inside':
      case 'door':
      case 'performance':
        return 'home'
      case 'closed':
      case 'return':
      case 'queue':
        return 'bus'
      default:
        return 'morning'
    }
  }
  camera(cam: PerspectiveCamera, w: World, dt: number) {
    const { stage, person: p, note, finished, friend } = this.trip
    const target = this.next()
    const label = {
      morning: '最初から',
      work: '次へ　仕事',
      meet: '次へ　公園',
      show: '次へ　劇場',
      late: '次へ　閉館',
      home: '次へ　終演',
      bus: '次へ　バス',
    }[target]
    if (next.textContent !== label) next.textContent = label
    const stamp = formatMinute(w.minute) + '　紬の一日'
    if (title.textContent !== stamp) title.textContent = stamp
    const line = finished ? 'バスを見送る　一日の終わり' : note
    if (status.textContent !== line) status.textContent = line
    // Watch the queue from the pavement. After boarding, the vehicle can
    // leave the shot while the camera stays by the same bus-stop pole.
    const stop = stage === 'queue' || this.trip.withBus
    const small = cam.aspect < 0.9
    const close = stage === 'chat'
    // Look along the narrow gap between the café counter and the glass.
    const work = stage === 'work' || ((stage === 'leave' || stage === 'enter') && inCafe(p.x, p.z))
    const indoor = inCafe(p.x, p.z) || inHall(p.x, p.z)
    let x = stop ? -10.76 : close ? (p.x + friend.x) * 0.5 : p.x
    let z = stop ? -37.98 : close ? (p.z + friend.z) * 0.5 : p.z
    let dir = work ? -0.029 : close ? (this.trip.rainMeet ? 1.44 : 0.84) : p.yaw + 0.29
    if (!p.moving && !close && !work) dir = p.yaw + 0.66
    const turn = turnAngle(dir - this.yaw)
    this.yaw += this.first
      ? turn
      : Math.sign(turn) * Math.min(1.8 * dt, Math.abs(turn) * (1 - Math.exp(-dt * 4)))
    // In the narrow counter aisle keep the camera along the glass.
    // Elsewhere, if a drag would push the camera into someone's head,
    // look for the nearest clear bearing around them.
    let yaw = work ? -0.029 + Math.max(-0.12, Math.min(0.12, this.orbit)) : this.yaw + this.orbit
    const reach = (work ? 2.06 : indoor ? 2.64 : close ? 3.4 : 3.58) * (small ? 1.1 : 1)
    const room = (angle: number) => {
      const dx = Math.sin(angle),
        dz = Math.cos(angle)
      for (let d = 0.18; d < reach; d += 0.14)
        if (!w.clear(x + dx * d, z + dz * d, 0.12)) return Math.max(0.23, d - 0.125)
      return reach
    }
    let safe = room(yaw)
    if (!stop && safe < 1.05) {
      const requested = yaw
      for (let n = 1; n <= 12 && safe < 1.25; n++) {
        for (const sign of [-1, 1]) {
          const a = requested + (sign * n * Math.PI) / 12
          const free = room(a)
          if (free > safe) {
            safe = free
            yaw = a
          }
        }
      }
    }
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    this.boom = this.first
      ? safe
      : Math.min(safe, this.boom + (safe - this.boom) * (1 - Math.exp(-dt * 3.5)))
    this.first = false
    let floor = elevation(x, z) + floorHeight(x, z, w.pavedCafe)
    if (stop) {
      // Leave the boarding door in view from the park side.
      const along = stage === 'riding' ? Math.min(1, Math.max(0, (this.trip.age - 1) / 4)) : 0
      const pull = small ? 1.35 : 1
      cam.position.set(-14.57 - 0.98 * pull, 2.36, -34.79 + 0.93 * pull)
      x = -10.15 + along * (berth[0] + 10.15)
      z = -38.46 - 2.3 * along
    } else
      cam.position.set(
        x + dx * this.boom,
        floor + 1.61 + this.boom * (0.14 + this.pitch),
        z + dz * this.boom,
      )
    const focus = stop ? 1.1 : work ? 1.235 : Math.max(1.05, 1.53 - this.boom * 0.15)
    cam.lookAt(x, floor + focus, z)
    cam.fov = (small ? 72 : 54) + this.zoom
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    w.walker.set(x, floor, z)
  }
}
