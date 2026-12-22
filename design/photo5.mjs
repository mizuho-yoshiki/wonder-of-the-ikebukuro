// Comparison image, upper half. Hand-read centres are approximate. This is
// a screen-space regression test of nine representative points, not a survey.
import { localWest, stationOffset, exits, facade, overlook } from '../src/west.ts'
import { booth } from '../src/square.ts'
const old = { u: 55.58, d: 63.14, h: 17.28, yaw: 0.6091, pitch: 0.009, fov: 56.5 }
const [u, d] = localWest(...overlook.eye)
const current = { ...overlook, u, d, h: overlook.height }
export const anchors = [
  [
    'panel',
    '北側の銀色壁面',
    417,
    497,
    2.169,
    2.76,
    5.35,
    facade.panel + stationOffset,
    2.76,
    5.35,
  ],
  ['jr', 'JR駅名標', 592, 522, 15.01, 2.606, 4.897, facade.jr + stationOffset, 2.606, 4.897],
  ...facade.pillars.map((p, i) => [
    'post' + i,
    '黄柱 ' + (i + 1),
    [715, 763, 829][i],
    [568, 574, 583][i],
    [27.04, 31.36, 38.28][i],
    0.03,
    1.89,
    p + stationOffset,
    facade.frontRow + (i === 0 ? 0.657 : 0.729),
    1.89,
  ]),
  ...[2, 0, 1].map((j, i) => [
    'hope' + j,
    '地下街入口 ' + (i + 1),
    [405, 525, 632][i],
    [542, 564, 582][i],
    [-7.86, 14, 28.32][i],
    [7.33, 7.04, 7.04][i] + 1.54,
    1.62,
    stationOffset + exits[j][0],
    exits[j][1] + 1.54,
    1.62,
  ]),
  ['lift', 'エレベーター', 756, 612, 37.85, 8.6, 1.86, booth.u + stationOffset, booth.front, 1.86],
]
export function project(camera, u, d, h) {
  const { yaw, pitch } = camera
  const x = u - camera.u,
    z = camera.d - d,
    y = h - camera.h
  const dx = x * Math.cos(yaw) + z * Math.sin(yaw),
    dz = z * Math.cos(yaw) - x * Math.sin(yaw)
  const f = 1138 / 3 / Math.tan((camera.fov * Math.PI) / 360)
  const s = f / (dz * Math.cos(pitch) + y * Math.sin(pitch))
  return [569 + s * dx, 374 - s * (y * Math.cos(pitch) - dz * Math.sin(pitch))]
}
export const comparison = anchors.map(([id, label, x, y, ...v]) => {
  const calc = (camera, pos) => {
    const [a, b] = project(camera, ...pos)
    return {
      x: Math.round(a),
      y: Math.round(b),
      delta: Math.round(Math.hypot(x - a, y - b) * 10) / 10,
    }
  }
  return {
    id,
    label,
    x,
    y,
    before: calc(old, v),
    after: calc(current, v.slice(3)),
    placement: calc(old, v.slice(3)),
  }
})
export const average = (key) =>
  Math.round((comparison.reduce((s, m) => s + m[key].delta, 0) * 10) / comparison.length) / 10
export function report() {
  return [
    '# 写真5の目印の照合',
    '',
    '旧版は v1.2.7、新版は v1.2.9。[v1.2.8 の記録](photo5-v1.2.8.md)から俯瞰カメラは固定した。階段上の写真と現地情報に合わせて柱の前後左右を揃えたため、9点の平均は3.8pxから' +
      average('after') +
      'pxに変わった。正面からは柱の足元、階段側からは通路と昇降機の位置も確認する。',
    '',
    '[v1.2.23 の地上からの再照合](../reviews/v1.2.23.md)、[v1.2.24 の通し点検](../reviews/v1.2.24.md)、[v1.3.0 の素材調整](../reviews/v1.3.0.md)では、柱の並びと屋根・かごの基準位置を維持。現在の9点の平均は ' + average('after') + 'px。これは写真上の距離で、実際の寸法の精度は表さない。',
    '',
    '添付比較の上段を横1138 × 縦748pxとして目視で読んだ中心と、各版の昼の俯瞰カメラで投影したモデル上の代表点の距離を比較した。下段の丸は誤差の計算には使っていない。駅前に向いた壁・看板・柱の面、階段屋根の手前の側面中央、かごの正面を代表点とした。',
    '',
    '|目印|写真の中心|旧版の投影点|新版の投影点|旧版のずれ|配置だけ変更|配置とカメラ変更|',
    '|---|---|---|---|---:|---:|---:|',
    ...comparison.map(
      (p) =>
        '|' +
        [
          p.label,
          p.x + ' / ' + p.y,
          p.before.x + ' / ' + p.before.y,
          p.after.x + ' / ' + p.after.y,
          p.before.delta,
          p.placement.delta,
          p.after.delta,
        ].join('|') +
        '|',
    ),
    '|平均||||' + [average('before'), average('placement'), average('after')].join('|') + '|',
    '',
    'すべてピクセル単位。中間列は旧版のカメラを使って新版の配置だけを投影している。対象点はカメラと配置の調整にも使用した。同じ目印での当てはまりを表し、独立した精度検証や現地の寸法誤差を示す値ではない。点の選び方や手描きの丸の読み取り、レンズの違い、遮蔽の影響がある。別視点・実測による検証を引き続き必要とする。',
    '',
  ].join('\n')
}
