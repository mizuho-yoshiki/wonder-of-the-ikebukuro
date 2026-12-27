// Visit both ends of the study area repeatedly. The normal Three.js renderer
// allocates all geometry and textures at each stop. Intermediate clock ticks
// only settle streaming. Do not treat these as frame-rate measurements.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
})
try {
  for (const phone of [false, true]) {
    const { p, errors } = await shopPage(browser, {
      view: null,
      spot: 'cafe',
      retail: 'terrace',
      atelier: 'finish',
      phone,
      people: false,
    })
    try {
      await p.evaluate(() => {
        const seen = new WeakSet()
        const observers = new WeakSet()
        const live = { meshes: 0, geometries: 0, materials: 0, textures: 0 }
        const totals = { ...live }
        // Never retain a reference to a model after leaving the district.
        function watch(obj, key) {
          if (!obj || seen.has(obj)) return
          seen.add(obj)
          totals[key]++
          live[key]++
          const disposed = () => {
            live[key]--
          }
          observers.add(disposed)
          obj.addEventListener('dispose', disposed)
        }
        window.audit = {
          live,
          totals,
          detached() {
            // As in tests/districts.mjs, the renderer registers its dispose
            // callback on first use. Exclude the audit's own listeners.
            const { gpu, world } = window.shop
            const attached = new Set()
            world.scene.traverse((o) => {
              const g = o.geometry
              if (g?._listeners?.dispose?.some((fn) => !observers.has(fn))) attached.add(g)
            })
            return gpu.info.memory.geometries - attached.size
          },
          watchStore(scene) {
            scene.traverse((o) => {
              if (o.isInstancedMesh) watch(o, 'meshes')
              if (!o.geometry) return
              watch(o.geometry, 'geometries')
              watch(o.material, 'materials')
              watch(o.material.map, 'textures')
            })
          },
          settle() {
            const { gpu, world } = window.shop
            const render = gpu.render
            gpu.render = () => {}
            try {
              for (let i = 0; i < 90; i++) {
                window.step()
                if (i > 5 && !world.detail.stats().pending) return
              }
              throw Error('Street detail still pending')
            } finally {
              gpu.render = render
            }
          },
        }
      })
      const visits = new Map()
      for (let lap = 0; lap < 4; lap++) {
        for (const [key, stop] of [
          ['cafe', 'terrace'],
          ['izakaya', 'izakaya-1'],
          ['drug', 'medfront'],
        ]) {
          await p.evaluate((stop) => {
            const field = document.querySelector('#atelier select')
            field.value = stop
            field.dispatchEvent(new Event('change'))
            window.audit.settle()
          }, stop)
          await p.waitForFunction(
            (key) => {
              const { stores } = window.shop.studies
              return (
                stores.get(key).status === 'ready' &&
                [...stores.values()].every((r) => r.status !== 'loading')
              )
            },
            key,
            { polling: 100 },
          )
          const snapshot = await p.evaluate((key) => {
            const { studies, gpu } = window.shop
            studies.select('finish')
            for (const row of studies.stores.values()) {
              if (row.gallery) window.audit.watchStore(row.gallery.scene)
            }
            if (!studies.stores.get(key).gallery.scene.visible)
              throw Error('Expected visible ' + key)
            window.step()
            return {
              live: window.audit.live,
              registered: { ...gpu.info.memory },
              detached: window.audit.detached(),
              programs: gpu.info.programs.length,
            }
          }, key)
          const id = phone ? 'phone' : 'PC'
          console.log(id, lap + 1, key, JSON.stringify(snapshot))
          assert.equal(snapshot.detached, 0, id + ' ' + key + ' detached geometry')
          // The first visits can warm shared images and pipeline programs.
          if (lap > 0) {
            if (!visits.has(key)) visits.set(key, snapshot)
            assert.deepEqual(
              snapshot.live,
              visits.get(key).live,
              id + ' ' + key + ' retained store data',
            )
          }
        }
      }
      const result = await p.evaluate(() => {
        // Move beyond all three release radii in this isolated test only.
        const { cam, studies } = window.shop
        cam.position.set(-60, 1.61, -130)
        studies.select('old')
        return {
          live: window.audit.live,
          totals: window.audit.totals,
          detached: window.audit.detached(),
        }
      })
      assert.equal(result.detached, 0, 'detached after all three stores unloaded')
      for (const key of Object.keys(result.live)) {
        assert.ok(result.totals[key] > 0, key)
        assert.equal(result.live[key], 0, key)
      }
      console.log('Released', phone ? 'phone' : 'PC', JSON.stringify(result.totals))
      assert.deepEqual(errors, [])
    } finally {
      await p.close()
    }
  }
} finally {
  await browser.close()
}
