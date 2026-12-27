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
  {
    title: '東武百貨店',
    portrait: 88,
    caption: '池袋駅西口　／　広場、ガラス扉、服飾雑貨',
    views: [
      ['tobuwest', 'station', 91.43588, -67.62744, 1.96805, 0.028, 56],
      ['tobugate', 'station', 111.54818, -110.00641, 1.97444, 0.041, 49],
      ['tobusilk', 'station', 93.188, -57.718, 1.47966, -0.044, 40],
    ],
  },
  {
    title: 'Di PUNTO',
    portrait: 87,
    caption: '三仲ビル　／　地下への入口とメニュー',
    views: [
      ['sannaka', 'taito', 52.98, -65.56, 2.49006, 0.065, 60],
      ['dipunto', 'taito', 58.66517, -63.76444, -2.57813, 0.026, 56],
      ['wineboard', 'taito', 56.18018, -62.42658, -2.71831, -0.08, 68],
    ],
  },
  {
    title: '豆乳専科・鮮芋仙',
    portrait: 81,
    caption: 'エソラ公園側　／　庇、甘味店、豆乳のカウンター',
    views: [
      ['esolawest', 'esola', 33.95806, 47.2792, 1.47071, 0.178, 59],
      ['meetfresh', 'esola', 35.75, 37.741, 1.63072, 0.072, 56],
      ['soymilk', 'esola', 42.83402, 45.19287, 2.20435, -0.22, 58],
    ],
  },
  {
    title: 'エステプロ・ラボ',
    portrait: 86,
    caption: 'エソラ南面　／　館入口とボトルの陳列',
    views: [
      ['esolasouth', 'esola', 55, 52.2, 0.968, 0.05, 53],
      ['prolabo', 'esola', 59.719, 51.64195, -0.05513, 0.005, 57],
      ['bottles', 'esola', 59.26746, 50.97329, 0.36492, 0.285, 46],
    ],
  },
  {
    title: 'BEARDSLEY',
    portrait: 83,
    caption: 'エソラ南面　／　婦人服とバッグ',
    views: [
      ['boutique', 'esola', 78.66624, 49.08819, -1.08791, 0.029, 63],
      ['beardsley', 'esola', 70.37714, 50.06105, -0.19855, -0.07, 56],
      ['handbags', 'esola', 75.56464, 48.71135, 0.20166, -0.224, 43],
    ],
  },
] as const satisfies readonly Front[]
export const retailTitle = `西口の店を巡る（${retailFronts.length}か所）`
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
    '<button class="line" id="tourDusk">夕方の17時34分から巡る　→</button>' +
    retailFronts
      .map(
        ({ title, caption, views }, i) =>
          '<section class="climate tourStops"><h3>' +
          String(i + 1).padStart(2, '0') +
          '　' +
          title +
          '</h3><p>' +
          caption +
          (gameClosed && views[2][0] === 'claw' ? '<br>閉店中のため「陳列」は店先に移動します。' : '') +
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
    '<p>タイトーの1階は10時から24時まで入れます。マツモトキヨシは入口を開放していますが、歩けるのは店先までです。東武百貨店、エソラ、地下の飲食店などは、歩道から入口やショーウィンドウをご覧ください。内装と商品には推定や創作が含まれます。</p>'
  )
}
