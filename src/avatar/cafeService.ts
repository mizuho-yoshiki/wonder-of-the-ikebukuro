import * as T from 'three'
import { serviceTime } from '../appointment.ts'
import { cafePickup, terraceAt, terraceYaw } from '../cafeDeck.ts'
import { bake, group, part, round } from './model.ts'

import { rigs, type Rig } from './cafeRig.ts'

const { smoothstep: ease, lerp, clamp } = T.MathUtils
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))
const grip = 0.088,
  palm = 0.396,
  inset = 0.056
const liftOff = 1.98,
  setDown = 3.32,
  pickUp = 4.94

// atelier/cafe.py, sections 06–07. Top at 1.122 + .032, clear strip
// from the cash tray (ends at .487) to the napkin holder (starts at .796).
function at(u: number, v: number, y: number) {
  const [x, z] = terraceAt(u, v)
  return new T.Vector3(x, y, z)
}
const ready = at(21.26, cafePickup.z, cafePickup.y)
const pickup = at(cafePickup.x, cafePickup.z, cafePickup.y)
const stop = at(20.075, 0.84, 0.21)
const aisle = at(19.68, -2.75, 1.82)
const vertical = new T.Vector3(0, 1, 0)

function takeaway(parent: T.Object3D) {
  const cup = group(parent)
  cup.name = 'cafe/takeaway'
  // One rigid batch. A rolled paper foot, printed sleeve, snap-on lid and
  // raised drinking lip leave a silhouette even across the dark worktop.
  function turn(colour: string, profile: number[][]) {
    const points = profile.map(([r, y]) => new T.Vector2(r / 1000, y / 1000))
    part(cup, new T.LatheGeometry(points, 20), colour, 0, 0, 0)
  }
  turn('#fff0ce', [
    [0, 0],
    [31, 0],
    [32, 2],
    [32, 5],
    [45, 112],
    [46, 115],
  ])
  turn('#235a51', [
    [35, 33],
    [37, 34],
    [43.5, 89],
    [42.5, 90],
  ])
  turn('#d6a05e', [
    [42.8, 85],
    [43.5, 85],
    [43.8, 88],
  ])
  turn('#372f2b', [
    [44, 111],
    [48, 112],
    [48, 118],
    [46, 120],
    [44, 120],
    [42, 126],
    [40, 127],
    [35, 127],
    [33, 123],
    [0, 123],
  ])
  round([cup, '#1a1716', 0, 0.127, -0.038, 0.014, 0.001, 0.005])
  for (const x of [-0.004, 0.004])
    part(cup, new T.TorusGeometry(0.01, 0.0014, 4, 16), '#ffe9b2', x, 0.06, 0.0405).rotation.x = 0.12
  cup.position.copy(ready)
  cup.rotation.y = terraceYaw - Math.PI / 2
  return bake(cup)
}

// A joint's non-uniform scale shortens the component of the next limb
// perpendicular to it. Solve d² = (a + b cos k)² + (scale b sin k)².
function bend(a: number, b: number, scale: number, d2: number) {
  const c = a * a + (b * scale) ** 2 - d2,
    ab = a * b
  const root = Math.sqrt(Math.max(0, ab * ab - b * b * (1 - scale * scale) * c))
  return Math.acos(clamp(-c / (ab + root), -1, 1))
}

function step(r: Rig, t: number, weight: number) {
  // The shoes move in succession. Lower the pelvis during the wide stance
  // so the trailing heel stays planted while the leading foot lands.
  // Stay beside the handoff until the guest has lifted the cup. Retreating
  // early put the server out of sight behind the display on tall screens.
  const right = ease(t, 0.09, 0.66) - ease(t, 6.04, 6.47)
  const left = ease(t, 0.66, 1.23) - ease(t, 5.61, 6.04)
  const advance = 0.2 * (right + left)
  const hip = 0.912 - 0.11 * (right - left) ** 2
  r.body.position.z = -advance
  r.body.position.y = lerp(r.body.position.y, (hip - 0.92) * r.body.scale.y, weight)
  r.body.position.x = lerp(r.body.position.x, 0.3 * (right + left), weight)
  for (let j = 0; j < 2; j++) {
    const s = j ? 1 : -1,
      foot = j ? right : left
    const z = advance - 0.013 - s * 0.065 - foot * 0.33
    const y = hip - 0.1145 - 0.16 * foot * (1 - foot)
    const leg = r.legs[j],
      scale = leg.scale.z
    const x = 0.6 * foot - r.body.position.x + 0.04 * s
    const dy = Math.hypot(x, y)
    const knee = bend(0.421, 0.388, scale, dy * dy + z * z)
    const thigh =
      Math.atan2(-z, dy) + Math.atan2(scale * 0.388 * Math.sin(knee), 0.421 + 0.388 * Math.cos(knee))
    leg.rotation.x = lerp(leg.rotation.x, thigh, weight)
    leg.rotation.z = lerp(leg.rotation.z, Math.atan2(x, y), weight)
    r.shins[j].rotation.x = lerp(r.shins[j].rotation.x, -knee, weight)
    r.boots[j].rotation.x = lerp(r.boots[j].rotation.x, knee - thigh, weight)
    r.boots[j].rotation.z = -leg.rotation.z
  }
}

function lean(r: Rig, pitch: number, turn: number, weight: number) {
  const chest = r.chest
  chest.rotation.x = lerp(chest.rotation.x, pitch, weight)
  chest.rotation.y = lerp(chest.rotation.y, turn, weight)
  chest.rotation.z *= 1 - weight
  for (const [j, arm] of r.arms.entries()) {
    arm.position
      .set(j ? r.joint : -r.joint, 0.424, -0.01)
      .applyQuaternion(chest.quaternion)
      .add(chest.position)
  }
}

// Aim the existing right hand. The left hand can keep the folded umbrella.
// The target is the cup's vertical axis, 56 mm in from the palm.
const line = new T.Vector3(),
  pole = new T.Vector3(),
  side = new T.Vector3()
const basis = new T.Matrix4(),
  q = new T.Quaternion(),
  axis = new T.Vector3(1, 0, 0)
const rest = new T.Quaternion().setFromEuler(new T.Euler(-0.42, 0, -0.16))
const twist = new T.Quaternion()
function reach(r: Rig, target: T.Vector3, weight: number) {
  const arm = r.arms[1],
    elbow = r.elbows[1]
  line.copy(target).sub(arm.position)
  const d = line.length(),
    a = -elbow.position.y
  const angle = bend(a, palm, arm.scale.z, d * d - inset * inset)
  const forward = arm.scale.z * palm * Math.sin(angle),
    down = a + palm * Math.cos(angle)
  line.normalize()
  pole.set(0.15, -1, 0.15)
  side.crossVectors(pole, line).normalize()
  pole.crossVectors(line, side)
  // Twist the reach plane so the cup sits against the thumb and fingers.
  const s = clamp(inset / d, 0, 1),
    c = Math.sqrt(1 - s * s)
  line.multiplyScalar(c).addScaledVector(side, s)
  side.crossVectors(pole, line)
  const upper = Math.atan2(forward, down)
  pole.multiplyScalar(-Math.sin(upper)).addScaledVector(line, -Math.cos(upper))
  line.crossVectors(side, pole)
  arm.quaternion.slerp(q.setFromRotationMatrix(basis.makeBasis(side, pole, line)), weight)
  // Roll the forearm about the fixed grip, bringing the thumb over the sleeve.
  twist.setFromAxisAngle(line.set(-inset / arm.scale.x, -palm, 0).normalize(), 0.4)
  elbow.quaternion.slerp(q.setFromAxisAngle(axis, angle).multiply(twist), weight)
}

const aim = new T.Vector3()
function look(r: Rig, target: T.Vector3, weight: number, nod = 0) {
  const { x, y, z } = r.chest.worldToLocal(aim.copy(target)).sub(r.head.position)
  const yaw = clamp(Math.atan2(-x, -z), -0.93, 0.93)
  const pitch = clamp(Math.atan2(y, Math.hypot(x, z)), -0.64, 0.45) - nod
  r.head.rotation.x = lerp(r.head.rotation.x, pitch, weight)
  r.head.rotation.y = lerp(r.head.rotation.y, yaw, weight)
  r.head.rotation.z *= 1 - weight
}

export function cafeService(parent: T.Object3D, guest: T.Group, staff: T.Group) {
  const cup = takeaway(parent)
  const target = new T.Vector3(),
    eye = new T.Vector3(),
    blocker = new T.Vector3()
  let placed = false,
    yielding = 0,
    heading = NaN
  // Run after the ordinary poses. Sample the visit clock directly, including
  // on a pause, a wardrobe change, or the first frame back from culling.
  function update(enabled: boolean, leg: string, t: number, blocked: boolean, dt: number) {
    const lastGrip = cup.position.y + grip
    placed = false
    cup.visible = true
    cup.position.copy(ready)
    cup.rotation.y = terraceYaw - Math.PI / 2
    const buyer = rigs.get(guest),
      server = rigs.get(staff)
    if (!enabled || !buyer || !server || !guest.parent?.visible) {
      yielding = 0
      heading = NaN
      return
    }
    const ordering = leg === 'order'
    const leaving = leg === 'leave' || leg === 'home'
    const carrying = (ordering || leaving) && t >= pickUp
    // A jump to closing time can interrupt the pickup. Once walking, the
    // hand no longer has a target on the worktop.
    if (carrying && leaving) t = serviceTime
    const distance = guest.position.distanceTo(stop)
    const attention = ordering ? 1 : leg === 'enter' || leg === 'leave' ? 1 - ease(distance, 0.45, 2.25) : 0
    const turn = carrying ? ease(t, serviceTime - 0.46, serviceTime) * (1 - ease(distance, 0.05, 0.55)) : 0

    if (ordering) {
      const moving = ease(t, liftOff, setDown)
      cup.position.lerp(pickup, moving)
      cup.position.y += 0.11 * (ease(t, liftOff, 2.44) - ease(t, 2.87, setDown))
      placed = t >= setDown && !carrying
      if (t > liftOff && t < setDown) cup.visible = staff.visible
    }

    if (staff.visible && !staff.userData.departing && attention > 0) {
      staff.rotation.y = lerp(staff.rotation.y, Math.PI / 2 + terraceYaw, attention)
      const working = ordering ? ease(t, 0.03, 0.5) - ease(t, 6.2, serviceTime) : 0
      if (working > 0) {
        step(server, t, working)
        const extend = ease(t, 2.02, 3.2) - ease(t, 3.5, 4.26)
        lean(server, -0.062 - 0.56 * extend, 0.29 * extend, working)
        server.arms[0].quaternion.slerp(rest, working)
        server.elbows[0].quaternion.slerp(q.setFromAxisAngle(axis, 0.72), working)
        const hold = ease(t, 1.12, 1.81) - ease(t, 3.43, 4.25)
        target.copy(cup.position).y += grip
        server.body.worldToLocal(target)
        target.lerp(aim.set(0.164, 1.127, -0.28), 1 - hold)
        target.x += 0.2 * hold * (1 - hold)
        target.y += 0.32 * hold * (1 - hold)
        reach(server, target, working)
      }
      const watch = ordering ? ease(t, 1.33, 1.75) - ease(t, 4.9, 5.35) : 0
      // Acknowledge the order after stepping past the end of the pastry case.
      const nod = ordering ? ease(t, 0.98, 1.235) - ease(t, 1.3, 1.6) : 0
      buyer.head.localToWorld(eye.set(0, 0.14, -0.08))
      const farewell = ordering ? ease(t, 5.38, 5.58) - ease(t, 5.71, 6) : 0
      look(server, eye.lerp(cup.position, watch), attention, 0.24 * nod + 0.13 * farewell)
    }

    if (guest.visible && (ordering || carrying)) {
      const leanIn = ease(t, 3.99, 4.76) - ease(t, 4.99, 5.88)
      if (leanIn > 0) {
        buyer.body.position.x = lerp(buyer.body.position.x, -0.036, leanIn)
        lean(buyer, -0.5, 0.5, leanIn)
      }
      // Lead the pivot into the aisle with the eyes and shoulders. The cup
      // stays level while the feet turn and catch up with the upper body.
      let lead = 0
      if (turn > 0) {
        const p = guest.position
        const yaw = Math.atan2(p.x - aisle.x, p.z - aisle.z) - guest.rotation.y
        lead = turn * (0.57 * wrap(yaw) - 0.36)
        const chest = buyer.chest.rotation
        lean(buyer, chest.x, chest.y + lead, 1)
      } else if (leaving && Number.isFinite(heading)) {
        // After the doorway the path has two quick right-angle turns.
        // Let the hand follow the change in heading a little more slowly.
        lead = clamp(wrap(heading - guest.rotation.y) * Math.exp(-dt * 8), -0.53, 0.53)
      }
      const raise = ease(t, 3.41, 4.06)
      if (raise > 0) {
        const extend = ease(t, 4.04, 4.79) - ease(t, pickUp, 5.83)
        target.copy(pickup).y = leaving ? lastGrip : pickup.y + grip
        buyer.body.worldToLocal(target)
        aim.set(0.17, 1.09, -0.274)
        // Absorb the deck step at the elbow, keeping the lid level.
        if (leaving && Number.isFinite(heading))
          aim.y += clamp(target.y - aim.y, -0.08, 0.08) * Math.exp(-dt * 9)
        if (lead) aim.applyAxisAngle(vertical, lead)
        target.lerp(aim, 1 - extend)
        target.x -= 0.33 * extend * (1 - extend) ** 2
        target.y += 0.39 * extend * (1 - extend)
        reach(buyer, target, raise)
        if (carrying) {
          buyer.elbows[1].localToWorld(cup.position.set(-inset / buyer.arms[1].scale.x, -palm, 0))
          cup.position.y -= grip
          cup.rotation.y = guest.rotation.y + lead
        }
      }
    }
    if (carrying) cup.visible = guest.visible
    heading = carrying && guest.visible ? cup.rotation.y : NaN
    if (guest.visible && attention > 0 && !leaving) {
      const watch = ordering ? ease(t, 2.13, 2.76) - ease(t, 5.32, 5.72) : 0
      const nod = ordering ? ease(t, 5.77, 5.94) - ease(t, 6.01, 6.23) : 0
      server.head.localToWorld(eye.set(0, 0.14, -0.08))
      look(
        buyer,
        eye.lerp(cup.position, watch),
        attention * (1 - ease(t, serviceTime - 0.38, serviceTime)),
        nod * 0.14,
      )
    }
    if (guest.visible && turn > 0) look(buyer, aisle, turn)
    const person = guest.userData.blocker
    if (blocked && person) blocker.set(person[0], guest.position.y + 1.61, person[1])
    yielding = lerp(yielding, Number(blocked && !!person), 1 - Math.exp(-dt * 11))
    if (guest.visible && yielding > 0.002) look(buyer, blocker, yielding)
  }
  return {
    update,
    cup,
    get held() {
      return Number.isFinite(heading)
    },
    get placed() {
      return placed
    },
  }
}
