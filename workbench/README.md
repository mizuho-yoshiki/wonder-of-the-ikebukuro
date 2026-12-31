# 店舗のBlender制作ライブラリ

[並列制作の手順](../docs/parallel.md)に従い、店IDごとに寸法・隣棟・写真と推定、生成用Python、編集用blend、PBR素材、配信用GLB、比較画像、容量・描画負荷を分離する。角の表裏は同じ担当が扱う。共有ライブラリの変更、共通アトラスと遠景の再生成はメインへ。複数店の設計とスクリプトは並行し、Blender実行は `python3 tools/dev heavy 店ID -- blender …`（店IDは英数字）で一つずつ。

[配置・実景・独立レビューの順序](../design/workflow.md) ・ [街路32棟](fronts/README.md) ・ [比較3店](atelier/README.md) ・ [OWNDAYS](owndays/README.md) ・ [既存の35部品](shopkit/README.md)

新規・既存とも、通常版カフェの[小物の立体感と使える配置](../design/retail.md#counter-standard)を基準にする。[注文台と客席の制作例](atelier/README.md#cafe-counter)を参照し、器や棚の断面、動かす範囲、接地面をその店の寸法で決める。

実測した間口の左端を基準に、右が x、店内が y、上が z。単位はメートル。地図の辺や台帳の採寸値を先に固定する。以下は街路の `build.py` から呼び出す処理の索引。角地は `frame(i)` で別々の面を使う。壁、搬入口、空き区画は用途のまま作る。

| 作業 | 参照する処理 | 店ごとに決めること |
| --- | --- | --- |
| 外形・床・壁・天井 | [architecture.py](fronts/architecture.py) の `room, wall, storeys, stair` | 奥行き、階高、斜めの境界、階段の開口 |
| 窓・サッシ・戸・設備 | 同じファイルの `window, entry, shutter, vent, drainage, meter` | 腰壁とガラスの割合、開口、取っ手・自動戸の軌道、室外機や管の位置。通行・開閉はThree.jsと同じ座標で確認 |
| 文字・印刷 | [model.py](atelier/model.py) の `sign, letters, artuv`、[printwork.py](fronts/printwork.py) | 資料で読める範囲、立体文字の厚さ、文字割り、商品POP。写真をテクスチャとして貼らない |
| 什器・厨房・小物 | [fittings.py](fronts/fittings.py) の `stool, chilled, gondola, cup_stack, snack_case, sake, condiments` | 座面の断面、棚の段と高さ、空き、陳列順、照明、値札、厨房からの見え方 |
| PBR・ベベル・UV・風化 | `model.material, box, grid, make_mesh` と [finish.py](atelier/finish.py) | ガラス・金属・木などの役割、実寸の角丸、木目方向、足元の汚れ。汚れは観察した場所だけ |
| 書き出しと比較 | [studio.py](atelier/studio.py)、[pack.py](pack.py)、[atlas.py](fronts/atlas.py) | 編集データにカメラ・照明、ゲーム用GLBに必要なメッシュと材質、遠景用に各面の正投影。近景との切り替えは実際に歩いて評価 |

## 店ごとの指定例

`workbench/fronts` の店舗スクリプトで、`publish` より前に指定する。以下は引数の例。実際の寸法・配色は店の資料から採る。

```python
from architecture import frame
from fittings import stool
from model import box, set_finish

f, width = frame(0)
set_finish("Oak", roughness=0.49, metallic=0.0)
box(f, "Oak", 0xAC7951, width/2, 0.22, 0.15, width, 0.085, 0.26, b=0.004,
    grain=dict(along="x", scale=(0.82, 1.7)),
    wear=dict(floor=0.02, fade=0.18, strength=0.15, tint="#5c4433"))
stool(f, 1.2, 2.4, 0.05, "disc", 0x504C46, 0xCAAD8D, "Twill")
```

- `set_finish` の最初の引数は正確な材質名。生成済みの材質を上書きすると例外になる。`roughness` と `metallic` は0〜1。既定値を変えると同じ材質名の全パーツに効く。`grain` は Oak/Twill のローカル軸、`wear` は頂点色に焼き込む足元からのグラデーション。個別の短い腰板に限定し、大きな壁で汚れを引き伸ばさない。
- [コンビニ](fronts/family.py)の `fridge` と `snack_aisle` は店舗別の陳列関数 `fill` に商品と札の配置を任せる。`chilled` からは列、段、上面高さ、陳列の基準点、`gondola` からは左右の各面の列、段、基準点を渡す。`fill` を省くと空棚になる。品切れの位置で `fill` を終了しても、残りの棚・枠・ガラス・側板を作り切る。ラベルはその店舗の印刷シートに用意する。
- [飲食店](fronts/food.py)・[ドーナツ店](fronts/donut.py)・[サンドイッチ店](fronts/sandwich.py)は同じ `stool` に別々の断面を渡す。任意の脚・座面も `(床からの高さ, 半径と立ち上がりの列, 分割数)` の組で定義できる。価格表や看板、厨房の使い方まで一律にしない。

## 配布前の確認

1. 各制作手順で元の図面と生成スクリプトをそろえる。近景の `.blend` とGLB、正面・近景の確認レンダーを同じ入力から生成。`quick` は形状の試作専用。接触影を含めた書き出しとゲーム内検証を行う。
2. `GLTFPACK` に gltfpack 0.23.0 の実行ファイルを指定し、`python3 workbench/pack.py 入力.glb 出力.glb`。既定でインスタンス化、少数の繰り返しをまとめるときだけ計測して `--merge`。ヘッダー、メッシュ、圧縮方式、材質名、粗さ・金属度、テクスチャ・UV・頂点色の保持を検査後に出力を置換する。真っ白な頂点色の省略は許す。
3. 街路は `plates` で各面の幅・高さに合わせてLODをレンダー。`python3 workbench/fronts/atlas.py --output .dev/atlas.webp` で余白と重なりを検査できる。`.dev` を事前に作成する。既定の出力先は配信用ファイル。
4. [画像検査](../docs/development.md#画像の比較)の `diff` で同じ条件のレンダーを並べる。`matrix` で実際のゲームの近景・遠景を点検し、通常・軽量の描画量、斜めの重なり、実景との違いも別に記録する。

## 配布モデルの再現性

印刷素材と文字の輪郭を[街路](fronts/README.md)・[比較3店](atelier/README.md)の手順で先に用意する。新しい作業環境では最初の2行で両方の印刷素材を生成する。街路の `tower` はセリフ体を `type-tower.json` に出力する。共通の `type.json` も必要なため、両ファイルを残す。

```sh
python3 workbench/atelier/artwork.py
python3 workbench/fronts/printwork.py
python3 tools/dev run cabinets -- blender -b --factory-startup --disable-autoexec -t 2 --python-exit-code 1 --python workbench/atelier/check_finish.py -- family fronts packed
python3 tools/dev run rebuild -- python3 workbench/verify.py
```

`cabinets` では家具の空棚・段間隔を調べ、木材の摩耗・接触影・面取りと金属度の上書きも試す。`packed` を付けると、[Three.jsで圧縮前後を読み戻し](atelier/verify-finish.mjs)、頂点順の循環とUV変換を考慮して全三角形を1対1で照合する。面の欠落や表裏の反転も検出する。許容する距離は位置0.1mm、UV 0.0001、RGB 1/255。個別の全店舗には下記の配布物一致検査を使う。

[再生成検査](verify.py)は各棟の入力を一時ディレクトリに複製し、接触影を含む通常書き出しと圧縮を行う。編集原本、制作中の出力、配信ファイルに上書きしない。既定は街路32棟と比較3店。対象を指定する場合は末尾に `family cafe` などのキーを並べる。別の基準フォルダには `--models` を使う。OWNDAYSは[専用手順](owndays/README.md)を継続する。

同一環境で圧縮後のバイトが違えば確認対象。形状変更が目的のときも自動で基準を更新しない。意図した差かを実景・旧版・現在の画面で調べ、再生成後の配布モデルとも照合する。Blenderが未使用のDracoライブラリについてエラーを出す場合、配布GLBと全件一致したときか、試験片でMeshopt圧縮後のPBR・頂点色・UVと什器の検査に合格したときだけ `run` はこの行を警告に分類する。
