import { booth } from './square.ts'
import { front, gameDoor } from './nishiike.ts'
import { overlook, exits } from './west.ts'
import { stationAt, west, gateYaw, entry, tobuCenter } from './west.ts'
import { hall, bar } from './district.ts'
import type { Weather } from './atmosphere'
export type Shot = {
  ref: string
  name: string
  caption: string
  weather: Weather
  x: number
  z: number
  yaw: number
  pitch: number
  fov: number
  overlook?: number
}
function look(
  ref: string,
  name: string,
  caption: string,
  weather: Weather,
  x: number,
  z: number,
  tx: number,
  tz: number,
  ty: number,
  horizontal: number,
): Shot {
  return {
    ref,
    name,
    caption,
    weather,
    x,
    z,
    yaw: Math.atan2(tx - x, z - tz),
    pitch: Math.atan2(ty - 1.56, Math.hypot(tx - x, tz - z)),
    fov: (2 * Math.atan(Math.tan((horizontal * Math.PI) / 360) / 1.5) * 180) / Math.PI,
  }
}
export const shots = [
  look('021', 'グローバルリング', 'GLOBAL RING', 'night', 20.22, -26.35, 0, 0, 12.3, 84),
  look('022', '光の噴水', 'FOUNTAIN', 'night', 13.55, -17.66, 0, 0, 3.42, 31),
  look('023', '野外劇場', 'OPEN AIR THEATRE', 'night', 12.9, -16.75, 0, 0, 2.68, 35),
  look(
    '026',
    '東京芸術劇場',
    'TOKYO METROPOLITAN THEATRE',
    'dusk',
    -14.669,
    -28.916,
    -41.88,
    -16.864,
    10.084,
    69.78,
  ),
  look('027', '木陰のベンチ', 'UNDER THE TREES', 'day', 12, -32, -41.8, -5.1, 7.27, 42.04),
  look('024', '夕暮れの広場', 'BLUE HOUR', 'dusk', 19.24, -25.08, 0.1, 0, 8.47, 86),
]
// Walking stops have stable URLs but no reference-photo comparison.
export const cafeStop = look(
  '',
  'カフェテラス',
  'GLOBAL RING CAFÉ',
  'night',
  16.05,
  2.18,
  20.68,
  3.81,
  1.66,
  73,
)
export const nearby = [
  { slug: 'cafe', icon: 'coffee', place: cafeStop },
  {
    slug: 'izakaya',
    icon: 'beer',
    place: look(
      '',
      '居酒屋 西口や',
      'NISHIGUCHIYA',
      'night',
      39.05,
      -35.9,
      43.18,
      -35.63,
      1.824,
      78,
    ),
  },
  {
    slug: 'mart',
    icon: 'store',
    place: look('', 'コンビニ', 'PARK MART', 'night', 39.08, -28.45, 43.26, -28.33, 1.819, 78),
  },
  {
    slug: 'ramen',
    icon: 'soup',
    place: look('', '中華そば 梟', 'FUKURO RAMEN', 'night', 39.55, -21.54, 43.25, -21.3, 1.8, 70),
  },
  {
    slug: 'gyoza',
    icon: 'flame',
    place: look('', '餃子酒場 池ふく', 'IKEFUKU', 'night', 38.8, -8, 43.59, -8.1, 1.837, 73),
  },
  {
    slug: 'rice',
    icon: 'wheat',
    place: look('', 'おむすび こめ屋', 'KOMEYA', 'day', 39.82, -1.7, 43.66, -1.81, 1.793, 78),
  },
  {
    slug: 'flowers',
    icon: 'flower',
    place: look('', '池袋 花日和', 'HANA BIYORI', 'dusk', 38.16, 10.55, 41.58, 11.9, 1.84, 76),
  },
  {
    slug: 'meet',
    icon: 'users',
    place: look(
      '',
      '噴水で待ち合わせ',
      'BY THE FOUNTAIN',
      'day',
      5.63,
      -10.45,
      4.03,
      -4.63,
      1.31,
      71,
    ),
  },
  {
    slug: 'atrium',
    icon: 'hall',
    place: look(
      '',
      '劇場アトリウム',
      'THE ATRIUM',
      'day',
      ...hall(8.84, 9.37),
      ...hall(29, 21),
      9.2,
      91,
    ),
  },
  {
    slug: 'gallery',
    icon: 'sign',
    place: look(
      '',
      '吹き抜け回廊',
      'GALLERY',
      'night',
      ...hall(32.4, 26.6),
      ...hall(9.4, 11),
      7.9,
      89,
    ),
  },
  {
    slug: 'counter',
    icon: 'seat',
    place: look(
      '',
      'カフェ店内',
      'CAFÉ COUNTER',
      'morning',
      ...bar(19.58, -3.84),
      ...bar(21.02, 0.68),
      1.39,
      86,
    ),
  },
  {
    slug: 'window',
    icon: 'coffee',
    place: look('', 'カフェの窓辺', 'PARK VIEW', 'rain', ...bar(19.62, 4.22), 3, -1, 2.25, 89),
  },
  {
    slug: 'alley',
    icon: 'lane',
    place: look('', '路地の提灯', 'BACKSTREET', 'night', 54.2, -14.39, 66.1, -17.48, 2.04, 88),
  },
  {
    slug: 'bus',
    icon: 'bus',
    place: look('', '公園北のバス停', 'BUS STOP', 'dusk', -15.23, -35.75, -6.8, -41.91, 1.78, 84),
  },
  {
    slug: 'charcoal',
    icon: 'beer',
    place: look('', 'たち呑み 千鳥', 'CHIDORI', 'night', 59.17, -14.12, 59.4, -18.16, 1.822, 82),
  },
  {
    slug: 'records',
    icon: 'coffee',
    place: look('', '珈琲 栞', 'SHIORI', 'dusk', 66.03, -14.12, 65.84, -18.52, 1.855, 81),
  },
  {
    slug: 'noodles',
    icon: 'soup',
    place: look('', 'らーめん 灯', 'AKARI', 'rain', 72.42, -14.47, 72.16, -18.82, 1.81, 83),
  },
  {
    slug: 'books',
    icon: 'store',
    place: look(
      '',
      '古書 水紋と路地の店',
      'SUIMON  /  EAST LANE',
      'day',
      71.9,
      -17.61,
      72.18,
      -13.39,
      1.813,
      87,
    ),
  },
  {
    slug: 'crossing',
    icon: 'cross',
    place: look('', '公園東の横断歩道', 'CROSSING', 'day', 27.6, -24.8, 34.6, -29, 1.76, 85),
  },
  {
    slug: 'sushi',
    icon: 'store',
    place: look(
      '',
      '鮨 よし野と茶の香',
      'SUSHI  /  TEA',
      'day',
      38.37,
      -42.28,
      43.55,
      -43.1,
      1.777,
      88,
    ),
  },
  {
    slug: 'produce',
    icon: 'store',
    place: look('', '青果まるみ', 'GREENGROCER', 'day', 51.82, 3.18, 52, 7.4, 1.76, 84),
  },
  {
    slug: 'soba',
    icon: 'soup',
    place: look('', '立喰いそば 坂道', 'SOBA', 'night', 78.14, -14.34, 78.35, -19.1, 1.812, 85),
  },
  {
    slug: 'service',
    icon: 'lane',
    place: look('', '裏通りの自販機', 'SIDE STREET', 'day', 66.87, 4.88, 66.13, 1.78, 1.018, 79),
  },
  {
    slug: 'station',
    icon: 'sign',
    place: look(
      '042',
      '池袋駅西口（中央）',
      'IKEBUKURO STATION',
      'dusk',
      ...west(-30.6, 13.2),
      ...stationAt(2.9, 1.95),
      5.24,
      76,
    ),
  },
  {
    slug: 'lights',
    icon: 'moon',
    place: look(
      '029',
      '西口のイルミネーション',
      'WINTER LIGHTS',
      'night',
      ...stationAt(12.42, 16.46),
      ...stationAt(-1.2, 1.09),
      4.37,
      77,
    ),
  },
  {
    slug: 'porch',
    icon: 'hall',
    place: look(
      '',
      '駅のひさしの下',
      'WEST ENTRANCE',
      'day',
      ...stationAt(1.64, -0.36),
      ...stationAt(4.67, 11.77),
      1.89,
      83,
    ),
  },
  {
    slug: 'rotary',
    icon: 'bus',
    place: look(
      '',
      '西口駅前ロータリー',
      'STATION SQUARE',
      'day',
      ...west(17.05, 23.71),
      ...west(6.1, 29.47),
      1.93,
      82,
    ),
  },
  {
    slug: 'avenue',
    icon: 'lane',
    place: look('', '西口の大通り', 'WEST AVENUE', 'dusk', 56.24, -74.18, 48.57, -112, 9.6, 80),
  },
  {
    slug: 'towest',
    icon: 'cross',
    place: look('', '公園から駅へ', 'WALK TO THE STATION', 'day', 16, -36.88, 16, -69.48, 2.67, 85),
  },
  {
    slug: 'skewers',
    icon: 'beer',
    place: look('', '炭焼き 梢', 'CHARCOAL GRILL', 'night', 54.86, -16.91, 56.05, -13.21, 1.81, 76),
  },
  {
    slug: 'wok',
    icon: 'soup',
    place: look('', '町中華 双葉', 'FUTABA', 'night', 54.87, -14.12, 53.83, -18.03, 1.79, 76),
  },
  {
    slug: 'patisserie',
    icon: 'coffee',
    place: look('', '洋菓子 ミモザ', 'MIMOSA', 'day', 58.02, 3.48, 58.46, 7.81, 1.7, 77),
  },
  {
    slug: 'pottery',
    icon: 'store',
    place: look('', 'うつわ 土と音', 'CERAMICS', 'day', 50.88, 27.04, 49.96, 22.91, 1.76, 81),
  },
  {
    slug: 'pharmacy',
    icon: 'store',
    place: look('', 'みどり薬局', 'PHARMACY', 'day', 1.37, -67.0, 2.25, -71.94, 1.82, 78),
  },
  {
    slug: 'curry',
    icon: 'flame',
    place: look(
      '',
      'カレー食堂 太陽',
      'SUN CURRY',
      'dusk',
      51.67,
      -107.25,
      52.97,
      -113.03,
      1.84,
      74,
    ),
  },
  {
    slug: 'steps',
    icon: 'sign',
    place: look(
      '',
      '西口の下り階段',
      'STAIRS TO B1',
      'day',
      ...entry(2.64, -4.2),
      ...entry(2.64, -12),
      -2.25,
      89,
    ),
  },
  {
    slug: 'concourse',
    icon: 'hall',
    place: look(
      '050',
      '地下から見上げる西口',
      'WEST EXIT / B1',
      'day',
      ...entry(2.64, -30.46),
      ...entry(2.64, -12),
      1.43,
      86,
    ),
  },
  {
    slug: 'forecourt',
    icon: 'sign',
    place: look(
      '',
      '西口駅前広場から駅へ',
      'WEST STATION SQUARE',
      'day',
      ...stationAt(19.4, 6.19),
      ...stationAt(tobuCenter, -2),
      4.518,
      106,
    ),
  },
  {
    slug: 'landing',
    icon: 'hall',
    place: look(
      '',
      '階段上の広場',
      'WEST EXIT HALL',
      'day',
      ...stationAt(19.72, -12.41),
      ...stationAt(11.61, -3.42),
      1.61,
      101,
    ),
  },
  {
    slug: 'roastery',
    icon: 'coffee',
    place: look(
      '',
      '西口のスターバックス',
      'WEST EXIT COFFEE',
      'dusk',
      ...stationAt(16.68, -9.22),
      ...stationAt(10.81, -8.88),
      1.78,
      89,
    ),
  },
  {
    slug: 'coffeebar',
    icon: 'coffee',
    place: look(
      '',
      '入口から見るカウンター',
      'COFFEE BAR',
      'day',
      ...stationAt(9.82, -6.41),
      ...stationAt(4.81, -10.89),
      1.22,
      86,
    ),
  },
  {
    slug: 'takeout',
    icon: 'coffee',
    place: look(
      '',
      '西口のテイクアウト窓口',
      'WEST EXIT KIOSK',
      'day',
      ...stationAt(5.13, 3.38),
      ...stationAt(7.87, -2.24),
      1.553,
      71,
    ),
  },
  {
    slug: 'westexit',
    icon: 'sign',
    place: look(
      '',
      '西口の黄色い案内板',
      'WEST EXIT CENTRAL',
      'day',
      ...stationAt(19.54, -13.15),
      ...stationAt(21.37, -5.45),
      1.77,
      69,
    ),
  },
  {
    slug: 'square',
    icon: 'sign',
    place: look(
      '',
      '駅を出て広場へ',
      'WEST GATE PLAZA',
      'day',
      ...stationAt(19.65, 1.82),
      ...stationAt(20.96, 12),
      0.24,
      96,
    ),
  },
  {
    slug: 'lift',
    icon: 'hall',
    place: look(
      '',
      '西口のガラス張りエレベーター',
      'PLAZA ELEVATOR',
      'day',
      ...stationAt(booth.u, 12.97),
      ...stationAt(booth.u, exits[1][1]),
      1.954,
      83,
    ),
  },
  {
    slug: 'hope',
    icon: 'sign',
    place: look(
      '',
      'ホープセンターへの階段',
      'HOPE CENTER',
      'day',
      ...stationAt(exits[1][0] - 6.72, exits[1][1]),
      ...stationAt(exits[1][0] - 1, exits[1][1]),
      0.864,
      94,
    ),
  },
  {
    slug: 'owls',
    icon: 'flower',
    place: look(
      '040',
      'ふくろう親子の花壇',
      'OWL GARDEN',
      'dusk',
      ...stationAt(-11.7, 12.68),
      ...stationAt(-11.7, 16.47),
      1.835,
      79,
    ),
  },
  {
    slug: 'beds',
    icon: 'flower',
    place: look(
      '',
      '花壇越しの池袋駅',
      'GARDENS AT THE GATE',
      'day',
      ...stationAt(10.1, 16.47),
      ...stationAt(14.87, 1),
      3.226,
      94,
    ),
  },
  {
    slug: 'viewplaza',
    icon: 'store',
    place: look(
      '',
      'びゅうプラザ',
      'VIEW PLAZA',
      'day',
      ...stationAt(-2.33, 4.308),
      ...stationAt(-2.33, -1.045),
      1.841,
      95,
    ),
  },
  {
    slug: 'jrfront',
    icon: 'sign',
    place: look(
      '',
      'JRの看板とカフェ',
      'THE JR FRONTAGE',
      'day',
      ...stationAt(5.28, 10.17),
      ...stationAt(3.1, -1.57),
      2.736,
      90,
    ),
  },
  {
    slug: 'plazafront',
    icon: 'hall',
    place: look(
      '',
      '西口広場から東武へ',
      'THE WEST ENTRANCE',
      'day',
      ...stationAt(21.61, 17.13),
      ...stationAt(14.84, 0),
      3.707,
      93,
    ),
  },
  {
    slug: 'taxi',
    icon: 'bus',
    place: look(
      '',
      '西口タクシー乗り場',
      'TAXI STAND',
      'day',
      ...west(12.079, 25.83),
      ...west(5.91, 27.43),
      1.743,
      84,
    ),
  },
  {
    slug: 'parking',
    icon: 'sign',
    place: look(
      '',
      '地下駐車場の入口',
      'UNDERGROUND PARKING',
      'day',
      ...west(18.81, 24.17),
      ...west(3.16, 33.1),
      0.77,
      65,
    ),
  },
  {
    slug: 'zebra',
    icon: 'cross',
    place: look(
      '',
      '駅前広場の横断歩道',
      'SQUARE CROSSWALKS',
      'day',
      ...west(40.64, 25.47),
      ...west(32.58, 33.66),
      1.65,
      87,
    ),
  },
  {
    slug: 'westview',
    icon: 'hall',
    place: look(
      '',
      '大通りから駅前へ',
      'ACROSS THE ROTARY',
      'day',
      ...west(28.46, 52.25),
      ...west(6.57, 8.55),
      7.785,
      93,
    ),
  },
  {
    slug: 'panorama',
    icon: 'hall',
    place: {
      ...look(
        '',
        '西口広場を見渡す',
        'WEST EXIT PANORAMA',
        'day',
        ...overlook.foot,
        ...west(7, 8),
        0,
        74,
      ),
      yaw: -gateYaw - overlook.yaw,
      pitch: overlook.pitch,
      fov: overlook.fov,
      overlook: overlook.height,
    },
  },
  {
    slug: 'cycle-north',
    icon: 'lane',
    place: look(
      '',
      '車道側の地下入口（北）',
      'NORTH UNDERPASS ENTRANCE',
      'day',
      ...west(1.31, 23.35),
      ...west(-4.53, 23.35),
      1.25,
      85,
    ),
  },
  {
    slug: 'cycle-south',
    icon: 'lane',
    place: look(
      '',
      '車道側の地下入口（公園側）',
      'PARK SIDE ENTRANCE',
      'day',
      ...west(17.68, 23.05),
      ...west(24.57, 23.27),
      1.11,
      82,
    ),
  },
  {
    slug: 'piers',
    icon: 'hall',
    place: look(
      '',
      '柱の並びと右の通路',
      'CENTRAL ENTRANCE',
      'day',
      ...stationAt(19.77, 5.27),
      ...stationAt(19.77, -6.8),
      1.77,
      101,
    ),
  },
  {
    slug: 'rotaryapproach',
    icon: 'sign',
    place: look(
      '',
      '駅前信号・駐車場入口',
      'PARKING APPROACH',
      'day',
      ...west(28.6, 51.12),
      ...west(17.45, 34.52),
      0.64,
      75,
    ),
  },
  {
    slug: 'appointment',
    icon: 'coffee',
    place: look(
      '',
      '橙のリュックと待ち合わせ',
      'COFFEE FOR TWO',
      'day',
      6.65,
      5.86,
      11.14,
      0.09,
      1.13,
      81,
    ),
  },
  {
    slug: 'taito',
    icon: 'hall',
    place: look(
      '',
      '第一西池ビル・駅前から',
      'DAIICHI NISHIIKE',
      'day',
      ...front(8.26, 25.16),
      ...front(-0.53, 0),
      14.96,
      86,
    ),
  },
  {
    slug: 'games',
    icon: 'sign',
    place: look(
      '',
      'タイトーステーション 池袋西口店',
      'TAITO STATION',
      'night',
      ...front(gameDoor, 7.24),
      ...front(gameDoor, -2),
      2.33,
      92,
    ),
  },
  {
    slug: 'prizes',
    icon: 'users',
    place: look(
      '',
      'ゲームセンター 1階',
      'PRIZE CORNER',
      'dusk',
      ...front(-1.68, -0.5),
      ...front(-3.69, -3.62),
      1.31,
      91,
    ),
  },
  {
    slug: 'rush',
    icon: 'users',
    place: look(
      '',
      '西口の通勤時間',
      'WEST EXIT CROSSING',
      'morning',
      ...front(1.67, 12.31),
      ...front(-3.45, 20.94),
      1.78,
      86,
    ),
  },
]
export const spots = [...shots, ...nearby.map((s) => s.place)]
export const references = spots.filter((s) => s.ref)
export const meetIndex = shots.length + nearby.findIndex((p) => p.slug === 'meet')
export const isStore = (i: number) => i > shots.length && i < meetIndex
export function spotKey(i: number) {
  return nearby[i - shots.length]?.slug ?? String(i + 1)
}
export function adjacent(i: number, dir: 1 | -1) {
  const streetStart = shots.length + 1
  if (i > meetIndex) {
    const start = meetIndex + 1,
      n = spots.length - start
    return start + ((i - start + dir + n) % n)
  }
  if (i === meetIndex) return dir === 1 ? 0 : shots.length
  const n = meetIndex - streetStart
  if (i >= streetStart) return streetStart + ((i - streetStart + dir + n) % n)
  if (i === shots.length && dir === 1) return 0
  return (i + dir + shots.length) % shots.length
}
export const skies = {
  morning: '朝',
  day: '晴れの昼',
  dusk: '夕暮れ',
  night: '晴れの夜',
  rain: '雨の夜',
}
export function start(url: string) {
  const q = new URL(url).searchParams
  const spot = Number(q.get('spot')) - 1,
    shop = nearby.findIndex((s) => s.slug === q.get('spot')),
    i = shop >= 0 ? shots.length + shop : Number.isInteger(spot) && shots[spot] ? spot : 0
  const weather = q.get('sky') ?? ''
  return {
    i,
    weather: (Object.hasOwn(skies, weather) ? weather : spots[i].weather) as Weather,
    third: q.get('view') === 'third',
    compare: !!spots[i].ref && q.get('compare') === '1',
  }
}
