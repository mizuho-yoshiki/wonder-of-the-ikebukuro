// Lighting & weather transitions, unloading and repeat entry. Production
// bundle, local responses only. Timings with WebGL readback are not FPS.
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { shopPage } from '../tools/shop-page.mjs'
import { waterLeft } from '../src/streetWeather.ts'
import { skyAt } from '../src/timetable.ts'
import { length, route } from '../src/trial/walk.ts'

const directory = process.env.OUT
if (directory) await mkdir(directory, { recursive: true })
const line = [
  [-31, 29.85],
  [-11.05, 29.73],
  [-6, 29.58],
  [6, 29.4],
  [11, 29.32],
]
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
async function check(phone) {
  const id = phone ? 'phone' : 'pc'
  const { p, errors, assets } = await shopPage(browser, {
    view: null,
    spot: null,
    trial: 'D',
    traffic: true,
    season: 'autumn',
    sky: 'day',
    seed: 206,
    people: true,
    phone,
    lite: phone,
    waterCycle: true,
    viewport: phone ? { width: 390, height: 844 } : { width: 920, height: 560 },
  })
  try {
    assert.deepEqual(errors, [])
    const paths = await p.evaluate(
      (lines) => {
        const { world: w } = window.shop
        function trace(points) {
          const out = []
          let distance = 0
          for (let k = 1; k < points.length; k++) {
            const [x, z] = points[k - 1],
              [u, v] = points[k]
            const len = Math.hypot(x - u, z - v)
            const n = Math.ceil(len / 0.05)
            for (let j = 0; j <= n; j++) {
              const a = x + ((u - x) * j) / n,
                b = z + ((v - z) * j) / n
              if (!w.clear(a, b, 0.31)) throw Error('margin ' + a + ',' + b)
              if (out.length) {
                const [cx, cz] = out.at(-1)
                const move = w.move(cx, cz, a - cx, b - cz)
                if (Math.hypot(a - move[0], b - move[1]) > 1e-5) throw Error('blocked ' + move)
              }
              out.push([a, b])
            }
            distance += len
          }
          return { distance, out }
        }
        return lines.flatMap((way) => [trace(way), trace(way.toReversed())])
      },
      [route, line],
    )
    assert.ok(paths.every((w, i) => Math.abs(w.distance - (i < 2 ? length : 42.005)) < 0.002))
    const samples = []
    async function record(mark, screen = true) {
      const v = await p.evaluate(
        ({ mark, screen }) => {
          const { world: w, scene, studies, cam, mirror, gpu } = window.shop,
            s = window.cafeWalk
          const { distance, gallery, status, site } = studies.stores.get('cafe')
          const gate = scene.getObjectByName('closed/cafe'),
            staff = scene.getObjectByName('staff/cafe')
          const gl = gpu.getContext()
          let jpg
          if (screen) {
            gpu.info.reset()
            if (studies.shadowsChanged()) gpu.shadowMap.needsUpdate = true
            mirror(gpu, cam, s.seconds + performance.now() / 1000)
            gpu.render(scene, cam)
            jpg = gpu.domElement.toDataURL('image/jpeg', 0.96).split(',')[1]
          }
          const stats = window.sceneStorage(scene)
          const stopped = scene.getObjectByName('cafe/takeaway')
          return {
            jpg,
            row: {
              mark,
              minute: w.minute,
              flow: w.flow,
              phase: w.business.phase('cafe'),
              power: w.business.light('cafe'),
              wet: w.wetness,
              rain: w.precipitation,
              door: gate.userData.aperture,
              staff: [...staff.position.toArray(), staff.visible],
              cup: stopped.visible,
              guest: window.activeLife.visitor.stage(),
              near: !!gallery?.scene.visible,
              original: site.original.visible,
              distance,
              status,
              mesh: stats.bytes,
              programs: gpu.info.programs.length,
              ...gpu.info.memory,
              context: !gl.isContextLost(),
              calls: gpu.info.render.calls,
            },
          }
        },
        { mark, screen },
      )
      assert.deepEqual(errors, [])
      assert.ok(v.row.context)
      if (v.jpg && directory)
        await writeFile(directory + '/' + id + '-' + mark + '.jpg', Buffer.from(v.jpg, 'base64'))
      samples.push(v.row)
      return v.row
    }
    await p.evaluate(() => {
      const s = window.cafeWalk
      s.manual()
      if (!s.kit.jump('terrace')) throw Error('terrace')
      window.walkTick(0)
    })
    const tick = async (seconds) =>
      p.evaluate((seconds) => {
        for (let j = 0; j < Math.round(seconds * 60); j++) window.walkTick(1 / 60)
      }, seconds)
    const clock = async (minute) =>
      p.evaluate(({ minute, sky }) => window.walkClock(sky, minute), { minute, sky: skyAt(minute) })
    const base = await record('noon')
    assert.equal(base.flow, 1)
    for (const minute of [732, 1044, 1054]) {
      await clock(minute)
      await tick(1.4)
      const state = await record('pump' + minute, false)
      assert.equal(state.flow, minute === 1044 ? 1 : 0)
    }
    await clock(1164)
    for (const [label, rain, wet] of [
      ['dry', 0, 0],
      ['first', 0.18, 0.08],
      ['heavy', 1, 1],
      ['stop', 0, 1],
      ['residue', 0, waterLeft(20)],
      ['clear', 0, waterLeft(45)],
    ]) {
      await p.evaluate(([fall, water]) => window.walkWater(fall, water), [rain, wet])
      await tick(0.65)
      const state = await record(label)
      assert.deepEqual([state.rain, state.wet], [rain, wet])
      if (label === 'heavy') {
        const wetCheck = await inspectRain(p)
        if (directory) await writeFile(directory + '/' + id + '-wet.json', JSON.stringify(wetCheck))
        assert.deepEqual(
          wetCheck.refresh,
          [true, false, true, false, true],
          'only a condition change refreshes a frozen reflection',
        )
        // Reject large, abrupt light reversals introduced on the foreground
        // paving. Small differences from the actual moving drops are expected.
        assert.ok(wetCheck.changing > 0 && wetCheck.samples > 10000)
        assert.ok(wetCheck.lit.flashRate <= wetCheck.base.flashRate + 0.002, JSON.stringify(wetCheck))
        console.log(id, 'rain', JSON.stringify(wetCheck))
      }
    }
    console.log(
      id,
      'pump & rain',
      samples
        .slice(-6)
        .map((x) => x.wet.toFixed(2))
        .join(' '),
    )
    // On a closing hand-off the guest must leave, not vanish at the till.
    await clock(724)
    await p.evaluate(() => {
      const s = window.cafeWalk
      if (!s.kit.jump('door')) s.kit.jump('park')
      if (!s.kit.jump('park')) throw Error('park')
      while (s.seconds < 75 && window.activeLife.visitor.stage() !== 'order') window.walkTick(1 / 60)
      if (window.activeLife.visitor.stage() !== 'order') throw Error('missed order')
      if (!s.kit.jump('terrace')) throw Error('terrace closed')
    })
    await clock(1319)
    await tick(0.5)
    assert.equal((await record('before-close')).power, 1)
    await clock(1320)
    await tick(1)
    const exit = await record('leaving', false)
    assert.equal(exit.guest, 'leave')
    await tick(12)
    const closed = await record('closed')
    assert.ok(closed.power === 0 && closed.phase < 0.001 && !closed.cup)
    assert.equal(await p.evaluate(() => window.cafeWalk.kit.jump('inside')), false)
    await clock(419)
    await tick(0.6)
    assert.equal((await record('before-open', false)).power, 0)
    await clock(420)
    await tick(13)
    const open = await record('open')
    assert.equal(open.power, 1)
    console.log(id, 'closed and open', closed.phase, open.phase, 'aperture', closed.door)

    // Actual 5 cm south-side samples. Only discontinuous part is the cut
    // to the station to test the release radius, not a playable shortcut.
    const settle = () =>
      p.waitForFunction(
        () => {
          const { world: w, studies, fronts, optician } = window.shop
          w.frame(window.probeTime, 0)
          return [...studies.stores.values(), ...fronts.rows, optician].every((r) => r.status !== 'loading')
        },
        null,
        { polling: 100, timeout: 120000 },
      )
    await p.evaluate(() => {
      window.probeTime = window.cafeWalk.seconds
      window.positionStudy = ([x, z], dt = 0.022) => {
        const { cam, studies, world: w } = window.shop,
          r = studies.stores.get('cafe')
        cam.position.set(x, 1.61, z)
        w.walker.set(x, 0, z)
        cam.lookAt(r.site.origin.x, 2.5, r.site.origin.z)
        cam.updateMatrixWorld()
        w.detail.update(x, z)
        w.frame((window.probeTime += dt), dt)
        return [r.distance, r.site.original.visible, !!r.gallery?.scene.visible, r.status]
      }
    })
    const jump = async (point) => {
      await p.evaluate((point) => {
        window.positionStudy(point)
        const { world: w } = window.shop
        for (let k = 0; k < 90 && w.detail.stats().pending; k++) w.detail.update(...point)
      }, point)
      await settle()
      await p.evaluate((point) => window.positionStudy(point, 0.5), point)
    }
    await jump([115, -91])
    const outside = await record('station')
    assert.equal(outside.status, 'outside')
    const walks = []
    for (let index = 2; index <= 3; index++) {
      const points = paths[index].out,
        spans = []
      for (let k = 0; k < points.length; k += 15) {
        const v = await p.evaluate(
          (part) => part.map((point) => window.positionStudy(point)),
          points.slice(k, k + 15),
        )
        spans.push(...v)
        if (v.at(-1)[3] === 'loading') await settle()
      }
      const mixed = spans.filter(([, old, near]) => old && near)
      assert.ok(
        spans.every((v) => v[1] || v[2]),
        'LOD hole',
      )
      assert.ok(mixed.length > 100, 'LOD mix')
      const mixedRange = [mixed[0][0], mixed.at(-1)[0]].sort((a, b) => a - b)
      assert.ok(
        Math.abs(mixedRange[0] - (phone ? 29 : 37)) < 0.12 &&
          Math.abs(mixedRange[1] - (phone ? 39 : 48)) < 0.12,
        JSON.stringify(mixedRange),
      )
      walks.push({
        count: spans.length,
        mixed: mixed.length,
        mixedRange,
        request: spans.find((v) => v[3] === 'loading')?.[0],
      })
      await record(index === 2 ? 'near' : 'far')
    }
    const back = [],
      away = []
    for (let k = 0; k < 3; k++) {
      await jump([115, -91])
      const gone = await record('out' + k)
      assert.equal(gone.status, 'outside')
      away.push(gone)
      await jump([15.2, -3.47])
      const near = await record('back' + k)
      assert.equal(near.status, 'ready')
      assert.ok(!near.original && near.near)
      back.push(near)
    }
    const requests = (x) => assets.filter((a) => a.path.includes(x)).length
    const summary = {
      browser: browser.version(),
      id,
      paths: paths.map(({ out, distance }) => [out.length, distance]),
      samples,
      walks,
      atlas: requests('cafeLight-'),
      shop: requests('cafeStudy-'),
    }
    if (directory) await writeFile(directory + '/' + id + '.json', JSON.stringify(summary))
    console.log(
      id,
      walks,
      '3 returns',
      back.map((r) => [r.mesh, r.geometries, r.textures, r.programs]),
      'atlas',
      summary.atlas,
    )
    assert.equal(summary.atlas, 1)
    for (const checks of [away, back]) {
      const delta = (f) => checks.at(-1)[f] - checks[1][f]
      assert.ok(
        delta('mesh') <= 0 && delta('geometries') <= 0 && delta('textures') <= 0 && delta('programs') <= 0,
        JSON.stringify(checks),
      )
    }
    assert.deepEqual(errors, [])
  } finally {
    await p.close()
  }
}
try {
  if (!process.argv.includes('--phone')) await check(false)
  if (!process.argv.includes('--pc')) await check(true)
} finally {
  await browser.close()
}
// Read a fixed patch of wet paving on the lower third. Keep identical people,
// rain drops and camera for C vs D at each sample. No FPS inference.
async function inspectRain(p) {
  return p.evaluate(async () => {
    const { scene, cam, gpu, mirror } = window.shop,
      s = window.cafeWalk
    const gl = gpu.getContext()
    const width = gl.drawingBufferWidth
    const height = Math.floor(gl.drawingBufferHeight * 0.29)
    const bytes = new Uint8Array(width * height * 4)
    const plane = () => {
      gpu.render(scene, cam)
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
      return Float32Array.from(
        { length: width * height },
        (_, j) => 0.2126 * bytes[j * 4] + 0.7152 * bytes[j * 4 + 1] + 0.0722 * bytes[j * 4 + 2],
      )
    }
    async function draw(key) {
      await s.select(key)
      window.walkTick(0)
      const frame = gpu.info.render.frame
      mirror(gpu, cam, s.seconds)
      return gpu.info.render.frame !== frame
    }
    const refresh = []
    for (const key of ['C', 'C', 'D', 'D', 'C']) refresh.push(await draw(key))
    const base = [],
      lit = []
    let changing = 0
    for (let j = 0; j < 9; j++) {
      for (let k = 0; k < 2; k++) window.walkTick(1 / 60)
      // Toggle each time, so both reflections are from this instant.
      for (const key of ['D', 'C']) {
        await draw(key)
        const a = plane()
        if (key === 'C') {
          base.push(a)
          for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - lit[j][i]) > 1) changing++
        } else lit.push(a)
      }
    }
    await s.select('D')
    window.walkTick(0)
    function changes(frames) {
      let flashes = 0,
        total = 0,
        count = 0
      for (let j = 2; j < frames.length; j++) {
        const a = frames[j - 2],
          b = frames[j - 1],
          c = frames[j]
        for (let i = 0; i < b.length; i++) {
          const x = b[i] - a[i],
            y = c[i] - b[i]
          if (x * y < 0 && Math.min(Math.abs(x), Math.abs(y)) > 35) flashes++
          total += Math.abs(y)
          count++
        }
      }
      return { flashRate: flashes / count, mean: total / count }
    }
    return { refresh, base: changes(base), lit: changes(lit), changing, samples: width * height * 9 }
  })
}
