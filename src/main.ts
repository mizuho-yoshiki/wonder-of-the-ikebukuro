import {
  retailMenu,
  retailTitle,
  retailFronts,
  retailStop,
  tourStop,
  otherShop,
  retailViews,
  retailPose,
  ranges,
  retailLabel,
  type RetailView,
} from './shops/retailViews.ts'
import { cafePoints, initialStudyStop, studyPoint, studyPoints, studyPose } from './shops/studyViews.ts'
import { studyPanel } from './shops/studyPanel.ts'
import { mountFronts } from './shops/frontStreet.ts'
import { inCafeStudy, mountStudies, versionOf, type ModelVersion } from './shops/study.ts'
import { mountOptician, shopPose, type ShopView } from './shops/optician.ts'
import { walkRecovery, type WalkReason } from './mobileRecovery.ts'
import { performanceView } from './performanceView'
import { Following, dailyMenu, closeDay } from './follow'
import { chapter, type Chapter } from './errand'
import { gameContext, bootProblem, type BootStage } from './startup.ts'
import { northStreet } from './northStreet.ts'
import { newFootways } from './kanamePlan.ts'
import { kanameFixtures } from './kanameFixtures.ts'
import { junctionStreet } from './junctionStreet.ts'
import { streetClock } from './streetClock.ts'
import { approach } from './approach'
import { placeLink, readPose, resolutionScale, studyQuality, type Pose } from './placeLink.ts'
import { rainScene } from './rainStops'
import { arcadeStair, arcadeYaw, arcadeRun, arcadeDepth } from './arcadeSteps.ts'
import { playbill } from './playtimes'
import { booth, PlazaLift, squareStair } from './square'
import { insideGame, front, gameDoor, bearing, shutterBlocks, atGameShutter } from './nishiike.ts'
import {
  inPorch,
  inRoastery,
  coffee,
  west,
  overlook,
  stationAt,
  localEntry,
  gateYaw,
  foot,
  stair,
  belt,
  stairGrade,
} from './west'
import { station } from './station'
import { railings } from './traffic/rails'
import { closedEntry, closedStationStop, closedText } from './daylight.ts'
import {
  trading,
  clockAt,
  formatMinute,
  readMinute,
  fountainAt,
  fountainLabel,
  parkDate,
  preset,
  skyAt,
} from './timetable'
import { ambience } from './sound'
import {
  options as walkOptions,
  fixed as walkStep,
  walkLens,
  view as walkView,
  type Mark,
} from './trial/walk.ts'
import type { Session as WalkSession, mountPanel } from './trial/panel.ts'
import { cartography, directory } from './guide'
import { streetlife } from './streetlife'
import { inCafe, inHall, hall, bar, door, floorHeight } from './district'
import { edgeDistance } from './bounds'
import './style.css'
import { cycleWater, damp, dryingSeconds, parseDamp, surfaceQuery, waterLeft } from './streetWeather.ts'
import { seasonChoice, tokyoSeason, japanese, seasons } from './calendar'
import { streets } from './life'
import * as T from 'three'
import {
  Sun,
  Sunset,
  Moon,
  CloudRain,
  CloudMoon,
  Menu,
  Landmark,
  Armchair,
  TrafficCone,
  BusFront,
  CarTaxiFront,
  LampWallUp,
  Signpost,
  Map,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Mouse,
  Eye,
  PersonStanding,
  GalleryHorizontalEnd,
  ScanLine,
  Link2,
  Columns2,
  Footprints,
  Users,
  Flame,
  Wheat,
  Flower2,
  Beer,
  Coffee,
  Store,
  Soup,
  Expand,
  createElement,
} from 'lucide'
import { World } from './world'
import { ring } from './ring'
import { theatre } from './theatre'
import { stage } from './stage'
import { park } from './park'
import { blocks } from './blocks'
import { pavement, elevation } from './pavement'
import { ground } from './ground'
import { shopRoofs } from './shops/frontSites.ts'
import { pavingMask } from './pavementWater.ts'
import { actor } from './avatar/people'
import { skinReady } from './avatar/complexion'
import { atmosphere, type Weather } from './atmosphere'
import {
  references,
  shots,
  spots,
  skies,
  start,
  nearby,
  adjacent,
  spotKey,
  meetIndex,
  isStore,
} from './shots'

declare const __PAVEMENT_RUNS__: readonly number[]

const $ = <A extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id)! as A
const icons = {
  sun: Sun,
  sunset: Sunset,
  moon: Moon,
  rain: CloudRain,
  after: CloudMoon,
  menu: Menu,
  hall: Landmark,
  seat: Armchair,
  cross: TrafficCone,
  bus: BusFront,
  taxi: CarTaxiFront,
  lane: LampWallUp,
  sign: Signpost,
  map: Map,
  close: X,
  prev: ChevronLeft,
  next: ChevronRight,
  expand: Maximize,
  shrink: Minimize,
  mouse: Mouse,
  eye: Eye,
  person: PersonStanding,
  compare: Columns2,
  run: Footprints,
  gallery: GalleryHorizontalEnd,
  reset: ScanLine,
  link: Link2,
  screen: Expand,
  coffee: Coffee,
  users: Users,
  flame: Flame,
  wheat: Wheat,
  flower: Flower2,
  beer: Beer,
  store: Store,
  soup: Soup,
}
function drawIcons() {
  document.querySelectorAll<HTMLElement>('[data-icon]').forEach((el) => {
    el.replaceChildren()
    const k = el.dataset.icon as keyof typeof icons
    el.append(createElement(icons[k]))
    if (el.title) el.setAttribute('aria-label', el.title)
  })
}
const clamp = T.MathUtils.clamp
const show = (txt: string, duration = 1650) => {
  const el = $('toast')
  el.textContent = txt
  el.classList.add('visible')
  clearTimeout(toast)
  toast = window.setTimeout(() => el.classList.remove('visible'), duration)
}
let toast: number
const progress = async (n: number, txt: string) => {
  $<HTMLProgressElement>('load').value = n
  $('status').textContent = txt
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
}
let bootStage: BootStage = 'ui'
function bootFailure(stage: BootStage, retry?: () => void) {
  const chrome = /Chrome\//.test(navigator.userAgent) && !/Edg\//.test(navigator.userAgent)
  const problem = bootProblem(stage, chrome)
  const status = $('status')
  const title = document.createElement('strong')
  title.textContent = problem.title
  const detail = document.createElement('p')
  detail.textContent = problem.detail
  const button = document.createElement('button')
  button.textContent = retry ? '軽量設定で再試行' : '再読み込み'
  button.onclick = () => {
    button.disabled = true
    if (retry) retry()
    else location.reload()
  }
  const code = document.createElement('small')
  const progress = $<HTMLProgressElement>('load')
  code.textContent = `v${__GAME_VERSION__}　${problem.code}　進捗 ${progress.value}/${progress.max}`
  status.replaceChildren(title, detail, button, code)
  $('boot').classList.add('failed')
  button.focus()
}
async function initGraphics(lite: boolean) {
  let canvas = $<HTMLCanvasElement>('city')
  const retrying = () => {
    $('status').textContent = '軽量設定で描画を再試行しています'
  }
  for (;;) {
    const graphics = await gameContext(canvas, lite, retrying)
    if (graphics) {
      try {
        const renderer = new T.WebGLRenderer({ canvas, context: graphics.context })
        renderer.setClearColor(0x0d1219)
        return { canvas, renderer, reduced: graphics.reduced }
      } catch (error) {
        console.error(error)
      }
    }
    // Only a renderer failure after a successful standard context gets
    // another automatic attempt. Otherwise wait for an explicit retry.
    if (!graphics || graphics.reduced) {
      await new Promise<void>((resolve) => bootFailure('graphics', resolve))
      $('boot').classList.remove('failed')
    }
    retrying()
    lite = true
    // A lost context stays bound to its canvas. No input handlers are installed yet.
    const fresh = canvas.cloneNode(false) as HTMLCanvasElement
    canvas.replaceWith(fresh)
    canvas = fresh
  }
}
async function run() {
  drawIcons()
  const args = new URL(location.href).searchParams
  const study = walkOptions(args)
  const module = study ? await import('./trial/panel.ts') : undefined
  let trial: WalkSession | undefined
  let controls: ReturnType<typeof mountPanel> | undefined
  if (study) {
    // Single-purpose link: ordinary camera presets, demos and split views
    // never override a trial's people, weather or clock.
    for (const k of [
      'demo',
      'retail',
      'atelier',
      'journey',
      'compare',
      'cycle',
      'eyewear',
      'detail',
      'stats',
      'here',
      'shopview',
    ])
      args.delete(k)
    args.set('season', study.season)
  }
  const recovery = walkRecovery(args, history.state?.walkResume)
  let nextSave = 0
  let leaving = false
  let recoveryStatus = '今回の起動では中断からの再開はありません。'
  const checkpoint = recovery.resume
  const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 700
  bootStage = 'graphics'
  const { canvas, renderer, reduced } = await initGraphics(checkpoint?.lite || args.get('lite') === '1')
  bootStage = 'map'
  $('status').textContent = '地図を読み込んでいます'
  const response = await fetch('./city.json')
  if (!response.ok) throw Error('city.json: HTTP ' + response.status)
  const data = await response.text()
  bootStage = 'data'
  const city = JSON.parse(data)
  if (!Array.isArray(city?.buildings) || !Array.isArray(city?.roads)) throw Error('Invalid city.json')
  city.roads = newFootways(city.roads)
  bootStage = 'scene'
  const w = new World(mobile || reduced),
    cam = new T.PerspectiveCamera(60, 1, 0.055, 515)
  await progress(2, '西池袋の街区を配置しています')
  if (module) w.cafeTrial = module.trialLighting(w)
  const shelter = pavingMask(__PAVEMENT_RUNS__, shopRoofs(city.buildings))
  const mood = atmosphere(w, renderer, cam, shelter)
  w.detailedShops = args.get('detail') !== 'flat'
  blocks(w, city, cam)
  const streetModels = mountFronts(w, cam, city.buildings)
  const optician = mountOptician(w, cam, args.get('eyewear') === 'old')
  let storefront: ShopView | undefined
  let retail: RetailView | undefined
  let afterClosedDoor: RetailView | undefined
  const tour = $('retailTour')
  const distances = tour.querySelectorAll<HTMLButtonElement>('[data-retail-range]')
  const shopCompare = $('shopCompare')
  const shopNew = $<HTMLButtonElement>('shopNew')
  const shopOld = $('shopOld')
  const shopStops = shopCompare.querySelectorAll<HTMLButtonElement>('[data-shop-pose]')
  streetlife(w)
  const mirror = ground(w, city, shelter)
  await progress(4, '西口公園を組み立てています')
  stage(w)
  ring(w)
  theatre(w)
  await progress(6, '木々とベンチを配置しています')
  const foliage = park(w)
  let chosen =
    checkpoint?.chosen ??
    seasonChoice(
      args.get('season') ??
        (['lights', 'parkgate', 'parkcafe'].includes(args.get('spot') ?? '') ? 'winter' : null),
    )
  const current = tokyoSeason()
  let date = parkDate(chosen)
  const changeSeason = () => {
    date = parkDate(chosen)
    w.season = chosen === 'local' ? current : chosen
    foliage(w.season)
    renderer.shadowMap.needsUpdate = true
  }
  changeSeason()
  pavement(w)
  junctionStreet(w)
  kanameFixtures(w)
  streetClock(w)
  northStreet(w)
  railings(w)
  approach(w)
  const lift = station(w, city.buildings)
  const liftButton = $<HTMLButtonElement>('lift')
  const avatar = actor(w.scene, true, w.season)
  avatar.root.name = 'player'
  const life = await streets(w, cam, progress, avatar.root)
  let populated = study?.people ?? args.get('people') !== 'off'
  let automatic = args.get('cycle') === '1',
    elapsed = 0
  await skinReady.catch(() => {})
  const scene = w.scene
  const initialModel = versionOf(args.get('atelier'))
  let studying = !!initialModel
  // Original A–D lighting and sound trials use the same room they were
  // calibrated against. A regular walk has no comparison mode.
  const studies = mountStudies(w, cam, study ? 'finish' : initialModel)
  // Match the walking surface actually on screen while a shop loads or
  // recovers. Only the two indoor comparison views pin a shared eye line.
  const floorAt = (ax: number, az: number) =>
    floorHeight(ax, az, w.pavedCafe || inCafeStudy(studies.mode)) + lift.floor(ax, az)
  const meter = performanceView(w, renderer, args.get('stats') === '1')
  const sheet = $<HTMLDialogElement>('sheet'),
    area = $('hud'),
    frame = $('frame'),
    real = $<HTMLImageElement>('real'),
    compare = $('split')
  $('refTotal').textContent = String(references.length)
  let { i, weather, third, compare: initialSplit } = start(location.href)
  if (study) {
    weather = study.sky
    third = false
    initialSplit = false
  }
  let remaining = !study && args.get('sky') === 'after' && !automatic ? parseDamp(args.get('wet')) : 0
  let drying: number | null = null
  const initialMinute =
    study?.time ??
    readMinute(args.get('at')) ??
    (spotKey(i) === 'curtain' && !args.has('sky') ? 1120 : null)
  if (initialMinute !== null && !automatic && weather !== 'rain') weather = skyAt(initialMinute)
  w.minute = initialMinute ?? (remaining ? preset.rain : preset[weather])
  if (checkpoint) {
    w.minute = checkpoint.at
    weather = checkpoint.sky
    remaining = checkpoint.water
    third = checkpoint.third
  }
  let origin = weather
  let x = 0,
    z = 0,
    yaw = 0,
    pitch = 0,
    face = 0,
    zoom = 0,
    speed = 0,
    side = 0,
    phase = 0,
    power = 0,
    running = 0,
    arm = 0
  let sx = 0,
    sz = 0,
    dash = false,
    stick = -1,
    drag = -1,
    px = 0,
    py = 0,
    split = false,
    hidden = false,
    quality =
      checkpoint && reduced === checkpoint.lite
        ? resolutionScale(checkpoint.lowResolution ? '68' : '100', reduced)
        : resolutionScale(studying ? args.get('scale') : null, reduced)
  let tick = 0,
    then = 0,
    walking = false,
    riding = false,
    aerial = 0,
    edgeTime = -10
  const keys = new Set<string>()
  function resetInput() {
    keys.clear()
    drag = stick = -1
    sx = sz = 0
    $('joystick').firstElementChild!.removeAttribute('style')
  }
  const atelier = studyPanel(
    studies,
    visitShop,
    () => {
      meter.reset()
      updateUrl()
    },
    toggleQuality,
    () => {
      endStudy()
      retail = undefined
      afterClosedDoor = undefined
      shopTitle()
      updateUrl()
    },
  )
  // Remember the last model of each comparison only while comparing.
  const lastModel: Record<'pair' | 'trio', ModelVersion> = { pair: 'counter', trio: 'finish' }
  function resumeStudy(which: 'pair' | 'trio') {
    if (studying && studies.mode) lastModel[inCafeStudy(studies.mode) ? 'pair' : 'trio'] = studies.mode
    studying = true
    studies.select(lastModel[which])
  }
  function endStudy() {
    lastModel.pair = 'counter'
    lastModel.trio = 'finish'
    studying = false
    studies.select()
    atelier.present(undefined, false)
  }
  function toggleQuality() {
    meter.reset()
    quality = quality === 1 ? 0.68 : 1
    resize()
    sheet.close()
    if (studying) {
      atelier.present(retail, quality !== 1)
      updateUrl()
    }
    show(quality === 1 ? '標準画質' : '軽量画質　解像度 68%')
  }
  function resize() {
    let W = innerWidth,
      H = innerHeight
    if (split) {
      W = Math.min(W, H * 1.5)
      H = W / 1.5
      frame.style.width = W + 'px'
      frame.style.height = H + 'px'
    }
    const dpr =
      Math.min(devicePixelRatio, Math.sqrt((mobile ? 880000 : 2230000) / (W * H)), mobile ? 1.75 : 1.5) *
      quality
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    optician.setBufferHeight(renderer.domElement.height)
    studies.setHeight(renderer.domElement.height)
    streetModels.setPixels(renderer.domElement.height)
    canvas.style.width = W + 'px'
    canvas.style.height = H + 'px'
    canvas.style.margin = 'auto'
    const portrait = W < H
    if (retail && !walking && !third && !split && !zoom && portrait !== cam.aspect < 1) {
      const frame = studying ? studyPose : retailPose
      const prev = frame(retail, !portrait)
      // Reframe an untouched preset. Never teleport somebody who has walked
      // or turned the phone to inspect a particular detail.
      if (Math.hypot(x - prev.x, z - prev.z, yaw - prev.yaw, pitch - prev.pitch) < 0.00001) {
        const next = frame(retail, portrait)
        x = next.x
        z = next.z
        yaw = face = next.yaw
        pitch = next.pitch
        meter.reset()
      }
    }
    cam.aspect = W / H
    projection()
  }
  function projection() {
    // Use the selected display's lens on rotation and resize. The base
    // sightseeing shot is a different camera, even at the same location.
    if ((retail || storefront) && !walking && !third && !split) {
      const lens = retail
        ? (studying ? studyPose : retailPose)(retail, cam.aspect < 1, cam.aspect)
        : shopPose(storefront!, cam.aspect < 1)
      cam.fov = clamp(lens.fov + zoom, 16, 98)
      cam.updateProjectionMatrix()
      return
    }
    const f = spots[i].fov
    cam.fov = split
      ? f
      : clamp(
          (walking
            ? cam.aspect < 0.85
              ? 77
              : 64
            : Math.min(
                (isStore(i) ||
                  [
                    'landing',
                    'taxiline',
                    'gateout',
                    'gatefront',
                    'cabstand',
                    'roastery',
                    'takeout',
                    'barber',
                    'parlor',
                    'bouquet',
                    'tsukemen',
                    'guitar',
                    'cycles',
                    'taiyaki',
                    'film',
                    'tantan',
                    'capsule',
                    'it-tower',
                    'seims',
                    'excelsior',
                  ].includes(spotKey(i))) &&
                  cam.aspect < 0.65
                  ? 94
                  : 88,
                (2 *
                  Math.atan((Math.tan((f * Math.PI) / 360) * 1.5) / Math.min(1.58, cam.aspect)) *
                  180) /
                  Math.PI,
              )) + zoom,
          16,
          98,
        )
    cam.updateProjectionMatrix()
  }
  function updateUrl() {
    if (study) return
    const u = new URL(location.href)
    u.searchParams.set('spot', spotKey(i))
    u.searchParams.delete('demo')
    if (optician.original) u.searchParams.set('eyewear', 'old')
    else u.searchParams.delete('eyewear')
    if (storefront) u.searchParams.set('shopview', storefront)
    else u.searchParams.delete('shopview')
    if (retail) u.searchParams.set('retail', retail.id)
    else u.searchParams.delete('retail')
    if (studying && studies.mode) {
      u.searchParams.set('atelier', studies.mode)
      studyQuality(u.searchParams, reduced, quality !== 1)
    } else {
      u.searchParams.delete('atelier')
      u.searchParams.delete('scale')
    }
    if (meter.enabled) u.searchParams.set('stats', '1')
    else u.searchParams.delete('stats')
    if (following) u.searchParams.set('journey', following.chapter)
    else u.searchParams.delete('journey')
    u.searchParams.delete('here')
    surfaceQuery(u.searchParams, weather, automatic ? 0 : remaining)
    if (w.detailedShops) u.searchParams.delete('detail')
    else u.searchParams.set('detail', 'flat')
    if (chosen === 'local') u.searchParams.delete('season')
    else u.searchParams.set('season', chosen)
    if (automatic) u.searchParams.set('cycle', '1')
    else u.searchParams.delete('cycle')
    if (!automatic && Math.floor(w.minute) !== (remaining ? preset.rain : preset[weather]))
      u.searchParams.set('at', formatMinute(w.minute))
    else u.searchParams.delete('at')
    if (populated) u.searchParams.delete('people')
    else u.searchParams.set('people', 'off')
    if (third) u.searchParams.set('view', 'third')
    else u.searchParams.delete('view')
    if (split) u.searchParams.set('compare', '1')
    else u.searchParams.delete('compare')
    history.replaceState({ walkResume: recovery.entry }, '', u)
    nextSave = 0
  }
  function replayStore(opening: boolean) {
    automatic = false
    populated = true
    third = false
    setWeather(opening ? 'morning' : 'night', opening ? 540 : 1260)
    sheet.close()
    position(
      spots.findIndex((_, n) => spotKey(n) === 'records'),
      weather,
    )
    replaying = true
    w.business.replay('records', opening)
    life.replayShop(opening)
    updateUrl()
  }

  let replaying = false
  let closingIn = 0
  function replayClosing(cafe: boolean) {
    automatic = false
    populated = true
    third = false
    sheet.close()
    setWeather('night', 1319)
    position(
      spots.findIndex((_, n) => spotKey(n) === (cafe ? 'counter' : 'atrium')),
      'night',
    )
    ;[x, z] = cafe ? bar(19.67, -1.18) : hall(8.07, 11.97)
    const [u, v] = cafe ? bar(20.21, -4.54) : hall(10.32, 20.43)
    yaw = face = Math.atan2(u - x, z - v)
    pitch = -0.061
    for (const key of ['desk', 'cafe']) w.business.replay(key, false)
    life.restartClosing()
    closingIn = 2.7
  }
  function setWeather(k: Weather, m = preset[k], water = 0) {
    closingIn = 0
    w.minute = m
    weather = k
    remaining = k === 'rain' ? 0 : water
    drying = null
    const fall = Number(k === 'rain')
    mood(fall, fall || remaining)
    markWeather()
  }
  function markWeather() {
    document
      .querySelectorAll<HTMLElement>('[data-time]')
      .forEach((b) =>
        b.setAttribute(
          'aria-pressed',
          String(b.dataset.time === (remaining > 0.002 ? 'after' : weather)),
        ),
      )
  }
  function view() {
    const b = $('view')
    b.dataset.icon = third ? 'eye' : 'person'
    b.title = third ? '一人称へ' : '三人称へ'
    arm = third ? 3.6 : 0
    drawIcons()
  }
  function shopTitle() {
    const s = spots[i]
    atelier.present(studying ? retail : undefined, quality !== 1)
    const point = atelier.point
    tour.hidden = !retail || meter.enabled || !!point
    $('count').hidden = !retail && !s.ref
    $('compare').hidden = !!retail || !s.ref
    $('refTotal').textContent = retail
      ? String(retailFronts.length).padStart(2, '0')
      : String(references.length)
    $('number').textContent = String((retail?.store ?? references.indexOf(s)) + 1).padStart(2, '0')
    $('name').textContent = retail?.title ?? s.name
    $('english').textContent = retail?.caption ?? s.caption
    for (const b of distances) {
      const k = Number(b.dataset.retailRange)
      b.textContent = retail ? retailLabel(retail.store, k) : ranges[k]
      b.setAttribute('aria-pressed', String(retail?.range === k))
    }
    const cafe = point && inCafeStudy(studies.mode)
    if (cafe) {
      $('refTotal').textContent = String(cafePoints.length).padStart(2, '0')
      $('number').textContent = String(point.index + 1).padStart(2, '0')
      $('name').textContent = point.label
      $('english').textContent = 'GLOBAL RING CAFÉ'
    } else if (point) {
      $('refTotal').textContent = '03'
      $('number').textContent = String(point.shop + 1).padStart(2, '0')
      $('english').textContent =
        point.label + '  /  ' + (point.index + 1) + '・' + studyPoints[point.shop].length
    }
    $('next').title = cafe ? '次の比較地点' : retail ? '次の店' : '次の散策地点'
    $('prev').title = cafe ? '前の比較地点' : retail ? '前の店' : '前の散策地点'
    for (const id of ['prev', 'next']) $(id).setAttribute('aria-label', $(id).title)
  }
  function position(j: number, sky?: Weather, saved?: Pose, stop?: RetailView) {
    replaying = false
    recovery.clear()
    // Only the legacy asset capture intentionally uses a free camera
    // without a tour stop. Stale atelier flags must not hide an old room.
    if (
      studying &&
      !studyPoint(stop?.id, studies.mode) &&
      (retail || stop || !saved || studies.mode !== 'old')
    )
      endStudy()
    if (studying && stop) {
      automatic = false
      meter.reset()
    }
    retail = stop
    afterClosedDoor = undefined
    turnInCar = undefined
    lift.reset()
    liftButton.hidden = true
    resetInput()
    i = j
    const s = spots[i]
    if (!saved || spotKey(i) !== 'owndays') storefront = undefined
    w.winterView = split && ['019', '020', '029'].includes(s.ref)

    // Keep the whole shop name in frame on tall phones. This street faces west.
    const portraitStreet = isStore(i) && cam.aspect < 0.65 && !third
    ;[x, z] = w.land(portraitStreet ? Math.min(38.05, s.x) : s.x, s.z)
    const portraitService = spotKey(i) === 'service' && cam.aspect < 0.75 && !third
    // Centre the machine and bins together on tall phones.
    yaw = face = portraitService ? s.yaw - 0.207 : portraitStreet && s.x > 38 ? Math.PI / 2 : s.yaw
    // Portrait framing from the stair landing keeps both the column and cafe door visible.
    if (!third && cam.aspect < 0.65) {
      if (spotKey(i) === 'parkedge') yaw = face = s.yaw + 0.22
      if (spotKey(i) === 'waiting') yaw = face = s.yaw - 0.23
      // Keep the first two customers and the sliding door in the portrait frame.
      if (spotKey(i) === 'taxiline') yaw = face = s.yaw + 0.17
      if (spotKey(i) === 'islandflowers') yaw = face = s.yaw - 0.23
      if (spotKey(i) === 'busmap') {
        ;[x, z] = w.land(29.47, -39.97)
        yaw = face = Math.atan2(26.88 - x, z + 42.07)
      }
      if (spotKey(i) === 'takeout') {
        ;[x, z] = w.land(...stationAt(6.892, 3.905))
        yaw = face = -gateYaw + Math.atan2(1.44, 6.15)
      }
      if (spotKey(i) === 'westexit') yaw = face = s.yaw + 0.032
      if (spotKey(i) === 'viewplaza') {
        ;[x, z] = w.land(...stationAt(-2.33, 4.713))
      }
      if (spotKey(i) === 'plazafront') yaw = face = s.yaw + 0.157
      if (spotKey(i) === 'square') yaw = face = s.yaw - 0.383
      if (spotKey(i) === 'landing') yaw = face = s.yaw + 0.421
      // Step back from the sign and look past the near column at the door.
      if (spotKey(i) === 'roastery') {
        const u = 18.83,
          d = -11.32
        ;[x, z] = w.land(...stationAt(u, d))
        yaw = face = -gateYaw - Math.PI / 2 - Math.atan2(coffee.door - d, u - coffee.right)
      }
    }
    aerial = s.overlook ? 1 : 0
    pitch = s.pitch
    if (aerial && !s.ref && cam.aspect < 0.84) pitch = -0.092
    if (!third && cam.aspect < 0.65) {
      // Tall screens crop the lift out of the oblique view from the plaza.
      // Recede along the guide strip, keeping both doors and the directory.
      if (spotKey(i) === 'gatefront') {
        ;[x, z] = w.land(...stationAt(19.65, 20.78))
        yaw = face = -gateYaw
        pitch = 0.103
      }
      if (spotKey(i) === 'gateout') {
        ;[x, z] = w.land(...stationAt(21.1, -13.31))
        pitch = 0.104
      }
      if (spotKey(i) === 'cabstand') {
        ;[x, z] = w.land(...west(15.45, 24.15))
        yaw = face = -gateYaw - Math.PI / 2 - 0.052
      }
      if (spotKey(i) === 'taxi') yaw = face = s.yaw - 0.08
      if (spotKey(i) === 'parking') {
        ;[x, z] = w.land(...west(19.48, 24.17))
        yaw = face = s.yaw + 0.017
      }
    }
    if (!third && cam.aspect < 0.65 && spotKey(i) === 'forecourt') {
      ;[x, z] = w.land(...stationAt(19.19, 16))
      yaw = face = -gateYaw
      pitch = 0.117
    }
    if (!split && !third && cam.aspect < 0.65 && spotKey(i) === 'owls') {
      ;[x, z] = w.land(...stationAt(-11.7, 11.92))
      pitch = -0.019
    }
    speed = side = power = running = 0
    zoom = 0
    walking = false
    riding = false
    shopTitle()
    if (!automatic || split) {
      const timer = drying
      setWeather(
        sky ?? s.weather,
        sky === weather ? w.minute : undefined,
        sky === weather ? remaining : 0,
      )
      if (remaining > 0) drying = timer
    } else advanceTime(0)
    w.business.compare(split ? w.minute : null)
    const rainyView = spotKey(i)
    if (rainyView === 'boarding' && !split) life.arrive()
    if (rainyView === 'taxiline' && !split) life.restartTaxi()
    if ((rainyView === 'parkedge' || rainyView === 'busmap') && !split && populated) life.readMap()
    if (rainScene(rainyView) && !split && populated) life.rainWalk(rainyView, weather === 'rain')
    if (spotKey(i) === 'appointment' && !split && populated) {
      if (trading('cafe', w.minute)) {
        life.appointment(weather === 'rain')
        show('橙のリュックの人を追ってみよう')
      } else show('カフェは閉店中です。メニューから待ち合わせを再生できます')
    }
    if (saved && !closedEntry(w.minute, 0, 0, saved.x, saved.z)) {
      x = saved.x
      z = saved.z
      yaw = face = saved.yaw
      pitch = saved.pitch
      aerial = 0
    }
    if (inHall(x, z) && !trading('desk', w.minute)) {
      ;[x, z] = w.land(...hall(door, -1.75))
      yaw = face = -Math.atan2(303, 122)
      pitch = 0.025
      show(closedText.desk)
    }
    if (inRoastery(x, z) && !trading('cafe', w.minute)) {
      ;[x, z] = stationAt(16.68, -9.22)
      yaw = face = -gateYaw - Math.PI / 2
      pitch = 0
      show(closedText.cafe)
    }
    if (inCafe(x, z) && !trading('cafe', w.minute)) {
      ;[x, z] = w.land(15.22, -1.89)
      yaw = face = Math.PI / 2 - 0.12
      pitch = 0
      show(closedText.cafe)
    }
    if (!trading('game', w.minute) && (insideGame(x, z) || atGameShutter(x, z))) {
      ;[x, z] = w.land(...front(gameDoor, 4.23))
      yaw = face = -bearing
      pitch = 0
      show(closedText.game)
    }
    view()
    updateUrl()
    projection()
    if (saved && x === saved.x && z === saved.z) {
      // An explicit saved view has priority over the preset on a tall screen.
      zoom = saved.fov - (third ? (cam.aspect < 0.85 ? 77 : 64) : cam.fov)
      cam.fov = saved.fov
      cam.updateProjectionMatrix()
    }
    if (split) {
      real.src = './refs/' + s.ref + '.jpg'
      real.alt = s.name
      $('photoCredit').textContent = '写真 © 豊島区 西池袋 ' + s.ref + ' · CC BY 4.0　｜　' + s.name
    }
  }
  function advanceTime(dt: number) {
    elapsed += dt
    const { rain, water } = cycleWater(origin, elapsed)
    w.minute = clockAt(origin, elapsed)
    mood(rain, water)
    const next = rain > 0.05 ? 'rain' : skyAt(w.minute)
    const wasDamp = remaining > 0.002
    remaining = next !== 'rain' && water > rain ? water : 0
    if (weather !== next || wasDamp !== remaining > 0.002) {
      weather = next
      markWeather()
      updateUrl()
    }
  }
  function weatherButton(el: HTMLElement) {
    el.onclick = () => {
      const k = el.dataset.time as Weather | 'after'
      automatic = false
      if (k === 'after') setWeather('night', preset.rain, damp)
      else setWeather(k)
      updateUrl()
      show(k === 'after' ? '雨上がりの夜' : skies[k])
    }
  }
  document.querySelectorAll<HTMLElement>('[data-time]').forEach(weatherButton)
  const slider = $<HTMLInputElement>('slider')
  slider.oninput = () => frame.style.setProperty('--part', slider.value + '%')
  let before:
    | undefined
    | {
        i: number
        x: number
        z: number
        yaw: number
        pitch: number
        face: number
        third: boolean
        minute: number
        remaining: number
        drying: number | null
        weather: Weather
        walking: boolean
        lift: PlazaLift
        zoom: number
      }
  function refreshShopControls() {
    if (!storefront || split || following || meter.enabled || Math.hypot(x - 48.33, z + 61.65) > 23) {
      if (!shopCompare.hidden) shopCompare.hidden = true
      return
    }
    if (shopCompare.hidden) shopCompare.hidden = false
    const current = optician.original ? 'old' : optician.status
    if (shopCompare.dataset.mode === current) return
    shopCompare.dataset.mode = current
    shopNew.disabled = current === 'loading'
    shopNew.textContent = current === 'fallback' ? '再読込' : current === 'loading' ? '読込中' : '試作'
    shopNew.setAttribute('aria-pressed', String(current === 'ready'))
    shopOld.setAttribute('aria-pressed', String(current !== 'ready'))
  }
  function visitShop(stop: RetailView, saved?: Pose) {
    sheet.close()
    storefront = undefined
    if (!saved) third = false
    const requested = saved ?? stop.pose
    const closed =
      closedEntry(w.minute, 0, 0, requested.x, requested.z) ??
      (!trading('game', w.minute) && atGameShutter(requested.x, requested.z) ? 'game' : undefined)
    const outside =
      closed === 'game'
        ? 'arcade'
        : closed === 'cafe'
          ? 'terrace'
          : closed === 'desk'
            ? 'brewery'
            : undefined
    const destination = outside ? retailStop(outside)! : stop
    const camera =
      outside || !saved
        ? (studying ? studyPose : retailPose)(destination, cam.aspect < 1, cam.aspect)
        : saved
    const index = spots.findIndex((_, n) => spotKey(n) === destination.spot)
    position(index, weather, camera, destination)
    if (outside) {
      // Share the actual outside view. Carry the requested viewing
      // distance across a closed door when cycling to the next shop.
      afterClosedDoor = closed === 'game' ? retailStop('claw') : stop
      show(
        closed === 'game'
          ? 'タイトーは閉店中のため店先に移動しました。店内は10時から24時まで見られます。'
          : closed === 'cafe'
            ? '閉店中のためテラスからの全景に移動しました。店内は7時から22時まで見られます。'
            : '劇場は閉館中です。店の外観に移動しました。ロビーは9時から22時まで見られます。',
        4100,
      )
    }
  }
  for (const b of distances)
    b.onclick = () => {
      const stop = retail && tourStop(retail, Number(b.dataset.retailRange))
      if (stop) visitShop(stop)
    }
  function resetView() {
    if (retail) visitShop(retail)
    else position(i, weather)
  }
  $('leaveTour').onclick = () => {
    retail = undefined
    afterClosedDoor = undefined
    shopTitle()
    updateUrl()
  }
  function visitOptician(key: ShopView, saved?: Pose) {
    sheet.close()
    if (!saved) third = false
    storefront = key
    position(
      spots.findIndex((_, n) => spotKey(n) === 'owndays'),
      weather,
      saved ?? shopPose(key, cam.aspect < 1),
    )
    for (const b of shopStops) b.setAttribute('aria-pressed', String(key === b.dataset.shopPose))
    refreshShopControls()
  }
  for (const b of shopStops) b.onclick = () => visitOptician(b.dataset.shopPose as ShopView)
  shopOld.onclick = () => {
    if (!optician.original && optician.status !== 'fallback') toggleOptician()
  }
  shopNew.onclick = () => {
    if (optician.original || optician.status === 'fallback') toggleOptician()
  }
  function toggleOptician() {
    show(optician.toggle())
    refreshShopControls()
    updateUrl()
  }
  function toggleComparison() {
    if (!spots[i].ref) return
    if (!split) {
      before = {
        lift: Object.assign(new PlazaLift(), lift),
        minute: w.minute,
        remaining,
        drying,
        i,
        x,
        z,
        yaw,
        pitch,
        face,
        third,
        weather,
        walking,
        zoom,
      }
      split = true
      third = false
      position(i)
      slider.value = '50'
      frame.style.setProperty('--part', '50%')
    } else {
      split = false
      if (before && before.i === i) {
        const state = before
        third = state.third
        weather = state.weather
        remaining = state.remaining
        drying = state.drying
        w.minute = state.minute
        position(i, state.weather)
        Object.assign(lift, state.lift)
        ;({ x, z, yaw, pitch, face, walking, zoom } = state)
      } else {
        third = before?.third ?? false
        position(i)
      }
    }
    area.hidden = $('shade').hidden = split
    compare.hidden = !split
    resize()
  }
  const plan = cartography(city)
  let audio: ReturnType<typeof ambience> | undefined
  const gallery = () => {
    resetInput()
    $('sheetTitle').textContent = '散策マップ'
    $('contents').innerHTML =
      plan(x, z, yaw) +
      directory(i) +
      '<h3>実景と比較できる地点</h3><div class="list">' +
      references
        .map(
          (s, j) =>
            '<button data-photo data-place="' +
            spots.indexOf(s) +
            '" class="' +
            (spots[i] === s ? 'current' : '') +
            '"><img alt="" src="./refs/' +
            s.ref +
            '.jpg"><b><span>' +
            String(j + 1).padStart(2, '0') +
            '</span>' +
            s.name +
            '</b></button>',
        )
        .join('') +
      '</div><p>「噴水で待ち合わせ」を選ぶと、二人が出会う少し前から見られます。劇場とカフェは公園側の自動扉から入れます。公園沿いと路地の店は外からご覧ください。</p><small>写真 © 豊島区「まち歩きアルバム 西池袋」 CC BY 4.0</small>'
    $('contents')
      .querySelectorAll<HTMLElement>('[data-place],[data-pin],[data-photo]')
      .forEach(
        (el) =>
          (el.onclick = () => {
            sheet.close()
            const j = Number(el.dataset.place ?? el.dataset.pin ?? el.dataset.photo)
            const scene = scenes.find(([key]) => key === spotKey(j))
            if (scene) return watchScene(scene[0], scene[1])
            if (rainScene(spotKey(j))) {
              automatic = false
              populated = true
              setWeather('rain')
            }
            if (spotKey(j) === 'appointment') populated = true
            if (j === meetIndex) {
              populated = true
              life.meet()
            }
            const focus = el.hasAttribute('data-photo') || spotKey(j) === 'lights'
            if (focus) {
              automatic = false
              if (['019', '020', '029'].includes(spots[j].ref)) {
                chosen = 'winter'
                changeSeason()
                avatar.dress(w.season)
              }
              setWeather(spots[j].weather)
            }
            position(j, !focus && j >= shots.length ? weather : undefined)
          }),
      )
    drawIcons()
    if (!sheet.open) sheet.showModal()
    sheet.scrollTop = 0
  }
  function hide() {
    hidden = !hidden
    area.hidden = $('shade').hidden = hidden
    if (hidden) show('タップまたは H で表示を戻す')
  }
  const scenes = [
    ['commute', 475, '朝の駅前'],
    ['commute', 1090, '夕方の駅前'],
    ['lunch', 724, '昼の待ち合わせ'],
    ['commute', 120, '深夜の駅前'],
    ['curtain', 1120, '開演20分前'],
    ['curtain', 1265, '終演5分後'],
  ] as const
  function watchScene(slug: string, minute: number) {
    sheet.close()
    automatic = false
    populated = true
    const sky = skyAt(minute, weather === 'rain')
    setWeather(sky, minute)
    if (slug === 'curtain') life.resetTheatre()
    else life.resetStation()
    position(
      spots.findIndex((_, n) => spotKey(n) === slug),
      sky,
    )
    show(
      formatMinute(minute) +
        '　' +
        (slug === 'curtain' ? '西池のワルツ　' + playbill(minute).label : spots[i].name),
    )
  }
  let following: Following | undefined
  let resume:
    | {
        minute: number
        weather: Weather
        remaining: number
        drying: number | null
        automatic: boolean
        populated: boolean
        closingIn: number
      }
    | undefined
  function watchDay(part: Chapter, rain: boolean) {
    const [, start] = chapter(part)!
    const minute =
      part === 'bus' &&
      (following?.chapter === 'late' ||
        (!following && args.get('journey') === 'bus' && w.minute === 1320))
        ? 1320
        : start
    resume ??= { minute: w.minute, weather, remaining, drying, automatic, populated, closingIn }
    sheet.close()
    resetInput()
    populated = true
    automatic = false
    setWeather(rain ? 'rain' : skyAt(minute), minute)
    const trip = life.day.begin(part, rain)
    if (part === 'bus') life.arrive()
    area.hidden = true
    avatar.root.visible = false
    $('toast').textContent = ''
    following = new Following(trip, part, rain, watchDay, (wet) => {
      setWeather(wet ? 'rain' : skyAt(w.minute), w.minute)
      updateUrl()
    })
    updateUrl()
  }
  closeDay.onclick = () => {
    if (!following || !resume) return
    following.close()
    following = undefined
    const state = resume
    resume = undefined
    setWeather(state.weather, state.minute, state.remaining)
    ;({ drying, automatic, populated, closingIn } = state)
    area.hidden = hidden
    projection()
    resetInput()
    updateUrl()
    $('how').focus({ preventScroll: true })
  }
  const help = () => {
    resetInput()
    $('sheetTitle').textContent = '池袋駅と西口公園を歩く'
    $('contents').innerHTML =
      `<button class="line" id="places"><i data-icon="map"></i>散策マップを開く</button>
 <button class="line" id="retailOpen">${retailTitle}　→</button>
 <button class="line" id="copyPlace"><i data-icon="link"></i>この場所のリンクをコピー</button>
 <p id="placeStatus" role="status" hidden></p>
 <input id="placeURL" aria-label="この場所のリンク" type="text" readonly hidden>
 <section class="climate" id="walkDiagnostics" data-recovery="${checkpoint?.reason ?? 'none'}">
  <h3>描画と散策の再開</h3>
  <p>${recoveryStatus}<br>v${__GAME_VERSION__}　WebGL 2　${reduced ? '軽量' : '標準'}起動　解像度 ${Math.round(quality * 100)}%<br>
  描画 ${canvas.width}×${canvas.height} px　テクスチャ ${renderer.info.memory.textures} 枚<br>
  ${recovery.available ? '散策位置はこのタブだけに保存し、5分以内の記録から再開します。' : 'このタブでは位置を一時保存できません。'}</p>
 </section>
 <button class="line" id="align"><i data-icon="reset"></i>この地点の構図に戻す</button>
 <button class="line" id="hide"><i data-icon="screen"></i>画面の表示を隠す</button>
 <p>${mobile ? '左のスティックで歩き、スワイプした方向を見ます。足あとのボタンで走りに切り替えます。' : 'W A S D・矢印キーで移動、Shift で走ります。ドラッグした方向を見て、ホイールでズーム、V で視点を切り替えます。'}<br>「実景と比較」で写真と同じ構図に戻り、境界線を動かして見比べられます。</p>
 ${dailyMenu}
 ${meter.menu}
 <section class="climate">
  <h3>駅と劇場の一日</h3>
  <p>同じ場所で時間帯を見比べられます。劇場の「西池のワルツ」はゲーム内の公演です。</p>
  <div class="clockSettings dayScenes">${scenes.map(([, minute, title], index) => '<button data-scene="' + index + '">' + formatMinute(minute) + '　' + title + '</button>').join('')}</div>
 </section>
 <section class="climate">
  <h3>散歩の設定</h3>
  <label>街の時刻<input type="time" id="gameTime" value="${formatMinute(w.minute)}"></label>
  <p id="schedule">噴水　${fountainLabel(date, w.minute)}</p>
  <div class="clockSettings">
   <button id="applyTime">時刻を決定</button>
   <button id="jetTest">春の噴水を見る</button>
  </div>
  <div class="clockSettings">
   <button id="morning" aria-pressed="${!automatic && weather === 'morning'}">朝の光</button>
   <button id="cycle" aria-pressed="${automatic}">${automatic ? '今の時間で止める' : '時間と天気を動かす'}</button>
  </div>
  <p>自動で約3分の一日。時刻や天気を選ぶと固定します。劇場は9時、カフェは7時に開き、どちらも22時に閉まります。噴水は通常8〜20時の毎時00・20・40分から約11分間です。</p>
  <h4>同じ時刻で路面を見比べる</h4>
  <div class="clockSettings surfaceSettings">
   <button id="groundDry" aria-pressed="${!automatic && weather !== 'rain' && !remaining}">乾いた道</button>
   <button id="groundRain" aria-pressed="${!automatic && weather === 'rain'}">雨</button>
   <button id="groundDamp" aria-pressed="${!automatic && !!remaining}">雨上がり</button>
  </div>
  <button class="line" id="drying"><i data-icon="after"></i>雨がやんでから乾くまで　45秒</button>
  <label>季節<select id="season">${(['local', ...seasons] as const).map((k) => `<option value="${k}" ${chosen === k ? 'selected' : ''}>${japanese[k]}${k === 'local' ? '（' + japanese[current] + '）' : ''}</option>`).join('')}</select></label>
 </section>
 <section class="climate">
  <h3>開店と店じまい</h3>
  <p>珈琲 栞の店先で、出勤と店じまいを見られます。店員を目で追うと、通りを歩いて帰る様子も見られます。</p>
  <div class="clockSettings"><button id="openDemo">9時の開店</button><button id="closeDemo">21時の閉店</button></div>
  <p>22時に館内や店内にいる人が出口へ向かいます。どちらも閉まる少し前から始まります。</p>
  <div class="clockSettings"><button id="cafeExit">カフェの閉店</button><button id="hallExit">劇場の閉館</button></div>
 </section>
 <button class="line" id="audio"  aria-pressed="${!!audio?.on}">環境音・足音　${audio?.on ? 'オン　／　消す' : 'オフ　／　鳴らす'}</button>
 <button class="line" id="population">歩行者と店員　${populated ? '表示中　／　隠す' : '非表示　／　表示する'}</button>
 <section class="climate">
  <h3>橙のリュックの人</h3>
  <p>待ち合わせからカフェ、帰り道まで歩いて追えます。雨の日はどこで待つでしょう。</p>
  <div class="clockSettings"><button id="visitDry">晴れの昼</button><button id="visitWet">雨の夜</button></div>
 </section>
 <section class="climate">
  <h3>仕事帰りの寄り道</h3>
  <p>駅前で落ち合う2人を追って、ゲームセンターの左の列へ。どの景品を狙うでしょう。</p>
  <div class="clockSettings"><button id="gameDusk">夕方の店先</button><button id="gameRain">雨の夜</button></div>
 </section>
 <section class="climate">
  <h3>グローバルリングカフェの店内比較</h3>
  <p>「通常版」は街を散策するときのカフェです。「旧版」（v1.6.1）と同じ位置で切り替えて、量り売りや瓶の並びを比べられます。左右の矢印で次の場所へ。「戻す」で選んだ視点に、「終了」で通常の散策に戻ります。店内は7時から22時まで。</p>
  <div class="clockSettings"><button data-cafe="serve">注文台</button><button data-cafe="coldcase">ケース</button><button data-cafe="seats">窓際の席</button></div>
 </section>
 <section class="climate">
  <h3>3店舗の新旧比較</h3>
  <p>店舗全体をBlenderで作る前の「旧版」から、制作工程を順に見られます。カフェの「仕上げ」が店内比較の「旧版」（v1.6.1）です。</p>
  <p>「旧版」は従来の店、「新形状」はBlender版を均一な照明で、「仕上げ」は素材と店内照明を加えた状態で表示します。下の左右ボタンで店を、上の一覧で撮影地点を選べます。画質ボタンは、その場で解像度を100%と68%に変更します。メニューの「街の描画を計測」で選択中の店と表示の数値を確認できます。西口やは架空の店です。</p>
  <div class="clockSettings"><button data-atelier="terrace">カフェ</button><button data-atelier="medfront">マツキヨ</button><button data-atelier="izakaya-1">西口や</button></div>
 </section>
 <section class="climate">
  <h3>OWNDAYS 池袋西口店</h3>
  <p>比較地点へ移動後、画面の「旧版」「試作」か B キーで店頭を切り替えます。店内は窓越しの再現で、配置は推定です。</p>
  <div class="clockSettings"><button id="seeCorner">横断口へ</button><button id="seeFrames">窓際へ</button></div>
  <button id="toggleFrames" class="line">${optician.original ? '旧版 → Blender試作を表示' : optician.status === 'fallback' ? '読込失敗・旧版を表示中 → 試作を再読込' : optician.status === 'loading' ? '試作を読込中 → 旧版に固定' : 'Blender試作 → 旧版を表示'}</button>
 </section>
 <section class="climate">
  <h3>東の路地　店先の比較</h3>
  <p>古書店・パン屋・酒店を同じ位置から見比べられます。3店とも開いているのは11時から19時前です。</p>
  <div class="clockSettings">
    <button id="tryShops">店の前へ</button>
    <button id="detail" aria-pressed="${w.detailedShops}">${w.detailedShops ? '立体 → 平面にする' : '平面 → 立体にする'}</button>
  </div>
  <p>直前の描画　${renderer.info.render.triangles.toLocaleString('ja-JP')} 三角形 ／ ${renderer.info.render.calls} 回</p>
 </section>
 <button id="quality" class="line">画質　${quality === 1 ? '標準　／　軽量にする' : '軽量　／　標準に戻す'}</button>
 <p>西口公園と池袋駅西口（中央）を歩く散策版です。中央階段を上がり、黄色い案内板を抜けると屋外広場です。右手の花壇を回り、平屋根の階段から地下1階へ下りると、短い通路の奥にエレベーターがあります。中に入って行き先をタップするか、Eキーを押すと乗れます。カフェは7時から22時、隣のびゅうプラザは9時から19時まで入れます。寸法や内装には推定が含まれます。資料写真は2021〜2022年の風景です。<br><a href="./credits.html" target="_blank" rel="noopener">地図・写真の出典と再現範囲 ↗</a></p>
 <p>タクシー乗り場を挟む階段は、北側が「池袋西口 地下駐車場」、南の公園側が「池袋駅」の地下通路入口です。どちらも階段下で折り返します。地下でのつながりは確認中です。</p>
 <p>駅から広場に出て左手の第一西池ビルでは、10時から24時までゲームセンターの1階を歩けます。夕方には仕事帰りの2人が立ち寄ります。内装と人物は創作です。</p>
 <small>Wonder of the Ikebukuro　v${__GAME_VERSION__}</small>`
    for (const [index, [slug, minute]] of scenes.entries()) {
      document.querySelector<HTMLButtonElement>('[data-scene="' + index + '"]')!.onclick = () =>
        watchScene(slug, minute)
    }
    document.querySelectorAll<HTMLButtonElement>('[data-trip]').forEach((b) => {
      b.onclick = () => {
        const part = b.dataset.trip
        if (part === 'rain') watchDay('meet', true)
        else watchDay(chapter(part ?? null)![0], weather === 'rain')
      }
    })
    $('retailOpen').onclick = () => {
      $('sheetTitle').textContent = retailTitle
      const panel = $('contents')
      panel.innerHTML = retailMenu(
        retail,
        !trading('game', w.minute),
        !trading('cafe', w.minute),
        !trading('desk', w.minute),
      )
      for (const b of panel.querySelectorAll<HTMLButtonElement>('[data-area]')) {
        b.onclick = () => {
          const section = $('shop-' + b.dataset.area)
          section.scrollIntoView({ block: 'start' })
          section.querySelector('button')?.focus({ preventScroll: true })
        }
      }
      // Both ways into the street tour need an ordinary, shareable stop.
      // Comparison-only cameras (e.g. serve) keep their shop and distance.
      function tour(stop: RetailView) {
        const destination = tourStop(stop)
        if (!destination) return
        if (studying) endStudy()
        visitShop(destination)
      }
      for (const b of panel.querySelectorAll<HTMLButtonElement>('[data-retail]'))
        b.onclick = () => tour(retailStop(b.dataset.retail)!)
      $('tourDusk').onclick = () => {
        automatic = false
        setWeather('dusk', 1054)
        tour(afterClosedDoor ?? retail ?? retailViews[0])
      }
      sheet.scrollTop = 0
      $('tourDusk').focus({ preventScroll: true })
    }
    $('copyPlace').onclick = async () => {
      const status = $('placeStatus')
      const field = $<HTMLInputElement>('placeURL')
      status.hidden = false
      field.hidden = true
      if (lift.basement || lift.transport || lift.canRide(x, z)) {
        status.textContent = 'エレベーターで地上に戻り、外でコピーしてください。'
        return
      }
      const href = placeLink(location.href, {
        aspect: cam.aspect,
        spot: spotKey(i),
        sky: weather,
        water: remaining,
        season: w.season,
        minute: w.minute,
        people: populated,
        third,
        detail: w.detailedShops,
        oldOptician: optician.original,
        shopView: storefront,
        retail: retail?.id,
        atelier: studying ? studies.mode : undefined,
        lite: reduced,
        lowResolution: quality !== 1,
        pose: aerial || split ? undefined : { x, z, yaw, pitch, fov: cam.fov },
      })
      try {
        await navigator.clipboard.writeText(href)
        status.textContent =
          aerial || split
            ? 'この散策地点のリンクをコピーしました。'
            : '立ち位置と向き、時刻、季節、天気を含むリンクをコピーしました。'
      } catch {
        status.textContent = 'リンクを選択してコピーしてください。'
        field.value = href
        field.hidden = false
        field.focus()
        field.select()
      }
    }
    const clock = $<HTMLInputElement>('gameTime')
    for (const sky of ['dusk', 'rain'] as const) {
      $(sky === 'dusk' ? 'gameDusk' : 'gameRain').onclick = () => {
        sheet.close()
        automatic = false
        populated = true
        setWeather(sky)
        life.afterWork()
        position(
          spots.findIndex((_, n) => spotKey(n) === 'games'),
          sky,
        )
      }
    }
    for (const sky of ['day', 'rain'] as const) {
      $(sky === 'day' ? 'visitDry' : 'visitWet').onclick = () => {
        sheet.close()
        populated = true
        automatic = false
        setWeather(sky)
        position(
          spots.findIndex((_, n) => spotKey(n) === 'appointment'),
          sky,
        )
      }
    }
    clock.oninput = () => {
      const m = readMinute(clock.value)
      $('schedule').textContent =
        m === null ? '時刻を指定してください' : '噴水　' + fountainLabel(date, m)
    }
    $('applyTime').onclick = () => {
      const m = readMinute(clock.value)
      if (m === null) return
      automatic = false
      setWeather(weather === 'rain' ? 'rain' : skyAt(m), m, remaining)
      sheet.close()
      updateUrl()
      show(formatMinute(m) + '　噴水 ' + fountainLabel(date, m))
    }
    for (const id of ['groundDry', 'groundRain', 'groundDamp', 'drying']) {
      $(id).onclick = () => {
        const m = readMinute(clock.value)
        if (m === null) return
        automatic = false
        const water = id === 'drying' ? 1 : id === 'groundDamp' ? damp : 0
        setWeather(id === 'groundRain' ? 'rain' : skyAt(m), m, water)
        if (id === 'drying') drying = 0
        sheet.close()
        updateUrl()
        show(formatMinute(m) + '　' + (id === 'drying' ? '雨がやみました' : $(id).textContent))
      }
    }
    $('jetTest').onclick = () => {
      automatic = false
      chosen = 'spring'
      changeSeason()
      avatar.dress(w.season)
      setWeather('night')
      sheet.close()
      position(1, 'night')
      show('5月　19時44分　噴水の運転中')
    }
    $('openDemo').onclick = () => replayStore(true)
    $('closeDemo').onclick = () => replayStore(false)
    $('cafeExit').onclick = () => replayClosing(true)
    $('hallExit').onclick = () => replayClosing(false)

    $('places').onclick = gallery
    $('align').onclick = () => {
      resetView()
      sheet.close()
    }
    $('hide').onclick = () => {
      sheet.close()
      hide()
    }
    $('cycle').onclick = () => {
      automatic = !automatic
      elapsed = 0
      origin = weather
      setWeather(weather, automatic ? preset[weather] : w.minute, automatic ? 0 : remaining)
      sheet.close()
      updateUrl()
      show(automatic ? '時間と天気が変わります' : '光と天気を固定しました')
    }
    $('morning').onclick = () => {
      automatic = false
      setWeather('morning')
      sheet.close()
      updateUrl()
      show('朝の光')
    }
    $('season').onchange = (e) => {
      chosen = seasonChoice((e.target as HTMLSelectElement).value)
      changeSeason()
      avatar.dress(w.season)
      updateUrl()
      sheet.close()
      show(japanese[chosen === 'local' ? current : chosen])
    }
    $('audio').onclick = async () => {
      sheet.close()
      try {
        audio ??= ambience()
        const active = await audio.toggle()
        show(active ? '環境音をオンにしました' : '環境音をオフにしました')
      } catch {
        show('このブラウザでは音を再生できません')
      }
    }
    $('population').onclick = () => {
      populated = !populated
      sheet.close()
      updateUrl()
    }
    $('tryShops').onclick = () => {
      automatic = false
      setWeather('day', 15 * 60)
      sheet.close()
      position(
        spots.findIndex((_, n) => spotKey(n) === 'books'),
        'day',
      )
    }
    $('seeCorner').onclick = () => visitOptician('corner')
    $('seeFrames').onclick = () => visitOptician('close')
    $('toggleFrames').onclick = () => {
      sheet.close()
      toggleOptician()
    }
    $('detail').onclick = () => {
      w.detailedShops = !w.detailedShops
      updateUrl()
      sheet.close()
      show('路地の3店　' + (w.detailedShops ? '立体' : '平面'))
    }
    meter.bind(() => {
      sheet.close()
      shopTitle()
      updateUrl()
    })
    $('quality').onclick = toggleQuality
    for (const button of sheet.querySelectorAll<HTMLButtonElement>('[data-cafe]')) {
      button.onclick = () => {
        resumeStudy('pair')
        visitShop(studyPoint(button.dataset.cafe, studies.mode)!.stop)
      }
    }
    for (const button of sheet.querySelectorAll<HTMLButtonElement>('[data-atelier]')) {
      button.onclick = () => {
        resumeStudy('trio')
        visitShop(studyPoint(button.dataset.atelier)!.stop)
      }
    }
    drawIcons()
    sheet.showModal()
    sheet.scrollTop = 0
  }
  $('how').onclick = help
  $('gallery').onclick = gallery
  $('close').onclick = () => sheet.close()
  sheet.onclick = (e) => {
    if (e.target === sheet) {
      const a = sheet.getBoundingClientRect()
      if (e.clientX < a.left || e.clientX > a.right || e.clientY < a.top || e.clientY > a.bottom)
        sheet.close()
    }
  }
  function moveStop(direction: 1 | -1) {
    if (atelier.point && !split) return atelier.move(direction)
    if (retail && !split) return visitShop(otherShop(afterClosedDoor ?? retail, direction))
    if (split) {
      const ref =
        references[(references.indexOf(spots[i]) + direction + references.length) % references.length]
      position(spots.indexOf(ref))
      return
    }
    const next = adjacent(i, direction)
    if (spotKey(next) === 'lights') {
      automatic = false
      chosen = 'winter'
      changeSeason()
      avatar.dress(w.season)
      setWeather('night')
    }
    position(next, i > shots.length ? weather : undefined)
  }
  $('prev').onclick = $('backShot').onclick = () => moveStop(-1)
  $('next').onclick = $('nextShot').onclick = () => moveStop(1)
  $('compare').onclick = $('back').onclick = toggleComparison
  $('view').onclick = () => {
    third = !third
    view()
    if (!third) projection()
    updateUrl()
    show(third ? '三人称視点' : '一人称視点')
  }
  $('expand').hidden = !document.fullscreenEnabled
  $('expand').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await $('game').requestFullscreen()
    } catch {
      show('全画面に切り替えられません')
    }
  }
  document.onfullscreenchange = () => {
    const b = $('expand')
    b.dataset.icon = document.fullscreenElement ? 'shrink' : 'expand'
    b.title = document.fullscreenElement ? '全画面を終了' : '全画面'
    drawIcons()
    resize()
  }
  const joy = $('joystick')
  const stickMove = (e: PointerEvent) => {
    const b = joy.getBoundingClientRect(),
      scale = b.width * 0.34
    const a = (e.clientX - b.x - b.width / 2) / scale,
      c = (e.clientY - b.y - b.height / 2) / scale,
      h = Math.max(1, Math.hypot(a, c))
    sx = a / h
    sz = -c / h
    ;(joy.firstElementChild as HTMLElement).style.transform =
      'translate(' + sx * scale + 'px,' + -sz * scale + 'px)'
  }
  joy.onpointerdown = (e) => {
    if (stick < 0) {
      stick = e.pointerId
      joy.setPointerCapture(stick)
      stickMove(e)
    }
  }
  joy.onpointermove = (e) => {
    if (stick === e.pointerId) stickMove(e)
  }
  joy.onlostpointercapture = (e) => {
    if (e.pointerId === stick) {
      stick = -1
      sx = sz = 0
      joy.firstElementChild!.removeAttribute('style')
    }
  }
  $('dash').onclick = () => {
    dash = !dash
    $('dash').setAttribute('aria-pressed', String(dash))
    show(dash ? '走る' : '歩く')
  }
  canvas.onpointerdown = (e) => {
    if (trial?.guided) return
    if (hidden) {
      hide()
      return
    }
    if (drag < 0) {
      drag = e.pointerId
      px = e.clientX
      py = e.clientY
      canvas.setPointerCapture(drag)
    }
  }
  canvas.onpointermove = (e) => {
    if (e.pointerId !== drag) return
    // Same direction and base touch response as TOKYO SHIFT. Reduce travel when zoomed in.
    const gain = Math.min(1, cam.fov / 60)
    if (following) {
      following.orbit -= (e.clientX - px) * 0.006
      following.pitch = clamp(following.pitch + (e.clientY - py) * 0.0015, -0.27, 0.39)
      px = e.clientX
      py = e.clientY
      return
    }
    turnInCar = undefined
    yaw += (e.clientX - px) * 0.0055 * gain
    pitch = clamp(pitch - (e.clientY - py) * 0.0034 * gain, -1.17, 1.39)
    px = e.clientX
    py = e.clientY
  }
  canvas.onlostpointercapture = (e) => {
    if (e.pointerId === drag) drag = -1
  }
  canvas.onwheel = (e) => {
    if (trial?.guided) return
    e.preventDefault()
    if (following) {
      following.zoom = clamp(following.zoom + e.deltaY * 0.04, -16, 19)
      return
    }
    zoom = clamp(zoom + e.deltaY * 0.04, -36, 46)
    projection()
  }
  window.onkeydown = (e) => {
    if (trial) {
      if (e.code === 'Escape' && !e.repeat && !document.getElementById('cwBand')?.hidden)
        controls?.pause()
      if (!trial.running) return
      if (trial.guided || !/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code))
        return
    }
    if (e.target instanceof HTMLSelectElement || sheet.open || e.altKey || e.ctrlKey || e.metaKey) return
    if (following) {
      if (e.key === 'Escape') closeDay.click()
      return
    }
    const c = e.code
    if (e.key === 'Escape' && (split || hidden)) {
      if (split) toggleComparison()
      else hide()
      return
    }
    if (split) return
    if (/^Arrow/.test(c)) e.preventDefault()
    if (!e.repeat) {
      if (c === 'KeyE') takeLift()
      if (c === 'KeyH') hide()
      if (c === 'KeyV') $('view').click()
      if (c === 'KeyR') resetView()
      if (c === 'KeyC' && !hidden) toggleComparison()
      if (
        c === 'KeyB' &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLElement && e.target.isContentEditable)
      )
        toggleOptician()
      if (c === 'KeyM' && !hidden) gallery()
    }
    keys.add(c)
  }
  window.onkeyup = (e) => keys.delete(e.code)
  window.onblur = resetInput
  window.onresize = () => {
    meter.reset()
    resize()
    if (trial) trial.dirty = true
  }
  // Face the door on arrival. Touching the view leaves control with the player.
  let turnInCar: { start: number; angle: number; pitch: number; time: number } | undefined
  function takeLift() {
    if (!lift.canRide(x, z)) return
    lift.ride(x, z)
    const diff = -gateYaw - (lift.basement ? Math.PI : Math.PI / 2) - yaw
    turnInCar = { start: yaw, angle: Math.atan2(Math.sin(diff), Math.cos(diff)), pitch, time: 0 }
    liftButton.hidden = true
    resetInput()
    speed = side = power = running = 0
    show(lift.basement ? '地上へ上がります' : '地下1階へ下ります')
  }
  liftButton.onclick = takeLift
  function simulate(dt: number) {
    const waiting = lift.moving
    const insideLift = lift.transport
    lift.update(x, z, dt)
    // Settle in the middle of the car so either perpendicular exit stays accessible.
    if (insideLift) {
      const [cx, cz] = stationAt(booth.u, booth.d)
      const a = 1 - Math.exp(-dt * 2.25)
      x += (cx - x) * a
      z += (cz - z) * a
    }
    if (turnInCar && insideLift) {
      const t = clamp(((turnInCar.time += dt) - 0.64) / 2.83, 0, 1)
      const f = t * t * (3 - 2 * t)
      yaw = face = turnInCar.start + turnInCar.angle * f
      pitch = turnInCar.pitch * (1 - f)
      if (t === 1 || !lift.transport) turnInCar = undefined
    }
    if (lift.transport) return
    if (!waiting && lift.moving) show('エレベーターを呼びました')
    if (insideLift)
      show(lift.basement ? '地下1階です。扉の先は広場への階段です' : '地上です。扉の先は西口広場です')
    const ready = lift.canRide(x, z)
    if (liftButton.hidden === ready) {
      liftButton.hidden = !ready
      if (ready)
        liftButton.textContent = (lift.basement ? '地上へ' : '地下1階へ') + (mobile ? '' : '　E')
    }
    const input = (p: string, q: string) => Number(keys.has(p) || keys.has(q))
    const forward = sz + input('KeyW', 'ArrowUp') - input('KeyS', 'ArrowDown')
    const right = sx + input('KeyD', 'ArrowRight') - input('KeyA', 'ArrowLeft')
    const len = Math.hypot(forward, right)
    // The overview is a camera on a fixed sidewalk point. First movement
    // lowers the camera there, without walking the player into a live lane.
    if (aerial > 0) {
      if (len > 0.05) walking = true
      if (walking) aerial = Math.max(0, aerial - dt / 1.45)
      if (aerial > 0) return
    }
    const [u, d] = inPorch(x, z) ? localEntry(x, z) : [0, 10]
    const descending = d < stair.lip + 0.55 && d > foot - 0.55 && u > stair.left && u < stair.right
    const inLane = u > belt.left && u < belt.right
    riding = inLane && d > foot - 0.26 && d < (riding ? stair.lip + 1.1 : stair.lip - 0.09)
    const pace =
      descending || squareStair(x, z) || arcadeStair(x, z) !== undefined
        ? 1.46
        : dash || keys.has('ShiftLeft') || keys.has('ShiftRight')
          ? 4.9
          : 2.25
    const factor = pace / Math.max(1, len),
      a = 1 - Math.exp(-dt * (len > 0.05 ? 10 : 15))
    speed += (forward * factor - speed) * a
    side += (right * factor - side) * a
    const dx = (speed * Math.sin(yaw) + side * Math.cos(yaw)) * dt,
      dz = (-speed * Math.cos(yaw) + side * Math.sin(yaw)) * dt
    // The up escalator only boards at B1. Leave it at the top without
    // having to press forward. Holding back cannot drive it down.
    const along = dx * Math.sin(gateYaw) + dz * Math.cos(gateYaw)
    const climb = Math.max(belt.speed * dt, along)
    const stop = inLane && !riding && d > stair.lip - 0.1 ? Math.min(0, d + along - stair.lip - 0.08) : 0
    const [nx, nz] = riding
      ? w.move(x, z, Math.sin(gateYaw) * climb, Math.cos(gateYaw) * climb)
      : lift.move(w, x, z, dx - stop * Math.sin(gateYaw), dz - stop * Math.cos(gateYaw))
    if (
      !lift.basement &&
      !squareStair(nx, nz) &&
      (life.blocks(x, z, nx, nz) || (populated && life.visitor.inWay(x, z, nx, nz)))
    ) {
      speed = side = power = 0
      return
    }
    const locked = closedEntry(w.minute, x, z, nx, nz)
    const opening = shutterBlocks(w.gameShutter, x, z, nx, nz)
    if (locked || opening) {
      if (tick - edgeTime > 4) {
        edgeTime = tick
        show(locked ? closedText[locked] : 'シャッターが開くまで少しお待ちください')
      }
      speed = side = power = 0
      return
    }
    const step = Math.hypot(nx - x, nz - z)
    if (len > 0.05 && !walking) {
      walking = true
      zoom = 0
    }
    if (len > 0.3 && edgeDistance(nx, nz) < 0.11 && tick - edgeTime > 4) {
      edgeTime = tick
      show(
        floorHeight(nx, nz, w.pavedCafe) < -4
          ? 'ここまでが西口の散策範囲です。階段か上りエスカレーターで広場へ戻れます。'
          : '散策エリアの端です',
      )
    }
    if (step > 0.0001) {
      const angle = Math.atan2(nx - x, z - nz) - face
      face += Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-dt * 14))
    }
    x = nx
    z = nz
    const v = Math.max(0, step / Math.max(dt, 0.001) - (riding ? belt.speed : 0))
    power += (Math.min(1, v / 1.8) - power) * (1 - Math.exp(-dt * 15))
    running += (clamp((v - 2.4) / 2.45, 0, 1) - running) * (1 - Math.exp(-dt * 10))
    phase +=
      v *
      dt *
      (4.1 +
        10.6 * (squareStair(x, z) || arcadeStair(x, z) !== undefined ? 0.6 : stairGrade(x, z)) -
        1.56 * running)
  }
  const overviewShift = overlook.eye.map((v, j) => v - overlook.foot[j])
  function camera(dt: number) {
    const flight = squareStair(x, z)
    const arcade = arcadeStair(x, z)
    const floor = elevation(x, z) + floorAt(x, z)
    w.walker.set(x, floor, z)
    let reach = 0
    if (third) {
      const dirX = -Math.sin(yaw),
        dirZ = Math.cos(yaw)
      const indoor =
        inPorch(x, z) ||
        insideGame(x, z) ||
        lift.basement ||
        !!flight ||
        arcade !== undefined ||
        lift.transport ||
        lift.canRide(x, z)
      let target = indoor ? 2.8 : 3.8
      for (let d = 0.16; d <= target + 0.07; d += 0.12) {
        const ax = x + dirX * d,
          az = z + dirZ * d
        const height = indoor ? floorAt(ax, az) - floorAt(x, z) : 0
        // Stay under the sloping soffit when looking uphill, and above
        // the stair nosings when the camera trails a descending player.
        const h = 1.61 + d * (0.143 - 0.29 * Math.sin(pitch)) - height
        if (!lift.clear(w, ax, az, 0.16) || (indoor && (h > 2.19 || h < 0.88))) {
          target = d - 0.14
          break
        }
      }
      arm = Math.min(target, arm + (target - arm) * (1 - Math.exp(-dt * 8)))
      reach = arm * Math.cos(clamp(pitch, -1, 1))
    }
    avatar.root.visible = third && reach > 1
    if (avatar.root.visible) {
      avatar.root.position.set(x, floor, z)
      avatar.root.rotation.y = -face
      const grade = flight
        ? 0.6
        : arcade !== undefined && arcade >= 0 && arcade < arcadeRun
          ? arcadeDepth / arcadeRun
          : stairGrade(x, z)
      avatar.pose(
        phase,
        power,
        running,
        tick,
        0,
        weather === 'rain' && !lift.basement,
        0,
        1,
        1,
        grade,
        grade *
          (flight
            ? flight.f.direction * Math.sin(face + gateYaw)
            : arcade !== undefined
              ? Math.sin(face + arcadeYaw)
              : Math.cos(-face - gateYaw)),
      )
    }
    const high = aerial * aerial * (3 - 2 * aerial)
    const shift = spots[i].offset ?? overviewShift
    cam.position.set(
      x - Math.sin(yaw) * reach * (1 - high) + high * shift[0],
      floor +
        high * (spots[i].overlook ?? 0) +
        (1 - high) * Math.max(0.45, (split ? 1.56 : 1.61) + reach * (0.143 - 0.29 * Math.sin(pitch))),
      z + Math.cos(yaw) * reach * (1 - high) + high * shift[1],
    )
    // A level gaze follows the slope as the stairs enter view. Deliberate
    // upward or downward swipes and fixed photo angles take precedence.
    let tilt = 0
    if (walking && !split && inPorch(x, z)) {
      const [u, d] = localEntry(x, z)
      const path = clamp((u + 2) * 1.4, 0, 1) * clamp((7.2 - u) * 1.4, 0, 1)
      const slope = clamp((stair.lip + 3 - d) / 3, 0, 1) * clamp((d - foot + 2) / 3, 0, 1)
      tilt = -0.38 * path * slope * Math.cos(gateYaw + yaw) * clamp((0.36 - Math.abs(pitch)) / 0.2, 0, 1)
    }
    if (walking && !split && flight) {
      const t = clamp((flight.along + 0.48) / 1.7, 0, 1) * clamp((7.5 - flight.along) / 1.5, 0, 1)
      tilt =
        -0.46 *
        t *
        flight.f.direction *
        Math.sin(gateYaw + yaw) *
        clamp((0.38 - Math.abs(pitch)) / 0.23, 0, 1)
    }
    if (walking && !split && arcade !== undefined) {
      const slope = clamp((arcade + 0.54) / 1.6, 0, 1) * clamp((arcadeRun + 1 - arcade) / 1.2, 0, 1)
      tilt = -0.41 * Math.sin(arcadeYaw + yaw) * slope * clamp((0.48 - Math.abs(pitch)) / 0.26, 0, 1)
    }
    cam.rotation.set(pitch + tilt - (0.285 * reach * (1 - high)) / 3.8, -yaw, 0, 'YXZ')
    if ((walking || (third && !aerial)) && !split)
      cam.fov +=
        (clamp((trial ? walkLens(cam.aspect) : cam.aspect < 0.85 ? 77 : 64) + zoom, 16, 98) - cam.fov) *
        (1 - Math.exp(-dt * 8))
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  let pause = false,
    first = true
  const opening = study ? scene.getObjectByName('closed/cafe') : undefined
  function place(mark: Mark) {
    if (!trading('cafe', w.minute) && ['inside', 'bar', 'window', 'exchange'].includes(mark))
      return false
    const p = walkView(mark)
    if (life.visitor.inWay(x, z, p.x, p.z) || !w.clear(p.x, p.z, 0.31)) return false
    x = p.x
    z = p.z
    yaw = face = p.yaw
    pitch = p.pitch
    speed = side = power = running = zoom = aerial = 0
    walking = true
    cam.fov = walkLens(cam.aspect)
    camera(0)
    resetInput()
    return true
  }
  function advance(dt: number) {
    const point = dt ? trial?.advance(life.visitor) : undefined
    if (point) {
      const ds = Math.hypot(point.x - x, point.z - z)
      x = point.x
      z = point.z
      yaw = face = point.yaw
      pitch = point.pitch
      power += (Math.min(1, ds / (dt * 1.8)) - power) * (1 - Math.exp(-dt * 15))
      phase += ds * 4.1
    } else if (following) {
      const m = following.time(w.minute, dt)
      if (m !== undefined) setWeather(following.rain ? 'rain' : skyAt(m), m)
    } else if (dt && !sheet.open && !split) {
      simulate(dt)
      if (automatic) advanceTime(dt)
      else if (drying !== null) {
        drying += dt
        remaining = waterLeft(drying)
        if (drying >= dryingSeconds || remaining <= 0.002) {
          remaining = 0
          drying = null
          markWeather()
          updateUrl()
        }
        mood(0, remaining)
      } else if (closingIn > 0 && (closingIn -= dt) <= 0) {
        setWeather('night', 1320)
        updateUrl()
        show('22:00　閉館・閉店の時間です')
      }
    }
    const pump = fountainAt(date, w.minute)
    const change = first ? 1 : dt * 0.84
    w.flow += clamp(Number(pump.active) - w.flow, -change, change)
    w.flood += clamp(Number(pump.summer) - w.flood, -change * 0.55, change * 0.55)
    if (first) w.flood = Number(pump.summer)
    first = false
    w.business.step(w.minute, sheet.open || split ? 0 : dt)
    tick += dt
    studies.prepareFloor(dt)
    if (following) following.camera(cam, w, dt)
    else camera(dt)
    life.update(
      sheet.open || split ? 0 : dt,
      x,
      z,
      populated && !split,
      skyAt(w.minute, weather === 'rain'),
      split,
      !!following,
    )
    w.detail.update(cam.position.x, cam.position.z)
    w.frame(tick, dt)
    if (studies.shadowsChanged()) {
      renderer.shadowMap.needsUpdate = true
      if (studying && meter.enabled) meter.reset()
    }
    if (storefront || !shopCompare.hidden) refreshShopControls()
    if (studying) atelier.refresh()
    const aperture = opening?.userData.aperture ?? 0
    const placed = life.service?.placed ?? false
    if (dt) trial?.log(life.visitor.stage(), life.visitor.yielding(), aperture, placed, power)
    if (dt)
      audio?.update(
        w.walker.x,
        w.walker.z,
        following ? -cam.rotation.y : yaw,
        phase,
        following ? 0 : power,
        w.precipitation,
        sheet.open || split,
        w.flow,
        w.residents,
        trial
          ? {
              time: trial.seconds,
              active: trial.rig.service,
              aperture,
              wet: w.wetness,
              placed,
              order: life.visitor.stage() === 'order' ? life.visitor.serving() : undefined,
            }
          : undefined,
      )
  }
  function checkpointWalk(reason: WalkReason) {
    if (
      study ||
      studying ||
      split ||
      following ||
      automatic ||
      aerial ||
      closingIn > 0 ||
      (replaying && !walking)
    ) {
      recovery.clear()
      return
    }
    if (lift.basement || lift.transport || !lift.clear(w, x, z)) return recovery.save(undefined, reason)
    recovery.save(
      {
        x,
        z,
        yaw,
        pitch,
        fov: cam.fov,
        sky: weather,
        water: remaining,
        at: w.minute,
        chosen,
        third,
        walking,
        lite: reduced,
        lowResolution: quality !== 1,
      },
      reason,
    )
  }
  function loop(now: number) {
    if (pause) return
    const start = trial?.profile ? performance.now() : 0
    if (trial) {
      const n = trial.frames(now)
      if (!n && !trial.dirty) {
        requestAnimationFrame(loop)
        return
      }
      trial.dirty = false
      if (!n) advance(0)
      for (let j = 0; j < n && !trial.ended; j++) advance(walkStep)
    } else {
      advance(clamp((now - then) * 0.001, 0.001, 0.07))
      then = now
    }
    trial?.beforeDraw(renderer, start)
    renderer.info.reset()
    mirror(renderer, cam, tick)
    renderer.render(scene, cam)
    trial?.draw(now, renderer)
    controls?.update()
    const report =
      meter.enabled && atelier.point
        ? atelier.report +
          '　' +
          formatMinute(w.minute) +
          (weather === 'rain' ? ' 雨' : '') +
          '　解像度 ' +
          Math.round(quality * 100) +
          '%'
        : ''
    meter.update(now, sheet.open || split, report)
    if (!trial && !leaving && now >= nextSave) {
      nextSave = now + 2000
      checkpointWalk('interrupted')
    }
    requestAnimationFrame(loop)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !pause && !leaving) {
      resetInput()
      checkpointWalk('interrupted')
    }
  })
  window.addEventListener('pagehide', () => {
    // WebKit may dispatch visibilitychange after pagehide.
    leaving = true
    if (!pause) checkpointWalk('reload')
  })
  window.addEventListener('pageshow', () => {
    leaving = false
    nextSave = 0
  })
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    if (pause) return
    pause = true
    checkpointWalk('context')
    resetInput()
    audio?.silence()
    sheet.close()
    const autoReload = recovery.autoReload
    if (autoReload)
      canvas.addEventListener('webglcontextrestored', () => location.reload(), { once: true })
    const status = $('status')
    const notice = document.createElement('strong')
    notice.textContent = 'WebGL の描画が中断されました'
    const hint = document.createElement('p')
    hint.textContent = autoReload
      ? '復旧を待っています。画面が戻らない場合は再読み込みしてください。'
      : '自動再読み込みを停止しました。下のボタンで再試行できます。'
    const button = document.createElement('button')
    button.textContent = '再読み込み'
    button.onclick = () => location.reload()
    status.replaceChildren(notice, hint, button)
    $('boot').hidden = false
    $('boot').classList.add('failed')
    button.focus()
  })
  resize()
  const saved =
    initialSplit || args.has('demo')
      ? undefined
      : checkpoint && lift.clear(w, checkpoint.x, checkpoint.z)
        ? checkpoint
        : readPose(args.get('here'), (ax, az) => lift.clear(w, ax, az))
  const shop = args.get('shopview')
  const startShop = initialStudyStop(args, initialModel, !!saved)
  const direct = !initialSplit && !args.has('demo') && !args.has('journey')
  // A player may have walked from a tour stop to either shop at the station.
  // Resolve the saved position before the tour redirects a closed cafe to the park.
  const stationDoor = direct && closedStationStop(w.minute, saved ?? startShop?.pose ?? spots[i])
  if (study && module) {
    trial = new module.Session(study, {
      world: w,
      reduced,
      sound: () => (audio ??= ambience(study.seed)),
      jump: place,
      release: resetInput,
    })
    controls = module.mountPanel(trial)
    setWeather(study.sky, study.time)
    if (!place('park')) throw Error('Trial start')
  } else if (stationDoor) {
    const entranceIndex = spots.findIndex((_, n) => spotKey(n) === stationDoor.spot)
    // If the catalogue changes, never pass an invalid index or the closed indoor pose.
    position(entranceIndex < 0 ? i : entranceIndex, weather)
    show(stationDoor.message + (entranceIndex < 0 ? '' : '　店先に移動しました'), 4100)
  } else if (direct && startShop) visitShop(startShop, saved)
  else if (
    !initialSplit &&
    spotKey(i) === 'owndays' &&
    (shop === 'corner' || shop === 'west' || shop === 'close')
  )
    visitOptician(shop, saved)
  else position(i, weather, saved)
  const resumed = checkpoint && saved === checkpoint && x === checkpoint.x && z === checkpoint.z
  if (resumed && checkpoint.walking) {
    walking = true
    zoom = checkpoint.fov - (cam.aspect < 0.85 ? 77 : 64)
  }
  if (checkpoint)
    recoveryStatus =
      {
        context: 'WebGL の描画が中断されました。',
        interrupted: '前の散策が中断された可能性があります。',
        reload: 'ページを再読み込みしました。',
      }[checkpoint.reason] + (resumed ? '直前の位置から再開しました。' : '安全な地点から再開しました。')
  const demo = args.get('demo')
  if (spotKey(i) === 'records' && (demo === 'open' || demo === 'close')) replayStore(demo === 'open')
  if (demo === 'exit' && ['counter', 'atrium'].includes(spotKey(i)))
    replayClosing(spotKey(i) === 'counter')
  if (initialSplit) toggleComparison()
  else {
    const part = chapter(args.get('journey'))
    if (part) watchDay(part[0], weather === 'rain')
  }
  await progress(9, '光と影を整えています')
  if (trial && controls) {
    try {
      // Wait for the actual shop, even on a cold connection. The initial
      // camera is just outside the full-detail radius on a small screen.
      advance(0)
      const cafe = studies.stores.get('cafe')
      await trial.select(trial.condition)
      const deadline = performance.now() + 45000
      while (cafe?.status === 'loading' && performance.now() < deadline)
        await new Promise((resolve) => setTimeout(resolve, 36))
      if (cafe?.status !== 'ready') throw Error('cafe study unavailable')
      for (let k = 0; k < 90 && w.detail.stats().pending; k++) w.detail.update(x, z)
      // Warm both sides of the glazing before the scored walk. Leave
      // the walker, aperture, service clock and NPCs at time zero.
      const origin = cam.position.clone(),
        rotation = cam.quaternion.clone()
      for (const mark of ['inside', 'window'] as const) {
        const p = walkView(mark)
        cam.position.set(p.x, 1.61 + elevation(p.x, p.z) + floorAt(p.x, p.z), p.z)
        cam.rotation.set(p.pitch, -p.yaw, 0, 'YXZ')
        cam.updateMatrixWorld()
        studies.select('finish')
        if (studies.shadowsChanged()) renderer.shadowMap.needsUpdate = true
        renderer.render(scene, cam)
      }
      cam.position.copy(origin)
      cam.quaternion.copy(rotation)
      studies.select('finish')
      trial.profile?.setup(w, renderer)
      trial.ready = true
    } catch (e) {
      console.error(e)
      controls.failed()
    }
  }
  if (pause) return
  loop(performance.now())
  await progress(10, '池袋西口公園')
  if (pause) return
  $('boot').hidden = true
  recovery.ready()
  if (resumed) show(recoveryStatus, 4600)
  if (trial?.ready && controls) {
    trial.stats.ready = performance.now()
    controls.intro()
  }
}
run().catch((e) => {
  console.error(e)
  bootFailure(bootStage)
})
