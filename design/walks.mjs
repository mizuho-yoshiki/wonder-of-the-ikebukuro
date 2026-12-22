// Field checks use the same game coordinates as the walking tests. Keep
// landmarks here independent of the props to catch accidental shifts.
import { metroWalk } from '../src/metroWalk.ts'
import {
  west,
  stationAt,
  sideLane,
  plazaWalk,
  stationCrossing,
  stationWalk,
  crossingFork,
  rotaryElbow,
  rotaryCrossing,
  plazaLanding,
} from '../src/west.ts'
import { placeLink } from '../src/placeLink.ts'

import { hall } from '../src/district.ts'

export const walks = [
  {
    title: '西口階段上の柱と右の通路',
    spot: 'gateout',
    path: [
      stationAt(21.02, -12.41),
      stationAt(21.17, -7.62),
      stationAt(21.17, -3.45),
      stationAt(21.17, 0.88),
      stationAt(sideLane, 1.45),
      stationAt(sideLane, -3.6),
      stationAt(sideLane, -7.06),
    ],
    inspect: '階段から黄色の案内と広告の間を見る。屋外で右に折れ、並んだ柱と壁の間を戻る。',
  },
  {
    title: '柱の間から案内板と昇降機へ',
    spot: 'plazainfo',
    path: [
      stationAt(21.17, -3.45),
      stationAt(21.17, 0.88),
      stationAt(19.65, 3.14),
      stationAt(19.65, 8.45),
      stationAt(18.56, 10.52),
      stationAt(19.65, 13),
      stationAt(22.78, 13),
      stationAt(22.78, 10.17),
    ],
    inspect: '花壇の脇の案内図、段差のない乗り口、曲面ガラス越しの柱。地上の扉の前で戻る。',
  },
  {
    title: '地下階段の背後から花壇前へ',
    spot: 'plantwalk',
    path: [
      stationAt(19.65, 3.14),
      stationAt(11.73, 3.66),
      stationAt(5.84, 3.66),
      stationAt(5.84, 7.76),
      stationAt(5.84, 13),
      stationAt(4.62, 13.93),
      stationAt(-1.64, 13.35),
      stationAt(-6.59, 13),
    ],
    inspect: '店舗側と花壇側の両方から階段の開口・看板の背・石の縁・ベンチを見る。',
  },
  {
    title: '駅前広場からタクシー乗り場へ',
    spot: 'cabstand',
    path: [
      west(33.97, 13),
      west(33.97, 17.38),
      west(27.07, 17.38),
      west(20.05, 19.65),
      west(13.6, 21.3),
      west(13.6, 24.1),
      west(11.15, 24.17),
      west(11.15, 21.23),
      west(8.41, 21.23),
      west(8.41, 24.6),
    ],
    inspect:
      '屋根上のパネル、タクシーのりばの縦長の案内、車両の進む方向、駐車場の赤帯と青い案内。走行レーンには入らない。',
  },
  {
    title: '西口から二つの横断口と分離帯へ',
    spot: 'rampview',
    path: [
      west(33.97, 13),
      west(33.97, 21.64),
      west(41.44, 21.64),
      west(43.39, 23.5),
      west(41.44, 21.64),
      west(33.97, 21.64),
      west(33.97, 29.15),
      west(33.44, 29.83),
      west(33.97, 29.15),
      west(37.07, 30.97),
    ],
    inspect:
      '従来の経路で広場の通行幅と分離帯の見通しを確認。新しい点字の分岐は「昇降機の正面から二つの横断口を往復」でたどる。',
  },
  {
    title: '公園から劇場の両扉を通って並木へ',
    spot: 'windlobby',
    path: [
      [-23.5, -5],
      [-33, -5.9],
      hall(4.77, -1.6),
      hall(4.77, 1.2),
      hall(5.3, 4.3),
      hall(8, 8),
      hall(4.3, 5.3),
      hall(1.2, 4.77),
      hall(-1.6, 4.77),
      [-41.5, -25.54],
      [-31, -34.35],
    ],
    inspect: '濃い円弧、風除室の二面と段差、柱、掲示とオブジェの左右。開館中に通る。',
  },
  {
    title: '劇場の並木から北のテラスと車寄せへ',
    spot: 'marquise',
    path: [
      [-28, -34.4],
      [-31, -34.35],
      [-40, -34.8],
      [-57, -35],
      [-72, -36],
      [-84, -37],
      [-89, -34],
      hall(5, 54),
      hall(11, 54),
      hall(17, 54),
    ],
    inspect: '北側の植栽・曲面と木のテラス、白い角の先のガラス庇、車寄せの植栽の間。既存の西端で引き返す。',
  },
  {
    title: '劇場の掲示板から北の曲面沿いへ',
    spot: 'playbills',
    path: [hall(-1.6, 4.77), [-49.52, -18.42], [-60, -26], [-71, -31], [-84, -37]],
    inspect: '四面の掲示と公演幕を横から確認し、ベル・オーブの黒い柵の手前を通る。',
  },
  {
    title: '劇場東の銀の造形と外階段の下へ',
    spot: 'eastwing',
    path: [
      [-23.5, -5],
      [-33, -3.2],
      [-43, -1.6],
      [-44, 5],
      [-47, 13],
      [-48.05, 19.55],
      [-45.4, 26.23],
      [-38.17, 29.14],
      [-39.96, 37.5],
      [-42.49, 43.25],
      [-50.22, 62],
    ],
    inspect: '金色の格子と銀の造形、外階段の折返しの下、通路の柱、東の歩道から公園を振り返る。',
  },
  {
    title: '劇場の吹き抜けと左右の上り口',
    spot: 'hallleft',
    path: [
      hall(14.63, 6.26),
      hall(11.76, 10.4),
      hall(13.03, 14.1),
      hall(11.3, 16.69),
      hall(9.05, 16.16),
      hall(6.19, 15.68),
    ],
    inspect:
      '左の上下エスカレーターと円形手すりの隙間、右手の階段とチケット窓口、2階の踊り場へのつながり。開館中の1階から確認。',
  },
  {
    title: '劇場通りの並木から西の扉へ',
    spot: 'westdoors',
    path: [
      hall(-2.9, 55.1),
      hall(2, 54),
      hall(13.98, 53.7),
      hall(14.08, 50.82),
      hall(14.31, 49.84),
      hall(18.8, 49.84),
      hall(18.8, 47.67),
      hall(6.25, 47.67),
      hall(6.25, 49.64),
    ],
    inspect: '中央の植栽の左を回り込み、3段を上がって手すり沿いに下りる。左右の丸窓、段鼻と扉の納まり。',
  },
  {
    title: '劇場東の駐輪列から丸窓の扉へ',
    spot: 'eaststeps',
    path: [
      hall(39.1, -20.25),
      hall(42, -20.25),
      hall(45.55, -20.22),
      hall(45.55, -19.26),
      hall(45.55, -17.94),
      hall(45.55, -9.92),
      hall(45.55, -5.02),
    ],
    inspect: '自転車の間から4段上がり、丸柱の間と黒い扉の手前へ。外階段を見上げてから路地を振り返る。',
  },
  {
    title: 'バス停の裏から北の並木へ',
    spot: 'northstop',
    path: [
      [16, -68.25],
      [16, -69.42],
      [13.87, -69.31],
      [8.21, -69.48],
      [4.05, -69.79],
      [-6, -69.72],
      [-12.55, -69.81],
      [-20.26, -69.91],
    ],
    inspect: 'ハウスメイトの看板前を通る柵と点字、案内図と腰掛け、焼鳥店の暖簾、木の根元。',
  },
  {
    title: '北の店先から折れて駅へ',
    spot: 'northbend',
    path: [
      [14.73, -68.12],
      [16, -69.42],
      [20, -68.55],
      [22, -69.42],
      [30.88, -69.42],
      [32.3, -69.1],
      [34.21, -72.33],
      [36.8, -74.86],
      [41.12, -78.93],
    ],
    inspect: '新東第一ビルと隣の棟の境、風除室、隅切りを曲がって点字に戻る。',
  },
  {
    title: 'アネックスから時計とプラザの角へ',
    spot: 'clockbell',
    path: [
      [17.8, 48.9],
      [20.81, 44.38],
      [28.5, 47.54],
      [34.38, 49.96],
      [36.45, 54.89],
      [37.47, 62.34],
      [32.25, 63.05],
      [29.8, 63.45],
    ],
    inspect: '鐘の下の植栽、二つの横断帯、鎖が通り道を遮らないか。東西で空と建物の順序を比べる。',
  },
  {
    title: '駅前の花壇から階段の裏へ',
    spot: 'plazaseat',
    path: [
      [100.6, -105.62],
      [97.08, -101.6],
      [94.68, -94.4],
      [92.8, -88.5],
      [91.3, -81.65],
      [97.08, -80.55],
    ],
    inspect: '花壇の石縁と腰掛け、街灯の台座、往復で矢印の向きが揃うか',
  },
  {
    title: '公園南口から東武アネックスの軒下へ',
    spot: 'annex',
    path: [
      [23.76, 29.06],
      [23.07, 31],
      [23.15, 36.91],
      [21.48, 37.4],
      [17.84, 37.5],
      [14, 37.7],
      [10, 36.7],
      [7.15, 36.04],
    ],
    inspect: '横断口から角柱の内側へ。銀の円塔側で路面に押し出されないか',
  },
  {
    title: 'カフェ前から通りを渡ってエソラへ',
    spot: 'southfork',
    path: [
      [23.66, 24.06],
      [27.89, 24.83],
      [33.8, 25.91],
      [36.24, 26.35],
      [34.86, 34.1],
      [35.25, 41.92],
      [34.29, 45.39],
    ],
    inspect: '車道では点字が途切れ、店側の分岐と低い縁石を通って南へ歩けるか',
  },
  {
    title: '劇場側の並木から案内板へ',
    spot: 'parkfold',
    path: [
      [-28, -34.4],
      [-12, -34.4],
      [16, -34.35],
      [22, -36],
      [26.8, -39.8],
    ],
    inspect: '樹木と点字の間隔、植栽角の向こうへ続く細いポール',
  },
  {
    title: 'カフェ側の歩道',
    spot: 'parkchain',
    path: [
      [29.6, -37.2],
      [29.28, -29.8],
      [29.28, -14],
      [28.98, -8],
    ],
    inspect: '鎖は車道側、独立したポールは広場側。照明柱と点字の間隔',
  },
  {
    title: 'オブジェ脇から植栽の外縁へ',
    spot: 'parkfold',
    path: [
      [-23.65, -33.69],
      [-13.1, -22],
    ],
    inspect: '黒い像の奥でポールがつながり、折れた先が木の左まで延びるか',
  },
  {
    title: 'カフェ側の隅切りからリングへ',
    spot: 'parkchain',
    path: [
      [29.9, -32.14],
      [20.82, -24.25],
      [13, -17.5],
    ],
    inspect: '黄色いスタンド間の開口と、振り返った時の車道との距離',
  },
  {
    title: '劇場と広場の境界',
    spot: 'parkfold',
    path: [
      [-29.4, 10],
      [-23.5, -5],
      [-17.7, -19],
      [-14, -30.5],
    ],
    inspect: '劇場側から見たポールの間隔と曲がり、ベンチの端',
  },
  {
    title: '公園北の点字沿いからリングへ',
    spot: 'ringwalk',
    path: [
      [16, -34.35],
      [16, -26],
      [12, -17],
    ],
    inspect: '歩道から広場へ抜ける動線と黄色いスタンドの切れ目',
  },
  {
    title: '案内板から噴水へ',
    spot: 'ringwalk',
    path: [
      [26.73, -40.98],
      [21.71, -29.63],
      [9.48, -13.77],
    ],
    inspect: '案内板の足元、余分なポール、歩道から広場への抜け',
  },
  {
    title: 'メトロポリタン通りから西口中央へ',
    spot: 'metroroute',
    path: [...metroWalk, stationCrossing[1], ...plazaWalk],
    inspect: '店前のプランター、眼鏡店角の点字分岐、階段の裏、横断先の広場',
  },
  {
    title: '公園から西口中央へ',
    spot: 'station',
    path: stationWalk,
    inspect: '劇場寄りの横断歩道から北のバス停へ。店前の点字、歩道の縁、駅の柱と入口',
  },
  {
    title: 'エソラのガラス庇と南面',
    spot: 'esola',
    path: [
      [33.98, 46.96],
      [34.29, 54],
      [52.33, 55.79],
      [66.99, 54.39],
      [74.84, 53.13],
      [82.34, 52.24],
    ],
    inspect: '店の角、ガラス越しの奥行き、夜の閉店前後の灯り',
  },
  {
    title: '西口公園を一周',
    spot: 'parkfold',
    path: [
      // Follow the theatre side of the posts to the southwest corner.
      [-14, -30.5],
      [-17.7, -19],
      [-23.5, -5],
      [-29.4, 10],
      [-31.9, 16.5],
      [-31, 23],
      [-31, 29.85],
      // Centre the narrow footway between PLATEAU bldg_95f29087
      // (backstage) and traf_9bf82062 (southern carriageway).
      [-11.05, 29.73],
      [-6, 29.58],
      [6, 29.4],
      [11, 29.32],
      [23.76, 29.06],
      [23.66, 24.06],
      [28.42, 15],
      // Pass outside the café and return past the station-side trees.
      [28.98, 11],
      [28.98, -10],
      [29.28, -14],
      [29.28, -29.8],
      [27.48, -33.5],
      [22, -36],
      [16, -34.35],
      [-14, -34.4],
      [-14, -30.5],
    ],
    inspect: '劇場側から舞台棟裏の狭い歩道を通り、カフェの車道側を回って駅側の並木から出発点に戻れるか',
  },
  {
    title: '駐車場の階段からタクシー乗り場を抜けて地下通路口へ',
    spot: 'taxinorth',
    path: [
      west(-1.86, 23.35),
      west(0.28, 23.81),
      west(3.44, 23.81),
      west(6.51, 23.81),
      west(8.41, 23.81),
      west(10.35, 23.73),
      west(13.6, 24.1),
      west(16.91, 24.14),
      west(19.42, 23.22),
      west(21.27, 23.22),
    ],
    inspect: '北の駐車場表示、待機列の横、案内板の下端、南の駅名標と手すり。階段の先は点検範囲外。',
  },
  {
    title: '昇降機の正面から二つの横断口を往復',
    spot: 'liftfork',
    path: [
      west(37.1, 10.42),
      west(37.1, 13),
      plazaWalk[2],
      plazaWalk[1],
      crossingFork,
      plazaLanding,
      crossingFork,
      rotaryElbow,
      rotaryCrossing[1],
    ],
    inspect: '茶色の帯、点字の分岐、街灯の台座、二つの横断歩道の向き。各警告板で折り返す。',
  },
]

export function directionLink(spot, [x, z], [u, v], wet = false) {
  return placeLink('https://wonder-of-the-ikebukuro.vercel.app/', {
    spot,
    sky: wet ? 'rain' : 'day',
    season: 'summer',
    minute: wet ? 1210 : 724,
    people: false,
    third: false,
    detail: true,
    pose: { x, z, yaw: Math.atan2(u - x, z - v), pitch: -0.125, fov: 69 },
  })
}

export function walksReport(version) {
  const list = [
    '# 池袋の街路を往復する　v' + version,
    '',
    '進む方向と逆方向の視点をそろえた確認用のリンク集です。人を非表示にして、足元や物の重なりを確認できます。各地点からは通常どおり自分で歩けます。リンクは現在の本番版を開きます。',
    '',
    '気になった位置でメニューを開き「この場所のリンクをコピー」を押すと、ゲーム内の位置と向きを記録できます。気になる箇所を変える前に同じリンクで撮影し、変更後は逆方向からも確認します。',
    '',
    '## 確認区間',
    '',
    '| 通り | 片道 | 目で確認すること |',
    '| --- | ---: | --- |',
  ]
  const steps = []
  let sum = 0,
    count = 0
  for (const { title, spot, path, inspect } of walks) {
    steps.push('## ' + title, '', inspect, '', '| 区間 | 昼 | 雨の夜 |', '| --- | --- | --- |')
    let length = 0
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      length += Math.hypot(b[0] - a[0], b[1] - a[1])
      const views = (wet) =>
        '[往路](' + directionLink(spot, a, b, wet) + ') ・ [復路](' + directionLink(spot, b, a, wet) + ')'
      steps.push('| ' + i + ' | ' + views(false) + ' | ' + views(true) + ' |')
      count++
    }
    steps.push('')
    sum += length
    list.push('| [' + title + '](#' + title + ') | ' + length.toFixed(1) + ' m | ' + inspect + ' |')
  }
  list.push(
    '',
    walks.length +
      '経路、' +
      count +
      '区間。片道の合計はゲーム内で約' +
      Math.round(sum) +
      ' mです。区間が重なる場所を含みます。',
    '',
    'ブラウザテストでは各区間を両方向にたどり、固定物に当たらず通れるかを検査します。写真との一致や夜間の見え方は目視で確認します。通行人と走行中の車はこの検査の対象外です。',
    '',
  )
  return list.concat(steps).join('\n')
}
