# 西口の街路をBlenderから組み込む

[共通部品・店舗別パラメータと圧縮の手順](../README.md) ・ [資料抽出と画像検査](../../docs/development.md)

[v1.5.7 の実景資料](../../design/sources.md#sources157) ・ [台帳と散策リンク](../../design/output/retail.md) ・ [写真と試遊で決めた基準](../../design/retail.md#quality) ・ [新旧比較](../../design/views/1.5.7.html) ・ [測定とレビュー](../../design/reviews/v1.5.7.md)

新規の店と再制作の基本は**店舗全体をBlenderで作る**こと。形状、印刷面と材質は編集用ファイルから再現し、Three.js側は時計、雨、照明、開閉、判定と表示範囲を管理する。ゲーム内で歩いたときにOWNDAYS、GLOBAL RING CAFÉ、マツモトキヨシ、西口やに並ぶかを判断する。

小さな印字と絵柄は `export.sh` で対象棟に `--ink` を付け、配信GLB内のPNGを可逆WebPに変換する。[レジやトレーの部品](service_tools.py)は店ごとに配置を調整する。

## 原型を選ぶ

同じ地物に並ぶ複数の窓や裏口は1棟に収める。`.blend` には写真を取り込まず、自作の印刷面、素材、共有部品、確認用カメラと照明を保持。編集前にコピーを取り、確定した変更は生成側にも反映する。`export.sh` は対象の編集ファイルと配信GLBを上書きする。旧版はGitの履歴で辿れる。

| 現地で確かめる場所 | 編集用ファイル | 設計 |
| --- | --- | --- |
| ビックカメラ・SUIT SELECT、街路側の実演機と衣料 | [bic](bic.blend) | [bic.py](bic.py)・[印刷](bic_print.py) |
| のとやビルの二面庇、マクドナルドの上階席と注文機 | [notoya](notoya.blend) | [notoya.py](notoya.py) |
| I.TOWERのビル玄関、二層の窓、ドーナツの棚とトレー | [donut](donut.blend) | [donut.py](donut.py) |
| タグリート池袋、角と上階、冷蔵設備・レジと陳列 | [family](family.blend) | [family.py](family.py) |
| サブウェイの横長のカウンターと具材、隣の不動産店 | [sandwich](sandwich.blend) | [sandwich.py](sandwich.py) |
| コグマヤののれん・提灯とケース、別区画の格子の店 | [grill](grill.blend)・[supper](supper.blend) | [food.py](food.py) |
| 藤久ビル西1号館と西2号館、池袋ルミエールビル、事務所、銀行の路地 | [azalea](azalea.blend)・[print](print.blend)・[stretch](stretch.blend)・[post](post.blend)・[bank](bank.blend) | [office.py](office.py) |
| 弁当、青い広告面、エソラの駐車場、南の宿泊施設 | [passage](passage.blend)・[media](media.blend)・[parking](parking.blend)・[hotel](hotel.blend) | [street.py](street.py) |
| 北の範囲外の通り、上階へ通じる入口と塞いだ区画 | [noodle](noodle.blend)・[steps](steps.blend)・[quick](quick.blend)・[lanes](lanes.blend)・[phone](phone.blend) | [secondary.py](secondary.py) |
| 南の範囲外のビル玄関、宿泊棟、搬入口 | [arcade](arcade.blend)・[lodge](lodge.blend)・[offices](offices.blend)・[delivery](delivery.blend) | [secondary.py](secondary.py) |

## 位置と向き

1. [原資料](../../design/sources.md#sources157)で建物の位置、地上階の出入口、上階、庇、隣の区画との境、目隠しの高さを読む。資料の年と推定箇所は別に記録する。屋上の一部の高さを棟全体に広げない。
2. `public/city.json` の建物IDと辺を [frontSites.ts](../../src/shops/frontSites.ts) に指定。`edges` は外壁に使う辺、`bays` はv1.5.6.2以前の区画番号。角をまたぐ場合も同じ建物でひとつの原点を使う。駅側に扉がある場合、以前の台帳が別の面を指していても実景で直す。
3. `node workbench/fronts/survey.mjs` で [survey.json](survey.json) を更新する。`origin` は最初の辺を歩道から見た左端。Blenderはメートル単位でXが右、Yが室内奥、Zが上。`frame(i)` で角を回り込む。ゲームでは上方向がYで、`yaw` の回転と地盤高を適用する。`frontFixtures` は張り出した什器と歩道の境界。建物外形は残し、道路や歩道をずらさない。
4. [台帳の記述](../../design/addresses.mjs)に裏付け、見える範囲、画質を独立して記録。近づける店の目標はLv.3以上、主要店はLv.4以上。入店させない店でも店内には入口から続く余白、接客面と裏動線を設ける。壁や通用口を無理に店にしない。

<a id="gosaro"></a>

## v1.6.0　劇場通りと西口五差路

[建物ごとの実景と仮定](../../design/sources.md#sources160) ・ [新旧を比較する31視点](junction.json) ・ [店先を見直す14視点](windows.json) ・ [撮影コマンド](../../docs/testing.md) ・ [検証結果](../../design/reviews/v1.6.0.md)

| 建物・売場 | 編集用と生成元 | 作り分ける箇所 |
| --- | --- | --- |
| 好日山荘・ウエストパークビルと1b | [westpark](westpark.blend) ・ [生成](gosaro_westpark.py) | 片側の壁面緑化、柱、天井の木格子、靴とリュック、地下階段 |
| 東京都豊島合同庁舎 | [civic](civic.blend) ・ [生成](gosaro_civic.py) | 双塔と縦リブ、カーブした玄関、折れた庇 |
| 池袋西口センタービルとC8前 | [center](center.blend) ・ [生成](gosaro_center.py) | 階段、赤い靴店、喫煙所、買取店 |
| IT tower TOKYOとC7前 | [tower](tower.blend) ・ [生成](gosaro_tower.py) | 上層から後退した壁、庇裏、席と食品棚、二段の瓶台 |
| 三井住友銀行 | [sumitomo](sumitomo.blend) ・ [生成](gosaro_sumitomo.py) | 角を回る帯、[ATMと窓口の備品](bank_fittings.py) |
| エクセルシオール、新時代、センタービーフ | [sugiyama](sugiyama.blend) ・ [生成](gosaro_sugiyama.py) | 3つの間口、[カウンター](sugiyama_counter.py)と厨房の鍋、テナント別の明かり |
| WICSとセイムス | [wics](wics.blend) ・ [生成](gosaro_wics.py) | 角の窓、[会計・ワゴン](pharmacy_cart.py)、地下階段の横に置く看板 |
| 須藤石材 | [stone](stone.blend) ・ [生成](gosaro_stone.py) | 石の見本、相談席と塔の帯 |
| ホテルストリックス東京 | [strix](strix.blend) ・ [生成](gosaro_strix.py) | 過去の資料で曲面玄関とフロントを作成。休館の掲示と残灯 |

[印刷面](junction_print.py)はゲーム専用に描く。庁舎の2つの塔など、建物全体を1つの高さで扱えない場所では[地上部と上層の断面](../../src/shops/junctionSites.ts)を定義し、[外壁の帯](ribbon.py)・面別画像・歩行用の形状を同じ原点から作る。タワーの北辺は低層階の後退に応じて遠景のUVを切り直す。1bは建物側に含め、2aなど独立した設備の屋根と手すりは[地上の街路設備](../../src/junctionGates.ts)として扱う。

## v1.6.17　五差路と池袋二又交番前を結ぶ街路

[実景で確かめた外観・配置と推定](../../design/references/kaname-west.md)。古い街区との境では建物を丸ごと再書き出しし、正面から曲がった先の印刷面・衝突形状・遠景と合わせる。店頭から見える動線の空きと什器の接地は [junction-rooms](../../tests/junction-rooms.test.mjs) と [fronts](../../tests/fronts.test.mjs) で検査する。

| 見る向き | 編集用ファイル | 生成と確認 |
| --- | --- | --- |
| ストリックスから路地へ | [ホテル](strix.blend) | [西面・喫茶と玄関](gosaro_strix.py) |
| 北歩道を西へ | [岸野](kishino.blend) ・ [金子](kaneko.blend) ・ [佐藤](sato.blend) | [携帯と事務機](kaname_kishino.py) ・ [茶舗](kaname_kaneko.py) ・ [カレーと家系](kaname_sato.py) |
| C1bを正面に | [増築棟](superhotel.blend) ・ [喫茶](veloce.blend) | [地下の開口・ホテル入口](kaname_superhotel.py) ・ [客席と冷蔵ケース](kaname_veloce.py) |
| 二又の鋭角と裏 | [交番](koban.blend) ・ [江沢](ezawa.blend) | [円弧のタイルとガラス](kaname_koban.py) ・ [カレーの厨房](kaname_ezawa.py) |
| 江沢ビルの西隣 | [福しん](fukushin.blend) ・ [矢島](yajima.blend) | [客席の両脇](kaname_fukushin.py) ・ [券売機・厨房・2階への別階段](kaname_yajima.py) ・ [共通の什器](kaname_counters.py) |
| 立教通りの南側 | [一平](kandaya.blend) ・ [書店と地下口](rikkyo.blend) ・ [梅本](campus.blend) | [ランドセル](kaname_kandaya.py) ・ [医院から逢鳥・書棚](kaname_rikkyo.py) ・ [飲食店の共用口](kaname_campus.py) |
| C7から西の角を回り込む | [IT tower](tower.blend) | [西面・前室・エスカレーター](kaname_tower.py) |

印刷は `printwork.py` から[北歩道](kaname_north_print.py)・[ホテルと喫茶](kaname_hotel_print.py)・[交番と立教通り](kaname_south_print.py)・[ラーメン店](kaname_counter_print.py)・[IT tower](tower_print.py)に振り分ける。C1bと逢鳥の階段はゲーム側の地面と同時に直す。ストリックスの休館部分は正面と西面で同じ扱いとし、茶舗・飲食店・医院など同一棟の別テナントは個別に消灯やシャッターを設定する。

## v1.6.15　大浦ビル・路地と街区のつなぎ目

[実景写真・各面の対応表](../../design/reviews/v1.6.15.md)で対象の区画と資料を選ぶ。古い共有リンクとアセットのキーは維持。例えば `supper` は大浦ビルの「カレーの家」で、のとやビルのマクドナルドとは別。角の長さは [junctionSites.ts](../../src/shops/junctionSites.ts) の輪郭から取り出す。自転車や看板を動かすときは [frontSites.ts](../../src/shops/frontSites.ts) の通行幅も照合する。`bank`、`print`、`lanes` の地階は [junctionAccess.ts](../../src/junctionAccess.ts) の開口・踊り場とセットで点検する。

- `katsu` は `EXTRA_VIEWS="wide street door basement detail counter drinks"`。駅側・角・小町通り側の順に `O`・`A`・`K` を配置。地上から見える最初の13段と `toriFlight` で切り取る舗装を合わせる。地下店、1階、ビルの仲介店、ビジョン、自販機の点灯を分ける。天板の重なり、卓上メニューの表裏や通路、段の頭上、看板脇の壁は復号後の検査対象。
- `goko` は `EXTRA_VIEWS="detail corner side foyer hall sushi"`。交差する正面と小町通り側の軸を `O` と `K` に分けた。[路地側](goko.py)は手前1/3に階段を収め、残る2/3では既存店の上3.755mから外壁を始める。低層と上階の間に隙間が生じないように `frontStreet.ts` の遠景と合わせ、GLBの空き寸法と遠景の三角形を別に検査する。
- 袖看板は正面の平行投影では小口しか写らない。五光ビルとスーパーホテル増築棟の[寸法と取付位置](../../src/shops/gokoBoards.ts)から `node workbench/fronts/survey.mjs` で `survey.json` を再生成する。近景は `goko.py` と `kaname_superhotel.py` が両面と腕を立体化。遠景は `atlas.py` が各棟の印刷原稿から五光6種（17×60px）・ホテル（12×60px）・C1b（16×19px）を切り出し、壁の余白に配置。遠景の11基は建物と同じ描画で、近景への移行中も文字を壁の画像で塗りつぶさない。立教通りでは看板の脚元を空け、書店の屋上だけ3.487m奥の壁に投影。位置を変更したら、[実際のGLBとの照合](../../tests/fronts.test.mjs)と[近づくときの表示](../../tests/street-approach.mjs)を確認する。
- `supper` は `EXTRA_VIEWS="detail menu west"`、`print` は `EXTRA_VIEWS="detail stairs"`、`bank` は `EXTRA_VIEWS="detail basement"` を付けると、店先と段を見比べられる。`lanes` の階段と路地は `EXTRA_VIEWS="detail stairs bar"`、養老乃瀧池袋ビル `arcade` のテラスと厨房は `EXTRA_VIEWS="detail counter"` で確認する。`milano en daio natori` は路地側の4棟。各棟に専用の什器・掲示を用意し、[路地の部品](alley_parts.py)は寸法を合わせて使う。
- `export.sh` の `--ink` で印刷原稿を可逆変換し、`src/models/fronts` に自己完結する GLB を置く。Vite の本番ビルドだけが [街路の配信用変換](../../tools/street-materials.mjs)で同じ木・布の画像2枚を外に出し、ジオメトリを再圧縮する。異なる木目は各店に残す。画像変更時は SHA、`vercel.json` の対象ファイル、[配信検査](../../tools/bundle.mjs)を再確認する。
- `node --test tests/street-materials.test.mjs tests/fronts.test.mjs tests/junction-rooms.test.mjs` で、元と復号後の頂点・法線・索引・画像、通信中断、キャッシュ設定、階段と通路を検査する。印刷面、夜間の照明、窓の反射、遠近のつなぎ目はゲームでも見比べる。
- 本番相当のビルド後、`SAMPLES=7 node workbench/fronts/decode.mjs` で街路52棟の復号前後の一致と、1棟あたりのCPU処理時間を比較する。別の出力は `BASE` にディレクトリを指定。Node上での同期復号のみを測るため、通信時間・画像展開・実機のフレーム時間は別に確認する。

## 画像を詰め直す場合

印刷面は [artwork.py](../atelier/artwork.py) の `sheet(..., compact=True)` で縦看板の脇の空きも使える。元の絵柄の画素数と全周6pxの縁を維持し、32px単位で高さが小さくなるときだけ配置を変える。旧モデルの既定は従来どおり。UVも変わるため、必ずPNGとJSONを同時に作り、対応するBlender原本とGLBを再生成する。

- `python3 workbench/fronts/check_prints.py` で、この区間の14棟の印刷面を一時フォルダに再生成する。任意の棟名も指定可。縁を含む画像が画素単位で一致し、重なりがなく、全体が元の範囲以内であることを確認する。
- 出力後に `python3 workbench/fronts/check_prints.py --glb`。GLBに埋め込んだ可逆WebPの全画素と、復号・変換後のUVについて同じ三角形の頂点が一つの絵柄に収まることを調べる。
- 同じカメラの実機相当画像でも確認する。圧縮後・遠方の見え方や、端末が同時に展開する画像の量はシートの面積だけでは決まらない。

## モデルと資料を再生成する

リポジトリのルートで実行。Node.js 24、Blender 4.3.2、Python 3、Pillow、numpy、fonttools、Noto Sans CJK・Noto Serif CJK の和文TTC、gltfpack 0.23.0を使用。[3店舗の原型と環境](../atelier/README.md)の `model.py` と `artwork.py` も使う。印刷原稿は [printwork.py](printwork.py)、壁・建具や照明の原型は [architecture.py](architecture.py)。`GLTFPACK` に実行ファイルの場所を指定できる。

```bash
node workbench/fronts/survey.mjs --check
python3 workbench/fronts/printwork.py
EXTRA_VIEWS=detail bash workbench/fronts/export.sh bic notoya donut family grill sandwich azalea stretch post passage media parking hotel
EXTRA_VIEWS="detail corner side foyer hall sushi" bash workbench/fronts/export.sh goko
EXTRA_VIEWS="wide street door basement detail counter drinks" bash workbench/fronts/export.sh katsu
EXTRA_VIEWS="detail menu west" bash workbench/fronts/export.sh supper
EXTRA_VIEWS="detail stairs" bash workbench/fronts/export.sh print
EXTRA_VIEWS="detail basement" bash workbench/fronts/export.sh bank
EXTRA_VIEWS="detail stairs bar" bash workbench/fronts/export.sh lanes
EXTRA_VIEWS="detail counter" bash workbench/fronts/export.sh arcade
bash workbench/fronts/export.sh noodle steps quick phone lodge offices delivery
bash workbench/fronts/export.sh milano en daio natori
EXTRA_VIEWS=detail bash workbench/fronts/export.sh center sumitomo stone strix civic
EXTRA_VIEWS="detail wine west well azalea lobby drive" bash workbench/fronts/export.sh tower
EXTRA_VIEWS="detail steps" bash workbench/fronts/export.sh wics
EXTRA_VIEWS="detail counter" bash workbench/fronts/export.sh sugiyama
EXTRA_VIEWS="detail stair through" bash workbench/fronts/export.sh westpark
bash workbench/fronts/export.sh kishino kaneko sato superhotel veloce
bash workbench/fronts/export.sh koban ezawa kandaya rikkyo campus
python3 workbench/fronts/atlas.py
blender -b -t 1 --factory-startup --disable-autoexec --python-exit-code 1 -P workbench/fronts/check_sources.py
npm run survey
```

- まず1棟ずつ `blender -b --factory-startup -t 2 --python-exit-code 1 --python workbench/fronts/build.py -- print fronts front detail proof` のように実行し、`workbench/fronts/output/` の正面・斜めのレンダーを資料と比較。`print` を対象名に置換する。タイル、角、隣の入口、床段差、窓越しの棚の順も確認する。
- 52棟の壁をまとめるときは `survey.mjs` の面の高さ順で配置し、`atlas.py` で縁を延長。遠景はWebP品質87、上限4,096px。印刷面の圧縮とは別に実際のゲーム画面で切り替わりを点検する。
- 修正時は対象名を `printwork.py` と `export.sh` の末尾に絞れる。`atlas.py` は全棟の面別レンダーが必要。画角や壁の寸法を変えたら必ず遠景も作り直す。追加した面のパディングが重なると処理を止める。
- `Shut_` で始まる部材を閉じ切った位置で作る。ゲームで時刻に合わせて巻き取る。確認用レンダーは開店状態。PBR・ガラス・布・金属・木材の区別は配信後も部材名に残す。印刷面の文字はPNG、質感はJPEG、遠景の正射投影は1枚のWebPに集約。配信用の [GLB](../../src/models/fronts/) はMeshopt圧縮。ファミリーマートは小さな反復の結合で描画回数を抑え、他の棟では繰り返し部材にGPUインスタンスを活用する。
- 編集データと配信モデルは通常のGitで管理する。複製される大容量ファイルや履歴の増加が問題になった段階でLFSを検討する。配信物にはGLBと遠景の画像だけを含め、作業用原稿、原型と比較画像を除く。

[原型の検査](check_sources.py)は原型を1点ずつ開き、確認用のカメラと照明、テクスチャの埋め込み、外部ファイルへのリンクの有無を確認する。1bとてけてけは、撮影用の床で下り階段を塞いでいないか確認する。保存した原型に左右と中央からレイを当て、全29段の高さと、縁に滑り止めがあるかを測る。タワーでは棚の支持板、値札を留める裏板、吊り看板と棒の位置を調べる。撮影用の床、カメラや照明はゲームには含めない。

## ゲームで確かめる

[frontStreet.ts](../../src/shops/frontStreet.ts) は建物中心からの半径に頼らず各辺の端点を含む最短距離で表示を決める。通常は34〜47m、軽量は24〜37mで遠景と近景を同じ画素の選び方で徐々に交代する。範囲外の棟は18〜28mと11〜21m。正面の店を優先し、通常2件・軽量1件まで取得。モデルに失敗したら遠景を保ち、再試行する。正面を離れた場合、通常63m・軽量53mを超えると解放する。裏側と範囲外は早く解放する。

```bash
npm run deploy:check
npm run test:fronts
npm run test:retail
npm run measure:fronts
```

[測定スクリプト](measure.mjs)は `BASE`（既定は `dist`）と、任意の `PREVIOUS` の公開用ビルドを同じ位置で比較する。`PREVIOUS=/path/to/old/dist npm run measure:fronts -- donut family` のように対象を選べる。出力は `output/timing/measure.json`。Chromiumの実行ファイルは `CHROME` で指定可能。地理と視点の確認、画像の読込失敗、店先での近接と離脱、昼・夕・夜・雨・閉店時の違いを確認し、[レビュー手順](../../design/reviews/README.md)に従って別々に照合する。端末実測とソフトウェア描画は区別する。

### 拡大と時間帯の再検査

[撮影用スクリプト](capture.mjs)は、v1.5.7で追加した店巡りの9地点から全景・店先・細部の順に27枚を保存する。旧ビルドにも現在のカメラを当てる。人物を止め、入店できない店ではガラスの外側に立つ。撮影時の座標・画角・明るさ・濡れ・表示中の棟を `views.json` に残す。

```bash
node workbench/fronts/capture.mjs
ADDRESSES=1 node workbench/fronts/capture.mjs
BASE=/path/to/previous/dist OUTPUT=workbench/fronts/output/before node workbench/fronts/capture.mjs
PHONE=1 LITE=1 SKY=rain CLOCK=19:25 node workbench/fronts/capture.mjs donut kogumaya family
SKY=day CLOCK=12:20 node workbench/fronts/capture.mjs donut kogumaya family
SKY=night CLOCK=23:35 node workbench/fronts/capture.mjs donut kogumaya family
```

既定は秋の夕方17時34分、通常画質920×560。`PHONE=1` は縦画面390×754、`LITE=1` は軽量画質。`ADDRESSES=1` は歩いて近づける旧区画の確認を追加する。旧区画の幅は調査時の分割長で、現況の店の間口と区別する。

通信の停滞時も遠景を残す。街区を離れたら取得中のGLBを中断して次の店を優先し、すでに復号中なら遅れて届いたモデルを解放する。25秒間応答や受信の進展がない時は再試行する。非表示のタブが復帰したら猶予を戻す。遠景画像の再試行や分割受信の進捗を読めないブラウザでは最大100秒まで延長する。オフライン中はキャッシュが使える初回を除いて再取得を保留する。失敗後の待ち時間はGLBが5秒、遠景画像が25秒から最長90秒まで。408以外のHTTP 4xxでは最初から90秒空ける。`npm run test:fronts` は応答停止中の移動と再試行を通常・軽量の両方で検査する。

### 五差路の比較資料を作る

[検査手順](../../docs/testing.md)で `survey160` と `windows160` の全条件を撮影してから、v1.6.0のルートで以下を実行する。Chromium と Noto Sans CJK JP、Noto Serif CJK JP を使用。撮影先を変更した場合は環境変数 `SURVEY` と `WINDOWS` で各フォルダを指定する。

```bash
node workbench/fronts/junction-guide/overview.mjs
node workbench/fronts/junction-guide/build.mjs
```

出力は `workbench/fronts/output/guide160`。新旧の一覧画像、比較表示を切り替えられるHTML、PDFの3点。[経路図](junction-guide/map.mjs)はゲームの地図と8つの道順から、[解説](junction-guide/stories.mjs)の写真リンクは実景台帳から生成する。画像の埋め込みはゲーム画面だけ。[検査](junction-guide/check.mjs)で店巡りの向き・画角・閉店時の入場制限まで突き合わせる。

### v1.5.7の画像を1つの比較ファイルにまとめる

[比較HTML](../../design/views/1.5.7.html) の左右は同じ地点で撮った画像。ゲーム本体には、旧31区画の仮店舗や比較画像を同梱しない。前版を用意するには、v1.5.6.2（`5326168`）の別の作業ツリーで `npm ci && npm run build` を実行する。以下はv1.5.7のリポジトリ直下で実行する。ImageMagickの `convert` とWebP対応が必要。

```bash
previous=/path/to/previous/dist
shots=workbench/fronts/output/compare
for version in after before
do
  export BASE=dist
  prefix=
  dusk=dusk
  if [ "$version" = before ]; then
    export BASE="$previous"
    prefix=old-
    dusk=before
  fi
  ADDRESSES=$([ "$version" = after ] && echo 1 || echo 0) OUTPUT="$shots/$dusk" node workbench/fronts/capture.mjs
  OUTPUT="$shots/${prefix}noon" SKY=day CLOCK=12:20 node workbench/fronts/capture.mjs
  OUTPUT="$shots/${prefix}late" SKY=night CLOCK=23:35 node workbench/fronts/capture.mjs
  OUTPUT="$shots/${prefix}mobile" PHONE=1 LITE=1 SKY=rain CLOCK=19:25 node workbench/fronts/capture.mjs
done
unset BASE
node workbench/fronts/album.mjs "$shots"
node workbench/fronts/check-album.mjs
node workbench/fronts/guide.mjs "$shots"
```

[比較ガイド](../../docs/guides/v1.5.7.pdf)は上記の撮影結果と[店ごとの説明](guide.json)、[略図](map.mjs)、台帳の21視点から構成する。地図に使う建物と道路はゲームの `public/city.json`。Chromium と Noto Sans CJK JP、Noto Serif CJK JP が必要。別名で保存する場合は `node workbench/fronts/guide.mjs "$shots" "$shots/guide.pdf"`。旧版の夕景は店巡りに該当する27視点のみ撮る。

9か所の全景・店先・細部について4条件、合計108組を収録する。各組の旧版・新版で `views.json` のカメラ、分単位の時刻、天候、季節、画面寸法と軽量設定を合わせる。画像はそのままWebPに変換して埋め込み、閲覧時にゲームの配信や外部画像を要求しない。店巡りのリンクは現在の公開版へ移動する。

### 視野の端と反射を確かめる

`CHECK_BOXES` に対象の視点をカンマ区切りで指定すると、同一画面で店の部品ごとの描画範囲の検査を無効・有効の順で比較する。昼夜や扉の状態を固定し、影、濡れた路面の反射も含む。`different` は最終画像のRGBが異なる画素数。0以外のときは部品の境界と反射側のカメラを調べる。

```bash
views=donut,glaze,hearth,kogumaya,subway-west,family,boxlunch
CHECK_BOXES="$views" node workbench/fronts/capture.mjs
CHECK_BOXES="$views" PHONE=1 LITE=1 SKY=rain CLOCK=19:25 node workbench/fronts/capture.mjs
```

入店できない店でも閉店後の状態を検査する。`SKY=night CLOCK=23:35` では、I.TOWERの暗い2階と明るいビル玄関、Dr.stretchの暗い1階と地下へ通じる明るい階段を確認する。営業時間の根拠は[上階と時間帯の再照合](../../design/sources.md#上階と時間帯の再照合)に残す。シャッターと照明が連動する範囲を変えたら、[時刻別テスト](../../tests/fronts.test.mjs)と同じ建物の旧版・新版の撮影をやり直す。
