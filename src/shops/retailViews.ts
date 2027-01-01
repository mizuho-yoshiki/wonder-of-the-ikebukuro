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
    // Keep the three former survey URLs for this same corner.
    title: 'マクドナルド 池袋西口店',
    caption: 'のとやビル　／　二面の庇と注文カウンター',
    portrait: 86,
    views: [
      ['curry', 'curry', 60.53986, -104.82474, -0.38555, 0.20833, 69],
      ['spice', 'curry', 63.86229, -117.18891, -1.46632, 0.142, 61],
      ['samples', 'curry', 58.314, -114.68504, -0.97249, -0.05605, 38],
    ],
  },
  {
    title: 'ミスタードーナツ',
    caption: '池袋西口ショップ　／　I.TOWER',
    portrait: 98,
    views: [
      ['donut', 'guitar', 75.70159, -143.75395, -0.91083, 0.31454, 69],
      ['iced', 'guitar', 74.31, -143.89, -1.01, 0.072, 63],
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
    title: 'カレーの家',
    caption: '大浦ビル　／　黄色い看板とコの字のカウンター',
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
  {
    title: '好日山荘',
    caption: '池袋西口店　／　池袋ウエストパークビルの木の軒・地下階段',
    portrait: 88,
    views: [
      ['outdoor', 'westpark', -103.371, -73.183, -1.53114, 0.202, 76],
      ['hiking', 'westpark', -111.04967, -73.45068, -1.55758, -0.03153, 63],
      ['exit1b', 'westpark', -109.99693, -74.39635, 0.11957, -0.072, 73],
    ],
  },
  // Old saved links now visit the government office occupying the parcel.
  {
    title: '東京都豊島合同庁舎',
    caption: '西池袋一丁目　／　公園側の双塔・都税事務所の玄関',
    portrait: 88,
    views: [
      ['tantan', 'tantan', -72.08, -44.12, 0.44192, 0.40562, 65],
      ['pepper', 'cycles', -74.7, -89.031, 2.11468, 0.08113, 65],
      ['sesame', 'cycles', -74.58, -86.919, 1.639, 0.0164, 42],
    ],
  },
  // Keep taiyaki / iron / bream for previously shared test links. All
  // three now follow the surveyed Shabu-yo frontage beside C8.
  {
    title: 'しゃぶ葉とC8出口',
    caption: '西口センタービル　／　大戸屋と地下への入口',
    portrait: 95,
    views: [
      ['taiyaki', 'taiyaki', -43.82713, -128.83637, -2.9574, 0.25131, 67],
      ['iron', 'taiyaki', -45.25597, -126.67716, 2.42765, 0.07075, 59],
      ['bream', 'taiyaki', -42.45442, -125.39736, 3.10831, -0.04749, 43],
    ],
  },
  {
    title: 'REGALとこやし屋',
    caption: '革靴の窓と紺色ののれん',
    portrait: 95,
    views: [
      ['regal', 'capsule', -52.64706, -124.71068, -2.79458, 0.19378, 56],
      ['koyashi', 'capsule', -56.25027, -122.71595, -2.74895, 0.05216, 61],
      ['shoes', 'capsule', -51.2188, -122.32193, -2.71317, -0.113, 53],
    ],
  },
  {
    title: 'IT tower TOKYO',
    caption: '正面の庇　／　SHOP ＆ CAFE',
    portrait: 95,
    views: [
      ['tower', 'it-tower', -89.44355, -140.59284, -2.04158, 0.4277, 71],
      ['it-entrance', 'it-tower', -95.7793, -133.2778, -1.50203, 0.21595, 61],
      ['it-lobby', 'it-tower', -100.52785, -133.85498, -1.74028, 0.03647, 54],
    ],
  },
  {
    title: 'THE CITY BAKERY',
    caption: '窓辺の席と緑のタイル',
    portrait: 95,
    views: [
      ['citybakery', 'it-tower', -87.53837, -125.51864, -1.38637, 0.05348, 61],
      ['it-patio', 'it-tower', -93.4588, -129.08853, -2.19353, 0.00075, 58],
      ['croissant', 'it-tower', -98.91078, -128.53218, -2.4161, 0.00842, 39],
    ],
  },
  {
    title: '成城石井',
    caption: '池袋 IT towerTOKYO店　／　ガラス越しの売場',
    portrait: 95,
    views: [
      ['seijo', 'it-tower', -97.49119, -147.615, -2.12893, 0.07872, 57],
      ['grocer', 'it-tower', -99.922, -139.57589, -1.22007, 0.08518, 56],
      ['wine', 'it-tower', -107.17708, -147.65254, -1.29248, -0.045, 51],
    ],
  },
  {
    title: 'セイムスとてけてけ',
    caption: 'ウィックスビル　／　24時間の売場と地下の店',
    portrait: 95,
    views: [
      ['seims', 'seims', -89.8008, -176.56755, 0.07161, 0.22539, 72],
      ['teke', 'seims', -95.43982, -180.83393, -0.54193, 0.01466, 53],
      ['seims-case', 'seims', -91.63958, -183.78143, 0.239, -0.14, 62],
    ],
  },
  {
    title: 'エクセルシオール カフェ',
    caption: '池袋二丁目店　／　青い庇と窓の球形灯',
    portrait: 95,
    views: [
      ['excelsior', 'excelsior', -71.38568, -186.23932, 0.39373, 0.12766, 59],
      ['espresso', 'excelsior', -67.1026, -187.58226, -0.63561, 0.06789, 64],
      ['latte', 'excelsior', -72.15595, -189.05121, 0.35976, -0.05, 52],
    ],
  },
  {
    title: '新時代',
    caption: '池袋西口店　／　伝串の看板と長テーブル',
    portrait: 95,
    views: [
      ['shinjidai', 'excelsior', -55.30896, -188.00199, -0.77621, 0.21722, 62],
      ['den', 'excelsior', -60.7391, -189.8634, -0.04644, 0.07497, 61],
      ['galley', 'excelsior', -60.54378, -192.49248, 0.12437, -0.03, 56],
    ],
  },
  {
    title: 'センタービーフ',
    caption: '池袋店　／　角を曲がったカウンター',
    portrait: 95,
    views: [
      ['beef', 'excelsior', -53.7424, -193.83885, -0.20229, 0.16269, 64],
      ['steak', 'excelsior', -51.5362, -199.04306, -1.42672, 0.06858, 62],
      ['green', 'excelsior', -53.5173, -198.58028, -0.92667, -0.097, 46],
    ],
  },
  {
    title: '三井住友銀行',
    caption: '横長の窓が続く曲面の角',
    portrait: 95,
    views: [
      ['smbc', 'mizuki', -36.63582, -173.66332, 0.83158, 0.32308, 62],
      ['bankdoor', 'mizuki', -30.43987, -174.52424, 0.66616, 0.10965, 67],
      ['bankglass', 'mizuki', -24.73216, -176.47386, -0.27576, -0.01367, 49],
    ],
  },
  {
    title: 'auショップ',
    caption: '藤久ビル別館　／　円形の展示台',
    portrait: 95,
    views: [
      ['fujikyu', 'gosaro', -21.45824, -142.79377, 1.23576, 0.14098, 57],
      ['au', 'gosaro', -17.3741, -142.82499, 1.12438, 0.01222, 56],
      ['handset', 'gosaro', -13.38722, -143.28905, 0.3511, -0.086, 56],
    ],
  },
  {
    title: '藤久ビル別館',
    caption: '石張りの壁と西側の玄関',
    portrait: 95,
    views: [
      ['annex', 'mizuki', -24.69755, -154.06289, 1.5138, 0.32843, 69],
      ['annex-door', 'mizuki', -23.61377, -156.33719, 1.85372, 0.10937, 51],
      ['annex-list', 'mizuki', -22.36247, -154.5802, 2.24162, -0.03386, 53],
    ],
  },
  {
    title: '須藤石材',
    caption: '池袋営業所　／　石の見本と相談席',
    portrait: 95,
    views: [
      ['stone', 'seims', -107.82, -179.45, -0.70788, 0.22494, 69],
      ['memorial', 'seims', -110.08, -180.48, -0.20313, -0.07701, 62],
      ['showstone', 'seims', -111.72, -181.13, -0.45473, -0.19342, 51],
    ],
  },
  {
    title: 'ホテルストリックス東京',
    caption: '要町通り　／　角の窓とレンガの外壁',
    portrait: 95,
    views: [
      ['hotel', 'seims', -116.88, -180.876, -0.04447, 0.45876, 88],
      ['hotelcorner', 'seims', -124.41, -183.562, 0.28105, 0.24037, 76],
      ['baywindow', 'seims', -115.05, -181.34, -0.67355, 0.23665, 53],
    ],
  },
  {
    title: 'ホテル西側の横丁',
    caption: 'ストリックス東京　／　煉瓦のアーチ',
    portrait: 96,
    views: [
      ['hotel-west', 'yokocho', -127.189, -187.239, 0.26264, 0.33, 75],
      ['archway', 'yokocho', -126.5973, -191.29095, 0.4281, 0.176, 62],
      ['brickwork', 'yokocho', -125.84924, -198.82157, 1.14636, 0.279, 74],
    ],
  },
  {
    title: 'ドコモショップ',
    caption: '池袋西口店　／　角の窓と相談席',
    portrait: 96,
    views: [
      ['docomo', 'yokocho', -139.271, -186.66, -0.85701, 0.201, 71],
      ['docomo-door', 'yokocho', -145.54497, -188.2282, 0.47289, 0.066, 70],
      ['mobile', 'yokocho', -142.53964, -189.37069, 0.13053, -0.051, 59],
    ],
  },
  {
    title: '事務機のタケヤ',
    caption: '文具の棚と事務機の並び',
    portrait: 96,
    views: [
      ['takeya', 'kaneko', -148.199, -189.044, -0.73937, 0.126, 67],
      ['office-shop', 'kaneko', -153.16643, -190.50296, 0.49465, 0.069, 67],
      ['stationery', 'kaneko', -152.61585, -191.93751, -0.11304, -0.127, 57],
    ],
  },
  {
    title: '金子園',
    caption: '葉の飾りと店先の袋茶',
    portrait: 96,
    views: [
      ['kaneko-tea', 'kaneko', -155.292, -190.39, -0.66728, 0.137, 67],
      ['green-tea', 'kaneko', -160.39032, -192.71557, 0.70537, 0.046, 65],
      ['tea-tins', 'kaneko', -158.84514, -193.95632, 0.66975, -0.117, 56],
    ],
  },
  {
    title: 'グレートインディア',
    caption: '路地の角のカレー店　／　厨房と客席',
    portrait: 96,
    views: [
      ['greatindia', 'kaneko', -171.34729, -194.12841, -0.42455, 0.144, 65],
      ['spices', 'kaneko', -175.3014, -197.2805, 0.47701, 0.054, 71],
      ['spice-jar', 'kaneko', -173.27, -198.237, 0.10382, -0.05, 55],
    ],
  },
  {
    title: '池袋商店',
    caption: '家系ラーメン　／　食券とカウンター',
    portrait: 96,
    views: [
      ['shouten', 'kaneko', -172.59, -195.121, 1.01232, 0.181, 72],
      ['ramen-door', 'kaneko', -170.08741, -195.8876, 0.70601, 0.072, 72],
      ['ramen-stool', 'kaneko', -167.79103, -195.9841, 0.33401, -0.063, 53],
    ],
  },
  {
    title: 'スーパーホテル',
    caption: '駅のC1b出口と新館のロビー',
    portrait: 96,
    views: [
      ['superhotel', 'c1b', -191.689, -199.453, 1.07351, 0.299, 80],
      ['c1b-stairs', 'c1b', -190.95593, -205.79629, 0.2749, -0.437, 71],
      ['hotel-amber', 'c1b', -185.43074, -200.53644, 0.55185, 0.017, 62],
    ],
  },
  {
    title: 'カフェ・ベローチェ',
    caption: '池袋西口店　／　日よけと窓際の席',
    portrait: 96,
    views: [
      ['veloce', 'c1b', -196.50961, -200.73419, -0.68905, 0.174, 68],
      ['maroon', 'c1b', -201.47268, -203.71561, 0.10452, 0.112, 74],
      ['desserts', 'c1b', -201.5743, -205.8782, 0.397643, -0.047, 46],
    ],
  },
  {
    title: '日乃屋カレー',
    caption: '交番の隣　／　角を回り込む窓と路地',
    portrait: 96,
    views: [
      ['hinoya', 'futamata', -190.05638, -182.24726, -2.0126, 0.165, 69],
      ['curry-shop', 'futamata', -194.38648, -182.13537, -2.6772, 0.049, 63],
      ['backstreet', 'futamata', -198.66499, -165.35975, 0.09288, -0.051, 61],
    ],
  },
  {
    title: '福しん',
    caption: 'バス通り店　／　店内中央を囲むカウンター',
    portrait: 94,
    views: [
      ['fukushin', 'futamata', -197.54693, -183.40055, -2.48323, 0.217, 69],
      ['fuku-door', 'futamata', -199.49196, -182.48985, -2.848185, 0.048, 64],
      ['chuka', 'futamata', -200.25184, -181.41734, -3.085314, -0.048, 57],
    ],
  },
  {
    title: 'ラーメン豚山',
    caption: '池袋西口店　／　黄色い看板と一列の丸椅子',
    portrait: 94,
    views: [
      ['butayama', 'futamata', -201.32668, -184.20647, -2.492927, 0.184, 66],
      ['buta-door', 'futamata', -202.57631, -183.09155, -2.710057, 0.069, 68],
      ['noodle-bar', 'futamata', -203.18977, -181.94477, -2.82984, -0.061, 57],
    ],
  },
  {
    title: '大地屋書店',
    caption: '立教通り　／　地下の飲食店と並ぶ書棚',
    portrait: 96,
    views: [
      ['daichiya', 'rikkyo', -184.39282, -163.66527, -2.39467, 0.163, 64],
      ['aitori', 'rikkyo', -187.21441, -161.44356, -3.09941, 0.033, 70],
      ['bookcase', 'rikkyo', -191.5538, -159.8701, 2.58706, -0.05492, 61],
    ],
  },
  {
    title: '立教通りの飲食店ビル',
    caption: '牛角・やきとんひなた　／　二つの入口',
    portrait: 96,
    views: [
      ['campus', 'rikkyo', -196.79874, -158.59848, -2.8351, 0.184, 75],
      ['dining-door', 'rikkyo', -198.5384, -155.6299, 2.77422, -0.13188, 61],
      ['vendo', 'rikkyo', -197.1124, -156.7931, 2.41822, -0.12614, 51],
    ],
  },
  {
    title: '神田屋鞄製作所',
    caption: '池袋ランドセル館　／　二又の角',
    portrait: 96,
    views: [
      ['kandaya', 'futamata', -165.81, -170.165, -2.54978, 0.182, 73],
      ['satchels', 'futamata', -167.10554, -165.57491, -2.23594, 0.054, 68],
      ['leather', 'futamata', -168.44607, -164.69198, -2.11741, -0.099, 60],
    ],
  },
  {
    title: 'IT tower 西側',
    caption: 'オフィスの玄関と地下・上階へ続くエスカレーター',
    portrait: 96,
    views: [
      ['it-office', 'it-west', -158.06329, -164.78582, 2.539, 0.312, 84],
      ['it-west-door', 'it-west', -155.75343, -160.70292, 1.92642, 0.165, 79],
      ['escalators', 'it-west', -154.37966, -155.02159, 1.7732, 0.142, 64],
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
// Comparison-only cameras borrow a storefront and viewing distance. Resolve
// the ordinary tour stop by that pair, even if the catalogue is reordered.
export function tourStop(view: RetailView, range = view.range) {
  return retailViews.find((entry) => entry.store === view.store && entry.range === range)
}
export function retailPose(view: RetailView, portrait: boolean, aspect = 1.6) {
  const pose = view.pose
  // A square window still uses the landscape position. Widen just the lens
  // so the ends remain visible without moving the walker on resize.
  if (!portrait && aspect < 4 / 3 && (view.id === 'spice' || view.id === 'iced'))
    return { ...pose, fov: 76 }
  if (view.id === 'escalators') {
    // Keep a margin around the outer curves of both handrails. Maintain
    // the horizontal angle on narrow windows, up to the game's 98° limit.
    const frame = portrait
      ? { ...pose, x: -156.56794, z: -157.2797, yaw: 1.99669, pitch: 0.09, fov: 96 }
      : pose
    const span = portrait ? 0.45 : 1.45
    if (aspect >= span) return frame
    const half = Math.tan((frame.fov * Math.PI) / 360)
    return { ...frame, fov: Math.min(98, (Math.atan((half * span) / aspect) * 360) / Math.PI) }
  }
  if (!portrait) return pose
  // Step back along the forecourt on narrow screens. The middle stops
  // include the ends of the projecting letters, not the upper storeys.
  if (view.id === 'spice') return { ...pose, x: 67.9, z: -119.6, yaw: -1.76313, pitch: 0.066, fov: 90 }
  if (view.id === 'iced') return { ...pose, x: 75.65, z: -141.27, yaw: -0.787, pitch: 0.17, fov: 91 }
  // Keep the lower sign, the upper wordmark and both door leaves visible.
  if (view.id === 'donut')
    return { ...pose, x: 75.81159, z: -142.89695, yaw: -0.986, pitch: 0.256, fov: 98 }
  // Two dispensers sit across the window from the registers. On a tall
  // screen keep both ends of the counter in frame when rotating the phone.
  if (view.id === 'seven') return { ...pose, fov: 94 }
  if (view.id === 'brasserie') return { ...pose, fov: 98 }
  if (view.id === 'lattice') return { ...pose, fov: 96 }
  if (view.id === 'basket') return { ...pose, fov: 82 }
  if (view.id === 'pils') return { ...pose, fov: 84 }
  // Frame the pavement racks below the hanging sign, clear of the delivery boxes.
  if (view.id === 'seims-case') return { ...pose, fov: 80 }
  // Leave the entrance sign clear of the arch. For the two counter views,
  // look between mullions at the service area across the stools.
  if (view.id === 'teke')
    return { ...pose, x: -95.05982, z: -180.06393, yaw: -0.405, pitch: 0.068, fov: 88 }
  if (view.id === 'backstreet') return { ...pose, yaw: -0.146, pitch: -0.057, fov: 70 }
  if (view.id === 'wine') return { ...pose, yaw: -1.44, pitch: -0.053, fov: 62 }
  if (view.id === 'green') return { ...pose, yaw: -1.02, pitch: -0.055, fov: 55 }
  // The recessed door lines up with the column on a narrow screen.
  if (view.id === 'outdoor')
    return { ...pose, x: -104.98107, z: -69.07224, yaw: -1.36645, pitch: 0.311, fov: 98 }
  if (view.id === 'exit1b') return { ...pose, pitch: -0.276, fov: 88 }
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
  ['outdoor', '劇場通り・C8'],
  ['tower', '五差路・IT tower'],
  ['seims', '五差路・C6とC9'],
  ['stone', '須藤石材・ホテル'],
  ['hotel-west', '横丁・金子園'],
  ['superhotel', 'C1b・二又交番前'],
  ['daichiya', '立教通り・鞄店'],
] as const
// A third view is often a door or an architectural detail. The public
// controls and the district list always use the same short label.
const localLabels: Record<string, readonly string[]> = {
  taito: ['全景', '店先', '筐体'],
  fronts: ['全景', '店先', 'レジ'],
  izakaya: ['全景', '店先', '客席'],
  sannaka: ['全景', '店先', '案内'],
  esolawest: ['全景', '店先', '客席'],
  esolasouth: ['全景', '店先', '看板'],
  terrace: ['全景', '店内', '注文口'],
  brewery: ['全景', '店先', 'ビール'],
  grill: ['全景', '店先', '客席'],
  gyoza: ['全景', '店先', '鉄板'],
  ramen: ['全景', '店先', '券売機'],
  wok: ['全景', '店先', '厨房'],
  skewers: ['全景', '店先', '焼き台'],
  charcoal: ['全景', '店先', '厨房'],
  records: ['全景', '店先', '抽出台'],
  noodles: ['全景', '店先', '行灯'],
  soba: ['全景', '店先', '立ち席'],
  parlor: ['全景', '店先', '抽出器'],
  tsukemen: ['全景', '店先', '客席'],
  curry: ['全景', '入口', '注文口'],
  kogumaya: ['全景', '店先', '冷凍庫'],
  stretch: ['全景', '店先', '受付'],
  printshop: ['全景', '店先', '複合機'],
  outdoor: ['全景', '売場', '1b入口'],
  tantan: ['双塔', '玄関', '扉'],
  taiyaki: ['全景', '入口', '案内'],
  regal: ['全景', '店先', '窓際'],
  tower: ['全景', '入口', 'ロビー'],
  citybakery: ['全景', 'テラス', '陳列'],
  seims: ['全景', '地下口', '陳列'],
  excelsior: ['全景', '入口', '窓際'],
  shinjidai: ['全景', '客席', '厨房'],
  beef: ['全景', '店先', '客席'],
  smbc: ['全景', '入口', '窓際'],
  annex: ['全景', '入口', '案内'],
  fujikyu: ['全景', '店先', '陳列'],
  stone: ['全景', '玄関', '見本'],
  hotel: ['全景', '角', '窓際'],
  'hotel-west': ['全景', '玄関', '装飾'],
  docomo: ['全景', '店先', '展示'],
  takeya: ['全景', '店先', '文具'],
  'kaneko-tea': ['全景', '軒先', '茶筒'],
  greatindia: ['全景', '入口', '窓際'],
  shouten: ['全景', 'のれん', '客席'],
  superhotel: ['全景', '地下口', 'ロビー'],
  veloce: ['全景', '店先', 'ケース'],
  hinoya: ['全景', '店先', '路地側'],
  fukushin: ['全景', '店先', '客席'],
  butayama: ['全景', '店先', '厨房'],
  daichiya: ['全景', '地下口', '書棚'],
  campus: ['全景', '入口', '脇の設備'],
  kandaya: ['全景', '店先', '鞄'],
  'it-office': ['全景', '入口', '昇降口'],
}
export function retailLabel(store: number, k: number) {
  const id = retailFronts[store].views[0][0]
  return (localLabels[id] ?? ranges)[k]
}
// Menu labels and IDs are all authored literals. Never interpolate URL values.
export function retailMenu(
  current?: RetailView,
  gameClosed = false,
  cafeClosed = false,
  hallClosed = false,
) {
  return (
    '<p>左右の矢印で店を移ると、視点の順番・時刻・天気を引き継ぎます。</p>' +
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
            ? '<br>閉店中のため「' + retailLabel(i, 2) + '」は店先に移動します。'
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
                retailLabel(i, k) +
                '" data-retail="' +
                id +
                '" aria-pressed="' +
                (current?.id === id) +
                '">' +
                retailLabel(i, k) +
                '</button>',
            )
            .join('') +
          '</div></section>',
      )
      .join('') +
    '<p>タイトーの1階は10時から24時まで入れます。マツモトキヨシは入口を開放していますが、歩けるのは店先までです。公園のカフェは客側の通路、劇場のベル・オーブはロビーからも見られます。路地の店はガラスやのれん越しにお楽しみください。五差路の建物は店先や軒下から見学できます。地下出口の先はこれから整備します。創作店の名前や品物は架空です。</p>'
  )
}
