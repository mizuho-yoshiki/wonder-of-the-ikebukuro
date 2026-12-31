// The tree in the avenue view hides the ninth blade sign. Approach it from
// both ends of Komachi-dori, then check that each lamp follows its tenant.
// Sample the actual WebGL output. Comparing the two LODs alone would miss a
// clock or circuit wired incorrectly in both models.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { elevation } from '../src/pavement.ts'

const out = process.env.OUTPUT || '.dev/komachi-lights'
await mkdir(out, { recursive: true })
const b = process.env.WEBKIT_EXECUTABLE_PATH
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH })
  : await chromium.launch({
      executablePath: process.env.CHROME || '/usr/bin/chromium',
      args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
    })
const readings = []
const times = [1850, 1910, 1950, 2010, 2040, 2210, 2250, 2310]
try {
  for (const phone of [false, true]) {
    const profile = phone ? 'phone' : 'pc'
    const views = [
      ['front', phone ? [46.745, -89.033, -0.559, 0.243, 64] : [54.63, -84.34, -0.649, 0.204, 64]],
      ['corner', [37.35, -114.22, -0.466, 0.41, 48]],
      ['lane', [38.31, -135.32, -2.803, 0.26, 48]],
    ]
    const { p, errors } = await shopPage(b, {
      phone,
      lite: phone,
      spot: 'gosaro',
      pose: views[0][1],
      people: false,
      seed: 163,
      viewport: phone ? { width: 390, height: 844 } : { width: 920, height: 560 },
      sky: 'night',
      clock: '19:50',
    })
    for (const [view, pose] of views) {
      const [x, z] = pose
      const h = elevation(x, z)
      await p.evaluate(
        ({ pose: [x, z, yaw, pitch, fov], h }) => {
          const { cam, world: w } = window.shop
          cam.position.set(x, h + 1.61, z)
          cam.rotation.set(pitch, -yaw, 0, 'YXZ')
          cam.fov = fov
          cam.updateProjectionMatrix()
          cam.updateMatrixWorld()
          w.walker.set(x, h, z)
          w.frame(1, 0)
        },
        { pose, h },
      )
      await p.waitForFunction(
        () => {
          const { fronts, world: w } = window.shop
          w.frame(1, 0)
          return fronts.texture.loaded.value === 1 && !fronts.rows.some((r) => r.status === 'loading')
        },
        null,
        { timeout: 90000, polling: 135 },
      )
      for (const clock of times) {
        if (view !== 'front' && clock < 2250) continue
        const stages = await p.evaluate(
          ({ clock, view }) => {
            const { scene, cam, world: w, fronts: f, gpu } = window.shop
            w.minute = Math.floor(clock / 100) * 60 + (clock % 100)
            w.business.step(w.minute, 12)
            for (let i = 0; i < 20; i++) w.frame(1, 0.05)
            const i = f.rows.findIndex((r) => r.site.name === 'goko')
            const row = f.rows[i],
              state = f.states[i],
              site = row.site
            const gl = gpu.getContext()
            const width = gl.drawingBufferWidth,
              height = gl.drawingBufferHeight
            const pixels = new Uint8Array(width * height * 4)
            const face = view === 'front' ? 0 : 1
            const { l, r, width: span } = site.faces[face]
            const c = (r[0] - l[0]) / span,
              s = (r[1] - l[1]) / span
            const eye = (cam.position.x - l[0]) * c + (cam.position.z - l[1]) * s
            const pt = cam.position.clone()
            return [
              [0, 0],
              [1, 0],
              [1, 1],
            ].map(([coverage, detail]) => {
              state.x = coverage
              row.model.update(
                w,
                cam,
                gpu.domElement.height,
                coverage,
                state.y,
                1 - state.y,
                undefined,
                undefined,
                detail,
              )
              gpu.render(scene, cam)
              gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
              if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Invalid render')
              const values = site.boards
                .filter((b) => b.face === face)
                .map((b) => {
                  const u = b.x + 0.098 * Math.sign(eye - b.x)
                  let sum = 0
                  for (let a = 0; a < 5; a++)
                    for (let j = 0; j < 16; j++) {
                      const v = b.y + (a - 2) * 0.13 * b.width
                      const y = b.z + (j - 7.5) * 0.05 * b.height
                      pt.set(l[0] + c * u + s * v, site.level + y, l[1] + s * u - c * v).project(cam)
                      if ([pt.x, pt.y, pt.z].some((n) => Math.abs(n) >= 1))
                        throw Error('Outside frame ' + view)
                      const ix = Math.floor(((pt.x + 1) * width) / 2),
                        iy = Math.floor(((pt.y + 1) * height) / 2)
                      const k = (ix + iy * width) * 4
                      sum += 0.2126 * pixels[k] + 0.7152 * pixels[k + 1] + 0.0722 * pixels[k + 2]
                    }
                  return { label: b.label, y: b.z, luma: Math.round((sum / 80) * 100) / 100 }
                })
              return {
                kind: coverage ? (detail ? 'full' : 'depth') : 'far',
                values,
                png: gpu.domElement.toDataURL().split(',')[1],
              }
            })
          },
          { clock, view },
        )
        for (const { kind, values, png } of stages) {
          const tag = [profile, view, kind, clock].join('-')
          await writeFile(join(out, tag + '.png'), Buffer.from(png, 'base64'))
          readings.push({ profile, view, kind, clock, values })
        }
      }
      console.log(profile, view, 'complete')
    }
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await b.close()
  await writeFile(join(out, 'results.json'), JSON.stringify(readings, null, 2) + '\n')
}

// Use independent expected times. Keep the sky fixed to separate a tenant
// switching off from the ambient light changing at dusk. Fifth-floor prints
// have no lamp. The controls must stay steady while another shop goes dark.
const closes = { eyelash: 1900, clinic: 2000, models: 2030, gym: 2200, sushi: 2300, japan: null }
let off = 0
for (const profile of ['pc', 'phone']) {
  for (const view of ['front', 'corner', 'lane']) {
    const reports = readings.filter((r) => r.profile === profile && r.view === view)
    const labels =
      view === 'front'
        ? ['eyelash', 'gym', 'japan', 'sushi', 'clinic', 'gym', 'japan', 'models']
        : ['sushi']
    const hours = view === 'front' ? times : [2250, 2310]
    assert.equal(reports.length, hours.length * 3)
    let last
    for (const hour of hours) {
      const records = ['far', 'depth', 'full'].map((kind) =>
        reports.find((r) => r.clock === hour && r.kind === kind),
      )
      for (const record of records)
        assert.deepEqual(
          record.values.map((v) => v.label),
          labels,
        )
      labels.forEach((label, i) => {
        const [far, depth, full] = records.map((r) => r.values[i].luma)
        const context = [profile, view, hour, label, i].join('/')
        assert.ok(Math.abs(far - full) < 25, context + ' distant/near luminance')
        assert.ok(Math.abs(depth - full) < 3, context + ' lettering masked by wall')
        if (!last) return
        const shut = closes[label] !== null && last[0].clock < closes[label] && hour > closes[label]
        records.forEach((r, j) => {
          const drop = last[j].values[i].luma - r.values[i].luma
          assert.ok(shut ? drop > 45 : Math.abs(drop) < 9, context + ' ' + r.kind + ' ' + drop)
          if (shut) off++
        })
      })
      last = records
    }
  }
}
assert.equal(off, 48) // 6 on the avenue and 1 seen from both ends, at 2 widths × 3 stages.
console.log('PASS', readings.length, 'frames,', off, 'verified dimming transitions')
