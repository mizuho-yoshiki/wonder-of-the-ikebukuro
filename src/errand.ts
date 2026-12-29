import type { Point } from './bounds.ts'
import { west, plazaLanding, streetLanding } from './west.ts'
import { bar, covered, inHall, inCafe } from './district.ts'
import { metroWalk } from './metroWalk.ts'
import { audiencePaths } from './audiencePaths.ts'
import { shows } from './playtimes.ts'
import { trading } from './timetable.ts'
import { type Bus, rider, queue, dwellSeconds } from './traffic/busExchange.ts'
import { type signal } from './traffic/network.ts'
import { turnAngle, walkSpeed, lookAhead } from './pace.ts'

// A fictional freelance editor who works in the café and meets a friend
// before an evening performance. Only the user choosing a chapter can cut
// between places. The ordinary street and the guided walk use the same trip.
export const chapters = [
  ['morning', 475, '西口から出勤', 'rush'],
  ['work', 724, 'カフェで仕事', 'counter'],
  ['meet', 1054, '公園で待ち合わせ', 'appointment'],
  ['show', 1120, '劇場へ', 'curtain'],
  ['home', 1265, '終演後に退館', 'atrium'],
  ['bus', 1275, 'バスに乗る', 'boarding'],
  ['late', 1319, '閉館間際', 'geigeki'],
] as const
export type Chapter = (typeof chapters)[number][0]
export function chapter(name: string | null) {
  return chapters.find((c) => c[0] === name)
}
type Light = ReturnType<typeof signal>
const evening = shows[1]
const cafeCorner: Point = [11.25, -5.82]
// Read notes in the short northern bay beside the takeaway partition.
// The central aisle is the only route between the entrance and the till.
const desk: Point = bar(19.63, -6.09)
const notes: Point = bar(20.92, -6.22)
const friendStart: Point = [6.81, 7.89]
const approach: Point[] = [
  west(39.44, -2.6),
  west(39.54, 2.73),
  west(39.61, 5.27),
  west(40.09, 9.36),
  west(42.17, 14.77),
  // Come around the back of the outer queue before entering the
  // middle of the zebra. The commuter lanes straddle this alignment.
  west(38.72, 17.14),
  west(37, 21.22),
  west(40.09, 22.24),
  plazaLanding,
  streetLanding,
  ...metroWalk.slice(0, -2).reverse(),
  [23.7, -38],
  [19, -33],
  [15, -29],
  [13, -25],
  [11, -20],
  [8, -16],
  [11, -10],
  cafeCorner,
]
const enter: Point[] = [bar(12.6, -6.02), bar(17.31, -6.02), bar(17.31, -4.72), bar(19.66, -4.72), desk]
const exit: Point[] = [...enter.slice(0, -1).reverse(), cafeCorner]
const gates: Point[] = audiencePaths[0]
const north = audiencePaths[1]
// Split both paths outdoors so a visitor reaching a closed door can go
// around the glass corner without ever crossing the building footprint.
const gateIndex = gates.findIndex(([x]) => x > -41.2)
const northIndex = north.findIndex(([, z]) => z < -15)
const stopIndex = north.findIndex(([x]) => x > -14.1)
const bypass: Point[] = [[-38, -11], [-38, -16], north[northIndex]]
const busPath: Point[] = [...north.slice(northIndex + 1, stopIndex + 1), [-12.3, -34.4]]

const cafeToGate = gates.slice(gateIndex, -1).reverse()
const room = gates.slice(0, gateIndex).reverse()
const lobbyToNorth = north.slice(0, northIndex + 1)
// The pair with the orange bag already meets at the north parasol.
// Use the centre parasol from the café side. Arrive from opposite ends
// of the aisle so neither guest walks through a table or the other pair.
const dryMeet: Point[] = [[7.95, -1.74]]
const wetMeet: Point[] = [bar(12, -4.6), bar(15.45, -4.58), bar(15.27, -0.74)]
const friendDry: Point[] = [[6.78, -0.52]]
const friendRain: Point[] = [bar(11.92, 4.98), bar(15.45, 4.75), bar(15.27, 0.74)]
const retrace = (route: Point[]) => route.slice(0, -1).reverse()
const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1])
const face = (a: Point, b: Point) => Math.atan2(a[0] - b[0], a[1] - b[1])
// Sample the actual branches against the full set of street obstacles in
// the browser check. This helper is tree-shaken out of the game bundle.
export function dayPaths() {
  return {
    work: [...approach, ...enter, ...exit],
    meet: [cafeCorner, ...dryMeet, ...wetMeet, ...retrace(wetMeet), ...dryMeet],
    friend: [friendStart, ...friendRain, ...retrace(friendRain), ...friendDry, ...friendRain],
    show: [cafeCorner, ...cafeToGate, ...room, ...lobbyToNorth, ...busPath, queue[3]],
    late: [gates[gateIndex], ...bypass, ...busPath, queue[2]],
  }
}

class Traveller {
  point: Point = [...friendStart]
  get x() {
    return this.point[0]
  }
  get z() {
    return this.point[1]
  }
  yaw = 0
  speed = 0
  paceFactor = 1
  stride = 0
  power = 0
  lead = 0
  gesture = 0
  path: Point[] = []
  crossing = -1
  signalWait = -1
  get moving() {
    return this.speed > 0.09
  }
  get arrived() {
    return !this.path.length
  }
  // Blend back onto fixed marks before a stop or a kerb. No lateral
  // snap when an actor starts to speak or steps aboard.
  get passingWidth() {
    if (!this.moving || this.crossing >= 0 || this.signalWait >= 0) return 0
    if (this.path.length === 1 || this.path[1] === streetLanding || this.path[1] === metroWalk[1])
      return Math.min(1, distance(this.point, this.path[0]) * 0.62)
    return 1
  }
  walk(path: Point[]) {
    this.path = path.slice()
    while (this.path.length && distance(this.point, this.path[0]) < 0.001) this.path.shift()
  }
  start(at: Point, path: Point[] = []) {
    this.point = at
    this.walk(path)
    if (!this.arrived) this.yaw = face(at, this.path[0])
  }
  step(dt: number, lights: Light[], wet: boolean, toward?: Point) {
    const to = this.path[0]
    const angle = to ? face(this.point, to) : toward ? face(this.point, toward) : this.yaw
    const bend = turnAngle(angle - this.yaw)
    this.lead = lookAhead(this.lead, bend, dt)
    this.yaw += Math.sign(bend) * Math.min(dt * 4.3, Math.abs(bend) * (1 - Math.exp(-dt * 7)))
    this.signalWait = -1
    const gap = to ? distance(this.point, to) : 0
    // A point pair represents one full crossing, including each setback.
    const id = to === streetLanding ? 4 : to === metroWalk[1] ? 0 : -1
    if (id !== -1 && this.crossing < 0) {
      const light = lights[id]
      if (light.walk && !light.flashing && light.elapsed + 0.55 + gap / 1.72 < light.walkDuration)
        this.crossing = id
      else this.signalWait = id
    }
    const curb = this.path[1] === streetLanding || this.path[1] === metroWalk[1]
    const pace =
      this.crossing >= 0
        ? 1.76
        : (wet && !covered(this.x, this.z) ? 1.52 : 1.34) * Math.max(0.23, this.paceFactor)
    const goal =
      this.signalWait >= 0 || !to
        ? 0
        : Math.min(
            pace,
            Math.abs(bend) > 1.08 ? 0.32 : pace,
            curb || this.path.length === 1 ? 0.19 + gap * 1.7 : pace,
          )
    this.speed = walkSpeed(this.speed, goal, dt)
    const ds = this.signalWait < 0 ? Math.min(gap, this.speed * dt) : 0
    this.power += (Math.min(1, ds / (dt * 1.22)) - this.power) * (1 - Math.exp(-dt * 12))
    if (!ds) return
    this.stride += ds * 4.1
    if (ds >= gap) {
      this.point = to
      do this.path.shift()
      while (this.path.length && distance(to, this.path[0]) < 0.001)
      this.crossing = -1
      if (!this.path.length || curb) this.speed = 0
    } else this.point = [this.x + ((to[0] - this.x) * ds) / gap, this.z + ((to[1] - this.z) * ds) / gap]
  }
}

type Stage =
  | 'commute'
  | 'enter'
  | 'work'
  | 'leave'
  | 'meet'
  | 'chat'
  | 'toHall'
  | 'door'
  | 'inside'
  | 'performance'
  | 'closed'
  | 'return'
  | 'queue'
  | 'boarding'
  | 'riding'
export class ResidentDay {
  readonly person = new Traveller()
  readonly friend = new Traveller()
  readonly passenger: ReturnType<typeof rider>
  stage: Stage = 'commute'
  age = 0
  rainMeet = false
  missed = false
  private afterShow = false
  private friendLeaving = false
  private farewell = 0
  private missedCafe = false
  private departed = false
  readonly mobile: boolean
  constructor(mobile: boolean, part: Chapter, wet: boolean) {
    this.mobile = mobile
    const p = this.person
    this.passenger = rider(mobile ? 2 : 3)
    switch (part) {
      case 'morning':
        p.start(approach[0], approach)
        break
      case 'work':
      case 'meet':
        p.start(desk)
        p.yaw = face(desk, notes)
        this.stage = 'work'
        break
      case 'show':
      case 'late':
        this.stage = 'toHall'
        p.start(
          part === 'late' ? gates[gateIndex + 17] : gates[gateIndex + 37],
          gates.slice(gateIndex, gateIndex + (part === 'late' ? 17 : 37)).reverse(),
        )
        break
      case 'home':
        p.start(gates[0], lobbyToNorth)
        this.stage = 'return'
        break
      case 'bus':
        p.start(this.passengerPoint)
        this.stage = 'queue'
        break
    }
    this.rainMeet = wet
    this.friend.start(friendStart)
  }
  get passengerPoint() {
    return queue[this.mobile ? 2 : 3]
  }
  get withBus() {
    return this.stage === 'boarding' || this.stage === 'riding'
  }
  get friendPresent() {
    return (
      this.stage === 'work' ||
      this.stage === 'leave' ||
      this.stage === 'meet' ||
      this.stage === 'chat' ||
      this.friendLeaving
    )
  }
  private go(stage: Stage, points: Point[] = []) {
    this.stage = stage
    this.age = 0
    this.person.walk(points)
  }
  private rendezvous(wet: boolean, change = false) {
    const p = this.person
    const friend = wet ? friendRain : change ? [...retrace(friendRain), ...friendDry] : friendDry
    this.rainMeet = wet
    this.go('meet', wet ? wetMeet : change ? [...retrace(wetMeet), ...dryMeet] : dryMeet)
    this.friend.walk(friend)
    if (!change) this.friend.yaw = face(this.friend.point, friend[0])
    p.gesture = 0
  }
  private goHome(closed: boolean) {
    this.missed = closed
    this.go(
      closed ? 'closed' : 'return',
      closed
        ? [...bypass, ...busPath, this.passengerPoint]
        : [...lobbyToNorth, ...busPath, this.passengerPoint],
    )
  }
  step(minute: number, dt: number, wet: boolean, lights: Light[], bus: Bus) {
    if (dt <= 0) return
    this.age += dt
    const p = this.person
    if (this.withBus || this.stage === 'queue') {
      const stop = bus.dwell > 0 && bus.s === 0 && bus.v === 0
      if (this.stage === 'queue' && stop && bus.dwell >= dwellSeconds - 0.24) {
        this.passenger.yaw = p.yaw
        this.passenger.stride = p.stride
        this.go('boarding')
      }
      if (this.withBus) {
        const a = this.passenger
        a.move(bus, this.stage === 'riding' ? dwellSeconds : dwellSeconds - bus.dwell, true, wet, dt)
        p.point = [a.x, a.z]
        p.stride = a.stride
        p.power = a.power
        p.yaw = a.yaw
        p.gesture = 0
        if (a.phase === 'riding' && this.stage !== 'riding') this.go('riding')
        if (!stop) this.departed = true
      } else p.step(dt, lights, wet, queue[this.mobile ? 1 : 2])
      return
    }
    const late = !trading('desk', minute) || minute >= evening.end
    const working = trading('cafe', minute)
    this.afterShow = trading('desk', minute) && minute >= evening.end
    // Retrace the completed part of the approach when the doors shut
    // before we enter. Once indoors leave through the proper exit.
    if (this.stage === 'inside' && late && !inHall(p.x, p.z)) {
      this.missed = true
      this.go('closed', [
        ...room.slice(0, room.length - p.path.length).reverse(),
        gates[gateIndex],
        ...bypass,
        ...busPath,
        this.passengerPoint,
      ])
      return
    }
    if (this.stage === 'enter' && !working && !inCafe(p.x, p.z)) {
      this.missedCafe = true
      this.go('leave', [...enter.slice(0, enter.length - p.path.length).reverse(), cafeCorner])
      return
    }
    const talk = this.stage === 'chat'
    p.gesture = talk ? 1 : this.stage === 'work' || (p.signalWait >= 0 && !wet) ? 2 : 0
    p.step(
      dt,
      lights,
      wet,
      talk ? this.friend.point : this.stage === 'work' ? notes : undefined,
    )
    if (this.friendPresent) {
      if (this.farewell > 0) this.farewell -= dt
      else this.friend.step(dt, lights, wet, talk ? p.point : undefined)
      this.friend.gesture = talk ? 1 : 0
    }
    if (!p.arrived) return
    switch (this.stage) {
      case 'commute':
        if (working) this.go('enter', enter)
        else this.go('toHall', cafeToGate)
        break
      case 'enter':
        this.go('work')
        break
      case 'work':
        if (!working || minute >= 17 * 60 + 20) this.go('leave', exit)
        break
      case 'leave':
        if (late) this.go('toHall', cafeToGate)
        else this.rendezvous(wet)
        break
      case 'meet':
      case 'chat':
        if (!this.friend.arrived) break
        if (wet !== this.rainMeet) {
          this.rendezvous(wet, true)
          break
        }
        if (!talk) {
          this.go('chat')
          break
        }
        if (this.age >= 5.4) {
          this.friendLeaving = true
          this.farewell = 2.6
          const back = this.rainMeet ? friendRain : friendDry
          this.friend.walk([...back.slice(0, -1).reverse(), friendStart])
          this.go('toHall', [...(wet ? retrace(wetMeet) : []), cafeCorner, ...cafeToGate])
        }
        break
      case 'toHall':
        this.go('door')
        break
      case 'door':
        if (this.age >= 1.1) {
          if (late) this.goHome(true)
          else this.go('inside', room)
        }
        break
      case 'inside':
        this.go('performance')
        break
      case 'performance':
        if (late) this.goHome(false)
        break
      case 'closed':
      case 'return':
        this.go('queue')
        break
    }
  }
  // The guided tour fast-forwards only stationary breaks. Signal phases,
  // the bus and the walk itself continue in real seconds.
  advance(minute: number) {
    switch (this.stage) {
      case 'work':
        if (minute < 720) return 724
        if (minute < 1040 && this.age > 7) return 1054
        break
      case 'toHall':
        if (minute < 1100) return 1120
        if (minute === 1319 && this.age >= 2.65) return 1320
        break
      case 'performance':
        if (minute < evening.start) return evening.start
        if (this.age > 6 && minute < evening.end) return 1265
        break
    }
  }
  get finished() {
    return this.stage === 'riding' && this.departed && this.age > 7
  }
  get note() {
    if (this.person.signalWait !== -1) return '信号待ち　青になってから横断'
    if (this.person.crossing !== -1)
      return this.person.crossing === 4 ? '西口から駅前の横断歩道へ' : '公園東の横断歩道を渡る'
    switch (this.stage) {
      case 'commute':
        return '出勤　西口から公園のカフェへ'
      case 'enter':
        return 'テラスから店内へ'
      case 'work':
        return 'カフェで取材原稿を確認'
      case 'leave':
        return this.missedCafe ? 'カフェは閉店　テラスから戻る' : '仕事を終え、待ち合わせへ'
      case 'meet':
        return this.rainMeet ? '雨のためテラスの屋根の下へ' : '噴水のそばで待ち合わせ'
      case 'chat':
        return this.rainMeet ? '雨を避けて友人と話す' : '友人と話す'
      case 'toHall':
        return '東京芸術劇場へ向かう'
      case 'door':
        return '入口で開館状況を確認'
      case 'inside':
        return '扉を通り、吹き抜けへ'
      case 'performance':
        return '観劇　「西池のワルツ」・客席は省略'
      case 'closed':
        return this.afterShow ? '終演済み　外を回ってバス停へ' : '閉館中　外を回ってバス停へ'
      case 'return':
        return '終演後　北の扉からバス停へ'
      case 'queue':
        return '列の最後尾でバスを待つ'
      case 'boarding':
        return '前の人に続いて乗車'
      case 'riding':
        return this.departed ? 'バスで帰宅' : '車内で発車を待つ'
    }
  }
}
