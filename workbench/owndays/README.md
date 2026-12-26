# ベルビルの角をBlenderで編集する

[v1.5.2の比較ガイド](../../docs/guides/v1.5.2.pdf) ・ [ゲームで比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&shopview=corner&sky=dusk&season=autumn&people=off) ・ [資料O1〜O3](../../design/sources.md#店舗の点検資料v151から)

[owndays.blend](owndays.blend) を Blender 4.3.2 で開くと店全体を確認できる。カメラは横断口の `From crossing`、窓際の `Showcase`、公園側の `Entrance`、駅側の `From station`。眼鏡は形ごとにメッシュを共有する。眼鏡の簡略形 `Distant` はレンダー時に隠れる。スタジオの地面と光源は比較画像専用。

## 編集から配信まで

| ファイル | 役割 |
| --- | --- |
| [model.py](model.py) | 形状の原本。BlenderのPythonで実行し、街区の輪郭から外壁、額縁、切り文字、窓、照明、什器を生成 |
| [owndays.blend](owndays.blend) | 編集用の保存版。台や眼鏡を直すときは、変更を生成スクリプトにも残す。再生成で手作業の変更を上書きしないよう出力先を分離 |
| [owndays.glb](../../src/models/owndays.glb) | ゲーム用。カメラ、制作時の照明、スタジオの地面、実景写真を含まない。名前付きの材質とインスタンスを保持 |
| [capture.mjs](capture.mjs) ・ [belStreet.webp](../../src/models/belStreet.webp) | ゲームの街路を昼夜・2面・左右の8枚に分けて記録。窓への映り込みに使用 |
| [optician.ts](../../src/shops/optician.ts) ・ [opticianGallery.ts](../../src/shops/opticianGallery.ts) ・ [opticianMaterials.ts](../../src/shops/opticianMaterials.ts) | 旧版との交代、距離による切替、時刻・天候・鏡・看板の表現 |

リポジトリのルートで実行。普段のビルドには同梱したGLBと反射画像を使用するので、Blenderは不要。

```sh
npm ci
blender --background --factory-startup --threads 2 --python-exit-code 1 \
  --python workbench/owndays/model.py -- workbench/owndays/output
npx --yes --package=gltfpack@0.23.0 gltfpack \
  -i workbench/owndays/output/shop.glb -o workbench/owndays/output/owndays.glb \
  -cc -vp 16 -vn 10 -km -mi
cmp src/models/owndays.glb workbench/owndays/output/owndays.glb
```

同じ環境で再生成した場合に配信用GLBの一致を確認できる。意図的に変更した場合は、変更前をGitに残し、出力した `owndays.blend` をこのフォルダへ、`owndays.glb` を `src/models/` へコピー。照合用にレンダーするには末尾の出力フォルダに続けて `corner close door` のように指定する。比較時の画角と天候は [チェック記録](../../design/reviews/v1.5.2.md) に残す。

## 座標と描画

- 1単位を1mとする。地物 `cfb5cd6d` の頂点3→4が駅側、4→5が角、5→0が公園側。原点は頂点4と5の中点。Blender の (x, y, z) をゲームでは (48.33 + x, 0.17 + z, −61.65 − y) に置く。各間口の奥行きは店内方向が正。
- PLATEAUの最高部38.41mは塔屋込み。ゲームの外壁31.89mから上階のピッチを取り、下から3層の上端を基部から10.847mにそろえる。既存の上6層と隣の袖看板は維持。壁を非表示にするのは、新しい全材質と反射画像がそろった後のみ。通行判定は旧版と共通で、入店はできない。
- `gltfpack` の圧縮と繰り返し配置に、Three.js付属のMeshoptDecoderとGLTFLoaderを使用。眼鏡の4種類と値札は通常12m未満、軽量8.5m未満で精密表示。離れるときだけ1.6m長く維持し、簡略形は通常32m、軽量22mまで。モデル全体はカメラとの水平距離53m未満で読み、72mを超えたら解放。
- 精密表示では、各眼鏡と値札の境界球を量子化解除後の位置に変換し、画面に入るものを描画する。濡れた路面は反射用カメラの画角が広いため、商品を省かない。材質ごとに照明の計算を絞り、天井や細い部品の両面を残す。
- 周辺建物や窓の向きを変えた場合だけ、`npm run build` 後に `node workbench/owndays/capture.mjs` で反射用画像を更新し、再ビルドする。窓の反射は近似で、歩行者や車の動き、季節ごとの植栽の変化は追わない。

## チェック

```sh
npm run deploy:check
npm run test:optician
RESULTS=/tmp/owndays.json npm run measure:optician
```

後ろ2つはChromiumを使用する。必要なら環境変数 `CHROME` に実行ファイルを指定。比較テストでは `OUT` に画面の保存先を指定できる。`BASE` でビルド先を指定し、測定ではv1.5.1のビルドも直接読める。`ORIGINAL=1` は現ビルドで旧版の外壁だけを選ぶ。メモリ集計はシーンの頂点・索引等に限る。ソフトウェア描画での計測値と実機のフレームレートを混同しない。
