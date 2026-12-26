// Run from the repo root. Offline, fixed seed/season and time steps. Server
// instrumentation is injected into a local response only, never into dist.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { spots, spotKey } from '../src/shots.ts'
import { sceneStorage } from '../src/frameStats.ts'
import { checkDistricts } from '../tests/districts.mjs'

const base = process.env.BASE || 'dist'
const output = process.env.RESULTS
const check = process.argv.includes('--check')
const draws = !check
// Even samples capture two-frame reflection cadences on the compact profile.
const n = 6
const version = JSON.parse(await readFile(join(base, 'version.json'))).version
const selected = ['parkfold', 'geigeki', 'narrow', 'crossreturn']
const samples = []
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
try {
  for (const phone of [false, true]) {
    const viewport = phone ? { width: 390, height: 844 } : { width: 1200, height: 800 }
    const p = await b.newPage({ viewport, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone })
    const errors = []
    p.on('pageerror', (e) => errors.push(String(e)))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 250))
    })
    p.setDefaultTimeout(300000)
    await p.route('**/*', async (r) => {
      const url = new URL(r.request().url())
      if (url.origin !== 'https://game.invalid') return r.abort()
      const path = url.pathname.slice(1) || 'index.html'
      let body = await readFile(join(base, path))
      if (path.startsWith('assets/index-') && path.endsWith('.js')) {
        const source = body.toString()
        const draw = source.match(/([\w$]+)\.render\(([\w$]+),([\w$]+)\)/)
        if (draw) {
          const [, renderer, , camera] = draw
          const before =
            'window.cityWorld=$1,window.camera=' +
            camera +
            ',window.gpu=' +
            renderer +
            ',window.gpu.info.autoReset=false,window.gpu.info.reset(),'
          body = source.replace(/([\w$]+)\.frame\([\w$]+,[\w$]+\),/, '$&' + before)
        }
      }
      await r.fulfill({
        body,
        contentType: {
          '.html': 'text/html',
          '.js': 'text/javascript',
          '.css': 'text/css',
          '.json': 'application/json',
          '.svg': 'image/svg+xml',
          '.jpg': 'image/jpeg',
          '.webp': 'image/webp',
          '.glb': 'model/gltf-binary',
          '.png': 'image/png',
        }[extname(path)],
      })
    })
    // This is exactly the counter used by the new on-screen meter, even
    // when profiling an earlier version from a different build directory.
    await p.addInitScript({ content: 'window.sceneStorage=' + sceneStorage.toString() })
    await p.addInitScript((real) => {
      const native = requestAnimationFrame
      window.requestAnimationFrame = (f) => {
        if (
          !window.loop &&
          document.querySelector('#load')?.value === 9 &&
          f.toString().includes('.render(')
        )
          window.loop = f
        return window.loop === f ? 1 : native(f)
      }
      if (!real)
        for (const name of [
          'clear',
          'drawArrays',
          'drawArraysInstanced',
          'drawElements',
          'drawElementsInstanced',
        ])
          WebGL2RenderingContext.prototype[name] = () => {}
      window.advance = (count) => {
        const times = []
        const pixel = new Uint8Array(4)
        for (let k = 0; k < count; k++) {
          window.clock ??= performance.now()
          const begin = performance.now()
          window.loop((window.clock += 64))
          const gl = window.gpu.getContext()
          // Wait until the backbuffer has actually been drawn. A readback
          // includes driver overhead. This is not a game FPS measurement.
          if (real) gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
          times.push(Math.round(10 * (performance.now() - begin)) / 10)
        }
        return times
      }
    }, draws)
    const query = check
      ? 'spot=parkfold&sky=rain&cycle=1&stats=1&here=26,-34.5,-1.5708,0,64'
      : 'spot=parkfold&sky=day'
    await p.goto('https://game.invalid/?' + query + '&season=spring&people=on')
    await p.waitForSelector('#boot[hidden]', { state: 'attached', timeout: 110000 }).catch(() => {
      throw Error(errors.join(', ') || 'load failed')
    })
    assert.deepEqual(errors, [])
    await p.evaluate(() => {
      if (!window.loop || !window.cityWorld || !window.gpu)
        throw Error('No render probe. Check build instrumentation.')
    })
    if (check) {
      await checkDistricts(p, phone)
      assert.deepEqual(errors, [])
      await p.close()
      continue
    }
    for (const key of selected) {
      const index = spots.findIndex((_, i) => spotKey(i) === key)
      assert.ok(index >= 0)
      for (const sky of ['day', 'rain']) {
        const row = await p.evaluate(
          ({ index, sky, n }) => {
            document.querySelector('#gallery').click()
            document.querySelector('[data-place="' + index + '"]').click()
            document.querySelector('[data-time=' + sky + ']').click()
            const warm = window.advance(2)
            let render = []
            for (let i = 0; i < n; i++) {
              const ms = window.advance(1)[0]
              const { triangles, calls } = window.gpu.info.render
              render.push({ ms, calls, triangles })
            }
            const camera = window.camera
            const { geometries, textures } = window.gpu.info.memory
            return {
              pos: camera.position.toArray(),
              minute: window.cityWorld.minute,
              water: window.cityWorld.wetness,
              ...window.sceneStorage(window.cityWorld.scene),
              textures,
              registered: geometries,
              pixels: [window.gpu.domElement.width, window.gpu.domElement.height],
              compact: window.cityWorld.mobile,
              warm,
              render,
            }
          },
          { index, sky, n },
        )
        assert.deepEqual(errors, [])
        const entry = {
          version,
          browser: b.version(),
          profile: phone ? 'phone' : 'pc',
          ...viewport,
          draws,
          key,
          sky,
          ...row,
        }
        assert.equal(entry.compact, phone, 'wrong device profile')
        assert.ok(
          entry.bytes > 0 && entry.render.every((r) => r.ms > 0 && r.triangles > 0 && r.calls > 0),
        )
        samples.push(entry)
        console.log(JSON.stringify(entry))
      }
    }
    await p.close()
  }
} finally {
  await b.close()
}
if (draws && output) await writeFile(output, JSON.stringify(samples, null, 2) + '\n')
