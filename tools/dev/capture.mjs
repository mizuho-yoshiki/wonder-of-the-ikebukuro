// One offline pair. Capture render buffers, not UI or third-party content.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { chromium } from 'playwright'
import { shopPage } from '../shop-page.mjs'
import { elevation } from '../../src/pavement.ts'
import { floorHeight } from '../../src/district.ts'
import { allPoints, studyPose } from '../../src/shops/studyViews.ts'
import { retailPose, retailStop } from '../../src/shops/retailViews.ts'
import { preset, formatMinute } from '../../src/timetable.ts'

const path = process.argv[2]
const directory = dirname(path)
const { plan, profile, sky, season, before, after } = JSON.parse(await readFile(path, 'utf8'))
const phone = profile.startsWith('phone')
const lite = profile.endsWith('lite')
const viewport = phone ? { width: 390, height: 844 } : { width: 920, height: 560 }
const camera = (view) => {
  if (!view.stop) return (phone && view.portrait) || view.pose
  const study = allPoints.find((p) => p.stop.id === view.stop)
  const { x, z, yaw, pitch, fov } = study
    ? studyPose(study.stop, phone)
    : retailPose(retailStop(view.stop), phone)
  return [x, z, yaw, pitch, fov]
}
const poses = plan.views.map(camera)
const walk = [before, after].some((v) => v.mode?.startsWith('trial-'))
assert.ok(
  poses.every((pose) => pose.every(Number.isFinite)),
  'Invalid camera',
)
const views = poses.map((pose, i) => JSON.stringify([plan.views[i].height ?? 1.61, ...pose]))
assert.equal(new Set(views).size, views.length, 'Duplicate camera in ' + profile)
const clock = plan.clock?.[sky] ?? formatMinute(preset[sky])
const [hour, minute] = clock.split(':').map(Number)

async function capture(browser, label, build) {
  const { p, errors, assets } = await shopPage(browser, {
    base: build.root,
    sky,
    season,
    clock,
    phone,
    lite,
    viewport,
    pose: poses[0],
    spot: plan.spot || 'guitar',
    people: false,
    seed: walk ? 206 : 157,
    trial: build.mode?.startsWith('trial-') ? build.mode.at(-1) : undefined,
    old: build.mode === 'eyewear-old',
  })
  try {
    const rows = []
    await p.evaluate(async (mode) => {
      await document.fonts.ready
      const { studies, world, optician, fronts, mirror } = window.shop
      // A bundler change must not turn the asset checks into loops over empty arrays.
      if (!studies?.stores?.size || !fronts?.rows?.length || !optician || typeof mirror !== 'function')
        throw Error('Missing shop inspection hooks. Check the build and shop-page.mjs')
      if (mode?.startsWith('trial-')) {
        const s = window.cafeWalk
        if (
          !s?.ready ||
          s.condition !== mode.at(-1) ||
          s.tick !== 0 ||
          s.rig.on !== 'BD'.includes(s.condition) ||
          s.rig.service !== 'CD'.includes(s.condition)
        )
          throw Error('Wrong walk condition')
      } else if (mode && mode !== 'eyewear-old') {
        studies.select(mode)
        if (studies.mode !== mode) throw Error('Shop mode not applied')
      }
      if (mode === 'eyewear-old' && !optician?.original) throw Error('Eyewear mode not applied')
      world.business.step(world.minute, 12)
    }, build.mode)
    for (const [n, view] of plan.views.entries()) {
      const pose = poses[n]
      const [x, z] = pose
      await p.evaluate(
        ({ pose: [x, z, yaw, pitch, fov], floor, height }) => {
          const { world, cam } = window.shop
          cam.position.set(x, floor + height, z)
          cam.rotation.set(pitch, -yaw, 0, 'YXZ')
          cam.fov = fov
          cam.updateProjectionMatrix()
          cam.updateMatrixWorld()
          world.walker.set(x, floor, z)
          for (let i = 0; i < 80; i++) {
            world.detail.update(x, z)
            if (!world.detail.stats().pending) break
          }
          world.frame(2, 0)
        },
        // The archived A–D walk always uses the original timber deck.
        { pose, floor: elevation(x, z) + (walk ? floorHeight(x, z, false) : 0), height: view.height ?? 1.61 },
      )
      // Real decoding time must not advance traffic, wind or rain between paired images.
      await p.waitForFunction(
        () => {
          const { world, studies, fronts, optician } = window.shop
          world.frame(2, 0)
          const rows = [...studies.stores.values(), ...fronts.rows]
          return (
            optician.status !== 'loading' &&
            fronts.texture.loaded.value === 1 &&
            rows.every((r) => r.status !== 'loading')
          )
        },
        null,
        { polling: 80, timeout: 60000 },
      )
      const target =
        build.target ?? (label === 'before' ? view.beforeTarget : undefined) ?? view.target ?? plan.target
      const { image, ...row } = await p.evaluate(
        ({ index, target }) => {
          const { world: w, scene, cam, gpu, mirror, studies, fronts, optician } = window.shop
          for (let i = 0; i < 10; i++) w.frame(2 + i / 16, 1 / 16)
          const gl = gpu.getContext()
          gpu.shadowMap.needsUpdate = true
          gpu.info.reset()
          const frame = gpu.info.render.frame
          mirror(gpu, cam, 1001 + index)
          const reflected = frame !== gpu.info.render.frame
          // Visibility flags alone also match a loaded model behind the camera.
          // Count submissions to this camera only, excluding reflections and shadow maps.
          const original = new Map()
          let targetDraws = 0
          // Legacy buildings are split into spatial tiles with the same
          // layer name. The first tile may be outside a portrait frustum.
          const roots = scene.getObjectsByProperty('name', target)
          for (const root of roots)
            root.traverseVisible((o) => {
              if (!o.isMesh || original.has(o)) return
              const prev = o.onBeforeRender
              original.set(o, prev)
              o.onBeforeRender = function (...args) {
                if (args[2] === cam) targetDraws++
                return prev.apply(this, args)
              }
            })
          try {
            gpu.render(scene, cam)
          } finally {
            for (const [o, prev] of original) o.onBeforeRender = prev
          }
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
          const image = gpu.domElement.toDataURL('image/png').split(',')[1]
          const { calls, triangles } = gpu.info.render
          const { x, y, z } = cam.position
          const objects = [...studies.stores.values(), ...fronts.rows]
          const bad = objects
            .filter((r) => ['loading', 'fallback', 'error'].includes(r.status))
            .map((r) => r.site.name)
          if (['loading', 'fallback', 'error'].includes(optician.status)) bad.push('optician')
          return {
            image,
            width: gl.drawingBufferWidth,
            height: gl.drawingBufferHeight,
            season: w.season,
            minute: w.minute,
            wet: w.wetness,
            mobile: w.mobile,
            pose: [x, y, z, -cam.rotation.y, cam.rotation.x, cam.fov],
            clear: w.clear(x, z, 0.255),
            context: !gl.isContextLost(),
            calls,
            triangles,
            reflected,
            bad,
            target,
            targetDraws,
            pending: w.detail.stats().pending,
          }
        },
        { index: n, target },
      )
      const issues = []
      if (!row.targetDraws) issues.push('missing ' + target)
      if (plan.asset && !assets.some((a) => a.path.includes(plan.asset))) issues.push('asset ' + plan.asset)
      if (
        Math.abs(row.minute - (60 * hour + minute)) > 0.01 ||
        row.season !== season ||
        (sky === 'rain') !== Boolean(row.wet > 0)
      )
        issues.push('environment')
      if (row.reflected !== (sky === 'rain')) issues.push('reflection')
      if (!row.clear) issues.push('blocked')
      if (row.bad.length || row.pending) issues.push('loading/fallback')
      if (!row.context || !row.calls || !row.triangles) issues.push('draw')
      if (
        row.mobile !== (phone || lite) ||
        row.width !== Math.floor(viewport.width * (lite ? 0.68 : 1)) ||
        row.height !== Math.floor(viewport.height * (lite ? 0.68 : 1))
      )
        issues.push('quality')
      assert.deepEqual(errors, [])
      await writeFile(join(directory, label + '-' + n + '.png'), Buffer.from(image, 'base64'))
      rows.push({ ...row, id: view.id, zone: view.zone, angle: view.angle, issues })
    }
    await writeFile(
      join(directory, label + '.json'),
      JSON.stringify({ browser: browser.version(), profile, sky, season, clock, rows }),
    )
  } finally {
    await p.close()
  }
}

for (const [label, build] of Object.entries({ before, after })) {
  // Release the entire software GL process between two large scenes.
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    await capture(browser, label, build)
  } finally {
    await browser.close()
  }
}
