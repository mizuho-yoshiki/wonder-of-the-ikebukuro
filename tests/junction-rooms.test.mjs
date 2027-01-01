// [operation, left, shallow, low, right, deep, high] in metres.
// Interior volumes are checked even when the player stays outside.
import test from 'node:test'
import assert from 'node:assert/strict'
import { junctionCut, printFlight, sobaFlight, teppenFlight, toriFlight } from '../src/junctionAccess.ts'
import { alleyHours, galleryLight, junctionHours } from '../src/junctionPaint.ts'
import { streetHours, tenantLights } from '../src/shops/frontHours.ts'
import { setShopLight } from '../src/shops/retailLight.ts'
import { Box3, Vector3, Vector4, Ray } from 'three'
import { layout, unpack, visitFace } from './fronts.check.mjs'

test('地下口の奥行きと半幅は地面シェーダーで浮動小数として比較する', () => {
  for (const flight of [printFlight, sobaFlight, teppenFlight, toriFlight]) {
    const { run, width } = flight
    assert.ok(
      junctionCut.includes(
        `d<${run.toFixed(6)} && abs(dot(u,vec2(n.y,-n.x)))<${(width / 2).toFixed(6)}`,
      ),
    )
  }
})
test('路地の消灯は五差路とギャラリーの灯りに影響しない', () => {
  const row = ['wics', 'sugiyama', 'tower', 'center', 'stone'].map((name) =>
    layout.sites.find((site) => site.name === name),
  )
  const v = new Vector4()
  for (let t = 0; t < 1440; t++) {
    junctionHours(t, v)
    assert.deepEqual(
      [...v.toArray(), galleryLight(t)],
      row.map((site) => streetHours(site, t)),
      String(t),
    )
  }
})
const cases = {
  katsu: [
    // Sliding leaf itself is closed in the street scene. Check the approach,
    // the whole pocket up to the jamb, then continue through the same room.
    ['駅側・通りから一枚目', 3.158, -0.36, 0.144, 4.222, 0.749, 2.092],
    ['駅側・風除室', 2.589, 0.292, 0.143, 4.813, 1.472, 2.1],
    ['駅側・内扉の可動域', 3.736, 1.539, 0.133, 4.828, 1.611, 2.14],
    ['駅側・扉の先から客席へ', 2.692, 1.701, 0.154, 3.651, 5.123, 2.081],
    ['小町通り・自販機の前', -3.644, 7.139, 0.133, -2.969, 9.027, 2.105],
    ['小町通り・入口の前', -3.715, 4.614, 0.142, -2.606, 5.563, 2.099],
    ['小町通り・引き込み側', -2.562, 5.662, 0.138, -2.503, 6.698, 2.157],
    ['小町通りからレジ前、駅側へ', -2.329, 4.306, 0.141, 4.064, 5.113, 2.073],
    ['店員・レジの裏', 0.683, 2.475, 0.156, 2.299, 3.527, 1.949],
    ['島の反対側', -0.778, 7.235, 0.141, 4.041, 8.524, 2.02],
    ['厨房から客席へ', 3.483, 8.553, 0.136, 5.612, 9.483, 2.006],
    ['厨房側・客席への通路', 3.269, 4.572, 0.155, 4.119, 8.529, 1.993],
    ['入口側・奥の扉まで', -1.757, 5.176, 0.158, -0.943, 9.352, 1.964],
    ['調理ラインと配膳台の間', 4.864, 2.838, 0.14, 5.501, 9.352, 2.135],
    ['とり鉄・階段への踊り場', -2.142, 1.517, 0.135, -1.082, 2.044, 2.036],
  ],
  arcade: [
    ['一軒め酒場・右手のテラス入口', 6.637, 0.12, 0.14, 7.471, 3.617, 1.914],
    ['テラスの卓と卓の間', 2.063, 0.52, 0.139, 4.818, 1.36, 1.958],
    ['一軒め酒場・引き戸から奥へ', 3.284, 0.666, 0.157, 4.692, 4.097, 1.846],
    ['店内の中央通路', 3.068, 4.786, 0.133, 4.941, 8.573, 1.952],
    ['中央通路から配膳台の手前を回る', 3.821, 7.948, 0.116, 7.49, 8.787, 2.003],
    ['一軒め酒場・カウンター右の出入口', 6.65, 7.996, 0.157, 7.49, 10.47, 1.957],
    ['厨房の奥を横切る作業通路', 0.67, 9.468, 0.157, 7.48, 10.464, 1.957],
    ['共用玄関までの通路', 10.362, 0.181, 0.13, 11.528, 3.51, 1.954],
    ['共用玄関から昇降機まで', 10.361, 4.071, 0.135, 11.476, 8.727, 2.066],
  ],
  'bank:1': [
    ['スターバックスの入口と列', 3.126, 1.079, 0.17, 4.139, 5.161, 2.006],
    ['コーヒーマシンとカウンターの間', 0.996, 2.101, 0.178, 1.733, 6.927, 1.939],
    ['ATMの手前', 7.137, 1.022, 0.168, 8.207, 3.746, 1.97],
    ['左のATMを操作', 6.901, 1.671, 0.131, 7.982, 2.543, 1.982],
    ['右のATMを操作', 6.901, 3.079, 0.131, 7.544, 3.745, 1.982],
    ...Array.from({ length: 12 }, (_, i) => {
      const d = 4.14 + i * 0.277,
        h = 0.054 + 0.168 * (i + 1)
      return ['銀行の上り階段' + i, 7.733, d + 0.013, h + 0.031, 9.13, d + 0.233, h + 2.075]
    }),
    ['階段を下りる上端', 10.218, 0.707, 0.118, 11.112, 1.81, 1.964],
    ['エクイニア共用の玄関', 13.811, 1.945, 0.166, 14.698, 4.413, 2.043],
  ],
  print: [
    ['プリンターの手前', 1.289, 2.226, 0.192, 4.116, 4.778, 1.952],
    ['右の赤いマットから階段へ', 12.512, 1.066, 0.145, 13.213, 2.391, 1.916],
    ['上段の昇降機と通路', 11.308, 5.543, 2.163, 13.459, 6.649, 4.157],
    ['下りた先の扉と手すり', 12.583, 5.431, -2.029, 13.551, 6.791, -0.043],
  ],
  post: [
    ['査定ブースへ', 2.289, 2.001, 0.162, 2.958, 4.491, 1.972],
    // All fourteen straight treads of Shinko, between the inner handrails.
    ...Array.from({ length: 14 }, (_, i) => {
      const d = 1.21 + i * 0.212,
        h = 0.044 + 0.186 * (i + 4)
      return ['共用階段の頭上' + i, 1.066, d + 0.017, h + 0.032, 1.864, d + 0.198, h + 2.076]
    }),
  ],
  hotel: [['通用口と右手の作業台', 2.851, 1.861, 0.157, 3.756, 4.223, 1.979]],
  quick: [['青い椅子と入口の間', 3.465, 0.921, 0.157, 5.348, 2.481, 1.971]],
  phone: [
    ...Array.from({ length: 21 }, (_, i) => {
      const end = 5.49 - 0.21 * i,
        h = 0.047 + 0.181 * (i + 1)
      return ['側窓の階段' + i, end - 0.183, 0.345, h + 0.04, end - 0.024, 1.104, h + 2.014]
    }),
    ['2階の階段から客席まで', 0.422, 0.461, 3.886, 1.174, 2.882, 5.84],
  ],
  'phone:1': [
    ['COTTI COFFEEの注文列', 1.335, 0.597, 0.165, 4.324, 3.235, 1.923],
    ['厨房の作業台と機器の間', 1.35, 4.344, 0.183, 4.042, 5.184, 1.969],
  ],
  lanes: [
    ...Array.from({ length: 14 }, (_, i) => {
      const d = 1.11 + 0.225 * i,
        h = 0.055 - 0.178 * (i + 1)
      return ['てっぺん地下通路' + i, 8.251, d + 0.016, h + 0.035, 8.962, d + 0.197, h + 2.006]
    }),
    ['地下の踊り場', 8.253, 4.292, -2.384, 8.964, 5.213, -0.444],
    ['壱角堂の食事席の後ろ', 0.436, 0.619, 0.153, 1.699, 4.154, 1.967],
  ],
  supper: [
    // Split at the inside elbow. The cooker controls and the protruding
    // tray of the ticket machine are measured separately from the casings.
    ['火口のつまみから配膳台まで', 3.077, 2.325, 0.108, 5.591, 3.108, 1.961],
    ['厨房からカウンターの脇へ', 1.681, 2.418, 0.108, 3.209, 3.107, 1.961],
    ['冷蔵庫横の出口', 1.608, 2.417, 0.112, 2.829, 3.178, 1.954],
    ['厨房から北側の窓際へ', 1.606, 0.588, 0.109, 2.296, 3.088, 1.939],
    ['米袋横の曲がり角', 1.997, 0.326, 0.109, 2.689, 0.981, 1.947],
    ['北側の客席の後ろ', 2.103, 0.243, 0.102, 6.296, 0.962, 1.983],
    ['西側の券売機の前', 7.033, 1.806, 0.113, 7.801, 3.789, 1.977],
  ],
  goko: [
    // Positions of the two leaves at full opening, down to the lower
    // frame. A gap of 4 mm excludes the stationary leaf in the closed GLB.
    ...[
      ['UQ', 2.407, 4.031, 0.61],
      ['Y!', 13.904, 15.398, 0.609],
    ].flatMap(([shop, l, r, d]) => {
      const w = (r - l) / 2
      return [
        [shop + 'の引き戸・左', l - w, d - 0.06, 0.075, l - 0.004, d + 0.033, 2.271],
        [shop + 'の引き戸・右', r + 0.004, d - 0.06, 0.075, r + w, d + 0.033, 2.271],
      ]
    }),
    ['UQの窓際の端末台に立つ', 0.727, 1.644, 0.154, 1.847, 2.559, 1.931],
    ['UQの受付機に向かう', 3.534, 0.855, 0.144, 4.219, 1.612, 1.948],
    ['赤い店舗の受付機に向かう', 13.712, 0.852, 0.142, 14.432, 1.555, 1.946],
    ['共用玄関から昇降機を待つ場所まで', 8.485, 3.942, 0.145, 9.74, 4.93, 2.071],
    ['玄関扉2枚分の内開きと郵便受け', 8.231, 0.408, 0.086, 9.899, 1.129, 2.236],
    ['郵便受けの前から階段の入口へ', 8.383, 0.781, 0.134, 9.342, 2.81, 1.999],
    ...Array.from({ length: 5 }, (_, i) => {
      const x = 8.166 - 0.238 * i
      const h = 0.047 + 0.174 * (i + 1)
      return ['共用階段の頭上' + i, x - 0.221, 1.894, h + 0.034, x - 0.012, 3.055, h + 1.99]
    }),
    ...Array.from({ length: 17 }, (_, i) => {
      const y = 3.28 + 0.244 * i
      const top = 0.917 + ((i + 1) * (3.914 - 0.917)) / 17
      return ['共用階段の折り返し' + i, 6.127, y + 0.021, top + 0.03, 6.92, y + 0.227, top + 2.09]
    }),
    ['2階の踊り場', 6.062, 7.459, 3.944, 6.999, 8.478, 6.021],
    ['共用階段の踊り場', 6.037, 1.899, 0.954, 6.974, 3.091, 2.928],
    ['UQの入口、端末体験と相談席の間', 2.184, 0.862, 0.145, 3.918, 2.735, 1.964],
    ['相談席の前を横切る', 0.816, 1.945, 0.154, 4.61, 2.761, 1.987],
    ['受付横からスタッフ扉まで', 4.25, 1.53, 0.144, 4.739, 4.863, 1.974],
    ['受付後ろの通路', 4.269, 2.866, 0.142, 5.514, 4.983, 2.033],
    ['正面からエレベーターまで', 8.504, 0.628, 0.137, 9.701, 3.942, 2.039],
    ['赤い店舗の入口から業務扉へ', 14.076, 0.818, 0.146, 15.118, 3.406, 1.981],
    ['来店受付の左から端末見本まで', 11.829, 0.846, 0.131, 13.089, 1.568, 1.962],
  ],
  'goko:1': [
    ...Array.from({ length: 5 }, (_, i) => {
      const t = 0.505 + 0.258 * i
      const h = 0.047 + 0.163 * (i + 1)
      return ['柳寿司・階段の頭上' + i, 5.837, t + 0.013, h + 0.035, 7.095, t + 0.242, h + 1.965]
    }),
    ['階段から奥の戸へ右に振る', 6.262, 1.812, 0.901, 7.079, 2.684, 2.844],
    ['つけ麺店の天井までの空間', 7.633, 0.064, 0.169, 15.013, 3.49, 3.665],
    ['弦楽器店の天井までの空間', 15.208, 0.061, 0.158, 22.559, 3.498, 3.67],
  ],
  milano: [
    ['やいちゃっ亭の入口正面', 2.721, 1.1, 0.151, 3.71, 7.21, 1.985],
    ['上階へ上がる頭上', 0.25, 0.745, 0.14, 1.19, 1.92, 2.27],
  ],
  daio: [
    ['入店・退店の共用部分', 1.664, -0.29, 0.159, 2.282, 1.128, 1.979],
    // The room follows the surveyed party walls. Check four overlapping
    // lengths of the sloping aisles. Include the top edge of the counter.
    ...Array.from({ length: 4 }, (_, i) => {
      const d = 1.172 + i * 1.04,
        x = 0.151 + 0.055 * (d - 0.684)
      return [
        ['内側の配膳' + i, x + 0.106, d, 0.146, x + 0.756, d + 1.061, 1.963],
        ['椅子の背後' + i, x + 1.821, d, 0.146, x + 2.353, d + 1.061, 1.957],
      ]
    }).flat(),
  ],
  'natori:2': [['食券を買って通る開口', 1.412, 0, 0.18, 2.191, 1.53, 1.956]],
  natori: [
    ['ラーメン店の内側', 0.8, 1.12, 0.17, 1.598, 4.22, 1.969],
    ['立ち食い客の位置', 2.176, 2.78, 0.169, 2.928, 3.527, 1.959],
  ],
  en: [
    ['縁の奥の階段前まで', 1.277, 0.41, 0.156, 2.061, 4.538, 1.956],
    ['左に折れて階段へ', 0.576, 3.917, 0.172, 1.962, 4.523, 1.951],
  ],
  azalea: [
    ['au入口マットから丸い展示台', 7.822, 0.493, 0.151, 9.374, 3.14, 2.011],
    ['試用台の左側', 5.759, 1.291, 0.175, 7.443, 7.876, 1.943],
    ['試用台の右側', 10.144, 1.326, 0.223, 11.828, 6.413, 1.943],
    ['相談席の手前', 7.725, 5.609, 0.223, 11.471, 6.389, 1.941],
    ['カウンターの奥', 8.416, 7.694, 0.158, 12.119, 8.584, 2.014],
  ],
  stone: [
    ['入口から待合卓の横へ', 3.893, 0.574, 0.181, 4.762, 7.638, 1.947],
    ['相談室入口', 4.062, 0.773, 0.151, 7.434, 1.843, 1.921],
    ['パンフレットの前', 0.732, 6.559, 0.151, 4.712, 7.864, 1.953],
  ],
  strix: [
    ['喫茶入口の正面', 0.847, 1.109, 0.212, 2.744, 2.971, 2.024],
    ['喫茶カウンターの手前', -3.551, 3.351, 0.154, 2.123, 4.137, 1.991],
  ],
  'strix:5': [
    ['西側・ホテルの入口とマット', 9.961, 1.138, 0.167, 11.234, 3.453, 1.973],
    ['ソファとフロントの間', 9.779, 3.462, 0.122, 10.633, 7.299, 1.946],
    ['フロントの内側', 11.347, 3.578, 0.135, 12.185, 7.254, 1.971],
  ],
  'tower:4': [
    ['オフィスの扉・マット', 1.712, -0.16, 0.156, 4.094, 2.213, 2.32],
    ['扉から地下側のエスカレーターへ', 2.76, 2.06, 0.208, 5.98, 4.054, 2.244],
    ['昇降口手前', 4.017, 2.641, 0.21, 11.453, 4.14, 2.15],
    ['車路・入', 21.99, 0.164, 0.098, 24.15, 8.465, 3.24],
    ['車路・出', 25.123, 0.164, 0.098, 27.49, 8.465, 3.24],
  ],
  superhotel: [
    ['C1b・扉と階段の共通の踊り場', 0.477, -0.123, 0.163, 5.552, 2.252, 2.213],
    ['C1b・両手すりの間から一段目まで', 0.391, 2.219, 0.121, 3.182, 2.785, 2.219],
    ['エレベーター前', 4.35, 1.916, 0.153, 5.553, 2.703, 2.057],
    ['ホテル側の庇の下', 6.577, 0.136, 0.147, 8.369, 2.086, 2.034],
    ['ホテル内の通路', 6.595, 2.519, 0.161, 8.164, 4.299, 2.052],
  ],
  fukushin: [
    ['福しん・自動扉から通路へ', 2.422, 0.438, 0.143, 3.194, 1.85, 2.016],
    ['手前の席と入口の間', 0.691, 0.49, 0.143, 3.29, 1.809, 2.021],
    ['窓側の壁と椅子の間', 0.224, 1.65, 0.143, 0.732, 8.411, 1.964],
    ['反対側の椅子と壁の間', 2.999, 1.65, 0.143, 3.561, 8.231, 1.967],
    ['受渡し口・手前', 0.442, 8.13, 0.143, 3.325, 8.89, 2.012],
    ['厨房・カウンター背面', 0.311, 9.427, 0.143, 3.283, 10.692, 2.019],
  ],
  yajima: [
    ['豚山・券売機横の客用通路', 1.006, 0.591, 0.14, 1.929, 1.791, 2.017],
    ['客席と壁の間', 2.259, 2.161, 0.164, 2.703, 11.54, 1.987],
    ['受渡し口と棚の間', 0.399, 2.405, 0.169, 0.964, 11.887, 2.05],
    ['矢島ビル・踊り場と青い扉の前', 0.88, 14.475, 3.583, 2.055, 15.221, 5.596],
    ...Array.from({ length: 17 }, (_, i) => {
      const y = 18.557 - i * 0.196,
        h = 0.072 + (i + 1) * 0.20229
      return [
        '矢島ビル・立教通りからの上り段' + i,
        0.868,
        y - 0.057,
        h + 0.055,
        2.062,
        y + 0.055,
        h + 2.006,
      ]
    }),
  ],
  veloce: [
    ['左のビルのエレベーターへ', 0.575, 0.914, 0.198, 2.05, 6.414, 2.011],
    ['右の自動扉から店内へ', 7.164, 1.451, 0.201, 8.191, 2.702, 2.017],
    ['注文の列', 6.137, 3.011, 0.201, 7.37, 10.227, 2.052],
    ['レジと背面設備の間', 4.114, 4.084, 0.201, 4.962, 8.248, 2.058],
  ],
  kishino: [
    ['タケヤ入口から会計へ', 3.803, 0.479, 0.143, 4.872, 6.24, 1.946],
    ['文具店のレジ後方', 1.029, 7.288, 0.139, 4.913, 8.541, 1.949],
    ['端末展示の通路', 8.731, 3.218, 0.172, 9.763, 6.344, 1.951],
    ['窓の内側で横移動', 7.08, 1.301, 0.181, 13.397, 3.031, 1.922],
    ['相談席の前', 6.998, 6.399, 0.172, 12.834, 7.654, 1.928],
  ],
  kaneko: [
    ['共用廊下', 2.04, 0.171, 0.137, 2.761, 4.92, 1.984],
    ['店頭のマット', 4.276, 0.206, 0.133, 6.174, 2.047, 1.939],
    ['茶棚に沿う通路', 5.553, 1.601, 0.171, 6.865, 7.546, 1.951],
    ['会計の内側', 3.203, 3.161, 0.146, 4.079, 7.202, 1.948],
  ],
  sato: [
    ['インド料理客席の横', 3.237, 0.421, 0.138, 3.949, 4.977, 1.94],
    ['調理台の間', 0.856, 0.602, 0.138, 1.584, 4.841, 1.934],
    ['ラーメン入口', 8.494, 0.319, 0.136, 9.376, 2.261, 1.923],
    ['カウンターとテーブルの間', 4.501, 1.471, 0.158, 11.537, 2.287, 1.922],
    ['厨房内', 4.538, 3.741, 0.131, 10.884, 4.347, 1.948],
  ],

  kandaya: [
    ['神田屋の正面マット', 2.51, -0.31, 0.143, 4.231, 0.689, 2.068],
    ['一枚目から店内へ', 2.583, 0.916, 0.145, 4.26, 2.143, 2.065],
  ],
  'kandaya:2': [
    ['一平ビルの入口', 3.159, -0.31, 0.206, 4.693, 0.372, 2.055],
    ['一平ビルの奥の昇降機前', 3.137, 0.628, 0.202, 4.751, 3.296, 2.1],
    ['鶴亀八番の暖簾の奥', 0.375, 1.315, 0.274, 1.12, 3.618, 1.812],
    ['色見本を選ぶ余白', 12.062, 3.713, 0.157, 12.958, 5.626, 2.021],
    ['試着台と左の棚の間', 8.435, 2.064, 0.152, 13.802, 2.822, 2.061],
    ['試着台と右の棚の間', 8.462, 6.492, 0.157, 13.538, 7.413, 2.037],
    ['注文台の手前', 8.362, 5.514, 0.153, 9.163, 7.249, 2.011],
    ['レジを扱う領域', 6.542, 4.907, 0.145, 7.478, 6.991, 2.013],
  ],
  koban: [
    ['交番の入口・自転車の間', 0.392, -0.65, 0.23, 1.383, 0.104, 2.046],
    ['入口の内側からカウンター手前', 0.681, 0.681, 0.167, 1.633, 2.154, 2.119],
    ['記入台の横', 0.284, 1.961, 0.161, 1.927, 2.74, 2.063],
  ],
  ezawa: [
    ['北の引き戸の前', 0.455, -0.81, 0.166, 1.746, -0.064, 2.029],
    ['入口側・テーブル席への上り', 0.735, 0.328, 0.494, 1.769, 1.946, 2.326],
    ['二卓の椅子の後ろ', 0.253, 1.73, 0.495, 0.853, 5.132, 2.293],
    ['角を曲がり配膳口へ', 0.251, 4.649, 0.498, 2.066, 5.177, 2.29],
    ['厨房側と食事席の間の通路', 1.947, 4.987, 0.493, 3.076, 10.275, 2.298],
    ['券売機へのアプローチ', 2.108, 8.917, 0.511, 3.441, 9.856, 2.307],
    ['厨房の鍋と配膳の間', 0.862, 5.432, 0.485, 1.36, 10.494, 2.271],
    ['厨房から客席へ', 1.086, 9.979, 0.49, 2.238, 10.592, 2.305],
  ],
  'ezawa:3': [
    ['立教通り側の戸の手前', 1.973, -0.619, 0.177, 3.923, 0.045, 2.075],
    ['立教通りから店内の上り', 2.124, 0.376, 0.511, 3.053, 2.017, 2.306],
  ],
  rikkyo: [
    ['医院・セットバック部分', 2.108, 0.234, 0.153, 6.132, 1.269, 2.089],
    ['受付側・戸の内側から左へ', 2.141, 1.694, 0.171, 5.963, 2.734, 2.073],
    ['待合席に沿って奥へ', 2.67, 2.16, 0.141, 3.397, 4.688, 2.088],
    ['受付の前', 2.893, 4.137, 0.149, 7.938, 4.827, 2.104],
    ['受付の内側', 3.728, 5.639, 0.155, 6.85, 6.524, 1.976],
    ['武蔵屋ビルの脇の戸', 8.703, 0.152, 0.158, 9.483, 0.967, 2.071],
    ['ベガスの戸の手前', 9.83, 0.033, 0.152, 10.753, 0.961, 1.995],
  ],
  'rikkyo:1': [
    ['逢鳥・献立台を避けた入口', 1.342, 0.181, 0.141, 1.881, 1.46, 1.851],
    ...Array.from({ length: 14 }, (_, i) => {
      const y = 1.449 + 0.261 * i,
        h = 0.066 - 0.166 * (i + 1)
      return ['逢鳥・地下口の頭上' + i, 1.344, y + 0.018, h + 0.037, 2.381, y + 0.241, h + 2.072]
    }),
    ['地下の踊り場', 1.351, 5.13, -2.207, 2.36, 5.622, -0.168],
    ['大地屋・鉢植えの間', 4.097, 0.178, 0.169, 4.897, 4.119, 2.082],
    ['自販機の前に立つ', 3.482, 1.702, 0.159, 4.721, 3.684, 1.996],
    ['新刊の棚の前', 2.926, 3.786, 0.168, 4.149, 4.448, 1.987],
    ['開いた戸から文庫店の奥へ', 4.456, 4.108, 0.166, 5.189, 8.162, 2.013],
    ['はち八・テイクアウト台の前', 7.367, -1.304, 0.123, 8.184, -0.351, 2.111],
    ['暖色のカウンターの横', 6.469, 0.464, 0.172, 6.931, 5.271, 1.995],
    ['鉄板の後ろ', 7.78, 1.119, 0.154, 8.19, 4.712, 1.838],
    ['泉ビル・玄関から奥', 8.529, 0.204, 0.191, 9.065, 3.063, 2.131],
    ['泉ビル・階段の前', 8.631, 0.859, 0.203, 9.517, 1.242, 2.065],
  ],
  campus: [
    ['泉ビル・ジュースを買う人', 0.086, -0.824, 0.157, 0.826, -0.022, 2.062],
    ['ファーストビル・看板間の通路', 2.951, -0.311, 0.133, 4.064, 1.617, 2.107],
    ['右のエレベーターの操作', 3.121, 1.543, 0.139, 4.255, 2.657, 2.139],
    ['牛角の入口と一段目の間', 3.129, 2.378, 0.153, 4.059, 2.785, 2.116],
    ['牛角の戸の手前', 3.215, 3.021, 0.422, 3.862, 3.433, 2.154],
    ['扉の内側の出入り', 3.253, 3.771, 0.432, 3.938, 4.399, 2.229],
    ['焼き台の間の通路', 2.516, 4.061, 0.424, 3.358, 9.109, 2.277],
    ['奥の配膳口から出す余白', 1.753, 8.691, 0.426, 3.918, 9.155, 2.219],
    ['定食の補充台の前', 1.141, 4.242, 0.414, 2.339, 4.673, 2.253],
    ['ひなた・案内板と壁の間', 1.609, -0.518, 0.135, 2.111, 0.564, 2.087],
    ['梅本ビルのロビー', 7.039, -0.136, 0.157, 8.037, 2.542, 2.139],
    ['梅本ビル・郵便受けの前', 7.308, 0.517, 0.149, 8.021, 2.205, 2.123],
    ...Array.from({ length: 10 }, (_, i) => {
      const y = 0.584 + 0.229 * i,
        h = 0.064 + 0.169 * (i + 1)
      return ['ひなた・上り段の頭上' + i, 1.657, y + 0.032, h + 0.044, 2.276, y + 0.209, h + 1.992]
    }),
    ...Array.from({ length: 10 }, (_, i) => {
      const y = 2.687 + 0.207 * i,
        h = 0.064 + 0.174 * (i + 1)
      return ['梅本ビル・上り段の頭上' + i, 7.138, y + 0.023, h + 0.054, 8.075, y + 0.192, h + 1.992]
    }),
  ],
  sumitomo: [
    ['ATM前の横移動', 0.351, 0.443, 0.143, 3.584, 1.317, 1.973],
    ['中央の操作位置', 1.467, 1.198, 0.141, 2.443, 2.102, 1.947],
    ['窓際と相談席', 5.313, 0.731, 0.182, 10.923, 1.692, 1.932],
    ['相談席の後ろ', 4.837, 4.121, 0.142, 11.341, 5.052, 1.952],
    ['相談席脇の通路', 10.22, 1.15, 0.138, 11.151, 4.627, 1.972],
    ['事務所の玄関前', 14.019, -0.429, 0.128, 15.707, 0.674, 2.069],
    ['事務所のマットと昇降機', 14.344, 0.974, 0.126, 15.673, 4.712, 1.967],
  ],
  'sumitomo:6': [['曲面沿いの自動扉から内扉へ', -0.24, 1.097, 0.17, 1.504, 3.334, 1.992]],
  wics: [
    ['セイムスの中央入口', 10.626, 0.115, 0.133, 11.59, 2.872, 1.993],
    ['箱横の入口', 7.418, 0.207, 0.125, 8.257, 2.319, 1.932],
    ['ワゴンの裏を横断', 6.854, 1.282, 0.168, 16.318, 2.264, 1.958],
    ['2つのレジ内側', 5.219, 1.681, 0.132, 5.986, 6.677, 1.962],
    ['会計待ち', 6.887, 2.29, 0.168, 7.713, 6.53, 1.919],
    ['中央の棚の間', 10.71, 2.007, 0.192, 11.759, 6.536, 1.964],
    ['右端の棚の間', 15.132, 2.586, 0.141, 15.89, 6.494, 1.927],
    ['奥の横通路', 6.619, 6.136, 0.143, 16.76, 7.333, 1.901],
    ['てけてけの上段へ', 3.317, 0.03, 0.115, 4.188, 1.563, 1.938],
  ],
  sugiyama: [
    ['カフェのレジ後方から受取口', 7.411, 1.873, 0.14, 8.206, 6.483, 1.914],
    ['カフェの机と注文列', 5.763, 1.967, 0.168, 6.584, 6.54, 1.823],
    ['入口から注文台へ', 3.838, 1.663, 0.14, 6.556, 2.569, 1.952],
    ['柱の横から奥の席へ', 1.893, 1.718, 0.198, 2.646, 4.489, 1.947],
    ['新時代の卓とカウンター', 13.037, 0.826, 0.161, 13.857, 6.954, 1.974],
    ['厨房の配膳', 14.706, 1.938, 0.167, 15.498, 6.465, 1.863],
  ],
  'sugiyama:1': [
    ['センタービーフの入口から会計前へ', 5.552, 0.517, 0.211, 6.181, 1.662, 1.923],
    ['客席の後ろ', 4.502, 0.451, 0.164, 8.531, 1.162, 1.928],
    ['保温鍋の取手と空の器の間', 9.02, 3.56, 0.963, 9.287, 4.068, 1.38],
    ['調理台と客席の間', 4.041, 2.559, 0.223, 9.554, 3.287, 1.887],
  ],
  bic: [
    ['売り場中央の通路', 13.53, 0.4, 0.14, 14.35, 6.321, 1.946],
    ['入口から右の試用台', 16.751, 1.34, 0.14, 17.984, 6.476, 1.956],
    ['通り抜け', 11.082, 3.812, 0.18, 20.47, 4.605, 1.916],
    ['総合窓口の内側', 12.014, 7.535, 0.18, 16.342, 8.523, 1.91],
    ['紳士服の試着動線', 6.278, 0.665, 0.21, 8.135, 5.211, 1.908],
  ],
  westpark: [
    ['靴・バックパック間', 4.728, 4.853, 0.156, 7.052, 6.14, 1.899],
    ['入口からの通路', 4.748, 4.669, 0.158, 6.328, 9.76, 1.871],
    ['靴とウェアの間', 2.19, 5.965, 0.133, 3.976, 6.819, 1.911],
  ],
  civic: [
    ['椅子と足元灯の間', 7.978, 0.218, 0.189, 8.666, 1.57, 1.739],
    ['車寄せの奥へ', 7.183, 1.288, 0.19, 8.294, 2.885, 1.867],
  ],
  center: [
    ['革靴とベンチの間', 10.956, 1.364, 0.196, 12.794, 4.896, 1.84],
    ['こやし屋の置き看板から引き戸', 17.015, 0.024, 0.103, 17.982, 0.65, 1.633],
    ['戸の内側から丸椅子まで', 16.876, 1.003, 0.163, 17.914, 1.752, 1.878],
    ['鑑定机脇の通路', 18.98, 1.012, 0.151, 20.46, 3.71, 1.863],
    ['しゃぶ葉の下り口', 3.183, 0.913, 0.182, 4.231, 1.857, 1.984],
  ],
  tower: [
    ['パンの受け取り', 1.144, 7.421, 0.18, 8.812, 8.659, 1.849],
    ['カフェ席と戸の間', 1.144, 3.342, 0.117, 9.148, 4.541, 1.917],
    ['惣菜売場の通路', 19.468, 5.239, 0.158, 28.029, 7.414, 2.108],
    ['惣菜売場の奥へ', 21.562, 7.365, 0.158, 22.35, 10.124, 1.875],
  ],
}
test('五差路と大通りの接客面・商品棚の間・作業用通路が、出力後の立体設備で塞がらない', async () => {
  const failures = []
  for (const [id, regions] of Object.entries(cases)) {
    const [key, edge = 0] = id.split(':')
    const site = layout.sites.find((s) => s.name === key)
    const { scene, dispose } = await unpack(site)
    const areas = regions.map(([name, x, d, y, r, b, h]) => ({
      name,
      volume: new Box3(new Vector3(x, y, -b), new Vector3(r, h, -d)),
      hit: null,
    }))
    try {
      scene.updateMatrixWorld(true)
      let count = 0
      visitFace(scene, site, +edge, (triangle, mat) => {
        count++
        for (const a of areas) {
          if (a.hit || !a.volume.intersectsTriangle(triangle)) continue
          const mid = triangle
            .getMidpoint(new Vector3())
            .toArray()
            .map((x) => +x.toFixed(3))
          a.hit = { mat, mid }
        }
      })
      assert.ok(count > 500, key)
      for (const { name, hit, volume } of areas) {
        assert.ok(!volume.isEmpty(), name)
        if (hit) failures.push([key, name, hit.mat, ...hit.mid])
      }
    } finally {
      dispose()
    }
  }
  assert.equal(failures.length, 0, JSON.stringify(failures))
})

test('IT tower西玄関の地下3列・上階2列のエスカレーター。踏段から踊り場まで頭上2.1m以上を確保し、吹抜けを閉じる', async () => {
  const site = layout.sites.find((s) => s.name === 'tower')
  const { scene, dispose } = await unpack(site)
  try {
    scene.updateMatrixWorld(true)
    const axes = [4.812, 6.292, 7.772, 9.252, 10.732].flatMap((x) => [x - 0.44, x, x + 0.44])
    const centres = axes.flatMap((x) =>
      Array.from({ length: 28 }, (_, i) => {
        const z = 0.033 + (x < 8.48 ? -1 : 1) * Math.min(27, i + 1) * 0.173
        const d = i === 27 ? 13.55 : 5.23 + i * 0.3
        return {
          x,
          d,
          z,
          ray: new Ray(new Vector3(x, z + 0.045, -d), new Vector3(0, 1, 0)),
          ceiling: Infinity,
          tread: -Infinity,
        }
      }),
    )
    const point = new Vector3()
    const down = new Vector3(0, -1, 0)
    const floorRay = new Ray()
    visitFace(scene, site, 4, ({ a, b, c }) => {
      if (
        Math.max(a.z, b.z, c.z) < -14 ||
        Math.min(a.z, b.z, c.z) > -4 ||
        Math.max(a.x, b.x, c.x) < 4.23 ||
        Math.min(a.x, b.x, c.x) > 11.2
      )
        return
      for (const bay of centres) {
        if (bay.ray.intersectTriangle(a, b, c, false, point))
          bay.ceiling = Math.min(bay.ceiling, point.y)
        if (floorRay.set(bay.ray.origin, down).intersectTriangle(a, b, c, false, point))
          bay.tread = Math.max(bay.tread, point.y)
      }
    })
    for (const { x, d, z, ceiling, tread } of centres) {
      assert.ok(Math.abs(tread - z) < 0.02, 'step ' + [x, d, z, tread])
      assert.ok(ceiling <= 8.18 && ceiling - tread > 2.1, 'well ' + [x, d, tread, ceiling])
    }
  } finally {
    dispose()
  }
})

test('展示用トルソーを照明から離し、ビックの吊り札6本の両端を支える', async () => {
  const site = layout.sites.find((s) => s.name === 'bic')
  const { scene, dispose } = await unpack(site)
  const headers = [11.843, 15.377, 18.911]
  const hangers = headers.flatMap((x, i) => [-1, 1].map((dir) => x + dir * (i === 2 ? 0.63 : 0.46)))
  const rods = hangers.map(() => ({ low: Infinity, high: -Infinity, socket: false }))
  const fixtures = []
  try {
    scene.updateMatrixWorld(true)
    visitFace(scene, site, 0, (t, mat) => {
      if (Math.max(t.a.y, t.b.y, t.c.y) < 2.547) return
      for (const p of [t.a, t.b, t.c]) {
        if (
          mat === 'Oak' &&
          p.z > -0.85 &&
          p.z < -0.47 &&
          p.x > 11.68 &&
          p.x < 12.84 &&
          p.y > 2.81 &&
          p.y < 2.955
        )
          fixtures.push(p.clone())
        if (mat !== 'Iron' || Math.abs(p.z + 3.293) > 0.033) continue
        const i = hangers.findIndex((h) => Math.abs(h - p.x) < 0.035)
        if (i < 0) continue
        if (Math.abs(hangers[i] - p.x) < 0.013 && p.y > 2.547 && p.y < 2.976) {
          rods[i].low = Math.min(rods[i].low, p.y)
          rods[i].high = Math.max(rods[i].high, p.y)
        } else if (Math.abs(p.y - 2.955) < 0.009) rods[i].socket = true
      }
    })
    for (const [i, r] of rods.entries())
      assert.ok(r.socket && r.low < 2.565 && r.high > 2.949, i + ' ' + JSON.stringify(r))
    for (const x of [11.822, 12.585]) assert.ok(fixtures.some((p) => Math.abs(p.x - x) < 0.07))
    for (const p of fixtures)
      for (const x of [11.191, 11.997, 12.803]) assert.ok(Math.abs(p.x - x) > 0.091, p.toArray().join())
  } finally {
    dispose()
  }
})

// The volume checks catch obstructions. Sample the actual horizontal support at
// each tread, both sides of the last riser, then across the landing as well.
// A window or a painted GLB plate never counts as a step.
test('圧縮後の階段・踊り場とC1bの16段がつながり、地下へ下りる3店の床を道路が横切らない', async () => {
  const flights = [
    // key, survey face, centre, start, tread, rises, base, rise, landing, street opening, climb towards -X
    ['superhotel', 0, 1.782, 2.789, 0.301, 16, 0.027, -0.161, 1.828],
    ['bank', 1, 8.419, 4.1295, 0.277, 12, 0.054, 0.168, 0.758],
    ['bank', 1, 10.67, 1.338, 0.275, 17, 0.075, -0.168, 0.919, sobaFlight],
    ['print', 0, 13.085, 2.394, 0.25, 12, 0.044, -0.176, 1.293, printFlight],
    ['lanes', 0, 8.606, 1.11, 0.225, 14, 0.055, -0.178, 0.888, teppenFlight],
    ['phone', 0, 0.73, -5.49, 0.21, 21, 0.047, 0.181, 0.672, null, true],
    ['goko', 0, 2.548, -8.166, 0.238, 5, 0.047, 0.174, 0.963, null, true],
    ['goko', 0, 6.526, 3.28, 0.244, 17, 0.917, (3.914 - 0.917) / 17, 1.057],
    ['goko', 1, 6.676, 0.505, 0.258, 5, 0.047, 0.163, 1.008],
  ]
  const down = new Vector3(0, -1, 0),
    hit = new Vector3()
  const failures = []
  for (const [key, face, x, start, run, n, base, rise, landing, head, across] of flights) {
    const site = layout.sites.find((s) => s.name === key)
    const { scene, dispose } = await unpack(site)
    try {
      scene.updateMatrixWorld(true)
      const data = site.faces[face],
        theta = site.yaw + data.angle
      const probes = []
      for (const offset of [-0.281, 0, 0.281]) {
        function at(d, h) {
          const px = across ? -d : x + offset
          const pd = across ? x + offset : d
          const point = new Vector3(px, h + 0.027, -pd)
          if (head) {
            const [u, v] = head.local(
              data.l[0] + Math.cos(theta) * px - Math.sin(theta) * pd,
              data.l[1] - Math.sin(theta) * px - Math.cos(theta) * pd,
            )
            assert.ok(Math.abs(u) < head.width * 0.5 && v > 0 && v < head.run, head.code + ' ' + [u, v])
          }
          probes.push({ point, ray: new Ray(point, down), h, tread: false })
        }
        for (let i = 0; i < n; i++)
          for (const j of [0.028, run / 2, run - 0.028]) at(start + run * i + j, base + rise * (i + 1))
        for (let j = 0.012; j < landing; j += 0.047) at(start + n * run + j, base + rise * n)
      }
      visitFace(scene, site, face, ({ a, b, c }) => {
        if (Math.abs(a.y - b.y) > 0.002 || Math.abs(a.y - c.y) > 0.002) return
        const min = Math.min(a.x, b.x, c.x),
          max = Math.max(a.x, b.x, c.x)
        if (max - min < 0.02) return
        const front = Math.max(a.z, b.z, c.z),
          back = Math.min(a.z, b.z, c.z)
        if (front - back < 0.009) return
        for (const p of probes) {
          if (
            p.tread ||
            Math.abs(p.h - a.y) > 0.013 ||
            p.point.x < min ||
            p.point.x > max ||
            p.point.z > front ||
            p.point.z < back
          )
            continue
          p.tread = !!p.ray.intersectTriangle(a, b, c, false, hit)
        }
      })
      const misses = probes.filter((p) => !p.tread)
      if (misses.length)
        failures.push([key, face, x, misses.length, misses.slice(0, 2).map((p) => p.point.toArray())])
    } finally {
      dispose()
    }
  }
  assert.deepEqual(failures, [])
})

test('同じビル内の階ごとの休日を除く基準時刻。ラーメンは終日、2階と地下は翌朝別々に消灯', () => {
  const h = (key, hr, min = 0) => tenantLights(new Vector4(), key, hr * 60 + min).toArray()
  // The ATM, cafe, separate basement restaurant and lobby coexist on 1F.
  // Wait out the six-minute dimming on either side of the threshold.
  for (const [hr, min, cafe, restaurant] of [
    [6, 59, 0, 0],
    [7, 6, 1, 0],
    [10, 59, 1, 0],
    [11, 6, 1, 1],
    [22, 24, 1, 1],
    [22, 30, 0, 1],
    [23, 24, 0, 1],
    [23, 30, 0, 0],
  ])
    assert.deepEqual(h('bank', hr, min), [1, cafe, restaurant, 0.46])
  assert.deepEqual(h('lanes', 17, 20).slice(0, 2), [0, 0])
  assert.deepEqual(h('lanes', 17, 41).slice(0, 2), [0, 1])
  assert.deepEqual(h('lanes', 22).slice(0, 2), [1, 1])
  assert.deepEqual(h('lanes', 5, 30).slice(0, 2), [1, 0])
  assert.deepEqual(h('lanes', 8, 30).slice(0, 2), [0, 0])
  assert.deepEqual(h('milano', 23).slice(1, 3), [1, 0])
  assert.deepEqual(h('goko', 11), [1, 0, 0, 1])
  assert.deepEqual(h('goko', 19, 30), [1, 1, 1, 1])
  assert.deepEqual(h('goko', 20, 12), [0, 1, 1, 1])
  assert.deepEqual(h('goko', 20, 45), [0, 1, 1, 0])
  assert.deepEqual(h('goko', 22, 15), [0, 1, 0, 0])
  assert.deepEqual(h('goko', 23, 5), [0, 0, 0, 0])
  assert.equal(h('arcade', 15)[0], 0)
  assert.equal(h('arcade', 16, 10)[0], 1)
  assert.ok(h('arcade', 1)[1] > 0)
  const at = (name, hr, min = 0) =>
    streetHours(
      layout.sites.find((s) => s.name === name),
      hr * 60 + min,
    )
  for (const name of ['lanes', 'natori'])
    for (const t of [0, 3, 5, 7, 12, 22]) assert.equal(at(name, t), 1)
  for (const [key, open, close] of [
    ['bank', 540, 1020],
    ['goko', 600, 1140],
    ['arcade', 480, 1440],
    ['phone', 600, 1290],
    ['milano', 900, 1440],
    ['daio', 780, 1410],
    ['en', 690, 1410],
  ]) {
    assert.equal(at(key, 0, open - 10), 0, key)
    assert.equal(at(key, 0, open + 10), 1, key)
    assert.equal(at(key, 0, close - 10), 1, key)
    assert.equal(at(key, 0, (close % 1440) + 10), 0, key)
  }
})

test('路地の照り返しは各店の照明に追随。大浦は22時、縁と大王は23時半に消える', () => {
  const slots = ['supper', 'en', 'daio', 'milano'].map((name) =>
    layout.sites.find((s) => s.name === name),
  )
  const v = new Vector4()
  for (let minute = 0; minute < 1440; minute++) {
    assert.deepEqual(
      alleyHours(minute, v).toArray(),
      slots.map((site) => streetHours(site, minute)),
      String(minute),
    )
  }
  assert.deepEqual(alleyHours(1320, v).toArray(), [0, 1, 1, 1])
  assert.deepEqual(alleyHours(1410, v).toArray(), [0, 0, 0, 1])
})

test('39ビルは客席・ビジョン・事務所・地下・自販機を別々に点灯する', () => {
  const site = layout.sites.find((s) => s.name === 'katsu')
  const phase = new Vector4()
  const leases = new Vector4()
  for (let minute = 0; minute < 1440; minute++) {
    setShopLight(phase, {}, streetHours(site, minute))
    tenantLights(leases, site.name, minute)
    const intervals = [
      [420, 1380],
      [420, 1440],
      [600, 1080],
      [600, 1440],
    ]
    const levels = [phase.y, leases.x, leases.y, leases.z]
    intervals.forEach(([from, to], index) => {
      // Include both six-minute ramps around midnight and the street-facing LED.
      const depth = Math.min(minute - from, to - minute)
      const lit = levels[index]
      if (depth <= 0) assert.equal(lit, 0, String(minute))
      else if (depth >= 6) assert.equal(lit, 1, String(minute))
      else assert.ok(lit > 0 && lit < 1, String(minute))
    })
    assert.equal(leases.w, 1)
  }
})

test('とり鉄の地面の切り欠きは踊り場と左右の壁の下に収まり、風除室の手前で止まる', async () => {
  const site = layout.sites.find((s) => s.name === 'katsu')
  const c = Math.cos(site.yaw)
  const s = Math.sin(site.yaw)
  // Resolve the four corners in the PLATEAU-aligned GLB frame, in metres.
  const corners = [-1, 1].flatMap((side) =>
    [0, toriFlight.run].map((along) => {
      const [x, z] = toriFlight.at(side * toriFlight.width * 0.5, along)
      const u = x - site.origin[0]
      const v = z - site.origin[1]
      return [u * c - v * s, -u * s - v * c]
    }),
  )
  const axes = [0, 1].map((axis) => corners.map((q) => q[axis]))
  const [x, y] = axes.map((values) => [Math.min(...values), Math.max(...values)])
  // katsu.py: the first nose projects 14 mm past its tread. The right and
  // left wall finishes bound a narrower stair lane than the raw treads.
  assert.ok(x[0] < -1.025 - 0.014 && x[0] > -1.15)
  assert.ok(x[1] > 2.362 && x[1] < 2.397)
  assert.ok(y[0] > 0.907 && y[0] < 0.907 + 0.137)
  assert.ok(y[1] > 2.225 && y[1] < 2.225 + 0.156)

  // The landing covers the start of the cut, including the 13 mm before
  // the short wall begins. Probe the actual landing in the exported mesh.
  const { scene, dispose } = await unpack(site)
  try {
    scene.updateMatrixWorld(true)
    const probes = []
    const down = new Vector3(0, -1, 0)
    const target = new Vector3()
    for (const u of [x[0], (x[0] - 1.042) / 2, -1.042, -1.025]) {
      for (const d of [y[0], 1.044, 1.63, 2.225, y[1]]) {
        probes.push({ u, d, ray: new Ray(new Vector3(u, 0.068, -d), down), hit: false })
      }
    }
    visitFace(scene, site, 0, ({ a, b, c }) => {
      if (Math.min(a.y, b.y, c.y) > 0.061 || Math.max(a.y, b.y, c.y) < 0.041) return
      for (const p of probes) {
        if (
          !p.hit &&
          p.ray.intersectTriangle(a, b, c, false, target) &&
          Math.abs(target.y - 0.051) < 0.009
        )
          p.hit = true
      }
    })
    assert.deepEqual(
      probes.filter((p) => !p.hit).map(({ u, d }) => [u, d]),
      [],
    )
  } finally {
    dispose()
  }
})

test('39ビルの看板のわきが上階の外壁までつながる', async () => {
  const site = layout.sites.find((s) => s.name === 'katsu')
  const { scene, dispose } = await unpack(site)
  try {
    scene.updateMatrixWorld(true)
    const target = new Vector3()
    for (const [face, offsets] of [
      [0, [0.026, 0.064, 6.552]],
      [2, [0.115, 0.49, 0.62, 0.71, 7.54, 7.65, 7.9]],
    ]) {
      const checks = offsets.flatMap((x) =>
        [2.755, 2.96, 3.575, 3.889].map((h) => ({
          x,
          h,
          ray: new Ray(new Vector3(x, h, 1), new Vector3(0, 0, -1)),
          hit: false,
        })),
      )
      visitFace(scene, site, face, (tri) => {
        const { a, b, c } = tri
        if (Math.min(a.y, b.y, c.y) > 3.9 || Math.max(a.y, b.y, c.y) < 2.75) return
        for (const p of checks) {
          if (!p.hit && p.ray.intersectTriangle(a, b, c, false, target) && target.z > -0.245)
            p.hit = true
        }
      })
      assert.deepEqual(
        checks.filter((p) => !p.hit).map(({ x, h }) => [face, x, h]),
        [],
      )
    }
  } finally {
    dispose()
  }
})

test('39ビルの2つの入口、23席と地下階段の頭上。1階の床で最初の13段をふさがない', async () => {
  const site = layout.sites.find((s) => s.name === 'katsu')
  assert.deepEqual(site.edges, [3, 2, 1])
  const { scene, dispose } = await unpack(site)
  const points = []
  const down = new Vector3(0, -1, 0)
  const target = new Vector3()
  function probe(x, d, h, clearance, label) {
    const top = new Vector3(x, h + 0.011, -d)
    const ray = new Ray(top, down)
    const space = new Box3(
      new Vector3(x - 0.014, h + 0.026, -d - 0.014),
      new Vector3(x + 0.014, h + clearance, -d + 0.014),
    )
    points.push({ x, d, h, ray, label, space, hit: false })
  }
  for (const [x, d, n, width] of [
    [1.161, 5.334, 7, 4.124],
    [1.161, 6.974, 7, 4.124],
    [1.594, 8.7285, 6, 3.666],
    [-0.598, 3.2915, 3, 1.942],
  ]) {
    for (let j = 0; j < n; j++) probe(x + width * ((j + 0.5) / n - 0.5), d, 0.562, 1.3, '椅子')
  }
  assert.equal(points.length, 23)
  for (const d of [1.334, 1.63, 1.92]) {
    for (let i = 0; i < 18; i++) {
      const height = 0.052 - 0.179 * (i + 1)
      for (const fraction of [0.13, 0.5, 0.87]) {
        const x = -1.025 + 0.26 * (i + fraction)
        const [u, v] = toriFlight.local(
          site.origin[0] + Math.cos(site.yaw) * x - Math.sin(site.yaw) * d,
          site.origin[1] - Math.sin(site.yaw) * x - Math.cos(site.yaw) * d,
        )
        assert.ok(Math.abs(u) < toriFlight.width * 0.5)
        assert.equal(v > 0 && v < toriFlight.run, i < 13, [x, d, u, v].join())
        probe(x, d, height, 2.035, '地下階段' + (i + 1))
      }
    }
    for (let x = 3.699; x < 4.872; x += 0.09) probe(x, d, -3.17, 2.035, '下の踊り場')
  }
  try {
    scene.updateMatrixWorld(true)
    visitFace(scene, site, 0, (tri, material) => {
      const { a, b, c } = tri
      const x0 = Math.min(a.x, b.x, c.x) - 0.016,
        x1 = Math.max(a.x, b.x, c.x) + 0.016
      const z0 = Math.min(a.z, b.z, c.z) - 0.016,
        z1 = Math.max(a.z, b.z, c.z) + 0.016
      for (const p of points) {
        if (p.x < x0 || p.x > x1 || -p.d < z0 || -p.d > z1) continue
        if (
          !p.hit &&
          p.ray.intersectTriangle(a, b, c, false, target) &&
          Math.abs(p.h - target.y) < 0.009
        )
          p.hit = true
        if (!p.block && p.space.intersectsTriangle(tri)) p.block = material
      }
    })
    assert.deepEqual(
      points
        .filter((p) => !p.hit || p.block)
        .map((p) => [p.label, p.x, p.d, p.hit, p.block])
        .slice(0, 10),
      [],
    )
  } finally {
    dispose()
  }
  const at = (hour, minute = 15) => tenantLights(new Vector4(), site.name, hour * 60 + minute).toArray()
  assert.deepEqual(at(6), [0, 0, 0, 1])
  assert.deepEqual(at(8), [1, 0, 0, 1])
  assert.deepEqual(at(12), [1, 1, 1, 1])
  assert.deepEqual(at(19), [1, 0, 1, 1])
  assert.deepEqual(at(23), [1, 0, 1, 1])
  assert.deepEqual(at(0), [0, 0, 0, 1])
  for (const [m, lit] of [
    [419, 0],
    [426, 1],
    [1374, 1],
    [1381, 0],
  ])
    assert.equal(streetHours(site, m), lit)
})

test('39ビルの3卓に化粧板は1枚ずつ。島の両側からメニューを読める', async () => {
  const site = layout.sites.find((s) => s.name === 'katsu')
  const { scene, dispose } = await unpack(site)
  const down = new Vector3(0, -1, 0)
  const inwards = new Vector3(0, 0, -1)
  const target = new Vector3()
  const samples = [
    ...[
      [0.311, 2.787],
      [0.151, 6.492],
      [0.453, 9.162],
    ].map(([x, d]) => new Ray(new Vector3(x, 1.12, -d), down)),
    new Ray(new Vector3(1.482, 1.006, -5.8), inwards),
    new Ray(new Vector3(1.482, 1.006, -6.6), inwards.clone().negate()),
    new Ray(new Vector3(5.71, 1.65, -1.9), inwards),
  ].map((ray) => ({ ray, hits: [] }))
  try {
    scene.updateMatrixWorld(true)
    visitFace(scene, site, 0, ({ a, b, c }, material) => {
      for (const { ray, hits } of samples) {
        if (ray.intersectTriangle(a, b, c, false, target))
          hits.push({ material, d: ray.origin.distanceTo(target) })
      }
    })
    for (const { hits } of samples) hits.sort((a, b) => a.d - b.d)
    for (const { hits } of samples.slice(0, 3)) {
      assert.equal(hits[0].material, 'Oak')
      assert.ok(Math.abs(hits[0].d - 0.218) < 0.002 && hits[1].d - hits[0].d > 0.017)
    }
    for (const { hits } of samples.slice(3, 5)) {
      assert.deepEqual(
        hits.slice(0, 4).map(({ material }) => material),
        ['Tag', 'Object', 'Object', 'Tag'],
      )
      assert.ok(hits[1].d - hits[0].d > 0.001 && hits[3].d - hits[2].d > 0.001)
    }
    assert.ok(samples[5].hits[0].d > 0.37, '共用部の扉の合わせ目を銘板が塞いでいる')
  } finally {
    dispose()
  }
})
