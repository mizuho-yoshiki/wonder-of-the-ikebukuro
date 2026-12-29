// Offline Chromium harness for shop cameras. The production
// bundle exposes no developer globals. Only the local response is instrumented.
import { readFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { sceneStorage } from '../src/frameStats.ts'

export const shopPoses = {
  corner: [42.45, -75.5, 2.73357, 0.21613, 42.49102],
  west: [40.03, -61.57, 2.10951, 0.08282, 66.46014],
  close: [50.52, -63.44, 2.77639, -0.20759, 55.02615],
  door: [43.25, -59.8, 2.06221, -0.10311, 65.54626],
  showcase: [51.09375, -65.78259, 2.86379, -0.43999, 53],
}

export async function shopPage(
  b,
  {
    base = process.env.BASE || 'dist',
    phone = false,
    view = 'corner',
    spot = 'owndays',
    pose: customPose,
    retail,
    atelier,
    lite,
    sky = 'dusk',
    season = 'autumn',
    clock = '',
    old = false,
    comparison = false,
    people = false,
    viewport,
    deviceScaleFactor = 1,
    seed,
    fail = false,
    traffic = false,
  } = {},
) {
  const p = await b.newPage({
    viewport: viewport ?? (phone ? { width: 390, height: 844 } : { width: 1200, height: 800 }),
    isMobile: phone,
    hasTouch: phone,
    deviceScaleFactor,
  })
  // Only the offline paired-image test opts in. Keep random scenery stable across builds.
  if (seed !== undefined)
    await p.addInitScript((start) => {
      let state = start >>> 0
      Math.random = () => {
        state = (Math.imul(1664525, state) + 1013904223) >>> 0
        return state / 4294967296
      }
    }, seed)
  const errors = [],
    assets = []
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => {
    if (m.type() === 'error' && !(fail && m.text().includes('Failed to load resource')))
      errors.push(m.text().slice(0, 600))
  })
  p.setDefaultTimeout(200000)
  await p.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== 'https://game.invalid') return route.abort()
    const path = url.pathname.slice(1) || 'index.html'
    const ext = extname(path)
    if (fail && ext === '.glb' && (typeof fail !== 'function' || fail(path))) {
      return route.fulfill({ status: 503, body: 'unavailable' })
    }
    let body = await readFile(join(base, path))
    assets.push({ path, bytes: body.length })
    if (path.startsWith('assets/index-') && ext === '.js') {
      const source = body.toString()
      const [, gl, scene, cam] = source.match(/([\w$]+)\.render\(([\w$]+),([\w$]+)\)/)
      const optician = source.match(/([\w$]+)\.setBufferHeight\([\w$]+\.domElement\.height\)/)?.[1]
      const fronts = source.match(/([\w$]+)\.setPixels\([\w$]+\.domElement\.height\)/)?.[1]
      const studies = source.match(/([\w$]+)\.setHeight\([\w$]+\.domElement\.height\)/)?.[1]
      const mirror = source.match(
        /\.info\.reset\(\),([\w$]+)\([\w$]+,[\w$]+,[\w$]+\),[\w$]+\.render\(/,
      )?.[1]
      if (traffic) {
        // Instrument only this intercepted copy of the production bundle.
        // Use the live network attached to the actual lights and vehicles.
        const life = source.match(/([\w$]+)\.blocks\([\w$]+,[\w$]+,[\w$]+,[\w$]+\)/)?.[1]
        if (!life || !source.includes('signals:')) throw Error('Missing traffic probe')
        body = source
          .replace(
            /signals:([\w$]+)\.signals,blocks:\1\.blocks/,
            'signals:(window.roadTest=$1).signals,blocks:$1.blocks',
          )
          .replace(/([\w$]+)\.frame\([\w$]+,[\w$]+\),/, '$&window.activeLife=' + life + ',')
      }
      body = (traffic ? body : source).replace(
        /([\w$]+)\.frame\([\w$]+,[\w$]+\),/,
        '$&window.shop={world:$1,studies:' +
          (studies ?? 'undefined') +
          ',optician:' +
          (optician ?? 'undefined') +
          ',fronts:' +
          (fronts ?? 'undefined') +
          ',mirror:' +
          (mirror ?? 'undefined') +
          ',gpu:' +
          gl +
          ',scene:' +
          scene +
          ',cam:' +
          cam +
          '},',
      )
    }
    return route.fulfill({
      body,
      contentType: {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'text/javascript',
        '.json': 'application/json',
        '.svg': 'image/svg+xml',
        '.webp': 'image/webp',
        '.jpg': 'image/jpeg',
        '.glb': 'model/gltf-binary',
      }[ext],
    })
  })
  await p.addInitScript({ content: 'window.sceneStorage=' + sceneStorage.toString() })
  await p.addInitScript(() => {
    const start = new MutationObserver(() => {
      if (!document.getElementById('boot')?.hidden) return
      window.gameLoaded = performance.now()
      start.disconnect()
    })
    start.observe(document, { subtree: true, attributes: true, attributeFilter: ['hidden'] })
    const raf = requestAnimationFrame
    window.requestAnimationFrame = (f) => {
      if (!window.loop && document.querySelector('#load')?.value === 9 && f.toString().includes('.render('))
        window.loop = f
      return window.loop === f ? 1 : raf(f)
    }
    window.step = (count = 1) => {
      const elapsed = []
      for (let k = 0; k < count; k++) {
        window.time ??= performance.now()
        const t = performance.now()
        window.loop((window.time += 64))
        const gl = window.shop.gpu.getContext()
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
        elapsed.push(Math.round((performance.now() - t) * 10) / 10)
      }
      return elapsed
    }
  })
  const query = new URLSearchParams({
    spot,
    sky,
    season,
    people: people ? 'on' : 'off',
  })
  if (!spot) query.delete('spot')
  // The entrance photo in the guide is a custom camera off the west stop.
  if (view && comparison) query.set('shopview', view === 'door' ? 'west' : view)
  if (view && (!comparison || view === 'door')) {
    const pose = (customPose ?? shopPoses[view]).slice()
    if (phone && !customPose && view === 'corner') pose[4] = 77
    query.set('here', pose.join(','))
  }
  if (retail) query.set('retail', retail)
  if (atelier) query.set('atelier', atelier)
  if (lite) query.set('lite', '1')
  if (old) query.set('eyewear', 'old')
  if (clock) query.set('at', clock)
  await p.goto('https://game.invalid/?' + query)
  await p.waitForSelector('#boot[hidden]', { state: 'attached' }).catch(() => {
    throw Error(errors.join(' ') || 'Startup timed out')
  })
  await p.waitForFunction(() => (window.shop && window.loop ? true : false), null, { polling: 75 })
  return { p, assets, errors, launchQuery: '?' + query }
}
