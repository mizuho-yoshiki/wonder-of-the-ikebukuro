// Installed only in the intercepted local copy. Check each actual crossing
// against the live traffic lights before using their phase and duration.
export function install({ season = 'autumn', start, crossings, dt, phone, lite, minute, sky, reload }) {
  const { world: w, cam, gpu, scene, mirror, studies, fronts, optician } = window.shop
  const { activeLife: life, roadTest: road } = window
  let { x, z } = w.walker
  const gl = gpu.getContext()
  const scale =
    (phone ? Math.min(devicePixelRatio, Math.sqrt(880000 / (innerWidth * innerHeight)), 1.75) : 1) *
    (lite ? 0.68 : 1)
  const size = [gl.drawingBufferWidth, gl.drawingBufferHeight]
  if (
    !life?.update ||
    life.blocks !== road.blocks ||
    !w.detailedShops ||
    w.mobile !== (phone || lite) ||
    w.season !== season ||
    w.minute !== minute ||
    w.wetness > 0 !== (sky === 'rain') ||
    size[0] !== Math.floor(innerWidth * scale) ||
    size[1] !== Math.floor(innerHeight * scale) ||
    Math.hypot(x - start[0], z - start[1], cam.position.x - x, cam.position.z - z) > 1e-5 ||
    !w.clear(x, z) ||
    (reload && performance.getEntriesByType('navigation')[0].type !== 'reload')
  )
    throw Error('Startup ' + JSON.stringify({ x, z, size, minute: w.minute, wet: w.wetness, reload }))
  for (const [i, [[a, b], [u, v]]] of crossings.entries()) {
    const s = road.signals[i]
    if (
      s.i !== i ||
      Math.hypot(s.x - a, s.z - b, s.x + s.dx * s.length - u, s.z + s.dz * s.length - v) > 1e-5
    )
      throw Error('Wrong signal ' + i)
  }
  const pose = [cam.rotation.x, -cam.rotation.y, cam.fov]
  const visits = {},
    current = new Map(),
    signals = []
  let time = 0,
    steps = 0,
    blocked = 0
  function track(name, status, root) {
    if (status === 'fallback' || status === 'error') throw Error('Missing ' + [name, x, z])
    if (status === 'ready' && root?.parent !== scene) throw Error('Detached ' + name)
    const previous = current.get(name)
    if (previous === root) return
    const counts = (visits[name] ??= { loads: 0, releases: 0 })
    if (previous) {
      if (previous.parent) throw Error('Retained ' + name)
      counts.releases++
      current.delete(name)
    }
    if (root) {
      counts.loads++
      current.set(name, root)
    }
  }
  function advance(delta) {
    time += delta
    w.business.step(w.minute, delta)
    studies.prepareFloor(delta)
    life.update(delta, x, z, true, sky)
    w.detail.update(x, z)
    w.frame(time, delta)
    for (const r of fronts.rows) track(r.site.name, r.status, r.model?.scene)
    for (const [name, r] of studies.stores) track(name, r.status, r.gallery?.scene)
    track(
      'owndays',
      optician.status,
      optician.status === 'ready'
        ? (current.get('owndays') ?? scene.getObjectByName('bel/model'))
        : undefined,
    )
  }
  function look(pitch, yaw, fov) {
    cam.rotation.set(pitch, -yaw, 0, 'YXZ')
    cam.fov = fov
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  function walk(batch) {
    for (const [u, v, floor, yaw, arm, n] of batch) {
      const [a, b] = w.move(x, z, u - x, v - z)
      if (Math.hypot(a - u, b - v) > 1e-5 || Math.hypot(u - x, v - z) > 0.15)
        throw Error('Blocked or discontinuous step ' + [steps, x, z, u, v, a, b])
      look(0.035, yaw, phone ? 77 : 64)
      const signal = road.signals[arm]
      let waited = 0
      while (
        (signal && (!signal.greenMan || signal.walkDuration - signal.elapsed < n * dt + 0.15)) ||
        life.blocks(x, z, a, b) ||
        life.visitor.inWay(x, z, a, b)
      ) {
        if (++waited * dt > 128) throw Error('Traffic did not clear ' + [x, z, arm])
        advance(dt)
      }
      if (signal) signals.push({ arm, waitSeconds: Math.round(waited * dt * 10) / 10 })
      else blocked += waited
      x = a
      z = b
      steps++
      w.walker.set(x, floor, z)
      cam.position.set(x, floor + 1.61, z)
      cam.updateMatrixWorld()
      advance(dt)
    }
  }
  function settle() {
    advance(0)
    return (
      !w.detail.stats().pending &&
      fronts.texture.loaded.value === 1 &&
      optician.status !== 'loading' &&
      [...fronts.rows, ...studies.stores.values()].every((r) => r.status !== 'loading')
    )
  }
  function render({ id, yaw, pitch = 0.075, capture }) {
    if (id === 'gosaro' || id === 'return') look(...pose)
    else if (yaw !== undefined) look(pitch, yaw, phone ? 92 : 64)
    // Finish both temporal fades after the last decode, even on a cold start.
    for (let j = 0; j < 14; j++) advance(dt)
    const draws = new Set(),
      saved = new Map()
    gpu.info.reset()
    gpu.shadowMap.needsUpdate = true
    const frame = gpu.info.render.frame
    const pixels = new Uint8Array(size[0] * size[1] * 4)
    // Observe the main pass only. A prefetched or mirror-only building
    // cannot satisfy the simultaneous drawing check.
    for (const [name, root] of current)
      root.traverseVisible((obj) => {
        if (!obj.isMesh) return
        const previous = obj.onBeforeRender
        saved.set(obj, previous)
        obj.onBeforeRender = function (...args) {
          if (args[2] === cam) draws.add(name)
          return previous.apply(this, args)
        }
      })
    const begin = performance.now()
    let reflected
    try {
      mirror(gpu, cam, 10000 + time)
      reflected = gpu.info.render.frame !== frame
      gpu.render(scene, cam)
      gl.readPixels(0, 0, ...size, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    } finally {
      for (const [obj, fn] of saved) obj.onBeforeRender = fn
    }
    const renderReadMs = Math.round(performance.now() - begin)
    let low = Infinity,
      high = -Infinity
    for (let i = 0; i < pixels.length; i += 4 * 101) {
      const light = pixels[i] + pixels[i + 1] + pixels[i + 2]
      low = Math.min(low, light)
      high = Math.max(high, light)
    }
    const { calls, triangles } = gpu.info.render
    if (
      gl.isContextLost() ||
      gl.getError() !== gl.NO_ERROR ||
      !calls ||
      !triangles ||
      high - low < 10 ||
      !w.clear(x, z) ||
      reflected !== (sky === 'rain') ||
      w.minute !== minute ||
      w.detail.stats().pending
    )
      throw Error('Invalid frame ' + [id, x, z, calls, triangles, low, high, reflected, w.minute])
    return {
      x,
      z,
      yaw: -cam.rotation.y,
      calls,
      triangles,
      reflected,
      renderReadMs,
      ...gpu.info.memory,
      programs: gpu.info.programs.length,
      geometryBytes: window.sceneStorage(scene).bytes,
      loaded: [...current.keys()].sort(),
      drawn: [...draws].sort(),
      jpeg: capture ? gpu.domElement.toDataURL('image/jpeg', 0.9).split(',')[1] : undefined,
    }
  }
  // Keep the surrounding sky fixed. Inspect the actual roller group, the
  // shop's power and the neighbouring store with different service hours.
  function hours() {
    const shop = fronts.rows.findIndex((r) => r.site.name === 'passage')
    const other = fronts.rows.findIndex((r) => r.site.name === 'bic')
    const roller = current.get('passage')?.getObjectByName('roller/passage')
    if (!roller?.children.length || fronts.states[shop].x !== 1 || fronts.states[other].x !== 1)
      throw Error('Shop or shutter absent')
    const rows = []
    try {
      for (const [at, power, nearby] of [
        [660, 0, 1],
        [663, 0.5, 1],
        [666, 1, 1],
        [1374, 1, 0],
        [1377, 0.5, 0],
        [1380, 0, 0],
      ]) {
        w.minute = at
        w.frame(time, 0)
        const state = [at, fronts.states[shop].y, fronts.states[other].y, roller.visible, roller.scale.y]
        if (
          state[1] !== power ||
          state[2] !== nearby ||
          state[3] !== power < 1 ||
          state[4] !== Math.max(0.001, 1 - power)
        )
          throw Error('Shutter ' + state)
        rows.push(state)
      }
    } finally {
      w.minute = minute
      w.frame(time, 0)
    }
    return rows
  }
  window.west = {
    walk,
    settle,
    render,
    hours,
    stats: () => ({ visits, steps, signals, blockedSeconds: Math.round(blocked * dt) }),
  }
  return { size, startupMs: Math.round(window.gameLoaded), pose }
}
