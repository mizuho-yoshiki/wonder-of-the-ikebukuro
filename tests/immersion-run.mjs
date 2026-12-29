// Exercise the shipped simulation, not a mock camera. Freeze rAF only in the
// intercepted local bundle. These samples and readbacks must not be used for FPS.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { chromium } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { hasLife, hasLight } from '../src/trial/walk.ts'
import { preset } from '../src/timetable.ts'

const directory = process.env.OUT
if (directory) await mkdir(directory, { recursive: true })
const sha = (values) => createHash('sha256').update(JSON.stringify(values)).digest('hex')
const captures = [
  { id: 'day', sky: 'day', phone: false, lite: false, season: 'autumn', seed: 206 },
  { id: 'rain', sky: 'rain', phone: true, lite: true, season: 'autumn', seed: 206 },
  { id: 'dusk', sky: 'dusk', phone: true, lite: false, season: 'winter', seed: 713 },
  { id: 'night', sky: 'night', phone: false, lite: true, season: 'summer', seed: 713 },
]

async function run(test, trial) {
  const { id, phone, lite, sky } = test
  const label = id + '-' + trial
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const { p, assets, errors } = await shopPage(browser, {
      ...test,
      spot: null,
      view: null,
      trial,
      people: true,
      traffic: true,
      measure: true,
      viewport: phone ? { width: 390, height: 844 } : { width: 920, height: 560 },
    })
    assert.deepEqual(errors, [])
    const asset = (rx) => assets.some((a) => rx.test(a.path))
    assert.equal(asset(/cafeLight-.*png/), hasLight(trial))
    assert.ok(asset(/ringStreet-.*webp/))
    assert.ok(!asset(/sound-.*js/) && !asset(/cafeMurmur-.*mp3/))
    const intro = await p.evaluate(() => {
      const s = window.cafeWalk,
        { world: w } = window.shop
      return [
        s.ready,
        s.condition,
        s.rig.on,
        s.rig.service,
        s.tick,
        s.guided,
        w.minute,
        w.mobile,
        w.season,
      ]
    })
    assert.deepEqual(intro, [
      true,
      trial,
      hasLight(trial),
      hasLife(trial),
      0,
      true,
      preset[sky === 'rain' ? 'night' : sky],
      phone || lite,
      test.season,
    ])
    await p.locator('[data-do="sound"]:visible').click()
    await p.waitForFunction(() => window.cafeWalk.running, null, { polling: 75, timeout: 30000 })
    assert.equal(asset(/sound-.*js/), hasLife(trial))
    assert.equal(asset(/cafeMurmur-.*mp3/), hasLife(trial))
    // Exercise a real first frame with the sound context unlocked. Keep the
    // separate acoustic comparison on an offline clock for sample accuracy.
    const sound = await p.evaluate(() => {
      const s = window.cafeWalk
      window.step()
      return [s.voice, s.tick, s.sound.diagnostics().pcmBytes]
    })
    assert.ok(sound[0] && sound[1] === 1 && sound[2] > 0)
    await p.locator('#cwBand [data-do="voice"]').click()
    await p.waitForFunction(() => window.cafeWalk.running && !window.cafeWalk.voice, null, {
      polling: 75,
    })
    const props = await p.evaluate(() => {
      const { scene } = window.shop
      window.walkObserved = {
        guest: scene.getObjectByName('walker/11'),
        staff: scene.getObjectByName('staff/cafe'),
        cup: scene.getObjectByName('cafe/takeaway'),
        door: scene.getObjectByName('closed/cafe'),
      }
      return Object.values(window.walkObserved).every(Boolean)
    })
    assert.ok(props)
    const frames = [],
      action = [],
      scenes = []
    let contact = Infinity,
      min = 100,
      hidden = 0
    // Measure the actual service clock. Yielding to a passer-by on the
    // terrace can move the greeting away from an assumed absolute second.
    const times = [13, 17, 20.55, 26, 34, 37, 'nod', 'place', 'collect', 'depart', 90]
    let events
    for (const t of times) {
      const sample = await p.evaluate((t) => {
        const s = window.cafeWalk,
          { world: w, cam, scene, gpu, studies } = window.shop
        const { guest, staff, cup, door } = window.walkObserved
        const pos = (o) => [...o.position.toArray(), o.rotation.y]
        // First the chest, then the face under the head joint. Include
        // gestures in the comparison, even if both actors stand still.
        const head = (actor) =>
          actor.getObjectByProperty('isSkinnedMesh', true).skeleton.bones[1].parent.parent
        const serverHead = head(staff),
          guestHead = head(guest)
        const center = cam.position.clone()
        const face = (joint) => [
          ...joint.getWorldPosition(center).toArray(),
          ...joint.quaternion.toArray(),
        ]
        const path = [],
          action = []
        let gap = 100,
          hidden = 0,
          opening = 1
        const offset = { nod: 1.235, place: 3.46, collect: 5.64, depart: 7.9 }[t]
        function target() {
          return Math.round(
            60 * (offset === undefined ? t : Math.min(75, (s.stats.events.order ?? 75) + offset)),
          )
        }
        while (!s.ended && s.tick < target()) {
          window.walkTick(1 / 60)
          const a = door.userData.aperture,
            { x, z } = w.walker
          if (Math.hypot(x - 18.667, z + 2.314) < 0.2) opening = Math.min(opening, a)
          gap = Math.min(gap, Math.hypot(x - guest.position.x, z - guest.position.z))
          hidden += !guest.visible || !guest.parent.visible ? 1 : 0
          path.push([
            s.tick,
            ...pos(cam),
            cam.rotation.x,
            ...pos(guest),
            guest.userData.visit,
            a,
            w.flow,
            w.wetness,
          ])
          action.push([
            ...pos(cup),
            ...pos(staff),
            cup.visible,
            window.activeLife.service.placed,
            ...face(serverHead),
            ...face(guestHead),
          ])
        }
        // Make the actual game draw the current state without advancing it.
        s.suspend()
        s.dirty = true
        window.step()
        const mesh = window.sceneStorage(scene)
        const gl = gpu.getContext()
        const { calls, triangles } = gpu.info.render
        const check = {
          mark: t,
          t: s.seconds,
          leg: s.walk.leg,
          guest: guest.userData.visit,
          pose: pos(cam),
          server: face(serverHead).slice(0, 3),
          aperture: door.userData.aperture,
          cup: pos(cup),
          gap,
          hidden,
          opening,
          calls,
          triangles,
          textures: gpu.info.memory.textures,
          meshBytes: mesh.bytes,
          status: studies.stores.get('cafe').status,
          clear: w.clear(w.walker.x, w.walker.z, 0.31),
          lost: gl.isContextLost(),
          flow: w.flow,
          wet: w.wetness,
        }
        const image = gpu.domElement.toDataURL('image/jpeg', 0.96).split(',')[1]
        return { path, action, check, image, events: s.stats.events }
      }, t)
      const v = sample.check
      if (typeof t === 'string')
        assert.equal(v.guest, t === 'depart' ? 'leave' : 'order', label + ' ' + t)
      min = Math.min(min, v.gap)
      hidden += v.hidden
      contact = Math.min(contact, v.opening)
      frames.push(...sample.path)
      action.push(...sample.action)
      scenes.push(v)
      events = sample.events
      assert.ok(
        !v.lost && v.status === 'ready' && v.clear && v.calls > 0 && v.triangles > 0,
        JSON.stringify(v),
      )
      if (directory)
        await writeFile(directory + '/' + label + '-' + t + '.jpg', Buffer.from(sample.image, 'base64'))
      assert.deepEqual(errors, [])
    }
    assert.ok(contact > 0.9, 'partially closed door ' + contact)
    assert.ok(min > 0.739 && hidden === 0, 'gap ' + min + ', hidden ' + hidden)
    assert.ok(events['walk/window'] < events.order && events.leave < events['walk/return'])
    assert.ok(events['walk/end'] < 84)
    assert.equal(Number.isFinite(events.cup), hasLife(trial))
    if (hasLife(trial)) {
      const a = scenes.find((row) => row.mark === 'nod').server
      const b = scenes.find((row) => row.mark === 'collect').server
      assert.ok(Math.hypot(...a.map((x, i) => x - b[i])) < 0.12, 'barista left before handoff')
    }
    const digest = sha(frames),
      actions = sha(action)
    const data = {
      label,
      events,
      digest,
      actions,
      hidden,
      min,
      contact,
      steps: frames.length,
      scenes,
      soundBytes: sound[2],
    }
    if (directory) await writeFile(directory + '/' + label + '.json', JSON.stringify(data))
    console.log(
      label,
      frames.length,
      'ticks',
      digest.slice(0, 10),
      actions.slice(0, 10),
      'gap',
      min.toFixed(3),
      'm',
      events.cup ?? '—',
    )
    return data
  } finally {
    await browser.close()
  }
}
for (const test of captures) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(test.id)) continue
  const results = []
  for (const key of 'ABCD') results.push(await run(test, key))
  assert.equal(
    new Set(results.map((v) => v.digest)).size,
    1,
    'Different walk, door or pedestrian histories',
  )
  const [a, b, c, d] = results
  assert.equal(a.actions, b.actions)
  assert.equal(c.actions, d.actions)
  assert.notEqual(a.actions, c.actions)
  assert.ok(
    a.soundBytes === b.soundBytes && a.soundBytes < c.soundBytes && c.soundBytes === d.soundBytes,
  )
}
