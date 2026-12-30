// Run with npm run test:atelier after a production build. Do not depend
// on external sites or on the local browser's real clipboard.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { allPoints, studyPose } from '../src/shops/studyViews.ts'
import { shopPage } from '../tools/shop-page.mjs'

// Project the actual quantised metal contours onto the opal texture.
// Covers an offset, mirrored UV, covered counter or different typeface,
// independently of the source glyphs and the player's camera.
function cafeLetters() {
  const scene = window.shop.studies.stores.get('cafe').gallery.scene
  scene.updateMatrixWorld(true)
  const face = scene.getObjectByName('study/cafe/Letter')
  const bitmap = face.material.map.image
  const { width, height } = bitmap
  const layer = document.createElement('canvas')
  layer.width = width
  layer.height = height
  const c = layer.getContext('2d', { willReadFrequently: true })
  c.drawImage(bitmap, 0, 0)
  const opal = c.getImageData(0, 0, width, height).data
  c.clearRect(0, 0, width, height)
  const { position, uv } = face.geometry.attributes
  const corners = []
  for (let i = 0; i < position.count; i++) {
    const key = Math.round(uv.getX(i)) + 2 * Math.round(uv.getY(i))
    corners[key] = face.position.clone().fromBufferAttribute(position, i).applyMatrix4(face.matrixWorld)
  }
  const [base, h, v] = corners
  h.sub(base)
  v.sub(base)
  const normal = v.clone().cross(h).normalize()
  h.multiplyScalar(width / h.lengthSq())
  v.multiplyScalar(height / v.lengthSq())
  const pt = base.clone(),
    distances = []
  c.beginPath()
  scene.traverse((m) => {
    if (!m.isMesh || m.isInstancedMesh || m.name !== 'study/cafe/Iron') return
    const {
      attributes: { position },
      index,
    } = m.geometry
    const points = []
    for (let j = 0; j < position.count; j++) {
      pt.fromBufferAttribute(position, j).applyMatrix4(m.matrixWorld).sub(base)
      const depth = -pt.dot(normal),
        x = pt.dot(h),
        y = pt.dot(v)
      if (depth > 0.00025 && depth < 0.005 && x > 0 && x < width && y > 0 && y < height) {
        points[j] = [x, y]
        distances.push(depth)
      }
    }
    for (let j = 0; j < index.count; j += 3) {
      const a = points[index.getX(j)],
        b = points[index.getX(j + 1)],
        d = points[index.getX(j + 2)]
      if (!a || !b || !d) continue
      c.moveTo(...a)
      c.lineTo(...b)
      c.lineTo(...d)
      c.closePath()
    }
  })
  c.fill()
  const metal = c.getImageData(0, 0, width, height).data
  let overlap = 0,
    total = 0
  for (let j = 3; j < opal.length; j += 4) {
    overlap += Math.min(opal[j], metal[j])
    total += Math.max(opal[j], metal[j])
  }
  return {
    width,
    height,
    coverage: overlap / total,
    near: Math.min(...distances),
    far: Math.max(...distances),
  }
}

const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
})
const mobile = process.argv.includes('--pc')
  ? [false]
  : process.argv.includes('--phone')
    ? [true]
    : [true, false]
try {
  for (const phone of mobile) {
    let failed = 0
    const { p, errors, assets } = await shopPage(b, {
      view: null,
      phone,
      spot: 'cafe',
      retail: 'terrace',
      sky: 'dusk',
      atelier: 'old',
      fail(path) {
        return /cafeStudy-/.test(path) && !failed++
      },
    })
    try {
      console.log('Controls', phone ? 'touch' : 'PC')
      await p.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: async (text) => (window.copied = text) },
        })
        window.simulate = () => {
          const g = window.shop.gpu,
            draw = g.render
          g.render = () => {}
          try {
            window.step()
          } finally {
            g.render = draw
          }
        }
      })
      const tick = async (draw = false) =>
        p.evaluate((draw) => {
          if (draw) window.step()
          else window.simulate()
          const { cam, world, gpu, studies } = window.shop
          const el = document.querySelector('#atelier')
          const names = [...studies.stores.values()]
            .filter((s) => s.gallery?.scene.visible)
            .map((s) => s.site.name)
          return {
            pose: [
              ...cam.position.toArray(),
              cam.rotation.x,
              cam.rotation.y,
              cam.fov,
              world.minute,
              world.wetness,
            ],
            selected: el.querySelector('select').value,
            status: el.querySelector('output').innerText,
            hidden: el.hidden,
            mode: studies.mode,
            width: gpu.domElement.width,
            names,
          }
        }, draw)
      const wait = async (k, s = 'ready') =>
        p.waitForFunction(([k, s]) => window.shop.studies.stores.get(k)?.status === s, [k, s], {
          polling: 90,
        })
      const click = async (sel) => {
        const button = p.locator(sel)
        await button.waitFor({ state: 'visible' })
        const top = await button.evaluate((el) => {
          const b = el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))
        })
        assert.ok(top, 'overlap ' + sel)
        if (phone) await button.tap()
        else await button.click()
      }
      const select = async (model) => click('#atelier [data-model="' + model + '"]')
      const before = await tick()
      assert.equal(before.selected, 'terrace')
      assert.ok(!assets.some((a) => a.path.includes('Study-')))
      await select('finish')
      await wait('cafe', 'fallback')
      const failedView = await tick()
      assert.deepEqual(failedView.pose, before.pose)
      assert.match(failedView.status, /取得失敗/)
      assert.ok(!failedView.names.includes('cafe'))
      await select('finish')
      await wait('cafe')
      assert.equal(failed, 2)
      const next = await tick(true)
      assert.ok(next.names.includes('cafe'))
      const edges = await p.evaluate(cafeLetters)
      console.log('cafe sign mask / metal', edges)
      assert.ok(edges.coverage > 0.88 && edges.near > 0.001 && edges.far < 0.004, JSON.stringify(edges))
      assert.deepEqual(next.pose, before.pose)
      // Exercise both shader branches in the same real GPU pass, including
      // the legacy ShaderMaterial clones. The next tick restores the pose.
      const mixture = await p.evaluate(() => {
        const { gpu, cam, scene, studies, world } = window.shop
        const c = studies.stores.get('cafe')
        const d = world.mobile ? 34 : 42.5
        cam.position.copy(c.site.origin)
        cam.position.x -= d
        cam.position.y = 1.61
        cam.lookAt(c.site.origin)
        studies.select('finish')
        const side = [c.site.original, c.gallery.scene].map((root) => {
          const list = []
          root.traverseVisible((mesh) => {
            if (!mesh.isMesh) return
            const save = mesh.onBeforeRender
            let drawn = false
            mesh.onBeforeRender = function (...args) {
              drawn = true
              save.apply(this, args)
            }
            list.push(() => {
              mesh.onBeforeRender = save
              return drawn
            })
          })
          return list
        })
        gpu.render(scene, cam)
        const gl = gpu.getContext()
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
        return side.map((list) => list.filter((check) => check()).length)
      })
      assert(
        mixture.every((n) => n > 0),
        JSON.stringify(mixture),
      )
      await tick()
      await select('form')
      const form = await tick()
      assert.equal(form.mode, 'form')
      assert.deepEqual(form.pose, before.pose)
      if (phone) {
        for (const portrait of [false, true]) {
          const viewport = portrait ? { width: 390, height: 844 } : { width: 844, height: 390 }
          await p.setViewportSize(viewport)
          await p.waitForFunction((isTall) => window.shop.cam.aspect < 1 === isTall, portrait, {
            polling: 100,
          })
          const updated = await tick()
          const expected = studyPose(allPoints[0].stop, portrait)
          assert(
            Math.hypot(
              updated.pose[0] - expected.x,
              updated.pose[2] - expected.z,
              updated.pose[5] - expected.fov,
            ) < 0.00001,
            JSON.stringify(updated.pose),
          )
        }
      }
      await click('#atelierQuality')
      const lite = await tick()
      assert.deepEqual(lite.pose, before.pose)
      assert.ok(lite.width < before.width)
      await click('#how')
      await p.locator('#copyPlace').click()
      const copied = new URL(await p.evaluate(() => window.copied))
      assert.ok(!copied.searchParams.has('lite'))
      for (const [key, value] of Object.entries({
        atelier: 'form',
        scale: '68',
        retail: 'terrace',
        at: '17:34',
      })) {
        assert.equal(copied.searchParams.get(key), value)
      }
      // Verify that a player copying measurements sees the right shop,
      // condition and version after a live change, never a previous sample.
      await p.locator('#meterToggle').click()
      for (const [variant, caption] of [
        ['form', '新形状'],
        ['finish', '仕上げ'],
      ]) {
        await select(variant)
        await p.evaluate(() => {
          for (let i = 0; i < 12; i++) window.simulate()
        })
        await click('#how')
        const report = await p.locator('#meterReport').innerText()
        assert(
          report.includes(caption) &&
            report.includes('全景') &&
            report.includes('17:34') &&
            report.includes('68%'),
          report,
        )
        if (variant === 'finish') await p.locator('#meterToggle').click()
        else await p.evaluate(() => document.querySelector('dialog[open]').close())
      }
      await p.locator('#atelier select').selectOption('cafe-2')
      assert.equal((await tick()).selected, 'cafe-2')
      await click('#next')
      const pharmacy = await tick()
      assert.equal(pharmacy.selected, 'drug-2')
      await wait('drug')
      const stores = await p.evaluate(() =>
        [...window.shop.studies.stores].filter(([, r]) => r.gallery).map(([k]) => k),
      )
      assert.deepEqual(stores, ['drug'])
      // With the pharmacy's street in memory, check *all* its poses,
      // including the portrait variants and the rail next to the corner.
      const available = allPoints.filter((p) => p.name === 'drug').map((p) => studyPose(p.stop, phone))
      assert.deepEqual(
        await p.evaluate(
          (stops) => stops.filter(({ x, z }) => !window.shop.world.clear(x, z, 0.255)),
          available,
        ),
        [],
      )
      await click('#next')
      const pub = await tick()
      assert.equal(pub.selected, 'izakaya-2')
      await wait('izakaya')
      await select('finish')
      const current = await tick(true)
      assert.ok(current.names.includes('izakaya'))
      await select('old')
      const legacy = await tick()
      assert.deepEqual(legacy.names, [])
      await click('#atelier [data-leave]')
      const walk = await tick()
      assert.equal(walk.mode, undefined)
      assert.equal(walk.hidden, true)
      assert.deepEqual(walk.pose, legacy.pose)
      assert.ok(!new URL(p.url()).searchParams.has('atelier'))
      assert.deepEqual(errors, [])
      console.log('503, retry, live LOD, rotation, pose, quality, place link, next, eviction and exit OK')
    } finally {
      console.log(errors)
      await p.close()
    }
  }
} finally {
  await b.close()
}
