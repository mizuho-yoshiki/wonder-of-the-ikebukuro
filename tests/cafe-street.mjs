// Cold-launch the normal street. Once the GLB is in use, compare its actual
// framebuffer with the accepted atelier view without changing the camera,
// clock, residents, weather or shadow maps. Never run against a live site.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { cafePoints, studyPose } from '../src/shops/studyViews.ts'
import { cafeDoorAngle, cafeEntry } from '../src/shops/openings.ts'

const argv = process.argv.slice(2)
const phone = argv.includes('--phone')
const lite = argv.includes('--lite')
const recovery = argv.includes('--recovery')
const season = process.env.SEASON || 'autumn'
const sky = process.env.SKY || 'day'
const output = process.env.OUTPUT
const names = argv.filter((arg) => !arg.startsWith('--'))
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
})
try {
  if (output) await mkdir(output, { recursive: true })
  for (const id of names.length ? names : ['counter']) {
    // "counter" is a normal walking destination, not the atelier parameter.
    const stop = cafePoints.find((point) => point.stop.id === id)?.stop
    assert(stop || id === 'counter', 'unknown camera: ' + id)
    const pose = stop && studyPose(stop, phone)
    let attempts = 0
    const { p, errors, assets } = await shopPage(browser, {
      view: pose ? 'here' : null,
      pose: pose && [pose.x, pose.z, pose.yaw, pose.pitch, pose.fov],
      spot: stop?.spot ?? 'counter',
      phone,
      lite,
      people: true,
      sky,
      season,
      clock: sky === 'day' ? '12:04' : undefined,
      seed: 162,
      fail: recovery && ((path) => path.includes('cafeCounter-') && ++attempts <= 2),
      viewport: phone ? { width: 390, height: 844 } : { width: 920, height: 560 },
    })
    try {
      const params = new URL(p.url()).searchParams
      assert(!params.has('atelier') && !params.has('trial') && !params.has('retail'))
      assert(await p.locator('#atelier').isHidden())
      const key = [phone ? 'phone' : 'pc', lite ? 'lite' : 'normal', season, sky, id].join('-')
      if (recovery) {
        // Simulate two consecutive HTTP failures. The original programmed
        // interior must draw, open its door and stay usable through both
        // automatic backoffs, without fetching the historical GLB.
        for (const delay of [5, 10]) {
          await p.waitForFunction(() => window.shop.studies.counter.status === 'fallback')
          const stats = await p.evaluate(
            ({ radius, angle, delay, save }) => {
              const { studies, world, cam, scene, gpu } = window.shop
              const current = studies.stores.get('cafe')
              const { original, opening } = current.site
              if (current.gallery || !original.visible || world.pavedCafe)
                throw Error('wrong fallback floor or café')
              const initial = world.walker.clone()
              const x = radius * Math.cos(angle)
              const z = radius * Math.sin(angle)
              if (!world.clear(x, z, 0.255)) throw Error('blocked doorway')
              world.walker.set(x, 0, z)
              for (let k = 1; k <= 12; k++) world.frame(k / 20, 0.05)
              const aperture = opening.userData.aperture
              world.walker.copy(initial)
              const callbacks = new Map()
              let draws = 0
              original.traverse((o) => {
                if (!o.isMesh) return
                const prev = o.onBeforeRender
                callbacks.set(o, prev)
                o.onBeforeRender = function (...args) {
                  if (args[2] === cam) draws++
                  return prev.apply(this, args)
                }
              })
              try {
                gpu.render(scene, cam)
              } finally {
                for (const [o, prev] of callbacks) o.onBeforeRender = prev
              }
              const png = save ? gpu.domElement.toDataURL().split(',')[1] : undefined
              if (current.status !== 'fallback') throw Error('retried early')
              for (let k = 13; k <= 20 * delay + 2; k++) world.frame(k / 20, 0.05)
              if (current.status !== 'loading') throw Error('no retry')
              return { aperture, draws, png }
            },
            {
              radius: cafeEntry.radius,
              angle: cafeDoorAngle,
              delay,
              save: !!output && delay === 10,
            },
          )
          assert(
            stats.aperture > 0.99 && stats.draws > 0,
            JSON.stringify([stats.aperture, stats.draws]),
          )
          if (stats.png)
            await writeFile(join(output, key + '-fallback.png'), Buffer.from(stats.png, 'base64'))
        }
      }
      await p.waitForFunction(() => window.shop.studies.counter.status === 'ready')
      await p.waitForLoadState('networkidle')
      if (recovery) assert.equal(attempts, 3)
      const loaded = (part) => assets.filter(({ path }) => path.includes(part))
      assert.equal(loaded('cafeStudy-').length, 0)
      assert.equal(loaded('cafeCounter-').length, 1)
      const street = await p.evaluate((save) => {
        const { gpu, cam, scene, studies, world } = window.shop
        const current = studies.stores.get('cafe')
        if (studies.mode || current !== studies.counter) throw Error('wrong street interior')
        const room = current.gallery.scene
        const gl = gpu.getContext()
        // Advance the real opening, light and distance fades, drawing the
        // resolved frame once. The game clock stays still during the swap.
        const draw = gpu.render
        gpu.render = () => {}
        try {
          window.step(12)
        } finally {
          gpu.render = draw
        }
        const { x, z } = cam.position
        if (!world.clear(x, z, 0.255)) throw Error('blocked street camera')
        window.capture = (count) => {
          if (
            studies.counter.gallery?.scene !== room ||
            !room.visible ||
            current.site.original.visible
          )
            throw Error('room replaced, hidden or double drawn')
          const rooms = scene.children.filter((o) =>
            ['study/cafe', 'study/cafeCounter'].includes(o.name),
          )
          if (rooms.length !== count || rooms.filter((o) => o.visible).length !== 1)
            throw Error('unexpected café count')
          let draws = 0
          const callbacks = new Map()
          room.traverse((o) => {
            if (!o.isMesh) return
            const old = o.onBeforeRender
            callbacks.set(o, old)
            o.onBeforeRender = function (...args) {
              if (args[2] === cam) draws++
              return old.apply(this, args)
            }
          })
          try {
            gpu.render(scene, cam)
          } finally {
            for (const [o, old] of callbacks) o.onBeforeRender = old
          }
          if (!draws || gl.isContextLost()) throw Error('missing player view')
          const w = gl.drawingBufferWidth,
            h = gl.drawingBufferHeight
          const frame = new Uint8Array(w * h * 4)
          gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, frame)
          if (!window.reference) window.reference = frame
          if (window.reference.length !== frame.length) throw Error('resolution changed')
          let changed = 0
          for (let k = 0; k < frame.length; k++) if (frame[k] !== window.reference[k]) changed++
          return { draws, changed, w, h }
        }
        gpu.shadowMap.needsUpdate = true
        window.shop.mirror(gpu, cam, 2000)
        return {
          ...window.capture(1),
          mobile: world.mobile,
          season: world.season,
          minute: world.minute,
          x,
          z,
          png: save ? gpu.domElement.toDataURL().split(',')[1] : undefined,
        }
      }, !!output)
      assert.equal(street.mobile, phone || lite)
      assert.equal(street.season, season)
      if (pose) assert(Math.hypot(street.x - pose.x, street.z - pose.z) < 0.0001)
      if (output) await writeFile(join(output, key + '.png'), Buffer.from(street.png, 'base64'))
      await p.evaluate(() => window.shop.studies.select('counter'))
      await p.waitForFunction(() => window.shop.studies.stores.get('cafe').status === 'ready')
      const [paired, resumed] = await p.evaluate(() => {
        const { studies } = window.shop
        const paired = window.capture(2)
        studies.select('current')
        if (
          !studies.stores.get('cafe').gallery.scene.visible ||
          studies.counter.gallery.scene.visible
        )
          throw Error('cannot switch to previous café')
        studies.select()
        return [paired, window.capture(1)]
      })
      for (const frame of [paired, resumed]) {
        assert.equal(frame.draws, street.draws)
        assert.equal(frame.changed, 0, key + ' differs from saved café')
      }
      assert.equal(loaded('cafeStudy-').length, 1)
      assert.equal(loaded('cafeCounter-').length, 1)
      assert.deepEqual(errors, [])
      console.log('PASS', key, street.w + 'x' + street.h, street.draws, 'draws, identical')
    } finally {
      await p.close()
    }
  }
} finally {
  await browser.close()
}
