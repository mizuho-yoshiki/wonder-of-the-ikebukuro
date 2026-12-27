# 店先の素材・照明・陳列部品

[3店舗の全体制作とゲーム内比較](../atelier/README.md) ・ [制作基準](../../design/retail.md) ・ [眼鏡店の原型](../owndays/README.md) ・ [共通化の照合](../../design/reviews/v1.5.3.md) ・ [5店舗の展開](../../design/reviews/v1.5.4.md) ・ [4業態の再照合](../../design/reviews/v1.5.4.1.md) ・ [駅前とエソラ](../../design/reviews/v1.5.5.md)

## ほかの店に組み込む

1. [Store](../../src/shops/mesh.ts) の座標は間口の中心を原点とするメートル単位。客が見る正面が +Z、店内が −Z、上が +Y。敷地と通行幅を先に決める。実物の外形、営業時間、推定の内装は別に記録する。
2. 壁や棚板は `base`、商品群は `goods`、瓶の肩、細い口、値札などは `small` に置く。引き戸と屋外窓は `pane`、冷蔵庫など屋内のガラスは `casePane`。奥まった玄関も雨に面する。
3. [fillShelf](../../src/shops/fixtures.ts) に棚の天面高と前縁を渡す。各棚で商品・列数・種を指定し、閉店、画面回転、再訪で品ぞろえが勝手に変わらないようにする。[商品台帳](../../src/shops/packaging.ts) の番号から包装と値札を同時に作る。価格はすべて演出。
4. [仕上げ](../../src/shops/retailLight.ts) の3成分は粗さ、金属度、帯照明の反射の強さ。業種による色温度、灯具間隔と庇は [shopLighting](../../src/shops/retailMaterial.ts) で選ぶ。営業時間、雨、残った濡れはワールドから受け取る。窓に映す風景は別の通りと混用しない。
5. 棚の前縁や値札を斜めと下から見る。足元、閉店後、通路、通常・軽量、接近と離脱の両方を確認する。複雑な建具や商品ごとに描画命令を増やさない。

```ts
// s は Store。棚を幅1.6mに収めて、商品ごとに間隔と留め具を変える。
fillShelf(s, {
  x: 0, top: 0.86, front: -0.16, width: 1.6, count: 9,
  labels: [0, 1, 2], seed: 47,
})
```

## 業態ごとに組み替える

- [ドラッグストア](../../src/shops/drugstore.ts)のような折れ面では、角で隣の面と交わる位置まで間口を延ばす。上階と建物の外周を残し、置き換えた階・辺に限って汎用の外壁を外す。陳列を背面に重ねず、両側の斜めから床と天井の継ぎ目を確かめる。
- [開放売り場の平面](../../src/shops/drugPlan.ts)は外壁・床・雨・当たり判定に共用する。台車間と横通路の両方を歩き、角の棚も世界座標に変換して通路へのはみ出しを調べる。間口を変更したら外周の頂点順を反転したテストも通す。
- 店内の向きが異なる部品は `Store.fixture(x, z, yaw, build)` にまとめる。[レジ](../../src/shops/marketCounter.ts)は客側をローカルの+Zにして、店内で90度回す。人が立つ場所はレジ台と一緒に検査する。[入口](../../src/shops/gameEntry.ts)の扉は `Store.slider` でガラスと横帯を同時に移動する。
- 通常の店は `Store.finish` で戸と開閉をまとめる。建物側に独自の扉やシャッターがある場合は `Store.display` で陳列だけを取り出し、店舗の親グループに付ける。`rig.phase` は `setShopLight` で、詳細表示は `update` で毎フレーム更新する。街区登録に使う `origin` は常に世界座標。[ゲーム店](../../src/shops/gameInterior.ts)は入口を基準に作ったメッシュのローカル位置だけを原点に戻している。
- [包装と値札](../../src/shops/packaging.ts)は36品、下端は8種の売場案内。棚ごとに空き、奥行き、種類のまとまりを決める。瓶の高さにはキャップ、ポンプや留め具を含め、最上段の棚下灯も検査する。棚の上に載せる形は [食品](../../src/shops/marketFood.ts)、[食器](../../src/shops/dining.ts)、[景品](../../src/shops/prizes.ts)を参照。
- 通常は商品を50m、小物を25m、軽量は42mと21mまで表示する。各距離の66%から段階的に薄くする。`detailScale` を使うと可動部と本体をそろえられる。表示終了と、街区を離れて拡大した頂点データを解放する時点は別。
- [店巡り](../../src/shops/retailViews.ts)には全景、店先、陳列の順で1店3点の組を登録。全景は歩道から、入口は通行する人物・車の経路を避け、陳列は枠が商品を隠さない位置から選ぶ。実在店でも内装や棚割りが推定なら[資料台帳](../../design/sources.md)に残す。

## 駅前とエソラの飾り窓

- [窓と照明](../../src/shops/windows.ts)で原点、ガラス、時計、反射の向きを合わせる。車道側に出る金物や案内は同じ座標から通行判定を作る。窓だけの店は外壁側で通行を止める。タイトーの出入口と駅の開閉扉はそれぞれの建物側で扱う。
- [エソラ](../../src/shops/esola.ts)は公園側の別棟と南面の入口を分けて配置。西の庇は[実景と雨の共通座標](../../src/shopRoofs.ts)から作る。飲食2店の手元、サロンと共用入口、洋服の台やラックは別の関数に分けた。窓越しに商品が残る距離ではハンガーも残す。細部の色と並びは同じ店に戻っても変えない。
- [東武](../../src/shops/department.ts)は駅正面と連絡橋側、[第一西池と三仲](../../src/shops/arcadeNeighbours.ts)はゲーム店の両脇と折れ面で原点が違う。稜線と角の目地は地図の座標でつなぐ。[実際の壁と床を使う検査](../../tests/retail155.test.mjs)で、見えない外壁、階段、時刻、通行を確かめる。
- 薄板の前後を重ねたままにすると遠くでちらつく。窓枠は上の横材の下端で止め、扉の途中を腰桟が横切らないよう、敷居と同じ場所で分割する。

## 西口公園と飲食店街

- [カップ・小皿・抽出器](../../src/shops/crockery.ts)、[短冊・カウンター・厨房](../../src/shops/serviceware.ts)は共通。器の原型は底が高さ0で、吊るすときだけ上下を反転する。餃子・おむすび・パン・鯛焼きは札と原型を分け、トレーの奥行きと開口からの距離を変える。
- のれんは一枚ずつ[布の原型](kitchen.py)のUVを使う。[献立と絵柄](../../src/shops/diningArt.ts)は共用の印刷面に収め、既存の看板、無地の参照領域と分ける。店の業態と文字が一致するか全景、斜め、窓際で見る。
- [店員の経路](../../src/shops/staff.ts)は棚や厨房を動かしたときに見直す。閉じたシャッターの補強材を含めて通行幅と雨宿りの位置を確認する。[検査](../../tests/retail156.test.mjs)と `npm run test:browser` を併用する。
- [公園のカフェ](../../src/cafe.ts)は円弧に沿ったガラス、[劇場のバー](../../src/shops/belgian.ts)はロビー側とテラス側の両方を同じ空間で作る。[写真・推定範囲](../../design/sources.md#sources156)と[店巡りの撮影点](../../src/shops/retailViews.ts)を変更後に照合する。

## Blenderから部品を作り直す

[shopkit.blend](shopkit.blend) は3種類の瓶、巻きラベル、各簡略形、袋、紙パックの10点に、[服・鞄・靴・椅子・器などの原型](atelier.py)15点、[飲食店の部品](kitchen.py)10点を加えた計35点。正面は Blender の −Y、足元が Z=0。位置は編集用に横並びで、書き出すのは各部品のローカル頂点。形状を変更したら [原型生成手順](parts.py) と編集ファイルを同期する。Blender 4.3、Node.js 24 と npm ci 済みのリポジトリ直下で実行。

```sh
blender --background --factory-startup --python-exit-code 1 --python workbench/shopkit/parts.py -- workbench/shopkit/output
node workbench/shopkit/pack.mjs
cmp src/shops/kitData.ts workbench/shopkit/output/kitData.ts
```

変更時のみ出力した shopkit.blend と kitData.ts を確認して元の場所へコピー。1部品256頂点まで、位置は0.1mm単位、法線は符号付き8ビット、UVと頂点番号は8ビット。各店舗の棚に展開して既存の描画単位にまとめる。中間GLBは配信しない。

## 反射と比較画面

```sh
npm run build
node workbench/shopkit/capture.mjs
node workbench/shopkit/capture.mjs --west
node workbench/shopkit/capture.mjs --food
node workbench/shopkit/compare.mjs tobuwest sannaka esolawest prolabo beardsley
node workbench/shopkit/compare.mjs seven aisle crate mini close
PHONE=1 SKY=rain node workbench/shopkit/compare.mjs seven close
```

Chromium は CHROME で指定（既定 /usr/bin/chromium）。capture は [撮影点](../../src/shops/shopProbes.ts) の昼夜をゲーム内で描画し、output/shopStreet.webp にまとめる。`--west` は駅・三仲・エソラ側8地点を別に撮影し、1面192pxで output/westStreet.webp に保存する。`--food` は劇場と飲食店の18面を昼夜・左右から各144pxで撮影し、output/foodStreet.webp にまとめる。通常・軽量ともカメラ位置は共通。実景写真・HUD・人物は使わない。別の建物と反射方向を確認したら必要なときだけ src/models に反映する。眼鏡店は角の両側を含む既存の専用画像を使う。

compare は BASE（既定 dist）の起動URLに位置・向き・画角・時刻を指定し、起動後のカメラ座標を検証する。出力は output/版番号 以下のJPEGとJSON。SKY は day、dusk、rain、night、AT はゲームの時刻、SAMPLES は1〜10フレーム。ソフトウェア描画での同期読み出し時間を含むため、端末のフレームレートには換算しない。

## 同じ撮影条件で2版を比較する

両方のビルドを別々のディレクトリに残し、**同じ版の撮影ツール**で開く。下の `/path/to/v1.5.3/dist` は比較元ビルドの場所に置き換える。通常は15地点。時刻は夕方17時34分に固定し、画面サイズ、画角、視線、カメラの高さ、URLや時刻が違うと表を出力しない。端末ごとのフレーム時間はこの表に含まれない。

```sh
npm run build
npm run test:retail
node tests/retail154.test.mjs
BASE=/path/to/v1.5.3/dist node workbench/shopkit/compare.mjs
node workbench/shopkit/compare.mjs
node workbench/shopkit/report.mjs 1.5.4 1.5.4.1 arcade claw seven table medfront
```

v1.5.4.1の追加視点は、筐体とカプセル機の間から奥を見る `play` と操作卓を見下ろす `deck`。旧版で入れない位置は新旧の集計から外す。立ち位置が変わった場合は、現行の撮影スクリプトで保存した旧版ビルドも再撮影する。

撮影と集計には同じ視点名を引数に渡して対象を絞れる。撮影の引数を省くと補助視点も出力する。集計は[表の15地点](../../design/retail.md)が対象。画面を縦向きにする場合は撮影と集計に `PHONE=1` を付ける。深夜は店内を撮影対象から外す。たとえば `SKY=night node workbench/shopkit/compare.mjs claw arcade` は景品台を飛ばして店先を記録するので、集計も `arcade` だけを指定する。

`OUT=/tmp/shop-views npm run test:retail` で通常と軽量の操作画面を保存できる。距離に応じた変化は、同じケースに対して表示の判定だけを変えた3枚を `pc-detail-25-0.jpg` などに分ける。境目の検査は実際の画素を読み戻すため、画像を保存しないときもChromiumのWebGL 2描画が必要。
