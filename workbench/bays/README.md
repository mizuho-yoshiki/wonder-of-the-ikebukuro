# 既存店を街の座標のままBlenderで改修する

[全店の制作基準](../../design/retail.md#counter-standard) ・ [既存店の担当表](../../docs/roadmap/stores.md) ・ [同条件のゲーム内比較](../../docs/testing.md#shop-pass) ・ [大型の外装](../fronts/README.md)

[編集原本](masters/)をBlender 4.3.2で開く。外壁、壁際、売場、可動部分の基準位置とガラスをゲームから持ち込み、店ごとの新しい造作と一緒に保存する。画面右が店内から見た右とは限らない。売場に向かって正面に立ったときの右を `x`、上を `y`、歩道側を `z` としてメートルで指定。Blenderでは `(x, -z, y)`。2区画のセブンは両方を同じシーンに置く。

<a id="bouquet"></a>

「花と枝 風」(`bouquet`) はv1.6.15で実在のかつやの入口を復元したため保管中。[原本](masters/vessel.blend)と [生成スクリプト](vessel.py)、既存台と店員の通路検査はそのまま使える。`survey.mjs` は旧位置・間口で[制作時だけ復元](../../design/retail.mjs)する。通常の配置は [northSites](../../src/shops/northSites.ts) から除外。移設時は実在区画の用途・間口を確認し、設計スロットを維持したまま辺・引戸と店員位置を再調整する。`tests/craft.test.mjs` の保管用テストと台帳をその時点で現地用に切り替える。

| 原本 | 既存店のキー | 視点 | 確認箇所 |
| --- | --- | --- | --- |
| [seven.blend](masters/seven.blend) | tea sushi | front case register | 冷蔵ケース、コーヒーの取り出し口、レジと店員の通路 |
| [mart.blend](masters/mart.blend) | mart | entry baskets till | 出入口、かごの台車、袋の吊り金具と働く人の手元 |
| [arcade.blend](masters/arcade.blend) | game cellar bank | player push stair tread | 二連の筐体・遊技と取出し、店の両隣の階段と持ち手 |
| [belgian.blend](masters/belgian.blend) | belgaube restaurant | taps guest deck skewer pass | 透かしの切文字・タップ、卓上の器、焼き台と受け渡し口 |
| [cook.blend](masters/cook.blend) | ramen noodles soba tsukemen | kit soup orders standing soba turn pickup | 食券機・湯切りと受け渡し、立ち食いの台と返却口 |
| [hobs.blend](masters/hobs.blend) | gyoza wok skewers charcoal | pan case steam back rail | 鉄板の蓋、炎と鍋の位置、串の仕込みと見本ケース |
| [grocer.blend](masters/grocer.blend) | produce bottles rice | crates spring labels tray musubi wrapping | 通い箱の持ち手、長ねぎ・果実、酒棚とおむすびの道具 |
| [coffee.blend](masters/coffee.blend) | records parlor bakery patisserie | wax cupping torch teas metal tray box gateau | 豆の見本・サイフォン、パンの盆とトング、洋菓子の箱 |
| [music.blend](masters/music.blend) | guitar barber | bridge amp wall chairs basin jack | 弦・駒と吊金具、アンプ、理容椅子の脚と昇降台・鏡の作業面 |
| [paper.blend](masters/paper.blend) | film books | twin lenses print leaves folios wrap | 二眼・レンズの段差と作業台、古書の小口、平積みと書棚 |
| [vessel.blend](masters/vessel.blend) | pottery pharmacy bouquet flowers | teabowl glaze pills consult stems paper pails vase | 茶碗の高台と内面、薬の受け渡し、2店の花器と包装台 |
| [soy.blend](masters/soy.blend) | soya meet | case prep turn stock | 傾斜ケースの4品、豆乳と甘味で異なる作業台と容器 |
| [wardrobe.blend](masters/wardrobe.blend) | salon hall clothing | tonic testers lobby pocket table shoe hanger | 物販、館入口、衣料ラックと島卓の折り畳み |
| [tobu.blend](masters/tobu.blend) | northGate bridgeGate tobu tobuCloth tobuBag tobuJewels | pull double poster drape leather velvet | 東武の二つの扉、ポスター、布・鞄・装身具 |
| [terminal.blend](masters/terminal.blend) | railDesk stationBar | chair forms wicket stamp paper sleeve machine | 旅行相談の机と椅子、コーヒー窓口用の作業機器と袋 |

ベル・オーブの切文字は Liberation Serif Bold（SIL OFL）からメッシュに変換する。Linux 標準位置にない場合は `BAY_SERIF` にフォントの絶対パスを指定。フォントファイル自体はゲームに含めない。

旧カレー店の原型と確認カメラは v1.6.8（`df2110a`）に保存。v1.6.12 からは[のとやビル](../fronts/notoya.py)で角の両面を扱う。

## 再生成と手直し

リポジトリ直下、Node.js 24。既定では一時ファイルを `workbench/bays/output` に書く。空の作業先を使うときは絶対パスで `BAYS` を指定する。原本のディレクトリに直接出力しない。

```sh
node workbench/bays/paper.mjs
node workbench/bays/survey.mjs tea sushi mart
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- seven case register
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- mart entry baskets
node workbench/bays/survey.mjs game cellar bank
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- arcade player push stair tread
node workbench/bays/survey.mjs belgaube restaurant
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- belgian taps guest deck skewer pass
node workbench/bays/survey.mjs ramen noodles soba tsukemen
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- cook kit soup orders standing soba turn pickup
node workbench/bays/survey.mjs gyoza wok skewers charcoal
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- hobs pan case steam back rail
node workbench/bays/survey.mjs produce bottles rice
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- grocer crates spring labels tray musubi wrapping
node workbench/bays/survey.mjs records parlor bakery patisserie
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- coffee wax cupping torch teas metal tray box gateau
node workbench/bays/survey.mjs guitar barber
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- music bridge amp wall chairs basin jack
node workbench/bays/survey.mjs film books
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- paper twin lenses print leaves folios wrap
node workbench/bays/survey.mjs pottery pharmacy bouquet flowers
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- vessel teabowl glaze pills consult stems paper pails vase
node workbench/bays/survey.mjs soya meet
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- soy case prep turn stock
node workbench/bays/survey.mjs salon hall clothing
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- wardrobe tonic testers lobby pocket table shoe hanger
node workbench/bays/survey.mjs northGate bridgeGate tobu tobuCloth tobuBag tobuJewels
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- tobu pull double poster drape leather velvet
node workbench/bays/survey.mjs railDesk stationBar
blender -b --factory-startup -t 2 --python-exit-code 1 -P workbench/bays/studio.py -- terminal chair forms wicket stamp paper sleeve machine
node workbench/bays/pack.mjs seven mart arcade belgian cook hobs grocer coffee music paper vessel soy wardrobe tobu terminal
```

- `paper.mjs` はローカルChromiumで既存の印刷面を生成する。必要に応じて `CHROME` で実行ファイルを指定する。外部の写真をテクスチャに含めない。原本用のPNGは元の配色を再現するために保存し、ゲームは既存の描画処理を再利用する。
- `survey.mjs` は今回追加する家具を外した状態の実際の店舗を階層別に取り出す。間口、隣店との目地、通路・カウンターとガラスの位置を崩さない。Blenderの照明は断面の確認用。最終的な合否は実景とプレイ画面で判定する。
- 既存の原本を手で編集する場合は `.blend` と参照PNGを作業先にコピーして編集し、対象名の後ろに `--edited` を付けて書き出す。必要なら `--whole` で全体を含む確認用GLBも出力できる。手作業の変更は生成手順にも残す。箱・印刷面・影の頂点編集は不可。移動・回転・拡縮を使い、別形状は別の名前で登録。印刷はオブジェクトのカスタムプロパティ `ink`、仕上げと色は `finish`・`tint` を変更する。UVやプレビュー用マテリアルだけの変更は配信用データに入らない。
- `bench.py` の `group` で座標系を切り替え、`box`、`edge`、`disc`、`bar`、`ticket` 等を組み合わせる。Eは外形、Hは家具、Fは手元の小物。採番や仕上げは `src/shops/mesh.ts` とそろえる。可動扉の可動域や商品の補充側を空ける。荷重を受ける支柱や棚板は載せるものより先に消えない階層に置く。
- ゲームでは元の壁・什器と二重にならないよう、新作の造作だけをGLBに出し、同じ形状を1回ずつ格納する。`pack.mjs` は全原本を上表の順でまとめ、`output/fitout.ts` を生成。座標の刻みは0.5mm、寸法は0.25mm。独立した描画オブジェクトを追加せず、各店の既存の階層とシェーダーに結合する。
- `src/shops/fitout.ts` へ生成物をコピーし、`node --test tests/bays.test.mjs tests/retail1541.test.mjs` を実施。印刷・可動部・床からの浮き、営業中と閉店時、雨天、PCとスマホの画面を再確認する。確認済み原本と相対参照先だけを `masters` に反映。生成データは編集しない。
