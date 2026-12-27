# ベルビルの角をBlenderで編集する

[3店舗の全体制作とゲーム内比較](../atelier/README.md) ・ [v1.5.2.1の窓際と歩行時の比較](../../docs/guides/v1.5.2.1.pdf) ・ [初回試作 v1.5.2](../../docs/guides/v1.5.2.pdf) ・ [ゲームで比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&shopview=corner&sky=dusk&season=autumn&people=off) ・ [資料O1〜O3](../../design/sources.md#店舗の点検資料v151から)

[owndays.blend](owndays.blend) を Blender 4.3.2 で開くと店全体を確認できる。カメラは横断口の `From crossing`、窓際の `Showcase`、公園側の `Entrance`、駅側の `From station`。眼鏡は開いた7種と折りたたんだ2種で形ごとにメッシュを共有する。スタジオの地面と光源は比較画像専用。

[v1.5.4の5店比較](../../docs/guides/v1.5.4.pdf)では、上に棚のない窓際の2台に、傾けた卓上鏡とケースを追加した。`dressing_mirror` と `case_pair` は台の奥側の余白にまとめ、フレームと台紙の並べ方は維持。真鍮色の縁と鏡面は別の仕上げ。窓からの見え方は [陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=close&sky=dusk&at=17:34&season=autumn&people=off) で確認できる。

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
  -cc -vp 16 -vn 10 -at 20 -ar 16 -as 20 -km -mi
cmp src/models/owndays.glb workbench/owndays/output/owndays.glb
```

同じ環境で再生成した場合に配信用GLBの一致を確認できる。傾斜台の台紙は薄いため、インスタンスの位置・回転・縮尺の精度指定も残す。意図的に変更した場合は、変更前をGitに残し、出力した `owndays.blend` をこのフォルダへ、`owndays.glb` を `src/models/` へコピー。照合用にレンダーするには末尾の出力フォルダに続けて `corner close door` のように指定する。[初回の比較](../../design/reviews/v1.5.2.md)と[窓際の再検査](../../design/reviews/v1.5.2.1.md)に画角と天候を記載。

## 座標と描画

- 1単位を1mとする。地物 `cfb5cd6d` の頂点3→4が駅側、4→5が角、5→0が公園側。原点は頂点4と5の中点。Blender の (x, y, z) をゲームでは (48.33 + x, 0.17 + z, −61.65 − y) に置く。各間口の奥行きは店内方向が正。
- PLATEAUの最高部38.41mは塔屋込み。ゲームの外壁31.89mから上階のピッチを取り、下から3層の上端を基部から10.847mにそろえる。既存の上6層と隣の袖看板は維持。壁を非表示にするのは、新しい全材質と反射画像がそろった後のみ。通行判定は旧版と共通で、入店はできない。
- 店内には507本を配置。陳列台の傾きに沿って眼鏡と台紙を置き、鏡の下に棚がある台では中段に高さを持たせる。駅側の壁面棚は、窓際の台の最奥から18cm以上離して始める。敷居は室内の床より4mm高くし、圧縮後の面のちらつきを防ぐ。
- `gltfpack` の圧縮と繰り返し配置に、Three.js付属のMeshoptDecoderとGLTFLoaderを使用。描画解像度と画角から、幅134mmの眼鏡が何画素に映るかを距離ごとに計算。遠ざかると値札は16〜9画素、フレームは9〜4.5画素の間で徐々に描く割合を下げる。色はそれぞれの配置に固定。視界に出入りしても変化しない。
- 各眼鏡の境界球を復号後の座標に変換し、描画範囲を完全に外れるまで残す。濡れた路面には視界の外も映るため、反射時は画角による除外だけを止める。カメラと画質が変わらない間は配置の詰め直しを省く。
- モデルは水平距離53m未満で読み、72m超で解放。[表示の割合](../../src/shops/opticianLevel.ts)は41〜52mで変化する。画面の同じ画素で旧版の下層と試作を排他的に描く。読み込みが遅れた場合は約0.5秒かけて試作に移る。比較ボタンを押した場合はそのまま切り替える。
- 周辺建物や窓の向きを変えた場合だけ、`npm run build` 後に `node workbench/owndays/capture.mjs` で反射用画像を更新し、再ビルドする。窓の反射は近似で、歩行者や車の動き、季節ごとの植栽の変化は追わない。

## チェック

```sh
npm run deploy:check
npm run test:optician
RESULTS=/tmp/owndays.json npm run measure:optician
```

後ろ2つはChromiumを使用する。必要なら環境変数 `CHROME` に実行ファイルを指定。比較テストでは `OUT` に画面の保存先を指定できる。`BASE` でビルド先を指定し、測定ではv1.5.1のビルドも直接読める。`ORIGINAL=1` は現ビルドで旧版の外壁だけを選ぶ。メモリ集計はシーンの頂点・索引等に限る。ソフトウェア描画での計測値と実機のフレームレートを混同しない。
