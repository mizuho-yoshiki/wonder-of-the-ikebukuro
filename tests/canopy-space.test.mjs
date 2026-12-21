import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { CanopySpace, registerCanopy } from '../src/avatar/canopySpace.ts'

function walker(x, z, yaw) {
  const root = new T.Group(),
    hand = new T.Group(),
    grip = new T.Group(),
    ribs = new T.Group()
  root.add(hand)
  hand.add(grip)
  grip.add(ribs)
  root.userData.umbrella = 1
  root.position.set(x, 0, z)
  hand.position.y = 1.2
  hand.rotation.y = yaw
  hand.scale.set(0.95, 1, 1.06)
  registerCanopy(root, ribs)
  return { root, grip, center: () => ribs.localToWorld(new T.Vector3(0, 0.742, 0)) }
}

test('三方向からの傘を握り位置を変えずによけ、停止中は保持し、離れた後は少しずつ戻す', () => {
  const space = new CanopySpace()
  const left = walker(-0.41, 0, 2),
    right = walker(0.41, 0, -0.3),
    player = walker(0, 0.72, 0.3)
  const all = [left, right, player],
    eye = new T.Vector3()
  function step(dt = 1 / 60) {
    for (const a of all) a.grip.quaternion.identity()
    space.update([left.root, right.root], player.root, eye, dt)
  }
  const hands = all.map((a) => a.grip.getWorldPosition(new T.Vector3()))
  for (let i = 0; i < 42; i++) step()
  for (const [i, a] of all.entries()) {
    assert.ok(a.grip.getWorldPosition(new T.Vector3()).distanceTo(hands[i]) < 1e-6)
    for (const b of all) if (a !== b) assert.ok(a.center().distanceTo(b.center()) > 1.16)
    assert.ok(a.grip.quaternion.angleTo(new T.Quaternion()) < 0.43)
  }
  const last = left.center()
  step(0)
  assert.ok(last.distanceTo(left.center()) < 1e-6)
  player.root.visible = false
  right.root.userData.umbrella = 0
  step()
  assert.ok(left.center().x > last.x && left.center().x < -0.48)
  for (let i = 0; i < 40; i++) step()
  assert.equal(left.center().x, -0.41)
})
