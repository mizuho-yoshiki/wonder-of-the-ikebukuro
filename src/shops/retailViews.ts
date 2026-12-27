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
  // Park and dining streets
  {
    title: 'GLOBAL RING CAFÉ',
    caption: '西口公園　／　白いパラソル、窓辺の客席、注文台',
    portrait: 88,
    views: [
      ['terrace', 'cafe', 7.65, -3.28, 1.92733, 0.09059, 47],
      ['library', 'counter', 18.95017, 6.4006, -3.10421, -0.06421, 71],
      ['order', 'counter', 19.532, 2.034, 2.189, 0.033, 74],
    ],
  },
  {
    title: 'ベル・オーブ',
    caption: '東京芸術劇場　／　テラス、ロビー、銀色のビールサーバー',
    portrait: 83,
    views: [
      ['brewery', 'belgaube', -74.83339, -34.91895, -2.95568, 0.0249, 43],
      ['brasserie', 'atrium', -73.91941, -16.41529, -1.17792, 0.056, 67],
      ['pils', 'atrium', -75.72123, -17.75543, -1.382, 0.043, 50],
    ],
  },
  {
    title: '公園北の焼鳥店',
    caption: '創作店　／　斜めの敷地と焼き台',
    portrait: 93,
    views: [
      ['grill', 'yakitori', 7.78, -67.856, 0.109, 0.055, 60],
      ['yakitoridoor', 'yakitori', 6.3263, -69.30957, 0.64097, -0.00381, 54],
      ['stall', 'yakitori', 7.56572, -70.40771, 0.381, -0.039, 39],
    ],
  },
  {
    title: '洋菓子 ミモザ',
    caption: '創作店　／　焼き菓子と生菓子',
    portrait: 83,
    views: [
      ['mimosa', 'patisserie', 58.02, 3.48, 3.04032, 0.042, 59],
      ['pastry', 'patisserie', 55.87305, 5.68327, 2.4466, 0.0025, 57],
      ['cakes', 'patisserie', 56.7638, 7.01619, 2.95592, -0.295, 46],
    ],
  },
  {
    title: 'おむすび こめ屋',
    caption: '創作店　／　売り窓と木箱',
    portrait: 95,
    views: [
      ['rice', 'rice', 39.82, -1.7, 1.54216, 0.06058, 56.72532],
      ['ricecase', 'rice', 41.31551, -3.39223, 2.10927, -0.00377, 54],
      ['onigiri', 'rice', 41.77333, -3.46564, 1.9041, -0.17398, 33],
    ],
  },
  {
    title: '餃子酒場 池ふく',
    caption: '創作店　／　店口の提灯と鉄板',
    portrait: 98,
    views: [
      ['gyoza', 'gyoza', 39.3438, -7.80374, 1.51946, 0.031, 61],
      ['dumplings', 'gyoza', 40.40638, -6.22571, 1.01919, 0.01314, 54],
      ['skillet', 'gyoza', 41.82, -8.768, 1.325, -0.107, 21],
    ],
  },
  {
    title: '中華そば 梟',
    caption: '創作店　／　赤いカウンターと食券機',
    portrait: 96,
    views: [
      ['ramen', 'ramen', 38.97642, -21.13651, 1.55188, 0.045, 57],
      ['brothbar', 'ramen', 40.90043, -23.06389, 2.15181, -0.00369, 54],
      ['tickets', 'ramen', 41.27761, -22.59432, 2.03399, -0.12755, 58],
    ],
  },
  {
    title: '町中華 双葉',
    caption: '創作店　／　ガス台と中華鍋',
    portrait: 92,
    views: [
      ['wok', 'wok', 54.87, -14.12, -0.25997, 0.05679, 55.02615],
      ['wokbar', 'wok', 51.52889, -15.64875, 0.60574, -0.01174, 55],
      ['simmer', 'wok', 55.44823, -16.98636, -0.43039, -0.09088, 44],
    ],
  },
  {
    title: '炭焼き 梢',
    caption: '創作店　／　格子越しの灯りと焼き台',
    portrait: 87,
    views: [
      ['skewers', 'skewers', 54.86, -16.91, 2.83042, 0.06423, 59],
      ['lanterns', 'skewers', 54.09318, -15.30974, 2.59004, 0.00273, 57],
      ['coal', 'skewers', 55.07604, -14.31694, 2.8841, -0.05601, 48],
    ],
  },
  {
    title: 'たち呑み 千鳥',
    caption: '創作店　／　一列の提灯と串焼き',
    portrait: 97,
    views: [
      ['charcoal', 'charcoal', 59.17, -14.12, 0.05687, 0.06466, 60.18668],
      ['standing', 'charcoal', 57.25863, -15.7072, 0.6604, -0.00339, 54],
      ['charcoalgrill', 'charcoal', 59.36851, -16.88963, 0.14793, -0.03237, 38],
    ],
  },
  {
    title: '小麦と月',
    caption: '創作店　／　窯とパンの陳列',
    portrait: 91,
    views: [
      ['bakehouse', 'books', 66.28098, -17.27077, -2.97628, 0.04954, 54],
      ['bread', 'books', 62.89345, -15.37385, 2.40883, 0.0024, 57],
      ['crust', 'books', 64.494, -14.077, -3.122, -0.223, 43],
    ],
  },
  {
    title: '珈琲 栞',
    caption: '創作店　／　レコードとハンドドリップ',
    portrait: 87,
    views: [
      ['records', 'records', 66.03, -14.12, -0.04316, 0.06688, 59.31326],
      ['sleeves', 'records', 63.38897, -14.59701, 0.56429, 0.06296, 54],
      ['drip', 'records', 66.09334, -17.31516, -0.14925, -0.0319, 43],
    ],
  },
  {
    title: 'らーめん 灯',
    caption: '創作店　／　藍のれんと丸い行灯',
    portrait: 94,
    views: [
      ['noodles', 'noodles', 72.42, -14.47, -0.0597, 0.05731, 61.06564],
      ['indigo', 'noodles', 74.83261, -16.58908, -0.73003, 0.00243, 57],
      ['basket', 'noodles', 72.18693, -17.41868, -0.09574, -0.04607, 48],
    ],
  },
  {
    title: '藤屋酒店',
    caption: '創作店　／　角打ちと瓶の棚',
    portrait: 89,
    views: [
      ['sakeya', 'books', 78.40443, -17.89879, 3.10651, 0.057, 55],
      ['cellar', 'books', 75.80678, -15.86052, 2.40883, 0.0024, 57],
      ['amber', 'books', 77.41071, -14.9783, -2.80975, -0.11783, 46],
    ],
  },
  {
    title: '立喰いそば 坂道',
    caption: '創作店　／　立ち席とそば釜',
    portrait: 93,
    views: [
      ['soba', 'soba', 78.14, -14.34, 0.04409, 0.05284, 62.84047],
      ['buckwheat', 'soba', 75.98613, -16.6747, 0.6604, -0.00339, 54],
      ['broth', 'soba', 79.34197, -17.96756, -0.29549, -0.07664, 40],
    ],
  },
  {
    title: '喫茶 銀の椅子',
    caption: '創作店　／　深紅のベンチとサイフォン',
    portrait: 87,
    views: [
      ['parlor', 'parlor', 34.43, -125.49, 1.54965, 0.01154, 61.06564],
      ['lounge', 'parlor', 37.35515, -123.33791, 0.95968, 0.0026, 57],
      ['siphon', 'parlor', 38.49783, -124.0299, 1.25858, -0.10679, 48],
    ],
  },
  {
    title: 'つけ麺 小町',
    caption: '創作店　／　白のれんと丼',
    portrait: 96,
    views: [
      ['tsukemen', 'tsukemen', 38.2, -127.75, -1.55538, 0.00771, 61.06564],
      ['shiro', 'tsukemen', 35.25538, -124.83386, -0.76796, -0.00316, 54],
      ['plates', 'tsukemen', 34.18649, -127.92588, -1.9798, -0.124, 36],
    ],
  },
  {
    title: 'カレー食堂 太陽',
    caption: '創作店　／　黄色い庇と食品サンプル',
    portrait: 86,
    views: [
      ['curry', 'curry', 50.74044, -107.43362, 0.38889, 0.05, 48],
      ['spice', 'curry', 50.24331, -110.67586, 0.7425, -0.00324, 54],
      ['samples', 'curry', 49.41818, -111.41462, 0.56933, -0.14062, 49],
    ],
  },
  {
    title: '鯛焼き こがね',
    caption: '創作店　／　焼き型と持ち帰り窓口',
    portrait: 96,
    views: [
      ['taiyaki', 'taiyaki', -45.01, -128.78, 2.84761, 0.01756, 61.95021],
      ['iron', 'taiyaki', -46.98621, -124.65152, 2.09203, 0.00227, 57],
      ['bream', 'taiyaki', -45.12625, -123.88861, 2.95102, -0.1898, 41],
    ],
  },
  {
    title: '担々麺 紅蓮',
    caption: '創作店　／　紅のれんと香辛料の壺',
    portrait: 98,
    views: [
      ['tantan', 'tantan', -62.12, -71.78, 0.49898, 0.06726, 73.03311],
      ['pepper', 'tantan', -63.98605, -75.07878, 1.3216, -0.00305, 54],
      ['sesame', 'tantan', -61.81025, -75.00354, 0.57992, -0.09531, 43],
    ],
  },
  {
    title: 'ミスタードーナツ',
    caption: '池袋西口ショップ　／　I.TOWER',
    portrait: 98,
    views: [
      ['donut', 'guitar', 77.16844, -143.1749, -0.97487, 0.24668, 58],
      ['iced', 'guitar', 73.24999, -144.33414, -0.92117, 0.04801, 59],
      ['glaze', 'guitar', 70.66608, -144.78518, -0.61167, -0.08447, 34],
    ],
  },
  {
    title: '大衆焼肉コグマヤ',
    caption: '路地の焼肉店　／　提灯と冷凍庫',
    portrait: 98,
    views: [
      ['kogumaya', 'guitar', 54.78, -138.77, 0.01915, 0.02738, 54],
      ['chochin', 'guitar', 56.116, -140.455, -0.35787, -0.03838, 64],
      ['barrels', 'guitar', 55.815, -141.456, -0.63816, -0.30496, 54],
    ],
  },
  {
    title: '串焼きの路地',
    caption: '創作店　／　木格子と小さな焼き台',
    portrait: 98,
    views: [
      ['yakitori-lane', 'guitar', 45.47184, -142.28892, -3.1207, 0.03383, 56],
      ['lattice', 'guitar', 46.38989, -140.40649, -2.79632, -0.05947, 61],
      ['hearth', 'guitar', 45.15896, -138.16073, -3.12127, -0.12834, 29],
    ],
  },
  {
    title: 'サブウェイ',
    caption: '池袋西口店　／　野菜ケースとエイブル角',
    portrait: 96,
    views: [
      ['subway-west', 'guitar', 69.33578, -127.97223, -0.75525, 0.11488, 51],
      ['subdoor', 'guitar', 66.93771, -131.50625, -1.41406, 0.02798, 63],
      ['topping', 'guitar', 64.23199, -130.5405, -0.65611, -0.0947, 28],
    ],
  },
  {
    title: 'Dr.stretch',
    caption: '池袋ルミエールビル　／　左の階段と右の店先',
    portrait: 98,
    views: [
      ['stretch', 'taiyaki', -29.45935, -123.02999, -2.55998, 0.12623, 54],
      ['fascia', 'taiyaki', -30.15207, -121.30433, -2.17763, 0.10714, 62],
      ['reception', 'taiyaki', -33.56945, -119.96775, -3.00135, -0.12423, 36],
    ],
  },
  {
    title: 'キンコーズ',
    caption: '池袋西口店　／　角の窓と右の入口',
    portrait: 98,
    views: [
      ['printshop', 'cycles', -98.48, -90.5, -0.55087, 0.15887, 65],
      ['printdoor', 'cycles', -96.69, -93.591, -0.69825, 0.0213, 58],
      ['copiers', 'cycles', -98.49, -92.83, -0.80072, -0.0619, 46],
    ],
  },
  {
    title: '持ち帰り弁当',
    caption: '創作店　／　弁当の見本と温かいおかず',
    portrait: 98,
    views: [
      ['bento', 'northwalk', -14.64986, -101.97535, 2.34346, 0.06005, 58],
      ['takeout', 'northwalk', -14.1853, -98.30828, 1.74196, -0.05095, 57],
      ['boxlunch', 'northwalk', -11.46122, -99.65926, 2.50445, -0.24109, 42],
    ],
  },
  {
    title: '中古ソフト店',
    caption: '過去の外観を参考にした創作店　／　赤い庇とジャケット',
    portrait: 98,
    views: [
      ['media', 'service', 85.66871, 0.87843, -3.04184, 0.07629, 57],
      ['used', 'service', 84.32562, 3.08867, 2.73261, -0.088, 59],
      ['discs', 'service', 86.34197, 5.10156, 3.01054, -0.39668, 39],
    ],
  },
  {
    title: 'ファミリーマート',
    caption: '池袋西口駅前店　／　タグリート池袋',
    portrait: 98,
    views: [
      ['family', 'service', 86.22429, 23.64249, -0.81029, 0.03852, 63],
      ['martdoor', 'service', 83.68128, 22.38608, 0.00272, -0.05895, 61],
      ['fm-chilled', 'service', 83.25995, 20.28692, -0.40587, -0.11567, 44],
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
export type RetailView = Omit<(typeof retailViews)[number], 'id' | 'pose'> & {
  id: string
  pose: { x: number; z: number; yaw: number; pitch: number; fov: number }
}
export function retailStop(id?: string | null) {
  return retailViews.find((view) => view.id === id)
}
export function retailPose(view: RetailView, portrait: boolean) {
  const pose = view.pose
  if (!portrait) return pose
  // Two dispensers sit across the window from the registers. On a tall
  // screen keep both ends of the counter in frame when rotating the phone.
  if (view.id === 'seven') return { ...pose, fov: 94 }
  if (view.id === 'brasserie') return { ...pose, fov: 98 }
  if (view.id === 'basket') return { ...pose, fov: 82 }
  if (view.id === 'pils') return { ...pose, fov: 84 }
  const angle = view.range === 0 ? retailFronts[view.store].portrait : view.range === 1 ? 78 : 62
  return { ...pose, fov: Math.max(angle, pose.fov) }
}

export function otherShop(view: RetailView, direction: 1 | -1) {
  const store = (view.store + direction + retailFronts.length) % retailFronts.length
  return retailViews[store * ranges.length + view.range]
}
// The station and park stops use the same IDs even when a whole section
// is inserted. This also keeps shared links from earlier guides usable.
export const sections = [
  ['corner', '眼鏡・駅前の店'],
  ['tobuwest', '東武・エソラ'],
  ['terrace', '西口公園・劇場'],
  ['mimosa', '公園から駅へ'],
  ['wok', '飲食店の路地'],
  ['parlor', '北・南の通り'],
  ['donut', '西口北の横丁'],
  ['stretch', '大通り・駅南側'],
] as const
// Menu labels and IDs are all authored literals. Never interpolate URL values.
export function retailMenu(
  current?: RetailView,
  gameClosed = false,
  cafeClosed = false,
  hallClosed = false,
) {
  return (
    '<p>左右の矢印で店を移ると、距離・時刻・天気を引き継ぎます。</p>' +
    '<p>実景を参考にしたゲームです。営業時間・席数・内装は実際と異なります。「創作店」は架空の店舗です。</p>' +
    '<button class="line" id="tourDusk">夕方の17時34分から巡る　→</button>' +
    '<nav class="shopIndex" aria-label="地区へ移動">' +
    sections
      .map(([id, label]) => '<button type="button" data-area="' + id + '">' + label + '</button>')
      .join('') +
    '</nav>' +
    retailFronts
      .map(
        ({ title, caption, views }, i) =>
          '<section class="climate tourStops" id="shop-' +
          views[0][0] +
          '"><h3>' +
          String(i + 1).padStart(2, '0') +
          '　' +
          title +
          '</h3><p>' +
          caption +
          (gameClosed && views[2][0] === 'claw'
            ? '<br>閉店中のため「陳列」は店先に移動します。'
            : '') +
          '</p>' +
          ((cafeClosed && views[0][0] === 'terrace') || (hallClosed && views[0][0] === 'brewery')
            ? '<br>営業時間外です。屋内の視点は「全景」に移動します。'
            : '') +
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
    '<p>タイトーの1階は10時から24時まで入れます。マツモトキヨシは入口を開放していますが、歩けるのは店先までです。公園のカフェは客側の通路、劇場のベル・オーブはロビーからも見られます。路地の店はガラスやのれん越しにお楽しみください。創作店の名前や品物は架空です。</p>'
  )
}
