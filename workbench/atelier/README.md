# 3店舗のBlender制作手順

[現行の方針](../../design/workflow.md) ・ [写真と不確かな箇所](../../design/sources.md#sources1562) ・ [判定基準](../../design/retail.md#quality) ・ [v1.5.6.2の比較と検査](../../design/reviews/v1.5.6.2.md)

**先にゲームで歩いてみる。** 路地から看板を見上げ、窓際を横切り、扉の奥を見る。隣棟・歩道・入口の位置が同じで、木口や光沢、商品の量、光の回り方がその店らしいかを確かめる。3店舗の試遊後に店舗全体のBlender制作を正式採用した。主要店はこの3店（カフェは下記の[通常版](#cafe-counter)）と[OWNDAYS](../owndays/README.md)が画質の最低目標。各店舗に必要な密度、仕上げ、見通しを[4店舗の基準](../../design/retail.md#quality)で照合する。

| 店舗 | 編集データ | 組み立て | 配信用 | 形状の手がかり |
| --- | --- | --- | --- | --- |
| グローバルリングカフェ | [cafe.blend](cafe.blend) | [cafe.py](cafe.py) | [cafeStudy.glb](../../src/models/cafeStudy.glb) | 円弧、三角の斜材、ひさし、動くガラス戸、書架、カウンター、客席、背面 |
| カフェの店内試作 | [cafeCounter.blend](cafeCounter.blend) | [試作工程](#cafe-counter) | [cafeCounter.glb](../../src/models/cafeCounter.glb) | 量り売り、タップ、冷蔵ケース、窓際、観光案内と側窓 |
| マツモトキヨシ | [drug.blend](drug.blend) | [drug.py](drug.py) | [drugStudy.glb](../../src/models/drugStudy.glb) | 折れた3面、上階外壁、開放口、移動棚、奥の階段と天井開口 |
| 居酒屋 西口や | [izakaya.blend](izakaya.blend) | [izakaya.py](izakaya.py) | [izakayaStudy.glb](../../src/models/izakayaStudy.glb) | 創作した1階区画。木製格子、のれん、引き戸、配膳口、厨房、片付け前の一席 |

## 1　資料と座標を固定する

リポジトリのルートで実行する。Node.js は [package.json](../../package.json) の指定に合わせる。地物・歩道の由来は[地理データ](../../design/data.md)を参照。

```sh
npm ci
node workbench/atelier/survey.mjs --check
```

- 写真の向きと撮影時期、隣棟・角・柱・道路境界・看板の順序を[資料台帳](../../design/sources.md#sources1562)に記録する。図面、現地寸法、写真からの推定、創作を分ける。広告や商品の図案は描き起こす。
- [設計値](../../design/atelier.mjs)から[survey.json](survey.json)を生成する。座標はゲーム内のメートル。建物の外周がある場合は地物IDと高さも併記する。店内奥行きや照明の高さに実測の裏付けがあるとは限らない。
- 1 Blender単位を1mとし、Xは間口の右、Yは店の奥、Zは上。GLBのローカル座標は (X, Z, −Y)。ゲームの `origin` と `yaw` を最後に一度だけ適用する。折れ曲がる壁は共通の原点から各面を投影する。カフェは円弧中心と開口角を保つ。
- 位置の変更は根拠を確認して [開口部](../../src/shops/openings.ts)、[カフェ配置](../../src/cafeDeck.ts)、[薬局の3面](../../src/shops/drugPlan.ts) 等の元データを直し、`node workbench/atelier/survey.mjs` で再生成する。差分と通行範囲を確認する。カメラに収めるための地物移動は禁止。

## 2　部材と色を作り、店全体を確認する

Blender 4.3.2、Python 3、Pillow、numpy、fonttools、Noto Sans CJK と Noto Serif CJK の Regular / Bold（TTC、和文）を使用。既定のフォントフォルダーは `/usr/share/fonts/opentype/noto`。別の場所では `ATELIER_FONTS` に指定する。

```sh
python3 workbench/atelier/artwork.py
blender -b --factory-startup --python-exit-code 1 --python workbench/atelier/model.py -- cafe front room bar
blender -b --factory-startup --python-exit-code 1 --python workbench/atelier/model.py -- drug front stock
blender -b --factory-startup --python-exit-code 1 --python workbench/atelier/model.py -- izakaya front seat
```

- 原型を作る前に、上記の順に `artwork.py` を実行する。3店用の文字輪郭は `atelier/output/type.json` に出る。カフェの乳白文字はこの輪郭から黒い側面と同寸の透過画像 `diffuser.png` と余白の寸法 `diffuser.json` を作り、GLBの発光面にだけ割り当てる。書体間の同一文字の上書きはエラーにする。街区の `fronts/printwork.py` は保存先を `fronts/output` に切り替え、独立した輪郭を生成する。
- [artwork.py](artwork.py) で文字の輪郭、看板、商品、価格表示、木目、織り目を作る。生成した画像は編集用ファイルとGLBに内包する。元の写真や地図の画像は同梱しない。
- [model.py](model.py) は各店のスクリプトを実行する。形状を用途ごとにまとめ、[共通部品](../shopkit/README.md)のデミタス、やかん、詰替袋、小皿や徳利も位置や色、寸法を合わせて使う。角の丸み、面の向き、木目の方向、戸と枠の隙間、接地影を近くから見る。
- `output/` に未圧縮GLB、編集用の圧縮済み.blend、指定したカメラのCycles画像ができる。カメラ名を省くとレンダーを省略。末尾に `quick` を付けると構図確認用の低サンプルになる。完成確認は72サンプル、1152×720。光源と `Ground · studio only` は確認用で、GLBには出力しない。
- 編集用ファイルは用途別のコレクションと共有メッシュ、確認用のカメラ・灯具を持つ。直接編集するときは作業コピーを作り、修正をPythonの設計にも戻す。スクリプトの再実行は `output/` を上書きする。承認した編集データと書き出し元の対応を保つ。
- レンダーを写真の手がかりと照合して修正する。Blenderの照明とゲームでの光は別々に検証する。

## 3　配信版を作る

圧縮には[共通の書き出し手順](../README.md)に従い、PATH または `GLTFPACK` で指定した gltfpack 0.23.0 の Meshoptimizer と GPU インスタンスを使う。Draco は使わない。圧縮後も部材名を残す。写真とレンダーを照合してから、必要な店だけ更新する。

```sh
cd workbench/atelier
for key in cafe drug izakaya
do
  python3 ../pack.py "output/$key.glb" "output/${key}Study.glb" || exit 1
  cp "output/$key.blend" ./
  cp "output/${key}Study.glb" ../../src/models/
done
cd ../..
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python workbench/atelier/inspect_masters.py
node --test tests/study.test.mjs
npm run deploy:check
```

[編集データの検査](inspect_masters.py)はリポジトリに残す3つの.blendを開き直し、指定カメラ、外部ファイルに依存しない画像と部品、空のメッシュがないことを確認する。

[studyGallery.ts](../../src/shops/studyGallery.ts) は `Left_` と `Right_` を扉の可動部、`Noren_` を営業中ののれん、`Clearing_` を片付け前の食器として扱う。ガラスは窓と器で反射量を変える。GLBの粗さ、金属度、色、UVに[材質](../../src/shops/studyMaterial.ts)と[店別照明](../../src/shops/studyLighting.ts)を組み合わせる。調整時は昼の白飛び、閉店後の光漏れ、木目と光沢の向きを見直す。値札・細い縁・細工は画面に映る大きさに応じて減らす。

ガラスに映る街を更新する場合は、ビルド後に `node workbench/shopkit/capture.mjs --ring` を実行し、`workbench/shopkit/output/ringStreet.webp` を目視してから `src/models/` に反映し、再ビルドする。薬局と酒場の反射は既存の共通画像。人物、走行車、UIを除いたゲームの風景から作る。

編集用ファイルと配信版をそれぞれGitで管理し、`output/`、試行画像、未圧縮GLBは除外。3店の各配信ファイルは2MB未満。大きな編集データの頻繁な更新で履歴が膨らむ場合は、非配信の原本からGit LFSの容量・転送量とCIでの取得を検証する。配信版を移す場合は必ず本番でGLBの先頭と容量を照合する。

## 4　同じ条件でゲーム内を比較する

[21地点](../../src/shops/studyViews.ts)は専用の比較カメラ。通常の90地点から独立して調整できる。各店で全景、正面、左右斜め、入口、細部、奥行きを見る。縦画面は画角や立ち位置を変えられる。同じ画面内で旧版・新形状・仕上げを選ぶときは一切動かさない。カメラを動かした場合は「戻す」で再現する。旧版は同じ街の当たり判定を共用する。

```sh
npm run test:atelier
node tests/atelier-circuit.mjs
npm run test:retail
node workbench/atelier/compare.mjs
node workbench/atelier/compare.mjs --lights terrace medfront izakaya-1
node workbench/atelier/compare.mjs --lights --lite terrace medfront izakaya-1
node workbench/atelier/compare.mjs --lights --phone terrace medfront izakaya-1
node workbench/atelier/compare.mjs --lights --phone --lite terrace medfront izakaya-1
npm run measure:atelier
node workbench/atelier/results.mjs
```

- Chromiumの場所は `CHROME`（既定 `/usr/bin/chromium`）。ローカルビルド `dist/` は `BASE`、出力ディレクトリは `OUTPUT` で変更できる。比較は `output/comparison/`、計測は `output/timing/` に保存。専用のテスト応答で画面を読み取る。配信物には操作用のグローバル変数を含めない。
- 夕方17時34分、秋、通行人非表示が基準。照明比較は昼12時04分、夕、夜19時44分、雨21時15分。撮影中はアニメーションを固定し、各画像で影を更新、雨では実際の反射処理を通す。個別の視点IDを末尾に並べると再撮影できる。
- 計測は別の起動ごとに旧版・新形状・仕上げを試す。単店3地点と、2店が同時に映る公園からの視点で実際の描画を検出する。PC幅とスマホ幅、標準と軽量起動の計48条件。起動時の `lite=1` は街の描画範囲等も変える。試遊中の「軽量」はシーンを保ち内部解像度を68%にする。
- 距離による読み込み・解放は [study.ts](../../src/shops/study.ts)。PCでは53m以内で読み始め、37〜48mで切り替え、65mを超えたら解放。スマホ・軽量では43m、29〜39m、55m。旧版は読込中、失敗時、遠景の代替になる。メモリは共有バッファーを一度だけ数えた形状容量と、登録テクスチャ枚数、対応するChromiumではJSヒープ使用量のスナップショットも記録する。相互に重複があるので合算しない。VRAMの総量は未計測。
- [3店を4周する検査](../../tests/atelier-circuit.mjs)では各店で実際に描画し、各店舗のメッシュ、形状、材質、埋め込み画像の解放通知を追う。地点を移る間の街区の準備中は描画を省く。FPSの計測とは別に実行する。
- 計測後に `results.mjs` が48件の版、時刻、カメラ、描画対象、フレーム数と平均値を照合する。「新形状」と「仕上げ」の2枚で読み込み済みの店、描画回数、三角形数が一致しない場合は出力を止める。既定の出力は `output/timing/report.json`。公開用は出力先を引数に指定する。[v1.5.6.2の記録](../../design/reviews/data/v1.5.6.2.json)を参照。
- [独立レビュー](../../design/reviews/README.md)を2系統で受ける。実機とブラウザの模擬検証を区別して、再現方法、修正、残る課題、確認できなかった点を[版別に記録](../../design/reviews/v1.5.6.2.md)。性能に問題があるときは、まず対象の店・距離・時間帯で原因を測ってから調整する。画質評価は利用者がゲームを歩いて確認してから見直す。
- 修正後に検査を繰り返し、[配信手順](../../README.md#開発と検証)でGitHub mainとVercelの一致を確認する。比較資料には自作画面と実景の参照リンクを使う。

## 比較シートを再生成する

上の5回の撮影に加えて、残りの視点を3つの画面設定で撮る。比較シートは全21地点の夕方と各店の代表地点の昼・夜・雨を、PC幅とスマホ幅、それぞれ標準・軽量、3種類の表示で記録する。計360枚。ImageMagick の `convert` を使用する。

```sh
others="cafe-1 cafe-2 cafe-3 cafe-4 order library drug drug-1 drug-2 drug-3 cosme drug-6 izakaya izakaya-2 izakaya-3 inn table izakaya-6"
node workbench/atelier/compare.mjs --lite $others
node workbench/atelier/compare.mjs --phone $others
node workbench/atelier/compare.mjs --phone --lite $others
node workbench/atelier/guide.mjs
```

[比較シート](../../design/views/1.5.6.2.html)は写真を含まず、縮小したゲーム画像を内包する。オフラインでの閲覧用にダウンロードして開く。画像を圧縮する前に地点、時刻、濡れ、反射の有無、表示モードと解像度の一致を検査する。HTML内の「この場所を歩く」は最新の配信版の同じ地点を開く。メイン画面へ読み込みは発生しない。

<a id="cafe-light"></a>

## カフェの遮蔽と間接光の比較　v1.6.1

[比較散策](../../docs/immersion/play.md)のB/Dで使う [cafeLight.png](../../src/models/cafeLight.png) は、既存の [cafe.blend](cafe.blend) の形状と灯具を読んで作る数値データ。窓の向き、照明、家具の寸法や配置を変えたら、同じ版のモデルと組にして再出力する。

```sh
blender -b --factory-startup --disable-autoexec workbench/atelier/cafe.blend \
  --python-exit-code 1 -t 1 -P workbench/atelier/cafe_light.py
```

- Blender 4.3.2で作成。店舗座標で1 mを8分割し、128×96×40点で周囲64方向と光源への遮りを計算。[生成処理](cafe_light.py)でカウンターの4灯の中心と高さを確認する。光源の位置や照度はゲーム内設計値。
- 1枚の1024×768に、高さ別の40断面、床、天板、作業台、ショーケースと棚付近の接触陰影を格納する。sRGB変換、上下反転、ミップマップ生成、画像最適化による色の変更は不可。[読み出しと補間](../../src/trial/light.ts)にも同じ座標と順序を使う。
- 太陽、天気、営業時間、人、移動するカップを焼き込まない。ガラスや引戸は遮光する壁に含めず、身を乗り出した人や商品に残る光を本番画面で確認する。店舗のGLBとテクスチャは全条件共通。
- 再生成したら[検査コマンド](../../docs/testing.md#西口公園の比較散策)でA/B、C/Dを比較する。照明が不要な条件への読込、昼の白飛び、窓際の黒潰れ、閉店時の残光、濡れた舗装、手とカップの接地に注意する。

<a id="cafe-counter"></a>

## 通常版カフェの制作　v1.6.2で試作、v1.6.3で採用

[現地写真の観察と推定](../../design/sources.md#sources162) ・ [13視点の検査](../../docs/testing.md#cafe-pair) ・ [新旧の画面](../../docs/guides/v1.6.2.pdf)

[編集用の店舗](cafeCounter.blend)と[配信用GLB](../../src/models/cafeCounter.glb)を通常の街で使う。従来の `cafeStudy.glb` は店内比較の「旧版」、旧3店比較と4条件の散策に必要なので上書きしない。[店ごとの合否](../../design/retail.md#counter-standard)を圧縮後にも点検する。上と同じ環境でリポジトリのルートから実行する。初回は上記の共通部品と店舗測量の確認も行う。

```sh
python3 workbench/atelier/counter_art.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 \
  --python workbench/atelier/model.py -- cafe counter proof service measure drinks seating kitchen
python3 workbench/pack.py workbench/atelier/output/counter/cafe.glb workbench/atelier/output/counter/cafeCounter.glb
```

1. [共通の外形、入口と甲板](cafe.py)は `counter` で分岐。写真で床の見え方が違っても、入口の高さ・ガラス・客の通行域をずらさない。[調理と会計](cafe_service.py)は主カウンター上端1.154 m、背面作業台1.140 mを起点にする。ボウルは台と戸棚に開口を取り、紙コップの底、冷蔵棚のレール、皿の縁は側面から点検する。
2. [案内・窓際](cafe_room.py)は店の曲率と家具の占有範囲に合わせる。写真で確かめた機能と並びを優先し、座席数やメニューを現状と断定しない。[意匠](counter_art.py)の図案は専用のアトラスに収め、瓶や筒には曲面に沿うラベルを貼る。繰り返しは板、器、粒の層など単位を選び、見える輪郭に個体差を残す。
3. [接触陰影](cafe_contact.py)はBlenderで床、舗装、カウンター、背面台の短距離の遮蔽を調べ、一枚の画像にまとめる。時刻で変わる照明・反射は[描画時](../../src/shops/studyMaterial.ts)に反映する。`quick` は確認用。配信用の焼き込みと分ける。
4. 写真、Blenderの確認画、圧縮後のゲーム画面で、物に手が届き、実際に使えそうかを確かめる。仕上がりを確認して `output/counter/cafe.blend` を `workbench/atelier/cafeCounter.blend`、`output/counter/cafeCounter.glb` を `src/models/cafeCounter.glb` にコピーし、ビルドと試験をやり直す。入口は円弧に沿った斜面から、直線に動く戸のレールへつながる。隣の窓枠は移動域の外に収める。入口や冷蔵ケースを動かした場合は実形状への光線検査と干渉検査も対応させる。

### マツモトキヨシの開放口

[v1.6.4の検証](../../design/reviews/v1.6.4.md)。`drug.py` の容器、売価レール、段、吊り札と、`artwork.py` の品目・ラベルをセットで扱う。容量と形が異なる品を置くときは列の幅・奥行き・上の棚までの高さを先に確認する。瓶では胴の直線部に絵柄を巻き、首や肩まで同じ半径で伸ばさない。直線の札と容器のラベルを混同しない。前列の欠け、後列の底、仕切りの支えを `entrance` と通りからの斜め視点で確認する。階段前と補充路には置かない。
