import { inDrugstore } from './shops/drugPlan.ts'
import { covered, inCafe, inHall } from './district.ts'
import { insideGame } from './nishiike.ts'
import { inPorch } from './west.ts'

const clamp = (v: number) => Math.max(0, Math.min(1, v))
function ease(x: number) {
  const f = clamp(x)
  return f * f * (3 - 2 * f)
}
export const carriesUmbrella = (i: number) => ![4, 12, 17].includes(i)
const glazedInterior = (x: number, z: number) =>
  inHall(x, z) || inCafe(x, z) || insideGame(x, z) || inDrugstore(x, z)

// A wet umbrella stays in the hand under a roof. Only a dry spell long
// enough to put it away, or a longer indoor stay, frees the hand again.
// The wrist first moves the shaft to the side of the head. The runner
// can then open the fabric without sweeping it through the face.
export class UmbrellaMotion {
  private last = NaN
  private x = 0
  private z = 0
  private shelterTime = 0
  private dryTime = 0
  private outsideTime = 0
  private intent = false
  private progress = 0
  private readonly reaction: number
  private readonly duration: number
  spread = 0
  raised = 0
  carry = 0
  constructor(index: number) {
    this.reaction = 0.09 + ((index * 7) % 13) * 0.027
    this.duration = 0.91 + ((index * 11) % 9) * 0.027
  }
  update(t: number, x: number, z: number, rain: boolean) {
    const dt = t - this.last,
      dx = x - this.x,
      dz = z - this.z
    this.last = t
    this.x = x
    this.z = z
    const roof = rain && covered(x, z)
    const indoor = roof && (glazedInterior(x, z) || inPorch(x, z))
    // A camera cut, first sighting or a return from culling starts with the
    // appropriate pose. Pausing the timeline must freeze even a half-open rib.
    if (!Number.isFinite(dt) || dt < 0 || dt > 0.48 || dx * dx + dz * dz > 4) {
      this.intent = rain && !roof
      this.shelterTime = 0
      this.outsideTime = 0
      this.dryTime = 0
      this.carry = rain && !indoor ? 1 : 0
      this.progress = Number(this.intent)
    } else if (dt > 0) {
      this.dryTime = rain ? 0 : this.dryTime + dt
      this.shelterTime = roof ? this.shelterTime + dt : 0
      this.outsideTime = rain && !roof ? this.outsideTime + dt : 0
      const moving = dx * dx + dz * dz > 0.14 * dt * dt
      // The cafe opens directly onto the park. Draw in the ribs just
      // before crossing glass, only when actually walking towards it.
      const near = Math.min(0.38 / dt, 0.68 / Math.max(0.001, Math.hypot(dx, dz)))
      const entering = rain && !indoor && moving && glazedInterior(x + dx * near, z + dz * near)
      let prepare = false
      if (!rain) {
        if (this.dryTime > this.reaction + 0.23) this.intent = false
      } else if (entering) {
        this.intent = false
      } else if (roof) {
        // Keep walking under a shallow awning. Close on a deliberate stop
        // or a longer covered approach.
        const probe = Math.min(0.9 / dt, 1.58 / Math.max(0.001, Math.hypot(dx, dz)))
        const leaving = moving && !covered(x + dx * probe, z + dz * probe)
        if (indoor || (!leaving && this.shelterTime > (moving ? 0.43 : 0.21) + this.reaction))
          this.intent = false
        // Lift a folded umbrella on the way out. Keep the ribs shut
        // until actually clear of the doorway, even if we turn back.
        prepare =
          leaving &&
          !this.intent &&
          this.shelterTime > 0.5 &&
          !covered(x + dx * probe * 0.69, z + dz * probe * 0.69)
      } else if (this.outsideTime > this.reaction) {
        this.intent = true
      }
      const stow = this.dryTime > 4 + this.duration || (indoor && this.shelterTime > 4.6)
      this.carry = clamp(
        this.carry + dt * (this.intent || prepare ? 4.6 : stow && this.progress === 0 ? -1.86 : 0),
      )
      const speed = this.intent ? 1 : indoor || entering ? 1.62 : 1.04
      const change = (dt * speed) / this.duration
      const goal = this.intent
        ? 1
        : prepare || (this.outsideTime > 0 && this.progress > 0)
          ? 0.46
          : 0
      this.progress += Math.max(-change, Math.min(change, goal - this.progress))
    }
    this.raised = ease((this.progress - 0.02) / 0.59)
    this.spread = ease((this.progress - 0.47) / 0.53)
    return this
  }
}
