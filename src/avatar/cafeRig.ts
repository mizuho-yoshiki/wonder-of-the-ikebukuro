import type * as T from 'three'

export type Rig = {
  body: T.Group
  chest: T.Group
  head: T.Group
  arms: T.Group[]
  elbows: T.Group[]
  legs: T.Group[]
  shins: T.Group[]
  boots: T.Group[]
  joint: number
}

// The outer walker survives a change of season. Never retain a discarded skin.
export const rigs = new WeakMap<T.Object3D, Rig>()
export function registerServiceRig(root: T.Object3D, rig: Rig) {
  rigs.set(root, rig)
}
