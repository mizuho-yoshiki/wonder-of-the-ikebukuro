// Offline production builds. The route exercises movement and rendering, not
// iOS process termination. Count only live WebGL2 immutable texture storage.
import { webkit } from 'playwright'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { shopPage } from '../tools/shop-page.mjs'
import { crossings } from '../src/traffic/network.ts'
import { cadence } from './west-circuit-data.mjs'
import { install } from './west-probe.mjs'
import { walks } from '../design/walks.mjs'
import { elevation } from '../src/pavement.ts'
import { floorHeight } from '../src/district.ts'
import { spots } from '../src/shots.ts'
const start = [spots[0].x, spots[0].z]
async function fromPark(walk, sample) {
  const metro = walks.find((w) => w.spot === 'metroroute').path
  const row = walks.find((w) => w.spot === 'gosaro').path
  const path = [
    ...walks.find((w) => w.spot === 'parkfold').path.slice(-2, -1),
    ...metro.slice(0, 16),
    ...row.slice(6, 13),
  ]
  let [x, z] = start
  let dist = 0
  async function go([x2, z2], stop, angles = []) {
    const len = Math.hypot(x2 - x, z2 - z)
    if (len < 0.0001) return
    const n = Math.ceil(len / (2.25 * cadence)),
      yaw = Math.atan2(x2 - x, z - z2)
    const arm = crossings.findIndex(
      ([a, b]) =>
        Math.hypot(a[0] - x, a[1] - z, b[0] - x2, b[1] - z2) < 0.0001 ||
        Math.hypot(b[0] - x, b[1] - z, a[0] - x2, a[1] - z2) < 0.0001,
    )
    for (let j = 0; j < n; j += 26) {
      const chunk = Array.from({ length: Math.min(n - j, 26) }, (_, i) => {
        let u = x + ((j + i + 1) * (x2 - x)) / n,
          v = z + ((j + i + 1) * (z2 - z)) / n
        return [u, v, elevation(u, v) + floorHeight(u, v), yaw, j + i === 0 ? arm : -1, n]
      })
      await walk(chunk)
    }
    x = x2
    z = z2
    dist += len
    if (stop) {
      await sample(stop, yaw)
      for (let a of angles) await sample(stop + '@' + a, a)
    }
  }
  await sample('park', spots[0].yaw, spots[0].pitch)
  await sample('park-east', 1.12)
  for (let i = 0; i < path.length; i++) {
    const a = {
      1: [2.9],
      3: [-1.1],
      7: [2.53],
      10: [0.25],
      14: [-0.3],
      17: [-1.7],
      18: [1.1],
      19: [0.75],
      20: [0.05],
      21: [0.1],
      22: [0.18],
      23: [0.25],
    }[i]
    await go(path[i], a ? 'p' + i : undefined, a)
  }
  for (let i = 1; i <= loops; i++) {
    await go([35.4, -114.7], i + 'in')
    await go([35.4, -118.4], i + 'alley', [1.5, -1.5, 3.13])
    await go([35.4, -114.7], i + 'out')
    await go(row[12], i + 'corner', [0.6, -1.3, -2.75])
    await go(row[11], i + 'door', [0.12])
    await go(row[10], i + 'east', [-0.48, -2.43])
    await go(row[11])
    await go(row[12], i + 'back')
  }
  return dist
}

function monitor() {
  const gl = WebGL2RenderingContext.prototype
  const states = new WeakMap()
  for (const key of ['activeTexture', 'bindTexture', 'deleteTexture', 'texStorage2D']) {
    const real = gl[key]
    gl[key] = function (...args) {
      const result = real.apply(this, args)
      if (!states.has(this))
        states.set(this, { unit: 0, bytes: 0, peak: 0, sizes: new WeakMap(), bound: new Map() })
      const s = states.get(this)
      const [target, levels, format, w, h] = args
      const slot = s.unit + '-' + target
      if (key === 'activeTexture') s.unit = target
      if (key === 'bindTexture') s.bound.set(slot, levels)
      if (key === 'deleteTexture') {
        s.bytes -= s.sizes.get(target) || 0
        s.sizes.delete(target)
      }
      if (key === 'texStorage2D') {
        const texture = s.bound.get(slot)
        const bpp =
          {
            [this.RGBA16F]: 8,
            [this.RGBA32F]: 16,
            [this.R8]: 1,
            [this.RG8]: 2,
            [this.RGB8]: 3,
            [this.DEPTH_COMPONENT16]: 2,
            [this.RG32F]: 8,
          }[format] || 4
        let n = 0
        for (let i = 0; i < levels; i++)
          n +=
            Math.max(1, w >> i) * Math.max(1, h >> i) * bpp * (target === this.TEXTURE_CUBE_MAP ? 6 : 1)
        s.bytes += n - (s.sizes.get(texture) || 0)
        s.sizes.set(texture, n)
        s.peak = Math.max(s.peak, s.bytes)
      }
      return result
    }
  }
  window.storage = () => {
    const { bytes, peak } = states.get(window.shop.gpu.getContext())
    return { bytes, peak }
  }
}

const loops = 2
const lite = process.env.LITE === '1'
const browser = await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
try {
  const runner = {
    async newPage(options) {
      const page = await browser.newPage(options)
      await page.addInitScript(monitor)
      return page
    },
  }
  const { p, errors } = await shopPage(runner, {
    phone: true,
    lite,
    sky: 'night',
    clock: '19:44',
    season: 'winter',
    seed: 1616,
    view: null,
    spot: '1',
    traffic: true,
    people: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  })
  const initial = await p.evaluate(install, {
    start,
    crossings,
    dt: cadence,
    phone: true,
    lite,
    minute: 1184,
    sky: 'night',
    season: 'winter',
  })
  const frames = []
  const metres = await fromPark(
    (chunk) => p.evaluate((a) => window.west.walk(a), chunk),
    async (id, yaw, pitch) => {
      await p.waitForFunction(() => window.west.settle(), null, { polling: 80, timeout: 60000 })
      const frame = await p.evaluate(
        (args) => {
          const { x, z, calls, triangles, textures, drawn, loaded } = window.west.render(args)
          return {
            x,
            z,
            calls,
            triangles,
            textures,
            drawn: drawn.length,
            loaded: loaded.length,
            ...window.storage(),
          }
        },
        { id, yaw, pitch },
      )
      frames.push({ id, ...frame })
      assert.deepEqual(errors, [])
    },
  )
  const peakMiB = frames.at(-1).peak / 1048576
  const back = (i) => frames.find((f) => f.id === i + 'back').bytes
  if (process.env.OUTPUT)
    await writeFile(process.env.OUTPUT, JSON.stringify({ initial, metres, frames }))
  console.log({
    lite,
    metres,
    frames: frames.length,
    peakMiB,
    returnDeltaMiB: (back(2) - back(1)) / 1048576,
  })
  assert.equal(frames.length, 58)
  assert.ok(metres > 238)
  assert.ok(peakMiB > 100 && peakMiB < Number(process.env.LIMIT_MIB || 420))
  assert.ok(back(2) - back(1) < 4 * 1048576)
} finally {
  await browser.close()
}
