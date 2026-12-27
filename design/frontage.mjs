// Survey the actual opaque mesh, including moving door frames, in shop
// coordinates. A reeded pane transmits brightness but hides people. A clear
// pane and an open hatch both allow a view. Ignore tables, food, eaves and
// the street sign: measure the joinery, not the contents or the photograph.
function sections(mesh, low, high, rows, rear = -0.26, front = 0.215, slope = 0) {
  const {
    index,
    attributes: { position: p },
  } = mesh.geometry
  const spans = Array.from({ length: rows }, () => [])
  const pitch = (high - low) / rows
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i),
      b = index.getX(i + 1),
      c = index.getX(i + 2)
    if (
      Math.max(p.getZ(a), p.getZ(b), p.getZ(c)) < rear ||
      Math.min(p.getZ(a), p.getZ(b), p.getZ(c)) > front
    )
      continue
    const min = Math.min(p.getY(a), p.getY(b), p.getY(c)),
      max = Math.max(p.getY(a), p.getY(b), p.getY(c))
    for (let j = Math.max(0, Math.ceil((min - low) / pitch - 0.5)); j < rows; j++) {
      const y = low + pitch * (j + 0.5)
      if (y >= max) break
      const hits = []
      for (const [l, r] of [
        [a, b],
        [b, c],
        [c, a],
      ]) {
        if (y < Math.min(p.getY(l), p.getY(r)) || y >= Math.max(p.getY(l), p.getY(r))) continue
        const t = (y - p.getY(l)) / (p.getY(r) - p.getY(l))
        hits.push([p.getX(l) + t * (p.getX(r) - p.getX(l)), p.getZ(l) + t * (p.getZ(r) - p.getZ(l))])
      }
      if (hits.length !== 2) continue
      const [[x, z], [u, v]] = hits
      if (Math.max(z, v) < rear || Math.min(z, v) > front) continue
      const clip = (d) => x + ((d - z) * (u - x)) / (v - z)
      // Project the clipped intersection back to the shop plane. An
      // oblique ray reveals gaps between a recessed door and its lining.
      const xa =
        z < rear ? clip(rear) - slope * rear : z > front ? clip(front) - slope * front : x - slope * z
      const xb =
        v < rear ? clip(rear) - slope * rear : v > front ? clip(front) - slope * front : u - slope * v
      spans[j].push([Math.min(xa, xb), Math.max(xa, xb)])
    }
  }
  return spans.map((row) => row.sort((a, b) => a[0] - b[0]))
}

export function viewThrough(group, low = 1.05, high = 2.15, rows = 55, yaw = 0) {
  const half = group.userData.frontageWidth / 2
  let clear = 0
  for (const row of sections(group.children[0], low, high, rows, -0.26, 0.215, Math.tan(yaw))) {
    let edge = -half
    for (const [a, b] of row) {
      clear += Math.max(0, Math.min(a, half) - edge)
      edge = Math.max(edge, b)
      if (edge >= half) break
    }
    clear += Math.max(0, half - edge)
  }
  return clear / (rows * 2 * half)
}

// The shutters are separate meshes. Check both the leaf and the moving
// pane at the instant a member of staff passes through the open door.
export function doorIsClear(group, centre, radius = 0.25) {
  return group.children
    .slice(0, 2)
    .every((mesh) =>
      sections(mesh, 0.18, 1.93, 88, -0.51, 0.215).every((row) =>
        row.every(([a, b]) => b <= centre - radius || a >= centre + radius),
      ),
    )
}
