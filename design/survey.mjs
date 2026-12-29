import { hall } from '../src/district.ts'
import { timepiece, atDial, clockAxis } from '../src/clockWalk.ts'
import { metroWalk } from '../src/metroWalk.ts'
import { troughs } from '../src/approachLayout.ts'
import { readFileSync } from 'node:fs'
import { extension } from '../src/shopRoofs.ts'
import { retailStop } from '../src/shops/retailViews.ts'
import { front as gameFront, nishiike, walkway, span as gameWidth } from '../src/nishiike.ts'
import {
  stationAt,
  localWest,
  crossingFork,
  plazaLanding,
  rotaryCrossing,
  rotaryElbow,
  plazaWalk,
  stationOffset,
  exits,
  median,
  garage,
  bays,
  beds,
  islandBed,
  facade,
  gateAxes,
  sideLane,
  lanterns,
} from '../src/west.ts'
import { directory } from '../src/plazaDirectory.ts'
import { plazaTiers } from '../src/shops/southSkyline.ts'
import { booth, stairs } from '../src/square.ts'
import { tactile } from '../src/tactile.ts'
import { plazaBands, plazaOutline } from '../src/pavingPlan.ts'
import { crossings } from '../src/traffic/network.ts'
import { berth } from '../src/traffic/busExchange.ts'
import { runs } from '../src/traffic/rails.ts'
import { southPosts, wingPosts, boards, bronze, beds as rimBeds } from '../src/parkBoundary.ts'
import { parkPosts } from '../src/parkAccess.ts'
import { southSites } from '../src/shops/southSites.ts'
import { northSites } from '../src/shops/northSites.ts'
import { curve, wayfinder } from '../src/parkCorner.ts'
import { comparison, average } from './photo5.mjs'
const city = JSON.parse(readFileSync(new URL('../public/city.json', import.meta.url)))
export const sources = {
  lobby: [
    '劇場内部の写真｜Morio 2015年7月',
    'https://commons.wikimedia.org/wiki/File:Tokyo_Metropolitan_Theatre_interior_2015_July_1.jpg',
  ],
  lobbyPlan: ['劇場の沿革｜改修後の写真', 'https://www.geigeki.jp/about/development_history/'],
  theatreShops: ['東京芸術劇場｜ショップ・レストラン', 'https://www.geigeki.jp/facilities/shop/'],
  theatreBeer: [
    '食べログ｜ベル・オーブ 東京芸術劇場・店内写真',
    'https://tabelog.com/tokyo/A1305/A130501/13146508/dtlphotolst/3/smp2/',
  ],
  parkCafe: [
    'としまらいふ｜グローバルリングカフェ・窓と店内',
    'https://toshima-life.com/global-ring-cafe/',
  ],
  theatreFront: ['東京芸術劇場｜正面全景', 'https://www.geigeki.jp/about/'],
  theatreDiagram: ['東京芸術劇場｜1階案内図', 'https://www.geigeki.jp/facilities/floor_map/'],
  theatreWest: ['東武ビルマネジメント｜劇場通りと駐車場', 'https://tobu-p.com/tokyo-geijutsu/access.html'],
  theatreEast: [
    'Wikimedia Commons｜Wei-Te Wong 2014年',
    'https://commons.wikimedia.org/wiki/File:Wongwt_%E6%9D%B1%E4%BA%AC%E8%97%9D%E8%A1%93%E5%8A%87%E5%A0%B4_(17076815207).jpg',
  ],
  theatreCases: [
    'Wikimedia Commons｜Real Estate Japan 2019年',
    'https://commons.wikimedia.org/wiki/File:Ikebukuro_tokyo_metropolitan_theatre_(48978401922).jpg',
  ],
  theatreTerrace: ['ベル・オーブ｜池袋芸術劇場', 'https://www.belgaube.com/ikebukuro.html'],
  theatrePark: [
    'GLOBAL RING｜公園配置図',
    'https://globalring-theatre.com/news/wp-content/uploads/2025/02/zumen_250207.pdf',
  ],
  northView: [
    '街並み写真｜池袋134・135・138（2011年10月）',
    'https://townphoto.net/tokyo/ikebukuro.html#no2',
  ],
  northBic: ['ビックカメラ｜池袋西口店', 'https://www.biccamera.com/bc/i/shop/shoplist/shop017.jsp'],
  northFirst: ['東京ベストオフィス｜新東第一ビル', 'https://best-tokyo.com/office/items/15833'],
  northRental: [
    'ハウスメイトショップ｜本店',
    'https://www.housemate.co.jp/shop/tyukai/store_information.php?store_cd=46&screen=tyukai',
  ],
  northPub: ['博多満月｜池袋店', 'https://hakatamangetsu.com/store/ikebukuro/'],
  annex: ['オフィスナビ｜東武アネックスの外観', 'https://www.office-navi.jp/building/02020755/'],
  annexRoad: [
    'ホテルメトロポリタン｜JR南改札から⑥〜⑧',
    'https://ikebukuro.metropolitan.jp/feature/access_from_station.html',
  ],
  annexPast: [
    '豊島区｜西池袋045・エソラ池袋',
    'https://adeac.jp/toshima-history/top/topg/07graphics/photo/09nishiikebukuro.html#ma090045',
  ],
  plantec: ['PLANTEC｜エソラ池袋', 'https://plantec.co.jp/project/esolaikebukuro/'],
  tobuPhoto: ['東武｜駅前から見た正面', 'https://tobu-p.com/images/02_tobu.jpg'],
  tobuFloor: ['東武百貨店｜池袋店1階フロアマップ', 'https://www.tobu-dept.jp/ikebukuro/floormap/detail/1F'],
  firstDoor: ['池袋陶芸教室｜第一西池ビルの道順', 'https://www.tougei.com/potteryclass/access.html'],
  firstStairs: ['ゆうメンタルクリニック｜池袋駅からの道順', 'https://yuk2.net/about'],
  eastClinic: ['イースト駅前クリニック｜三仲ビルの入口', 'https://www.eastcl.com/ikebukuro/'],
  dipunto: ['Di PUNTO｜外観写真', 'https://tabelog.com/tokyo/A1305/A130501/13227782/dtlphotolst/4/smp2/'],
  beardsley: ['BEARDSLEY｜店内の写真', 'https://www.metropro-sc.jp/photo/281-480.jpg'],
  meetFresh: [
    '鮮芋仙｜エソラ池袋店',
    'https://www.metropro-sc.jp/esola-ikebukuro/shop/index.jsp?bf=1&fmt=6&shopid=1038',
  ],
  soy: ['豆乳専科｜Esola池袋店', 'https://tounyu-senka.jp/esola-ikebukuro/'],
  entrance: ['池袋駅3番出入口と店頭', 'https://taiwan-life852.com/ikebukuro-tonyusenka/'],
  salon: ['エステプロ・ラボ｜池袋', 'https://innerbeautysalon.jp/locations/ikebukuro/'],
  esola: [
    'Esola 池袋｜1階フロアガイド',
    'https://www.metropro-sc.jp/esola-ikebukuro/shop/floor.jsp?fid=1f',
  ],
  hotel: [
    'ホテルメトロポリタン｜駅からのご案内・丸ノ内線からの⑤〜⑧',
    'https://ikebukuro.metropolitan.jp/feature/access_from_station.html',
  ],
  roads: [
    '豊島区｜バリアフリー基本構想・生活関連経路',
    'https://www.city.toshima.lg.jp/documents/15443/ikebukuro-barifuri2019.pdf',
  ],
  west43: [
    '豊島区｜西池袋043・バス通りの角',
    'https://adeac.jp/toshima-history/top/topg/07graphics/photo/09nishiikebukuro.html#ma090043',
  ],
  dragon: ['ぐるなび｜祥龍房の所在地', 'https://r.gnavi.co.jp/est8z8bc0000/'],
  beef: [
    '庄やグループ｜神田の肉バル RUMP CAP',
    'https://www.daisyo.co.jp/whatsnew/new_img/smp/tenpo.php?code=1958',
  ],
  statue: ['豊島区｜平和の像と非核都市宣言の碑', 'https://www.city.toshima.lg.jp/026/2008171617.html'],
  art: [
    '豊島区｜池袋西口公園に「平和の像」を設置',
    'https://adeac.jp/toshima-history/catalog/gp1990081502',
  ],
  cast: ['戦跡紀行｜2021年3月の像と碑', 'https://senseki-kikou.net/?p=19228'],
  casting: ['提供資料｜平和の像の正面と2019年12月の横からの街路画像'],
  rear: ['提供資料｜カフェ棟・舞台棟の道路側、2025年11月の街路画像'],
  plate: ['国交省 PLATEAU｜豊島区 2025年度', 'https://www.mlit.go.jp/plateau/open-data/'],
  gsi: [
    '地理院タイル｜全国最新写真・シームレス',
    'https://maps.gsi.go.jp/development/ichiran.html#seamlessphoto',
  ],
  photo: ['提供写真5と比較画像｜撮影日未確定'],
  front: ['提供写真1〜4｜駅正面・広場'],
  gateApproach: ['地下駐車場｜駅側の分離帯', 'https://www.tobu-p.com/images/03_entrance.png'],
  hopeCanopy: [
    'Wikimedia Commons｜ホープセンター入口 2009年',
    'https://commons.wikimedia.org/wiki/File:Tobu_hope_center_entrance_ikebukuro_toshima_tokyo_2009.JPG',
  ],
  rotary24: ['提供写真｜写真5と2024年4月の俯瞰、昇降機から二つの横断口'],
  taxi24: ['提供写真｜2019年7月、車道越しに公園側から見た優良タクシーのりば'],
  taxi26: [
    'Wikimedia Commons｜西口タクシー乗り場と駐車場、2026年6月1日',
    'https://commons.wikimedia.org/wiki/File:Een_oudere_passagier_stapt_in_een_taxi_op_de_standplaats_aan_de_westzijde_van_station_Ikebukuro,_-1_juni_2026_12%EF%BC%9A29.jpg',
  ],
  koban24: [
    'Wikimedia Commons｜池袋駅西口交番、2024年9月14日',
    'https://commons.wikimedia.org/wiki/File:Ikebukuro_Police_station_Ikebukuro-eki_Nishiguchi_Koban.jpg',
  ],
  north24: ['提供写真｜北の階段正面、池袋西口 地下駐車場と橙の掲示'],
  south24: ['提供写真｜2019年7月、駅の地下通路入口と三角花壇'],
  stair: ['提供写真｜階段上・スターバックス'],
  hope: ['東武ホープセンター｜アクセス', 'https://tobuhopecenter.jp/info/access/'],
  car: ['池袋西口公共地下駐車場｜駅前信号', 'https://www.tobu-p.com/access.html'],
  exit: ['公共地下駐車場｜ゲート正面', 'https://tobu-p.com/images/mainimg6.png'],
  b1: ['東武ホープセンター｜地下街の案内図', 'https://tobuhopecenter.jp/floorguide/'],
  bike: ['公共地下駐車場｜二輪の利用条件', 'https://tobu-p.com/price.html'],
  stationDusk: [
    '豊島区｜西池袋042・駅前の夕景',
    'https://adeac.jp/toshima-history/top/topg/07graphics/photo/09nishiikebukuro.html#ma090042',
  ],
  town: [
    '豊島区｜西池袋の記録写真',
    'https://adeac.jp/toshima-history/top/topg/07graphics/photo/09nishiikebukuro.html',
  ],
  user: ['ご提供の現地情報｜用途の手掛かり'],
  eyeglasses: ['OWNDAYS｜池袋西口店・営業時間', 'https://www.owndays.com/jp/ja/shops/61'],
  cornerView: ['提供写真｜公園側から見た角の眼鏡店'],
  descent: ['提供資料｜2025年11月の街路画像・下り方向の矢印'],
  metro: ['東京メトロ｜池袋駅構内図', 'https://www.tokyometro.jp/station/ikebukuro/yardmap/index.html'],
  nishiike: ['提供写真｜第一西池ビル正面、撮影年月未確認'],
  taito: ['タイトー｜池袋西口店の所在地・営業時間・外観', 'https://www.taito.co.jp/store/00002136'],
  grove: [
    '豊島区｜西池袋 019・020 冬の広場',
    'https://adeac.jp/toshima-history/top/topg/07graphics/photo/09nishiikebukuro.html#ma090019',
  ],
  parkPrize: ['土木学会デザイン賞｜池袋西口公園', 'https://design-prize.sakura.ne.jp/archives/result/2608'],
  global: ['GLOBAL RING｜施設とテラスの写真', 'https://globalring-theatre.com/'],
  wood: ['ウッドデザイン賞｜池袋西口公園', 'https://www.wooddesign.jp/db/production/1293/'],
  plan: ['グローバルリング｜施設図面', 'https://globalring-theatre.com/information/dl.php'],
  theatreLine: ['提供資料｜2022年8月の街路画像。黒いオブジェ側からの赤線'],
  cafeLine: ['提供資料｜11月の街路画像。鎖越しの赤線、年未確定'],
  parkFront: ['提供写真｜GLOBAL RING 正面と旧版の比較、撮影日不明'],
  bedView: ['提供画像｜地下通路入口脇と駅前の植栽を比較した旧版のゲーム画面'],
  parkEdge: ['提供資料｜西口公園北東角、2025年11月の街路画像'],
  gameCorner: ['提供画像｜青い自販機の前、旧版のゲーム画面。現地写真ではない'],
}
export const ranks = {
  S: '複数方向の写真・寸法・位置を確認',
  A: '正面写真と地理データを照合',
  B: '形状と外観の一部を確認',
  C: '位置を把握・外観は推定',
  D: '資料不足で仮配置',
}
const toLocal = ([x, z]) => localWest(x, z).map((a) => +a.toFixed(2))
const parcel = (id) => city.buildings.find((b) => b.id.startsWith('bldg_' + id)).p.map(toLocal)
// Only public, walkable viewpoints. For subjects outside the edge (the
// police box in particular), share the observer rather than the target.
const cornerView = [104.227, -135.7215, 1.18265, 0.23, 73.03311]
const views = {
  pharmacy: cornerView,
  'north-silver': cornerView,
  'north-awning': [110.9785, -128.551, 0.66821, 0.25, 72.0747],
  'west-koban': [99.31586, -137.45667, 0.17255, 0.08, 53.3471],
}
const rows = []
function add(id, title, rank, spot, area, refs, known, gap, property, kind = 'area') {
  const shape = area.map((p) => p.map((x) => +x.toFixed(2)))
  rows.push({
    id,
    title,
    rank,
    spot,
    pose: views[id],
    shape,
    kind,
    refs: refs.split(' '),
    known,
    gap,
    property,
  })
}
function block(x, z, width, depth) {
  return [
    [x - width / 2, z - depth / 2],
    [x + width / 2, z - depth / 2],
    [x + width / 2, z + depth / 2],
    [x - width / 2, z + depth / 2],
  ]
}
const wall = stationOffset + facade.panel
add(
  'panel',
  '北側の銀色壁面',
  'B',
  'panorama',
  block(wall, 1.47, facade.panelWidth, 2.66),
  'plate photo front stationDusk',
  '北棟の端と階段屋根の重なり、夕景の銀色の面と細い縦の継ぎ目を照合。',
  '壁面の真下から、角の奥行きと柱を確認。',
)
add(
  'jr',
  'JR 池袋駅の看板',
  'A',
  'jrfront',
  block(facade.jr + stationOffset, 1.53, 13.38, 2.16),
  'plate front photo rotary24 stationDusk',
  '駅名標と白い壁の間隔。銀灰の帯と東武の濃い下地の違い、文字の背後の継ぎ目を比較。',
  '取付高さ、張り出し、パネルの割付と縁の厚みは推定。',
)
facade.pillars.forEach((u, i) =>
  add(
    'post' + i,
    '中央出口の黄柱 ' + (i + 1),
    'B',
    'piers',
    block(u + stationOffset, facade.frontRow, 1.37, 1.3),
    'photo front stair plate',
    '3本の正面を揃え、中央・右の柱は階段側の柱と同じ軸に配置。',
    '柱の正確な間隔・寸法、右通路の壁までの実幅は未測量。',
  ),
)
gateAxes.forEach((u, i) =>
  add(
    'inner' + i,
    '階段側の角柱 ' + (i + 1),
    'B',
    'westexit',
    block(u + stationOffset, facade.rearRow, 1.47, 1.52),
    'stair user',
    '階段上の写真で案内板と茶色の角柱を確認。正面の黄柱と前後に揃えた。',
    '案内板の高さと前後の柱間隔は推定。',
  ),
)
add(
  'right-lane',
  '正面右端の通り抜け',
  'B',
  'piers',
  [
    [sideLane + stationOffset, 1],
    [sideLane + stationOffset, -11],
  ],
  'stair user',
  '正面から見て右端に通路。柱の足元と壁の間を往復可能。',
  '幅は模型上で約1.6m。現地の柱脚と壁面の距離は未測量。',
  null,
  'line',
)
const ids = ['d2a4191c', '1b2a73d1', '5afeed75', '5655440b', 'c1fbe727']
for (const [i, [u, z]] of exits.entries()) {
  const destination = stairs[i].destination
  const roadside = destination !== 'hope'
  const north = destination === 'parking'
  add(
    roadside ? 'cycle' + i : 'hope' + i,
    roadside
      ? north
        ? '北側の階段｜池袋西口 地下駐車場'
        : '南側の階段｜池袋駅 地下通路'
      : ['JR前', '公園側', '北側'][i] + 'の地下街入口',
    roadside ? 'A' : 'B',
    ['jrfront', 'hope', 'panorama', 'cycle-north', 'cycle-south'][i],
    block(u + stationOffset, z, 8.48, 3.66),
    roadside ? 'rotary24 plate ' + (north ? 'north24 taxi24' : 'south24') : 'photo front plate hope',
    roadside
      ? north
        ? '南向き。赤いPと地下駐車場の表記、奥に橙のTOBU HOPE CENTER。'
        : '北向き。黒い鉄道ピクトと池袋駅の和英表示。車道側には三角花壇と黒い柵。'
      : '駅前の平屋根と階段の手前の植栽を確認。',
    roadside
      ? '地上の掲示を確認。小さな区画表示・出口番号と階段下の接続先は未確認。'
      : '向き・屋根高と入口番号を入口側から確認。',
    ids[i],
  )
}
add(
  'lift',
  'ガラスのエレベーター',
  'A',
  'lift',
  block(booth.u + stationOffset, booth.d - 0.34, 3.44, 4.7),
  'plate front photo hope rotary24 south24',
  'ロータリー側の金属扉、緑のアーチとガラスの押さえ、れんがの台座を比較。',
  '元データの屋根中心から約2.7m移動。奥行き・柱との距離・夕方の透け方と雨天の映り込みは推定。',
  '455dcb31',
)
for (const [i, [x, z, l, w]] of beds.entries()) {
  add(
    'garden' + i,
    ['フクロウ親子の花壇', '公園側の植栽', 'JR前の植栽', '北側の植栽'][i],
    'B',
    i === 2 ? 'plantwalk' : i ? 'beds' : 'owls',
    block(x + stationOffset, z, l, w),
    i ? 'front photo taxi24' : 'town photo',
    i
      ? '低い縁取りと円錐の刈り込み、手前の花、奥の腰掛けを照合。'
      : '豊島区040でフクロウ親子の輪郭と株元の花を照合。',
    '花壇の奥行き、樹高、腰掛けの位置と春冬の植え替えを確認。',
  )
}
add(
  'taxi',
  '優良タクシーのりば',
  'A',
  'cabstand',
  block(bays[0].u, bays[0].d, 9.36, 3.02),
  'photo plate gsi exit taxi24 taxi26 rotary24',
  '二つの階段の間。濃茶の柱、開いた待ち場、屋根上の傾斜板、点字、側溝と補修跡。南面は2026年の白地に紺の縦書き。',
  '側溝の格子の間隔と補修範囲は推定。北からの掲示、点字の終端と停車した車の扉の距離、現況は未確認。',
  'eda76564',
)
add(
  'garage',
  '地下駐車場の入口',
  'A',
  'parking',
  block((garage.back + garage.lip) / 2, garage.d, garage.lip - garage.back, 2 * garage.half),
  'plate photo car hope exit gateApproach bike taxi26',
  '換気口、青地の「提携駐車場」、分離帯裏の白い看板、壁沿いの赤い帯と料金表示。',
  'ランプ勾配と壁高、現在の規制を確認。',
)
add(
  'median',
  '中央分離帯',
  'B',
  'rotaryapproach',
  median,
  'photo car exit',
  '進入路を分ける分離帯。乗り場なし。',
  '先端の輪郭と白線の切れ目を真横から確認。',
)
add(
  'lanes',
  '駐車場とタクシーの進入路',
  'B',
  'rotaryapproach',
  [
    [12.2, 32.1],
    [21, 32.9],
    [25.5, 35.3],
    [24, 38.7],
    [12.2, 38.83],
  ],
  'photo car hope exit',
  '隣り合う2車線の路面表示と分岐方向。',
  '駐車場側とタクシー側の幅員は推定。',
)
add(
  'crossing',
  '大通りの横断歩道',
  'B',
  'zebra',
  crossings[5].map((p) => localWest(...p)),
  'photo plate car',
  '広場の角と駐車場入口の位置関係。',
  '白線の本数・停止線までの距離を確認。',
  null,
  'line',
)
add(
  'paving',
  '広場の赤茶色の帯',
  'B',
  'square',
  [
    [0.31, 16.88],
    [33.97, 16.88],
  ],
  'photo front rotary24',
  '帯の向き、床の色と出入口の見通しを照合。',
  '目地の幅、遠い部分のピッチと石の色は推定。',
  null,
  'line',
)
add(
  'tactile',
  '中央出口からの点字ブロック',
  'B',
  'liftfork',
  plazaWalk.slice(0, 4).map((p) => localWest(...p)),
  'photo front stair rotary24',
  '出口正面の直線と、昇降機前の分岐を確認。',
  '人や車に隠れた分岐・警告ブロックを追加照合。',
  null,
  'line',
)
add(
  'shop',
  'テイクアウト窓口',
  'B',
  'takeout',
  [
    [19.18, -1],
    [25.42, -3.65],
    [25.42, -4.3],
    [19.18, -1.65],
  ],
  'front stair',
  '傾いた外向きカウンターと奥の作業側。店内から菓子の段と値札も確認。',
  '出幅と営業時間は推定。抽出機やカップの位置、菓子の種類は創作。',
)
add(
  'travel',
  '旅行窓口',
  'B',
  'viewplaza',
  block(12, -2.31, 9.65, 2.5),
  'front photo',
  '提供写真の時期のびゅうプラザを維持。窓越しに受付とパンフレットの見え方を確認。',
  '窓口の奥、卓上の機器、ラックの段数や表紙は推定。',
)
add(
  'tower',
  '東武のガラス棟',
  'A',
  'panorama',
  block(33.52, -3.2, 13.2, 6.2),
  'front plate photo rotary24 stationDusk',
  '中央棟と両翼の段差、サイン、青黒いガラス、明るい窓枠と奥の暗さを昼と夕方で比較。',
  '高さ・右棟への折れ角、ガラスの反射と点灯率は推定。広告は創作。',
  'fb241b42',
)
add(
  'pharmacy',
  '北側の薬局',
  'B',
  'gatefront',
  parcel('ceb28e30'),
  'photo plate rotary24 taxi24',
  '黄色い三つの面、銀色の帯、赤い薬、屋上広告と角の縦書きを照合。',
  '入口とガラスの割付、店頭の陳列、営業時間は推定。正面と両隣が写る近景を待つ。',
  'ceb28e30',
)
for (const i of [3, 4]) {
  const north = i === 3
  add(
    north ? 'cycle-north-b1' : 'cycle-b1',
    (north ? '北側' : '南側') + 'の階段下（仮）',
    'D',
    north ? 'cycle-north' : 'cycle-south',
    block(exits[i][0] + stationOffset + (north ? -5.18 : 5.18), exits[i][1], 2.4, 2.8),
    north ? 'north24 b1 car' : 'south24 b1',
    '階段から見える踊り場までを仮置き。地下の接続は実装していない。',
    north
      ? '地下駐車場から地下街に通じるか、階段を下りた先の案内を照合。'
      : '地下通路の合流位置と出口番号を下から照合。',
  )
}
add(
  'passage',
  '地下の連絡通路',
  'D',
  'hope',
  block(
    (exits[1][0] + 3.34 + booth.door) / 2 + stationOffset,
    booth.d,
    booth.door - exits[1][0] - 3.34,
    1.38,
  ),
  'hope',
  '地下街と昇降機の存在を確認。',
  '通路長・内装、接続の向きは推定。施設の図面を確認。',
)
add(
  'nishiike',
  '第一西池ビル・駅側',
  'A',
  'taito',
  parcel(nishiike),
  'plate nishiike taito',
  '地上9階。屋上は約31.3m、看板上端は約35.5m。連絡橋側に青い縦看板、中央に赤い大型看板。',
  '側面・屋上設備の細部と、各看板の設置時期。建物の高さは最高点と主屋上を区別。',
  nishiike,
)
add(
  'nishiike-bridge',
  '第一西池ビル脇の連絡橋',
  'B',
  'taito',
  parcel(walkway),
  'plate nishiike',
  '地理データで高さと平面を確認。写真でガラスの帯が見える。',
  '窓割り、内部の用途と通行可否は未確認。地上からのみ見られる。',
  walkway,
)
add(
  'arcade-games',
  'ゲームセンター 1階入口と店内',
  'D',
  'prizes',
  [
    [-5.4, 0],
    [-5.4, -8.76],
    [2.9, -8.76],
    [2.9, 0],
  ].map(([u, d]) => toLocal(gameFront(u, d))),
  'nishiike taito',
  '営業は10時〜24時。地上の入口と正面の看板が写真に写る。',
  '店内は創作。入口の幅と奥行き、機械、カウンターの配置には現地資料が必要。',
)
add(
  'bel',
  'ベルビル・眼鏡店の角',
  'A',
  'owndays',
  parcel('cfb5cd6d'),
  'plate eyeglasses cornerView',
  '第一西池ビルの公園寄り。二方向の看板、黒い外壁、ガラス越しの照明。通常営業10時〜21時。',
  '室内の奥行きや什器は推定。展示は窓越しのみ。',
  'cfb5cd6d',
)
add(
  'steps-by-games',
  '第一西池ビル前・白い屋根と下り口',
  'B',
  'arcadestairs',
  parcel('713c2da5'),
  'plate descent metro',
  '8.04m×3.61mの屋根。駅側の短辺から公園側へ下りる。ロータリーの2か所とは別。',
  '現地の入口表示、階段幅・段数、地下通路の方向は未確認。踊り場より奥は未接続。',
  '713c2da5',
)
add(
  'park-zebra',
  '公園北東角・横断歩道',
  'B',
  'parkedge',
  crossings[0].map(toLocal),
  'plate plan parkEdge',
  '配置図の横断中心を道路形状に重ねた。歩道の分岐から白線、対岸までを同じ軸に配置。',
  '現地の塗り直し、白線の本数、現在の中心位置と幅は未測量。',
  undefined,
  'line',
)
add(
  'park-rail',
  'バスロータリー端の二段柵',
  'B',
  'parkedge',
  curve.map(toLocal),
  'plate parkEdge',
  'バス通りから横断歩道に回り込む銀色のパイプと黒い継手を確認。',
  '奥の柵がどこまで続くか、終端の位置と曲率を側面から確認。',
  undefined,
  'line',
)
const { x, z, yaw, width } = wayfinder
add(
  'park-board',
  '公園角のバス案内板',
  'B',
  'busmap',
  [-width / 2, width / 2].map((u) => toLocal([x + u * Math.cos(yaw), z - u * Math.sin(yaw)])),
  'plate parkEdge',
  '信号柱と丸い街灯の間。黒枠の二脚、青い帯、緑の欄を確認。本文はゲーム内の案内。',
  '実際の表記、方角、寸法と脚の位置を正面写真と側面写真で確認。',
  undefined,
  'line',
)
add(
  'vending-crossing',
  '自販機の角・横断口',
  'C',
  'junction',
  crossings[3].map(toLocal),
  'plate gameCorner',
  'PLATEAUの車道の輪郭に合わせ、柵、点字の終端、白線と待機位置を調整。',
  '白線の本数と塗装位置、柵の終端、点字の実際の分岐は要現地確認。',
  '29c0a6a7',
  'line',
)
add(
  'boarding-park',
  '公園前の停車位置',
  'C',
  'boarding',
  [-4.53, -0.66].map((u) => toLocal([berth[0] + u, berth[1] + 1.27])),
  'plate',
  '公園側の道路と歩道。ゲームの前扉から中扉までを表示。',
  '停車位置、行先と乗降方式は仮定。現地の停留所ごとに照合が必要。',
  undefined,
  'line',
)
add(
  'ring-posts',
  'リング正面の車止め',
  'B',
  'ringwalk',
  parkPosts.slice(25, 44).map(toLocal),
  'plate plan parkFront theatreLine cafeLine',
  '施設図面の植栽角とカフェ側の隅切りの間に並ぶ。駅からの正面は開ける。',
  '可動スタンドの増減と仮設時の取り外し範囲を確認。',
  undefined,
  'line',
)
add(
  'theatre-posts',
  '黒いオブジェと植栽の角',
  'B',
  'parkfold',
  parkPosts.slice(0, 26).map(toLocal),
  'plate plan theatreLine',
  '植栽の手前で正面の列と折れ、オブジェの広場側へ。施設図面の点列を採用。',
  '劇場奥側の終端、撮影時に外していたポールの位置を確認。',
  undefined,
  'line',
)
add(
  'cafe-posts',
  'カフェ側の隅切り',
  'B',
  'parkchain',
  parkPosts.slice(43).map(toLocal),
  'plate plan cafeLine parkFront',
  '斜めの短い区間を挟んで二度曲がり、カフェの横へ続く。点字は外側。',
  'カフェに近い側の終端、広場側のスタンドの配置を照合。',
  undefined,
  'line',
)
const chains = runs.filter(
  ([[x, z], , kind]) => kind === 'chain' && x > 30 && x < 32 && z >= -37.3 && z < -6,
)
add(
  'cafe-chain',
  'カフェ側の車道沿いの鎖',
  'B',
  'parkchain',
  [chains[0][0], ...chains.map(([, b]) => b)].map(toLocal),
  'plate plan cafeLine',
  '歩道と車道の境界に沿った太いポールとたるむ鎖。広場のポールとは別の列。',
  '端と継ぎ目、現在の鎖の長さを路上からの写真と照合。',
  undefined,
  'line',
)
// Perimeter details in fountain coordinates, converted to the station atlas.
add(
  'south-arc',
  '公園南口の車止め',
  'B',
  'parkgate',
  southPosts.map(toLocal),
  'plan grove parkPrize',
  '図面の弧。豊島区019の柱列と銘板の左右位置を投影して確認。',
  '両端のソケットと着脱の有無を日中にも確認。',
  undefined,
  'line',
)
add(
  'stage-posts',
  '劇場側の列の続き',
  'B',
  'parkwing',
  wingPosts.slice(0, 3).map(toLocal),
  'plan theatreLine',
  '図面で植え込みを回り込む短い列を確認。',
  '奥の歩道から向きを変え、植え込み際の本数を確認。',
  undefined,
  'line',
)
const south = boards.south
add(
  'park-name',
  '公園名の壁と掲示ケース',
  'B',
  'parkwall',
  [-1, 1].map((i) =>
    toLocal([
      south.x + (i * Math.cos(south.yaw) * south.width) / 2,
      south.z - (i * Math.sin(south.yaw) * south.width) / 2,
    ]),
  ),
  'plan parkPrize grove',
  '南口右側。低い黒い壁と明るい掲示面を確認。',
  '裏側の材質・掲示の内容は仮。',
  undefined,
  'line',
)
add(
  'park-bic',
  '公園側の赤い鉄骨と灰色の壁',
  'B',
  'northrow',
  parcel('ef883f98'),
  'plate northView northBic',
  'ビックカメラ池袋西口店の位置、赤いフレームと灰色壁、屋上と主壁の高低差。',
  '公園側1階は仮の店舗。屋上広告の現況は不明。',
  'ef883f98',
)
add(
  'park-slim',
  '北の細いビルと小窓',
  'B',
  'yakitori',
  parcel('42817aa8'),
  'plate northView',
  'ベージュの細い正面と上層の小窓。主壁まで約20m。',
  '下部の焼鳥店は創作。屋上の設備の形は推定。',
  '42817aa8',
)
add(
  'park-shinto',
  '新東第一ビル',
  'B',
  'shinto',
  parcel('f8055812'),
  'plate northView northFirst northRental northPub',
  '淡赤の石材、縦看板と7階の仲介店、地下の飲食店。',
  '公園側の入口・地下への案内と各階の広告は部分的に推定。地下に接続しない。',
  'f8055812',
)
add(
  'park-grey',
  'バス通り北東の隅切り',
  'B',
  'northbend',
  parcel('29c0a6a7'),
  'plate northView',
  '東の角、横長の窓、足の付いた白い屋上看板。',
  '現在の広告と店名は未確認。階別の案内は仮。',
  '29c0a6a7',
)
add(
  'park-north-stop',
  '北側のバス停の屋根',
  'B',
  'northstop',
  parcel('902e01a2'),
  'plate northView',
  '歩道の向き、屋根の輪郭と最高点3.03m。',
  '柱、肘掛けの意匠、照明、周辺の案内図は推定。',
  '902e01a2',
)
add(
  'park-median',
  'バス通りの植栽帯と照明',
  'B',
  'northway',
  [
    [17.59, -57.91],
    [-20.41, -58.42],
  ].map(toLocal),
  'plate northView',
  '劇場に向かう車線、並木と植栽帯、左右に伸びる灯具。',
  '標識の補助文、灯柱間隔、路面の幅と規制の現況は未確定。',
  undefined,
  'line',
)
add(
  'bellclock',
  '二灯と三つの鐘の街時計',
  'B',
  'clockbell',
  [atDial(2.635), timepiece].map(toLocal),
  'annex annexRoad plate',
  '四つの数字と白い球灯、前の二つと奥の鐘、花壇の透かし台座と石鳥を照合。',
  '向き・寸法・時計の面数、石鳥の背面と植栽の種類は推定。',
  undefined,
  'line',
)
add(
  'clock-crossings',
  '時計脇の二つの横断口',
  'B',
  'clockwalk',
  clockAxis.map(toLocal),
  'plate annex annexRoad',
  '道路の隅切りに沿った鎖と横断の先に並木。',
  '白線・点字ブロックの本数、並木の間隔は推定。',
  undefined,
  'line',
)
add(
  'tobu-annex',
  '東武アネックスの角',
  'A',
  'annex',
  parcel('02711809'),
  'plate annex annexRoad annexPast',
  '公園側の角の六段と北面の円塔。北面から東面へ回る二面の案内、緑金のガラス、曲面の庇。',
  '旧写真の紫看板と黒い館名には年代差。屋上設備、1階の柱・奥行きは推定。',
  '02711809',
)
add(
  'annex-walk',
  '南の横断口とアネックスの軒下',
  'B',
  'annexdoor',
  [
    [23.15, 36.91],
    [21.48, 37.4],
    [17.84, 37.5],
    [14, 37.7],
    [10, 36.7],
    [7.15, 36.04],
  ].map(toLocal),
  'plate annex annexRoad',
  '横断口から角柱とテナント案内の間へ。東側に鎖の柵と赤い郵便ポスト。',
  '点字の経路、鎖の本数とポストの位置は推定。',
  undefined,
  'line',
)
add(
  'south-return',
  'エソラ池袋の庇と池袋駅3番出入口',
  'B',
  'esola',
  parcel('33ee260d'),
  'plate annexPast esola soy entrance meetFresh',
  'ガラス庇と白い館名、豆乳専科と鮮芋仙、手前に3番出入口。',
  '庇下の有効幅と仕上げは推定。地下通路は未接続。',
  '33ee260d',
)
add(
  'south-east',
  'エソラ池袋の南面と高層部',
  'B',
  'southwall',
  parcel('24c06550'),
  'plate esola annexPast salon plantec beardsley',
  '写真045のエソラの黒い下層、白い館名、薄青のパネルと北端の水平帯。',
  '1階図に沿ってサロン、館入口、服飾の順に配置。道路から南面を一望できる写真で間口と庇の出幅を確かめたい。',
  '24c06550',
)
add(
  'south-opposite',
  '南の路地を挟む向かいの棟',
  'B',
  'esolasky',
  parcel('418d6d1d'),
  'plate annexPast',
  '写真045のガラス格子と段状の屋根を南の路地側から照合。',
  '外装、路面店と隣棟の隙間の用途は推定。',
  '418d6d1d',
)
add(
  'park-art',
  '竹内不忘「平和の像」と台座',
  'B',
  'peace',
  block(bronze.x, bronze.z, 1.3, 1.3).map(toLocal),
  'plan parkPrize statue art cast casting',
  '1990年設置。高く掲げた左手と右足脇の鳩、縦の銘板、向かって左の傾斜碑と奥の手すり。',
  '寸法と背面の造形、宣言碑の文字、隣の分別表示は推定・簡略化。',
)
add(
  'park-back',
  '舞台棟と通用口',
  'B',
  'backstage',
  parcel('95f29087'),
  'plate plan parkPrize rear',
  '舞台裏の菱形の外装、窓の上下、換気口、上階の三角格子。歩道境の低い植え込みと鎖。',
  '車に隠れた足元、両翼の開口と庇の詳細、夜間の照度は推定。',
  '95f29087',
)
add(
  'park-deck',
  'カフェとテラス',
  'A',
  'parkterrace',
  parcel('b3a249ef'),
  'plate plan global wood grove parkCafe',
  '正面の木組みとガラス、パラソル、北の売り窓と案内、注文台・客席の意匠を照合。',
  '座席の割り付けと什器の寸法は推定。品物・表示は創作。',
  'b3a249ef',
)
add(
  'park-east',
  'カフェ裏の歩道と植栽',
  'B',
  'parkdoors',
  rimBeds
    .slice(0, 2)
    .flat()
    .map(([, p]) => toLocal(p)),
  'plan parkPrize plate rear cafeLine',
  '道路側の扉、換気口、壁の菱目、丸い照明。11月に緑が残る並木と扉前で切れる生垣。',
  '樹木の陰の窓数、開口の正確な幅と案内表示の細部は未確定。',
  undefined,
  'line',
)
add(
  'park-seats',
  '木のベンチと下部照明',
  'B',
  'parkbench',
  Array.from({ length: 8 }, (_, i) => {
    const a = ((223 + (i * 39) / 7) * Math.PI) / 180
    return toLocal([22.1 * Math.cos(a), 22.1 * Math.sin(a)])
  }),
  'plan parkPrize wood grove theatreLine',
  '劇場側の円弧、板目と暖色の光。植穴の丸い格子、低い株、枝越しの見通し。',
  '春と真冬の日中の葉の量、落ち葉、ベンチごとの照明器具と点灯期間は未確定。',
  undefined,
  'line',
)
add(
  'island-bed',
  '地下通路入口脇の三角花壇',
  'B',
  'islandflowers',
  islandBed,
  'plate photo bedView',
  '写真5で縁の形と植栽を確認。駅前花壇と共通の方法で表現。',
  '花壇の寸法、樹種、季節ごとの花を歩道から確認。',
)
for (const [part, title, sites, tenants] of [
  [
    'north',
    '北の細道・',
    northSites,
    ['理容マツバ', '喫茶 銀の椅子', '花と枝 風', 'つけ麺 小町', '弦楽器工房 奏'],
  ],
  ['south', '南の店先・', southSites, ['光映カメラ']],
]) {
  for (const [
    i,
    {
      key,
      edge: [id, x, bay],
    },
  ] of sites.entries()) {
    const poly = city.buildings.find((b) => b.id.startsWith('bldg_' + id)).p
    const j = poly.findIndex((p) => p[0] === x)
    const a = poly[j],
      b = poly[(j + 1) % poly.length]
    const n = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 6.9))
    const edge = [bay, bay + 1].map((k) => toLocal(a.map((v, t) => v + ((b[t] - v) * k) / n)))
    add(
      part + '-' + key,
      (key === 'film' ? '南側の通り・' : title) + tenants[i],
      'C',
      key,
      edge,
      'plate',
      '建物の外周と通りに面した辺を確認。図はゲーム用の店舗区画。',
      '実際の外観、業種、出入口は未確認。店名、店内と営業時間は創作。',
      id,
      'line',
    )
  }
}
add(
  'metropolitan',
  '眼鏡店経由の歩道と分岐',
  'B',
  'metroroute',
  metroWalk.map(toLocal),
  'plate plan hotel gsi roads cornerView descent',
  '道路端と横断先、眼鏡店を回る歩道と点字のT字を確認。',
  '途中の屈曲、線の離れ、警告ブロックの枚数は推定。',
  undefined,
  'line',
)
add(
  'store-715',
  '豊島会館・コンビニと祥龍房',
  'B',
  'marketlane',
  parcel('263ed88b'),
  'plate hotel dragon beef',
  'コンビニの帯看板、店頭の青い箱、二階の中華料理と隣棟の黄色い袖看板。',
  '商品、営業時間、窓の区切り、近隣の一部の店はゲーム用。',
  '263ed88b',
)
add(
  'metro-pots',
  '沿道のプランターと鎖',
  'B',
  'streetshop',
  troughs.map(toLocal),
  'hotel plate',
  '店前の黒い鉢の列、鎖、歩道側の標識と店先の間隔。',
  '移動できる鉢の数、植物、のぼりの文言・位置は仮定。',
  undefined,
  'line',
)
add(
  'glass-return',
  'ガラスの階段室と屋根',
  'B',
  'glasssteps',
  parcel('29c0a6a7'),
  'plate west43 hotel',
  'ガラス越しの階段、正面の縦看板と角の地下入口の屋根。',
  '踊り場の寸法、階数と看板、地下への開口方向は推定。',
  '29c0a6a7',
)
add(
  'plaza-approach',
  '駅前交差点と街灯の基壇',
  'B',
  'arcadereturn',
  crossings[4].map(toLocal),
  'plate hotel photo gsi',
  '横断先の赤茶の街灯台、警告板、ガードパイプと柱の関係。',
  '基壇の寸法、標識の本文、横断帯端の位置を広場側の側面から再確認。',
  undefined,
  'line',
)
// The theatre uses a rotated grid. Convert features into the station
// frame only when exporting to the district atlas.
const stage = (u0, u1, v0, v1) => [hall(u0, v0), hall(u1, v0), hall(u1, v1), hall(u0, v1)].map(toLocal)
add(
  'glass-roof',
  '東京芸術劇場の大屋根',
  'A',
  'geigeki',
  stage(0, 41.5, 0, 41.5),
  'plate town theatreFront',
  'V字先端と両端、青い壁の丸い排気口と白壁の館名。',
  '屋根の両辺を同じ長さに近似。ガラスの反射と内部の光は推定。',
  'c99df6f4',
)
add(
  'vestibule',
  '劇場の柱と風除室',
  'B',
  'windlobby',
  stage(1.2, 7.96, 1.2, 7.96),
  'theatreDiagram theatreFront theatreCases town',
  '太柱の間に張り出す風除室。公園側2面を一般入口として開放。',
  '柱径、扉の幅、奥行き、床の納まりは写真からの推定。',
)
add(
  'playbills',
  '円形広場と掲示板',
  'B',
  'playbills',
  stage(-2.7, 2.44, 14.85, 17.12),
  'town theatreFront theatreCases',
  '同心円に沿って四つの掲示が並ぶ。',
  '掲示の間隔と石の幅は推定。内容はゲーム用。',
)
add(
  'drum',
  '劇場北側の曲面壁',
  'A',
  'playbills',
  parcel('77aafc1c'),
  'plate theatreFront theatreCases',
  '窓のない低い円弧。北側の広告面を兼ねる。',
  '裏側の用途と現在の掲示期間は未確認。',
  '77aafc1c',
)
add(
  'terrace-north',
  'ベル・オーブのテラスとカウンター',
  'B',
  'belgaube',
  stage(-6, 3.16, 32.85, 41.45),
  'theatreTerrace theatreFront theatreDiagram theatreShops theatreBeer',
  '劇場北の柵、パラソルと木床。ロビー側のカウンター・吊りグラス・アーチとサーバーを照合。',
  '席数・室内の奥行き・開閉時刻は推定。店内客席は見学のみ。',
)
add(
  'dropoff',
  '劇場通りのガラス庇',
  'A',
  'marquise',
  stage(12.4, 25.2, 47, 55),
  'plate theatreWest theatreDiagram',
  '2025年11月の提供資料2・3で、左右に2枚ずつの丸窓、庇と低段、点字、低い生垣と黄緑の並木を確認。',
  '晩秋の根元と落ち葉、戸の細部、柵と点字の終端。西面の入館経路は未接続。',
  'b81b6dfb',
)
add(
  'east-gallery',
  '東京芸術劇場東側の回廊',
  'B',
  'eastwing',
  stage(33, 48.9, -18.6, -13.9),
  'plate theatreEast town',
  '2025年11月と2019年12月の提供資料1・4で丸柱、折り返し、駐輪場と黒い扉を照合。',
  '東の丸窓扉の用途、段差の高さと駐輪台数は未確認。',
  '98b7ddab',
)
add(
  'east-marker',
  '銀の造形と案内板',
  'B',
  'eastwing',
  stage(25, 28.6, -10.2, -8.2),
  'theatrePark town theatreEast',
  '公園の配置図と写真027、東側の低木を照合。',
  '折れ方と高さ、案内の位置・本文は推定。',
)
add(
  'south-rear',
  '南西の裏手（歩行範囲外）',
  'C',
  'wingreturn',
  stage(105.5, 133.75, -5, 49.6),
  'plate theatreDiagram theatreWest',
  '劇場通りから南へ回った先に駐車場の入口。位置のみ記録。',
  '現行版の歩行範囲外。南側の段差と歩道はエリア拡張時に確認。',
)
add(
  'atrium-left',
  'アトリウムの左の上り口と吹き抜け',
  'B',
  'hallleft',
  stage(15.48, 31.8, 4.33, 24.24),
  'theatreDiagram lobby lobbyPlan',
  '地下への下りと2階への上りは並行。上階の床を切り離した。',
  '階高と吹き抜け半径、掲示位置。1階からのみ確認。',
)
add(
  'atrium-right',
  '固定階段と上階の踊り場',
  'B',
  'hallright',
  stage(4.31, 14.08, 18.6, 35.25),
  'theatreDiagram lobby lobbyPlan',
  '右は階段とエスカレーターが隣り合う。5階への長い斜路は2階で向きを変える。',
  '窓口の寸法と上階の奥行き。',
)
add(
  'east-service',
  '東の通りの向かいの搬入面',
  'B',
  'eastlane',
  stage(43.04, 65.41, -28, -27.58),
  'plate',
  '提供資料4（2019年12月）に見えるベージュの扉と縦長の窓。',
  '搬入口の幅と上階、現在の仕様は未確認。',
  '451041c9',
)
add(
  'plaza-directory',
  '公園側の花壇と案内図',
  'B',
  'plazainfo',
  block(directory.u + stationOffset, directory.d + 0.07, 0.21, directory.width + 0.31),
  'front photo',
  '階段と花壇の端にある黒い案内図と方向板。右の柱との間に通り道がある。',
  '案内はゲーム用に作図。支柱の間隔と板の裏側は未確認。',
)
add(
  'plaza-stair-fork',
  'JR前の階段口と点字の分岐',
  'C',
  'plantwalk',
  [
    [17.85, exits[1][1]],
    [20.16, exits[1][1]],
    [20.16, 13],
  ],
  'front photo hopeCanopy',
  '二つの屋根が向き合う空間と低い壁。2009年の入口写真は看板と縁の形の参考に限る。',
  '分岐から階段上までの点字の取り回し、出口番号を確認。',
  undefined,
  'line',
)
add(
  'plaza-landings',
  '駅とロータリーの横断口',
  'B',
  'crossreturn',
  [plazaLanding, crossingFork, rotaryElbow, rotaryCrossing[1]].map((p) => localWest(...p)),
  'photo gateApproach plate rotary24',
  '白線の向きと点字の終端をそろえ、縁石の切れ目に接続。',
  '横断口までの分岐と警告板の向きを足元の写真で再照合。',
  undefined,
  'line',
)
add(
  'plaza-tiers',
  'メトロポリタンプラザの上層部',
  'B',
  'plazatower',
  plazaTiers[0].outline.map(toLocal),
  'plate town',
  '西池袋045に写るエソラ奥の青い折れ面と水平帯。PLATEAUの約83mの屋根を表示。',
  '後方の設備・ガラスの分割・点灯は推定。屋上は歩行範囲外。',
  'fb241b42',
)
add(
  'west-koban',
  '池袋駅西口交番',
  'A',
  'cabstand',
  parcel('a87f4715'),
  'koban24 plate photo',
  '高さ6.5mの折れた外周、上階の縦格子、銀の見切り、窓口の上の表示、駐輪と脇の扉。',
  '北端の外側。歩道側から見える範囲のみ。背面と窓枠の間隔、台数は推定。キャラクターは省略。',
  'a87f4715',
)
add(
  'north-silver',
  '薬局の左隣・銀色の角',
  'B',
  'gatefront',
  parcel('8c03c004'),
  'photo plate taxi24',
  '薬局の後ろに見える上部の橙、銀色の面と水平な窓、青の庇。',
  '1階と袖看板は色と形の仮置き。西側から見た連続した外観を確認したい。',
  '8c03c004',
)
add(
  'north-awning',
  '薬局と駅の間・低い店先の列',
  'B',
  'gatefront',
  parcel('b6f8076a'),
  'photo plate taxi24',
  '駅側へ折れる低い建物と赤・黄・茶の掲示。上の窓の高さを薬局と比較。',
  '現在のテナント、入口と掲示の内容は未確認。間口と照明は仮置き。',
  'b6f8076a',
)

// Keep the façade visible over the parcel polygon. A line means the
// photographed frontage, never a claim about the interior floor plan.
function shopEdge(id, title, camera, ends, refs, known, gap, property) {
  const {
    spot,
    pose: { x, z, yaw, pitch, fov },
  } = camera
  views[id] = [x, z, yaw, pitch, fov]
  add(id, title, 'B', spot, ends.map(toLocal), refs, known, gap, property, 'line')
}
shopEdge(
  'tobu-glass',
  '東武・広場北寄りの扉',
  retailStop('tobugate'),
  [-18.7, -12.04].map((u) => stationAt(u, -1.629)),
  'plate photo taxi26 tobuPhoto tobuFloor',
  '写真5と乗り場からの斜め写真で暗い欄間、金色の館名とガラス扉を照合。',
  '扉の後ろの風除室、1階案内と花の位置は推定。',
  'fb241b42',
)
shopEdge(
  'tobu-windows',
  '東武・連絡橋へ続く窓',
  { spot: 'station', pose: { x: 92.92, z: -61.07, yaw: 2.58, pitch: 0, fov: 62 } },
  [-0.5, 3.5].map((i) => extension.at(i * extension.span, 0.773)),
  'plate tobuPhoto tobuFloor firstStairs',
  '角から扉と飾り窓が続く。ストール、バッグ、アクセサリーは1階の取扱品目を参考にした。',
  '展示順と幅は推定。駅前から見た最初の扉と窓の並びを確認したい。',
  'fb241b42',
)
shopEdge(
  'first-stairs',
  '第一西池ビル・みずほ側の階段',
  { spot: 'taito', pose: { x: 74.85468, z: -57.82357, yaw: -2.76553, pitch: 0, fov: 56 } },
  [-gameWidth / 2, -5.4].map((u) => gameFront(u, 0)),
  'plate nishiike firstDoor firstStairs',
  '正面左手のみずほ、縦の掲示、階段と昇降機。ゲーム店の扉から分離。',
  '足元の金物、手すりや掲示の出幅、段数を確認したい。',
  nishiike,
)
shopEdge(
  'sannaka',
  '三仲ビル・共同入口と地下の飲食店',
  { spot: 'taito', pose: { ...retailStop('sannaka').pose, fov: 72 } },
  [2.9, gameWidth / 2].map((u) => gameFront(u, 0)),
  'plate descent cornerView eastClinic dipunto',
  'ゲーム店と眼鏡店の間。ガラス戸、縦の掲示、電球のある庇と地下へ下る手すり。',
  '段差、入口の幅と看板の出幅は推定。地下の店内は対象外。',
  nishiike,
)
const buildingEdge = (id) => city.buildings.find((b) => b.id.startsWith('bldg_' + id)).p
const cafeWing = buildingEdge('33ee260d')
shopEdge(
  'esola-fresh',
  'エソラ・角を回った鮮芋仙',
  retailStop('meetfresh'),
  [cafeWing[6], cafeWing[0]],
  'plate esola meetFresh soy',
  '1階図と店の写真を照合。豆乳専科から角を回り、赤い丸と吊り文字、カウンターを見る。',
  '奥の木棚、厨房の配置、植栽の高さは推定。',
  '33ee260d',
)
const [, , streetStart, streetEnd] = buildingEdge('24c06550')
const streetLength = Math.hypot(streetEnd[0] - streetStart[0], streetEnd[1] - streetStart[1])
const southEdge = (u) => streetStart.map((x, i) => x + ((streetEnd[i] - x) * u) / streetLength)
shopEdge(
  'esola-salon',
  'エソラ・エステプロ・ラボ',
  retailStop('prolabo'),
  [9.24, 14.22].map(southEdge),
  'plate esola salon',
  '館入口の公園側。白い三段の店名と黒地の金縁、向かって右の青い掲示と小瓶。',
  '庇からの奥行き、ボトルや商品の数と内装の奥は推定。',
  '24c06550',
)
shopEdge(
  'esola-entrance',
  'エソラ・南面の館入口',
  { spot: 'esola', pose: { x: 65.11842, z: 52.72619, yaw: -0.11755, pitch: 0, fov: 56 } },
  [14.22, 19.45].map(southEdge),
  'plate esola plantec',
  'サロンと服飾店の間。フロア図に沿ってエスカレーターを間口と平行に置いた。',
  '館名の大きさ、ガラス扉の枚数と吹き抜けの形は推定。',
  '24c06550',
)
shopEdge(
  'esola-beardsley',
  'エソラ・BEARDSLEY',
  retailStop('boutique'),
  [19.45, streetLength - 0.53].map(southEdge),
  'plate esola beardsley',
  '駅側の角。植物の額、トルソー、鉄脚テーブル、敷物と吊り照明を室内写真と照合。',
  '角のガラスの割付、歩道からの見え方と奥のラックの位置は未確認。',
  '24c06550',
)
export const records = rows
export function mapData() {
  return {
    records,
    ranks,
    sources,
    comparison,
    scores: ['before', 'placement', 'after'].map(average),
    parcels: city.buildings.map((b) => [b.id.slice(5, 13), b.p.map(toLocal), b.h]),
    roads: city.roads.map((r) => [r.type, r.p.map(toLocal)]),
    studs: tactile.map((line) => line.map(toLocal)),
    bands: plazaBands,
    outline: plazaOutline,
    lamps: lanterns.map(([u, d]) => [u + stationOffset, d]),
  }
}
