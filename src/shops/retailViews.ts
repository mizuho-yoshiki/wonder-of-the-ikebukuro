// One set of cameras for the public walk, the guide and the offline comparisons.
// Game coordinates in metres. Angles in radians, vertical field of view in degrees.
export const ranges = ['全景', '店先', '陳列'] as const
type Stop = readonly [
  id: string,
  spot: string,
  x: number,
  z: number,
  yaw: number,
  pitch: number,
  fov: number,
]
type Front = {
  portrait: number
  title: string
  caption: string
  views: readonly [Stop, Stop, Stop]
}
export const retailFronts = [
  {
    title: 'OWNDAYS',
    portrait: 70,
    caption: '眼鏡　／　ベルビル',
    views: [
      ['corner', 'owndays', 39.92, -79.57, 2.6927, 0.17, 36],
      ['door', 'owndays', 43.25, -59.8, 2.06221, -0.10311, 65.54626],
      ['close', 'owndays', 50.52, -63.44, 2.77639, -0.20759, 55.02615],
    ],
  },
  {
    title: 'タイトーステーション',
    portrait: 87,
    caption: 'ゲーム　／　第一西池ビル',
    views: [
      ['taito', 'taito', 73.85, -84.89, -2.877, 0.4437, 64],
      ['arcade', 'games', 68.44731, -62.18124, -2.686, 0.102, 54],
      ['claw', 'prizes', 66.64603, -55.08703, 2.493, -0.14, 61],
    ],
  },
  {
    title: 'マツモトキヨシ',
    portrait: 82,
    caption: 'ドラッグストア　／　駅北側',
    views: [
      ['drug', 'gatefront', 104.227, -135.7215, 1.18265, 0.23, 73.03311],
      ['medfront', 'gatefront', 120.33, -139.75, 0.58, 0.092, 74],
      ['cosme', 'gatefront', 119.06206, -142.13105, 0.71088, -0.24681, 55],
    ],
  },
  {
    title: 'セブン‐イレブン',
    portrait: 98,
    caption: 'コンビニ　／　豊島会館',
    views: [
      ['fronts', 'sushi', 38.36, -44.76, 1.50236, 0.27, 78],
      ['aisle', 'sushi', 41.52, -50.28, 2.62, -0.1, 59],
      ['seven', 'sushi', 41.63, -45.38, 1.1, -0.125, 53],
    ],
  },
  {
    title: '西口や',
    portrait: 91,
    caption: '酒場　／　創作店',
    views: [
      ['izakaya', 'izakaya', 39.05, -35.9, 1.63608, 0.0637, 56.72532],
      ['inn', 'izakaya', 41.69, -35.1, 1.11558, -0.13114, 58],
      ['table', 'izakaya', 41.87, -33.5, 1.4723, -0.17519, 58],
    ],
  },
] as const satisfies readonly Front[]
export const retailViews = retailFronts.flatMap(({ title, caption, views }, store) =>
  views.map(([id, spot, x, z, yaw, pitch, fov], range) => ({
    id,
    spot,
    title,
    caption,
    store,
    range,
    pose: { x, z, yaw, pitch, fov },
  })),
)
export type RetailView = (typeof retailViews)[number]
export function retailStop(id?: string | null) {
  return retailViews.find((view) => view.id === id)
}
export function retailPose(view: RetailView, portrait: boolean) {
  const pose = view.pose
  if (!portrait) return pose
  // Two dispensers sit across the window from the registers. On a tall
  // screen keep both ends of the counter in frame when rotating the phone.
  if (view.id === 'seven') return { ...pose, fov: 94 }
  const angle = view.range === 0 ? retailFronts[view.store].portrait : view.range === 1 ? 78 : 62
  return { ...pose, fov: Math.max(angle, pose.fov) }
}

export function otherShop(view: RetailView, direction: 1 | -1) {
  const store = (view.store + direction + retailFronts.length) % retailFronts.length
  return retailViews[store * ranges.length + view.range]
}
// Menu labels and IDs are all authored literals. Never interpolate URL values.
export function retailMenu(current?: RetailView, gameClosed = false) {
  return (
    '<p>左右の矢印で店を移ると、距離・時刻・天気を引き継ぎます。</p>' +
    '<button class="line" id="tourDusk">5店が営業中の17時34分から巡る　→</button>' +
    retailFronts
      .map(
        ({ title, caption, views }, i) =>
          '<section class="climate tourStops"><h3>' +
          String(i + 1).padStart(2, '0') +
          '　' +
          title +
          '</h3><p>' +
          caption +
          (gameClosed && views[2][0] === 'claw'
            ? '<br>閉店中のため「陳列」は店先に移動します。'
            : '') +
          '</p>' +
          '<div class="clockSettings">' +
          views
            .map(
              ([id], k) =>
                '<button aria-label="' +
                title +
                'の' +
                ranges[k] +
                '" data-retail="' +
                id +
                '" aria-pressed="' +
                (current?.id === id) +
                '">' +
                ranges[k] +
                '</button>',
            )
            .join('') +
          '</div></section>',
      )
      .join('') +
    '<p>タイトーの1階は10時から24時まで入れます。マツモトキヨシは入口を開放していますが、歩けるのは店先までです。ほかの3店も歩道からご覧ください。内装と商品には推定や創作が含まれます。</p>'
  )
}
