import { taxiApron, taxiKerb } from './taxiSurface.ts'
import { gateYaw, west, garage, rank, median } from './west.ts'
import { parkZ } from './pavingPlan.ts'

// Paint the carriageway only. The centre of the two-lane road shifts
// slightly east as it passes the park, so the two stop lines are offset.
export function paintParkCrossing(p: CanvasRenderingContext2D) {
  p.save()
  p.fillStyle = '#d3d3cc'
  for (let i = 0; i < 6; i++) p.fillRect(31.09 + 0.94 * i, parkZ - 1.9, 0.445, 3.8)
  p.fillRect(31.4, parkZ + 3.5 - 0.15, 2.44, 0.3)
  p.fillRect(33.5, parkZ - 3.5 - 0.15, 2.44, 0.3)
  p.restore()
}

// The station signal looks into three paths. From the avenue inwards they
// are the red taxi approach, the garage entrance and the departing taxis.
// Draw on both pavement maps to preserve their widths as the camera moves.
export function paintRotary(p: CanvasRenderingContext2D) {
  p.save()
  p.translate(...west(0, 0))
  p.rotate(-gateYaw)
  const white = '#e3e2d9'
  p.lineJoin = 'round'
  function line(color: string, width: number, ...pts: number[][]) {
    p.beginPath()
    for (const [x, y] of pts) p.lineTo(x, y)
    p.strokeStyle = color
    p.lineWidth = width
    p.stroke()
  }
  function fill(color: string, ...pts: number[][]) {
    p.beginPath()
    for (const [x, y] of pts) p.lineTo(x, y)
    p.closePath()
    p.fillStyle = color
    p.fill()
  }
  // The plaza's tan grid and tactile routes are clipped to this edge by ground.ts.
  const edge = [
    [-26, 25.68],
    [-14, 25.6],
    [-12, 26.15],
    [-1, 26.13],
    [taxiKerb[0], taxiKerb[1]],
    [taxiKerb[2], taxiKerb[3]],
    [22, 25.44],
    [34.1, 31.57],
    [37.16, 31.97],
    [39.78, 31.44],
    [42.23, 30.29],
    [43.21, 28.66],
    [44.06, 26.5],
    [45.29, 20.89],
    [45.34, 16.71],
    [47.64, 13.8],
    [50.41, 10.97],
    [53.27, 8.44],
    [59.27, 3.37],
  ]
  fill('#55565a', ...edge.slice(0, 9), [34.6, 34.25], [30, 41.58], [20, 40.7], [-27, 41.3])
  // The interrupted lip follows the raised sections in rotary.ts.
  // Leave the return open onto the approach from the game arcade and
  // at the second crossing on the taxi side.
  const lipLine = edge.map(([x, z]) => [x + 0.13, z + 0.19])
  line('#dbceba', 0.23, ...lipLine.slice(0, 8))
  line('#dbceba', 0.23, ...lipLine.slice(9, 13))
  line('#dbceba', 0.23, ...lipLine.slice(13))

  taxiApron(p)

  // Flared concrete island with a white painted nose pointing into the junction.
  fill('#a4a39b', ...median)
  line(
    white,
    0.15,
    [18.47, 30.44],
    [21, 31.53],
    [23.5, 33.3],
    [27.92, 36.45],
    [29.46, 33.7],
    [24.79, 30.58],
    [21.86, 29.49],
    [18.51, 29.22],
  )
  line(white, 0.23, [27.92, 36.45], [28.21, 34.84], [29.46, 33.7])
  line('#efb555', 0.16, [-15, 29.1], [9.9, 29.1], [11.8, 29.21], [18.5, 29.22])
  line(
    white,
    0.16,
    [-21, 26.35],
    [-12, 26.82],
    [-1.5, 26.82],
    [1, 26.04],
    [19.73, 25.74],
    [21.89, 26.14],
    [30.09, 30.22],
  )
  for (let i = -15; i < 13; i += 3.35) line(white, 0.17, [i, 28.94], [i, 28.27])

  // The loading area is red just past the garage exit in the reverse view.
  fill(
    '#93493f',
    [12.1, 29.02],
    [18.77, 29.14],
    [21.61, 29.39],
    [21.2, 26.1],
    [19.7, 25.83],
    [12.1, 25.95],
  )
  // Return on the north side of the garage, away from the junction.
  p.setLineDash([1.17, 1])
  line(
    white,
    0.17,
    [-15, 36.1],
    [-18.83, 36.1],
    [-21.1, 34.69],
    [-22, 32.42],
    [-20.83, 30.28],
    [-18, 29.1],
    [-15, 29.1],
  )
  p.setLineDash([])
  line(white, 0.15, [-16, 36.12], [11.9, 36.12])

  // Upper boundary of the red lane is also the parking guide line. The
  // change of heading is gradual, with no painted U-turn at the crossing.
  const seam = [
    [11.77, 36.18],
    [16.01, 36.09],
    [18.3, 36.09],
    [20.7, 36.28],
    [23.12, 36.78],
    [25.71, 37.81],
    [27.8, 39.06],
    [28.74, 39.81],
  ]
  const outer = [
    [11.78, 38.98],
    [20.3, 38.99],
    [23.43, 39.13],
    [28.74, 39.81],
  ]
  fill('#984e42', ...seam, ...outer.slice(0, -1).reverse())
  line(white, 0.16, ...seam)
  line(white, 0.16, [-23, 39.33], ...outer)
  // Diagonal teeth lead in from the left edge of the ramp. Keep the
  // lettering readable in the space between the two guide lines.
  line(white, 0.15, [18.33, 35.87], [20.45, 35.17], [22.56, 35.95], [24.79, 37.39])
  for (let i = 0; i < 9; i++) {
    const t = i / 8,
      u = 18.84 + t * 5.17
    line(
      white,
      0.235,
      [u - 0.36, 36.08 + 0.97 * t ** 4],
      [u + 0.23, 35.22 + 0.72 * Math.abs(1 - t * 3) + 0.32 * t ** 4],
    )
  }
  // An unraised white hatched taper separates through traffic from the
  // feeder lane. No shelter, stop line or crossing on the painted area.
  line(white, 0.174, [-19.82, 39.31], [-15.1, 39.62], [-7.9, 39.52], [0.6, 39.14])
  for (let i = 0; i < 11; i++) {
    const u = -16.1 + 1.07 * i
    line(white, 0.173, [u - 0.2, 39.52], [u + 0.18, 39.21])
  }
  line(white, 0.173, [-5.7, 39.18], [3.8, 39.71], [9.39, 39.64], [13.54, 39.02])
  for (let k = 0; k < 12; k++) {
    const u = -2.06 + k * 1.1
    line(white, 0.202, [u - 0.27, 39.11], [u + 0.051, 39.4], [u - 0.16, 39.638])
  }

  function arrow(x: number, z: number, angle: number, length = 1) {
    p.save()
    p.translate(x, z)
    p.rotate(angle)
    p.scale(length, 1)
    fill(
      white,
      [-1.7, -0.116],
      [0.46, -0.116],
      [0.23, -0.532],
      [1.92, 0],
      [0.23, 0.532],
      [0.46, 0.116],
      [-1.7, 0.116],
    )
    p.restore()
  }
  function letters(text: string, u: number, d: number, heading: number, spacing = 1.5) {
    p.save()
    p.translate(u, d)
    p.rotate(heading)
    p.font = 'bold 32px "Noto Sans CJK JP",sans-serif'
    p.textAlign = 'center'
    p.textBaseline = 'middle'
    p.fillStyle = white
    Array.from(text).forEach((v, i) => {
      p.save()
      p.translate(0, (i - (text.length - 1) / 2) * spacing)
      p.scale(0.034, 0.038)
      if (v === 'ー') p.rotate(Math.PI / 2)
      p.fillText(v, 0, 0, 32)
      p.restore()
    })
    p.restore()
  }
  const north = -Math.PI / 2
  arrow(-15.8, rank.back, Math.PI)
  // In front of the gate the inbound and outbound lanes are separate.
  // The exit has two narrow rows of edge bars, not a zebra crossing.
  const { lip, d } = garage
  line(white, 0.145, [lip, d], [18.2, d], [20.72, 32.57], [22.88, 33.56], [25.68, 35.42])
  line(white, 0.14, [14.27, d], [18.21, d + 0.32], [20.72, 32.57])
  line(white, 0.24, [18.12, d], [18.12, 30.3])
  for (let i = 0; i < 11; i++) {
    const u = lip + 0.33 + i * 0.545
    line(white, 0.22, [u, d], [u, d - 0.49])
    line(white, 0.22, [u, 30.16 + i * 0.018], [u, 30.65 + i * 0.018])
  }
  letters('止まれ', 15.05, 31.42, -north, 1.43)
  arrow(lip + 1.39, 34.27, Math.PI, 0.555)
  p.save()
  p.translate(lip + 3.8, 34.24)
  p.rotate(north)
  p.font = 'bold 32px "Noto Sans CJK JP",sans-serif'
  p.textAlign = 'center'
  p.textBaseline = 'middle'
  p.scale(0.032, 0.041)
  p.fillStyle = '#d8ae69'
  p.fillText('徐 行', 0, 0, 72)
  p.restore()
  letters('駐車場', 22.91, 34.83, north + 0.45, 1.32)
  letters('タクシー専用', 19.72, 37.711, north + 0.086, 1.5)
  letters('乗車場', rank.u, rank.d, -north)
  // One waiting position alongside the dark roof.
  const q = rank.u
  line(white, 0.135, [q - 2.61, 26.44], [q - 2.61, 28.84], [q + 2.61, 28.84], [q + 2.61, 26.44])
  for (const s of [-1, 1]) line(white, 0.12, [q + 2.61 * s, 26.44], [q + 1.55 * s, 26.44])
  // Inlaid drain covers are on the road side of the kerb.
  for (const x of [-13.43, -9.14, -2.28, 1.59, 5.24, 9.03, 15.77, 21.84]) {
    const z = x < -12 ? 26.17 : x < 0 ? 26.48 : x > 18 ? 25.92 : 25.74
    p.fillStyle = '#393838'
    p.fillRect(x - 0.36, z - 0.193, 0.72, 0.386)
    p.fillStyle = '#777977'
    for (let i = -7; i <= 7; i++) p.fillRect(x + i * 0.045, z - 0.173, 0.016, 0.346)
  }
  // Crossing stop bars. Leave the fork uncluttered like the station photo.
  line(white, 0.36, [44.49, 28.06], [47.46, 29.52])
  line(white, 0.36, [27.23, 39.62], [25.9, 42.21])
  line(white, 0.36, [33.62, 44.05], [32.2, 46.94])
  p.restore()
}
