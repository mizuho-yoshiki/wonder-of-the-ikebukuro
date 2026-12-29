import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import * as T from 'three'
import { rigs } from '../src/avatar/cafeRig.ts'
import { cafeService } from '../src/avatar/cafeService.ts'
import { cafePickup, terraceAt, terraceYaw } from '../src/cafeDeck.ts'
import { Bounds } from '../src/bounds.ts'
import { cafeBounds, floorHeight } from '../src/district.ts'
import { procession } from '../src/routes.ts'
import { elevation } from '../src/pavement.ts'

// Load the real seasonal skins in Node. Only the Vite asset URL and texture
// drawing need stand-ins. The skeleton and its vertex weights are unmodified.
async function loadActor() {
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier.endsWith('.webp?url')) return next('data:text/javascript,export default ""', context)
      if (specifier.startsWith('.') && !/\.(ts|js)$/.test(specifier)) specifier += '.ts'
      return next(specifier, context)
    },
  })
  const ctx = new Proxy(
    {
      createImageData: (w, h) => ({ data: new Uint8Array(w * h * 4) }),
      createRadialGradient: () => ({ addColorStop() {} }),
    },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  globalThis.Image = class {
    async decode() {}
  }
  try {
    return (await import('../src/avatar/people.ts')).actor
  } finally {
    hooks.deregister()
    delete globalThis.document
    delete globalThis.Image
  }
}
const actor = await loadActor()

function setup() {
  const scene = new T.Scene(),
    people = new T.Group()
  scene.add(people)
  const guest = actor(people, false, 'spring', '#ab432e', 11)
  const staff = actor(people, false, 'spring', '#546e5b', 11, 1, undefined, true)
  const service = cafeService(scene, guest.root, staff.root)
  const cup = scene.getObjectByName('cafe/takeaway')
  function place(who, u, v, yaw) {
    const [x, z] = terraceAt(u, v)
    who.root.position.set(x, 0.21, z)
    who.root.rotation.y = yaw + terraceYaw
  }
  function frame(t, leg = 'order', active = true, dt = 0.04) {
    place(staff, 22.03, 1.41, Math.PI / 2)
    if (leg !== 'leave') place(guest, 20.075, 0.84, -Math.PI / 2)
    guest.pose(0, leg === 'leave' ? 0.87 : 0, 0, t, 1, true)
    staff.pose(0, 0, 0, t + 28, 1, false, 2)
    service.update(active, leg, t, !!guest.root.userData.blocker, dt)
    scene.updateMatrixWorld(true)
  }
  return { scene, guest, staff, service, cup, place, frame }
}

function joints(person) {
  const skin = person.root.getObjectByProperty('isSkinnedMesh', true)
  const joints = skin.skeleton.bones.map((b) => b.parent)
  const arm = joints.findIndex((o) => o.position.y === -0.292 && o.parent.position.x > 0)
  const attributes = skin.geometry.attributes
  const idx = []
  for (let i = 0; i < attributes.position.count; i++)
    if (attributes.skinIndex.getX(i) === arm) idx.push(i)
  assert.ok(idx.length > 100)
  const v = new T.Vector3()
  const inverse = new T.Matrix4().makeRotationY(-terraceYaw)
  function measure(cup) {
    let contact = Infinity
    for (const i of idx) {
      skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld)
      const height = v.y - cup.position.y
      if (height > 0 && height < 0.127) {
        const radius = height > 0.111 ? 0.046 : 0.032 + 0.112 * height
        contact = Math.min(contact, Math.hypot(v.x - cup.position.x, v.z - cup.position.z) - radius)
      }
      const { x, y, z } = v.applyMatrix4(inverse)
      // Worktop, napkin holder with paper, and cash tray in atelier/cafe.py.
      if (x > 20.41 && x < 21.404) assert.ok(y >= 1.154)
      if (x > 20.643 && x < 20.825 && z > 0.787 && z < 1.116) assert.ok(y > 1.412)
      if (x > 20.594 && x < 20.838 && z > 0.167 && z < 0.487) assert.ok(y > 1.193)
    }
    return contact
  }
  return { measure, head: joints[1].parent }
}

test('四季とも受渡しは一杯。袖が台や備品に入らず、手を離れた間は天板が支える', () => {
  const { scene, guest, staff, service, cup, frame } = setup()
  const [x, z] = terraceAt(cafePickup.x, cafePickup.z)
  const shelf = new T.Vector3(x, cafePickup.y, z)
  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    guest.dress(season)
    staff.dress(season)
    frame(0)
    const server = joints(staff),
      buyer = joints(guest)
    const last = cup.position.clone()
    let wasPlaced = false,
      count = 0
    for (let i = 0; i <= 325; i++) {
      const t = i / 50
      frame(t)
      assert.ok(cup.visible && last.distanceTo(cup.position) < 0.028)
      last.copy(cup.position)
      const a = server.measure(cup),
        b = buyer.measure(cup)
      assert.ok(cup.position.y >= cafePickup.y - 1e-6)
      assert.ok(a > -0.009 && b > -0.009)
      if (t >= 1.98 && t < 3.32) assert.ok(a < 0.003 && b > 0.08)
      if (service.placed) {
        if (!wasPlaced) count++
        assert.ok(cup.position.distanceTo(shelf) < 1e-6)
      }
      if (t >= 3.32 && t < 4.94) assert.ok(service.placed)
      if (t >= 4.94) assert.ok(!service.placed && b < 0.003 && a > 0.08)
      wasPlaced = service.placed
    }
    assert.equal(count, 1)
    assert.equal(scene.getObjectsByProperty('name', 'cafe/takeaway').length, 1)
  }
})

test('受け取り後の会釈は最初の挨拶と同じ位置で行い、ケースの陰に戻るのはその後', () => {
  const { staff, guest, frame } = setup()
  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    staff.dress(season)
    guest.dress(season)
    frame(1.24)
    const { head } = rigs.get(staff.root)
    const greeting = head.getWorldPosition(new T.Vector3())
    const position = new T.Vector3()
    for (let i = 320; i <= 342; i++) {
      frame(i / 60)
      assert.ok(head.getWorldPosition(position).distanceTo(greeting) < 0.09)
    }
    frame(6.48)
    assert.ok(head.getWorldPosition(position).distanceTo(greeting) > 0.5)
  }
})

test('応対を切ると静止し、中断・遠景化・衣替え・退店・再訪後も手と品物が一致する', () => {
  const { guest, staff, service, cup, place, frame } = setup()
  const ready = cup.position.clone()
  frame(2.6, 'order', false)
  assert.deepEqual(cup.position, ready)
  frame(2.6)
  const serving = cup.position.clone()
  staff.root.visible = false
  frame(2.6)
  assert.ok(!cup.visible)
  staff.root.visible = true
  staff.dress('winter')
  frame(2.6, 'order', true, 0)
  assert.ok(cup.visible && cup.position.distanceTo(serving) < 1e-6)
  assert.ok(joints(staff).measure(cup) < 0.003)
  frame(2.6, 'leave')
  assert.ok(!service.held && !service.placed && cup.position.equals(ready))
  guest.dress('summer')
  place(guest, 19.68, -2.6, 0.1)
  frame(6.5, 'leave')
  assert.ok(service.held)
  assert.ok(joints(guest).measure(cup) < 0.003)
  guest.root.visible = false
  frame(6.5, 'leave')
  assert.ok(!cup.visible)
  guest.root.visible = true
  frame(0, 'approach')
  assert.ok(cup.visible && cup.position.equals(ready))
})

test('店員は客にうなずき、通路を塞がれた客は相手の方向を見る', () => {
  const { guest, staff, frame } = setup()
  frame(0)
  const server = joints(staff).head,
    buyer = joints(guest).head
  // Include the spine: the step changes torso pitch between the two observations.
  const inclination = () => new T.Vector3(0, 0, -1).transformDirection(server.matrixWorld).y
  frame(0.91)
  const up = inclination()
  frame(1.2)
  assert.ok(inclination() < up - 0.17, 'nod ' + up + ' to ' + inclination())
  frame(0, 'enter')
  const normal = buyer.rotation.y
  guest.root.userData.blocker = terraceAt(20.9, 0.32)
  for (let j = 0; j < 10; j++) frame(0, 'enter')
  assert.ok(buyer.rotation.y > normal + 0.35)
})

test('雨の退店では傘と別の手を使い、段差や曲がり角でもカップを振り回さない', () => {
  const { guest, frame, cup, service, scene } = setup()
  const world = new Bounds()
  cafeBounds(world)
  const { agents, visit } = procession(world, true)
  const walker = agents.find((a) => a.tour.actor === 11)
  const dt = 1 / 30,
    last = new T.Vector3()
  visit.replay(true)
  frame(0)
  const { measure } = joints(guest)
  const umbrella = guest.root.getObjectByName('umbrella/grip')
  let open = false,
    walked = 0
  for (let time = 0; time < 80; time += dt) {
    visit.step(dt, 740, true)
    const leg = visit.stage()
    if (leg === 'done') break
    if (leg !== 'leave' && leg !== 'home') continue
    const [x, z] = walker.p
    guest.root.position.set(x, floorHeight(x, z) + elevation(x, z), z)
    guest.root.rotation.y = -walker.angle
    guest.pose(walker.stride, Math.min(1, walker.speed / 1.18), 0, time, 2, true)
    service.update(true, leg, visit.serving(), false, dt)
    scene.updateMatrixWorld(true)
    assert.ok(cup.visible && measure(cup) < 0.004)
    if (walked++) assert.ok(last.distanceTo(cup.position) < dt * 3)
    last.copy(cup.position)
    if (guest.root.userData.umbrella > 0.8) {
      open = true
      assert.ok(umbrella.getWorldPosition(new T.Vector3()).distanceTo(cup.position) > 0.2)
    }
  }
  assert.ok(open && walked > 500 && visit.stage() === 'done')
})
