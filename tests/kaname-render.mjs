// Check the shipped shaders on the road and pavement textures from the
// production build. The only test hook is in the local browser response.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { shopPage } from '../tools/shop-page.mjs'
import { atOffice } from '../src/shops/junctionSites.ts'
import { kanameCrossings } from '../src/kanamePlan.ts'
import { towerSide } from '../src/kanameGarden.ts'
import { elevation } from '../src/pavement.ts'

const pads = []
function probe(kind, [x, z]) {
  pads.push({ kind, x, y: elevation(x, z), z })
}
// From one end of the lobby to the other. Cover the boundary between
// private stone and the public sidewalk in the surveyed road polygons.
for (let u = 0.5; u <= 11.5; u += 0.25)
  for (let d = -0.5; d >= -3.25; d -= 0.25) probe('west', atOffice(u, d))
for (let x = -148; x <= -131; x += 0.25)
  for (let d = 1.5; d <= 4; d += 0.25) probe('north', towerSide(x, d))
for (let z = -165; z <= -158; z += 0.25) probe('road', [-161.92, z])
probe('tactile', kanameCrossings[2][1])
probe('tactile', [-154.624, -167.585])

async function checkStone(page) {
  const results = await page.evaluate((checks) => {
    const { cam, scene, gpu } = window.shop
    const floor = scene.getObjectByName('Ground / mapped approaches')
    const material = floor.material
    const compile = material.onBeforeCompile
    // Return the classifications from the middle of the ground shader,
    // before shadows, postprocessing and weather can change luminance.
    material.onBeforeCompile = (program, renderer) => {
      compile.call(material, program, renderer)
      const marker = 'vec4 fine=texture2D(grain,pt*.426);'
      if (!program.fragmentShader.includes(marker)) throw Error('Missing paving hook')
      program.fragmentShader = program.fragmentShader.replace(
        marker,
        'gl_FragColor=vec4(facadeSeam,setts,mapped.a,1.); return;\n' + marker,
      )
    }
    material.customProgramCacheKey = () => 'west-paving-test'
    material.needsUpdate = true
    floor.layers.set(24)
    cam.layers.set(24)
    cam.position.set(-146, 42, -160)
    cam.rotation.set(-Math.PI / 2, 0, 0)
    cam.fov = 54
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld(true)
    gpu.render(scene, cam)
    const gl = gpu.getContext()
    const w = gl.drawingBufferWidth,
      h = gl.drawingBufferHeight
    const image = new Uint8Array(w * h * 4)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, image)
    if (gl.getError() || gl.isContextLost()) throw Error('No paving samples')
    return checks.map(({ kind, x, y, z }) => {
      const q = cam.position.clone().set(x, y, z).project(cam)
      const px = Math.floor((1 + q.x) * 0.5 * w)
      const py = Math.floor((1 + q.y) * 0.5 * h)
      if (px < 0 || px >= w || py < 0 || py >= h) throw Error('Sample outside viewport')
      const pos = (py * w + px) * 4
      return [kind, ...image.slice(pos, pos + 3)]
    })
  }, pads)
  const counts = {}
  const mismatches = []
  for (const [i, [kind, large, sett, alpha]] of results.entries()) {
    const face = kind === 'west' || kind === 'north'
    counts[kind] = (counts[kind] || 0) + 1
    if (
      large > 127 !== face ||
      (face && Math.abs(sett - 255 * (kind === 'west' ? 0.06 : 0.11)) > 2) ||
      alpha > 214 !== (kind !== 'road')
    )
      mismatches.push([pads[i], large, sett, alpha])
  }
  console.log('paving', counts, 'mismatch', mismatches.length)
  assert.deepEqual(mismatches.slice(0, 3), [])
}

// Keep the real skin, lighting, texture sampler and material. Compare an
// opaque piece of untiled clothing with its own vertex colours, with
// the skin texture unbound. This catches broken zero-gradient samples.
async function checkClothes(page) {
  const result = await page.evaluate(() => {
    const { cam, scene, gpu } = window.shop
    const people = scene.getObjectByName('residents')
    const candidates = []
    people.traverseVisible((mesh) => {
      if (
        !mesh.isSkinnedMesh ||
        !mesh.material.userData?.mix ||
        mesh.geometry.drawRange.start !== 0 ||
        mesh.material.userData.amount.value <= 0.75
      )
        return
      let parent = mesh
      while (parent.parent !== people) parent = parent.parent
      if (parent.name.startsWith('crossing/'))
        candidates.push({ mesh, parent, range: parent.position.distanceTo(cam.position) })
    })
    const { mesh, parent } = candidates.sort((a, b) => a.range - b.range)[0]
    const material = mesh.material
    if (!material.map) throw Error('No skin texture bound')
    const layer = 23
    scene.traverse((o) => {
      if (o.isLight) o.layers.enable(layer)
    })
    mesh.layers.set(layer)
    cam.layers.set(layer)
    material.userData.amount.value = 1
    material.userData.mix.value = 0
    mesh.frustumCulled = false
    const aim = parent.position.clone()
    aim.y += 0.92
    cam.position.copy(aim)
    cam.position.x += Math.sin(parent.rotation.y) * 2.82
    cam.position.z += Math.cos(parent.rotation.y) * 2.82
    cam.lookAt(aim)
    cam.fov = 45
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld(true)
    const gl = gpu.getContext()
    const w = gl.drawingBufferWidth,
      h = gl.drawingBufferHeight
    const width = Math.floor(h * 0.031),
      height = Math.floor(h * 0.05)
    function pixels() {
      gpu.render(scene, cam)
      const values = new Uint8Array(width * height * 4)
      gl.readPixels(
        Math.floor((w - width) / 2),
        Math.floor(h * 0.58),
        width,
        height,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        values,
      )
      if (gl.getError() || gl.isContextLost() || !gpu.info.render.calls)
        throw Error('Failed to read torso')
      return values.filter((_, i) => i % 4 !== 3)
    }
    const actual = pixels()
    material.map = null
    material.needsUpdate = true
    const expected = pixels()
    const sort = (arr) => arr.sort()[Math.floor(arr.length / 2)]
    const diff = actual.map((v, i) => Math.abs(v - expected[i]))
    return { sample: parent.name, colour: sort(actual), reference: sort(expected), delta: sort(diff) }
  })
  console.log('clothing', result)
  assert.ok(result.reference > 15 && result.colour > 15 && result.delta <= 1)
}

async function check(browser, phone) {
  const { p, errors } = await shopPage(browser, {
    phone,
    spot: 'futamata',
    view: null,
    sky: 'day',
    season: 'autumn',
    clock: '13:36',
    seed: 13,
    people: true,
    viewport: { width: phone ? 440 : 772, height: 496 },
  })
  try {
    await p.evaluate(() => window.step(1))
    await checkClothes(p)
    await checkStone(p)
    assert.deepEqual(errors, [])
  } finally {
    await p.close()
  }
}
for (const phone of [false, true]) {
  const wk = phone && process.env.WEBKIT_EXECUTABLE_PATH
  const browser = wk
    ? await webkit.launch({ executablePath: wk })
    : await chromium.launch({
        executablePath: process.env.CHROME || '/usr/bin/chromium',
        args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
      })
  try {
    await check(browser, phone)
  } finally {
    await browser.close()
  }
  console.log('PASS', phone ? 'phone' : 'pc', browser.browserType().name())
}
