# ローカルの検査コマンド

[開発案内](../README.md#開発と検証) ・ [必要な資料と結果を抽出する](development.md) ・ [配信と復旧](deployment.md)

## 開発と検証

Node.js 24 と npm を使います。地理データと資料写真を同梱しており、通常の起動時に再取得する必要はありません。

- npm ci で依存を復元し、npm run dev で開発用サーバーを起動します。
- npm run deploy:check でテスト、型検査、本番ビルド、配布ファイルの検査を行います。外部への配信はありません。
- npm run preview でビルドした dist を配信します。直接ファイルを開くと地図の読み込みが制限されるため HTTP で開きます。
- ビルド後の `npm run test:startup` で WebGL 無効時の案内、取得の遅延、手動再試行、描画器の初期化、軽量起動、通信・データ異常を検査します。成功時には WebGL 2 の実描画ができる Chromium が必要です。
- ビルド後の npm run test:browser で Chromium による PC とスマホの操作・遷移を検査します。CHROME 環境変数で実行ファイルを指定できます。既定では描画命令を省略します。npm run test:browser -- --render で描画結果も保存できます。OUT で出力先を指定できます。
- ビルド後の `node workbench/shopkit/compare.mjs seven crate mini` で同じ位置・視線のゲーム画面と描画量を保存。詳細は[陳列部品と撮影方法](../workbench/shopkit/README.md)を参照してください。
- `npm run test:fronts` はPC通常・スマホ幅軽量で、52棟のうち33棟を36地点から確認。各位置で読み込む棟と残す棟を台帳の距離・向きから別計算し、実際に取得した棟の名前、通信失敗後の再試行、離れた後の解放を照合します。`npm run test:sight` はファミリーマート3視点とセンタービル2視点の遮蔽前後を同じフレームで比較します。雨では窓や軒下を路面に映したときの色の違いも調べます。
- `OUT=.dev/journey npm run test:junction` で公園前・五差路・二又の[16経路](../design/walks.mjs)と[大通りの横断2本](../src/avenuePlan.ts)をPC幅・スマホ幅、夏の昼・秋の雨夜で往復します。建物・柵・樹木を配置したゲーム内で、線分の両端と8cm以下の間隔で通行可否を確認し、信号20本の両端と各経路で横断を待つ順番も照合します。`OUT` 指定時は画像と計測値を確認できます。
- 五差路〜二又は[31地点の撮影位置](../tests/fixtures/kaname.json)をPC・縦画面それぞれに固定し、四季×昼夕夜雨×通常・軽量で各版1,984枚。[保存先](storage.md)に旧版と新版のビルドを用意し、同じ地点をまとめて撮る場合は以下を使います。旧版だけが散策範囲外となる地点と、新版で実際に歩けない地点を分けて確認します。

```sh
export POSES=tests/fixtures/kaname.json
views=$(node -p "Object.keys(require('./'+process.env.POSES)).join(' ')")
for tag in old new; do
  BASE="$(python3 tools/dev storage path v1617-$tag)" python3 tools/dev heavy "capture-$tag" -- python3 tools/dev storage capture --fast "v1617-shots-$tag" $views
done
python3 tools/dev/block_diff.py "$(python3 tools/dev storage path v1617-shots-old)" "$(python3 tools/dev storage path v1617-shots-new)" .dev/compare1617.json $views
unset POSES
```

- `python3 tools/dev matrix survey160 --plan workbench/fronts/junction.json --before .dev/build158 --after dist --compact` で旧範囲外も含む31視点を照合します。比較用にv1.5.8のビルド一式を先に保存します。旧版で歩けない地点は風景を撮影できても撮影位置の可否を別に記録します。
- `python3 tools/dev matrix windows160 --plan workbench/fronts/windows.json --before .dev/build158 --after dist --compact` で最終の店巡り10視点と比較用の店内4視点を撮影します。主検査と重なる4視点で撮影条件と画素を確かめます。`wine` と `galley` は主検査が調整前の固定画角、こちらが新しい店巡りの画角です。どちらも一組の新旧でカメラを固定します。
- `python3 tools/dev matrix pass --plan workbench/fronts/pass.json --before .dev/before --after dist --compact` で[全条件の画像比較](development.md#画像の比較)。旧版の配布物を先に保存し、比較中は入力に使うビルドと撮影処理を固定します。`PREVIOUS=.dev/before npm run measure:fronts` の計測はほかの描画処理と重ねません。
- ビルド後の `npm run test:clock` は冬の17時34分に東武アネックス前から街時計を見て、針が動いた後も時計の柱・花壇・低木の色が保たれるか、PC幅とスマホ幅で検査します。
- 3店の新旧比較はビルド後に `npm run test:atelier`。画角の保持、タッチ、戸口、旧版への復帰と再読込、遠近の切り替えを確認します。`npm run measure:atelier` で同じ画角の描画時間と形状容量を記録します。[撮影と測定の手順](../workbench/atelier/README.md)
- 西口の街路は `npm run test:fronts` で取得失敗時の復旧、見え方、閉店後の変化と解放を確認します。`npm run measure:fronts` で同じ画角での描画量を比較できます。[制作・検証の手順](../workbench/fronts/README.md)
- ビルド後の `npm run test:retail` はPCとスマホ幅を通常画質で、`npm run test:retail -- --mobile --lite` はスマホ幅を軽量画質で検査します。各68か所204視点、公園から路地の往復、距離の切り替え、天候、閉店時の移動、縦横の回転が対象です。OUT で画面の保存先を指定できます。
- [店巡りの撮影](../tests/retail-tour.mjs)は端末区分と実際の描画サイズを別に照合します。初回の描画量を記録し、読み込み範囲の建物では再試行を含めてモデルの到着を待ちます。近景では奥行きと材質の切り替え、OWNDAYSの３視点では旧外壁に上階だけが残ったことを確認して撮影します。[通信失敗の再現例](../design/views/1.6.15-retry.jpg)
- `OUT=.dev/tour npm run test:retail -- --pc` で路地の衝突形状も保存します。`LANE_BOUNDS=.dev/tour/lane.json node --test --test-isolation=none tests/rain-stops.test.mjs` で実際の形状を読み、PC・スマホ、立ち位置24か所、時間刻み6通り、雨が続く場合と途中で晴れてまた降る場合の計576条件で、すれ違い・滞留・雨宿り・行き先の維持を検査します。
- ビルド後の `npm run test:optician` で店舗の読込・再訪・復旧と旧版の切り替えを実描画で検査します。負荷の比較は `npm run measure:optician` で再現できます。[制作データと測定方法](../workbench/owndays/README.md)を参照してください。
- ビルド後の `npm run test:districts` で公園の境界3往復、雨天の7地点7周、街区の解放、反射、画面回転と計測パネルを検査します。描画を省いた検査です。
- `RESULTS=/tmp/west.json npm run measure` で4地点の春の昼・雨夜を2種類の画面で実際に描画します。`BASE` で別のビルドを指定できます。[比較条件と読み方](../design/performance.md)を参照してください。
- `npm run survey` で [照合マップ](../design/output/survey.html) と [写真5の計算表](../design/output/photo5.md) を再生成します。変更時は元データと生成結果を同じコミットで更新します。

## 西口公園の比較散策

Node.js 24 と Chromium を使う。`npm run build` 後、記録を残す場合はコマンドごとに空の `OUT` ディレクトリを指定する。描画を止めて進める回帰検査と、表示間隔の測定を分ける。

| コマンド | 対象 |
| --- | --- |
| `npm run test:immersion` | 4条件×昼・雨・夕・夜の16往復。カメラ、来店と扉の履歴、受け渡し、描画量、必要なファイル。末尾に `-- rain` 等を付けて個別実行 |
| `npm run test:trial-controls` | 試遊、記録と再読込、音声の開始保留、選択、画面停止、再開、軽量、閉店、必須ファイルの失敗。`-- blind free switch night murmur atlas reflection` から対象を選べる |
| `npm run test:trial-environment` | 開閉店・噴水・残水・雨天の反射、南側の遠近切替、駅と3往復後の資源。PCのみは `-- --pc`、縦のみは `-- --phone` |
| `npm run test:trial-listen` | 来店場面を含む昼と雨の8往復。実際のゲームの自動歩行を60分の1秒ずつ進め、AとCのステレオ出力、A/B間・C/D間の発音時刻・位置・扉を比較する。`OUT` の指定時に限り、比較ガイドの元音源になるWAVと音量・出来事の時刻を保存する |
| `npm run measure:audio -- 206` | 48 kHzオフライン音響。開度・方向・足音・カップ・声と、人を除いた1往復の音量。第二系列は `713` |
| `python3 tools/dev matrix cafe-light --before dist --after dist --before-mode trial-A --after-mode trial-B --seasons autumn winter spring summer` | カフェ9視点の人物なし。4季×4天候時刻×縦横×2画質。中断時は同じビルドに `--resume` |

WebKitを使える環境では `npm run test:trial-controls -- --webkit blind` で同じ4回を検査できる。Playwright対応のWebKitを使い、必要なら `WEBKIT_EXECUTABLE_PATH` にその起動ファイルを指定する。端末や試験用仮想マシンのメモリを競合させないよう、他の3D検査とは時間を分ける。LinuxのWebKitはiPhone実機とは区別する。

### 実時間の歩行計測

`npm run measure:walk -- --headed` はビルド済みのページをローカル配信し、自動歩行と音を有効にして撮影せずに計測する。グラフィックス処理がソフトウェアの場合は `npm run measure:walk -- --smoke --lite` でDの短い初回・再訪と結果出力だけを検査できる。こちらは性能の比較に使わない。

- 1回の起動で同一環境・同一時刻を測る。`--phone` は同じPC上のタッチ・縦画面、`--lite` は軽量、`--rain`・`--dusk`・`--night` は時刻と天候の指定。縦画面のエミュレーションから実機のGPU負荷や発熱は推定しない。
- 同じブラウザ内で新しいコンテキストの初回、同じページを訪れ直す再訪を分け、Aを各5回、B〜Dを各3回測定。ローカルの配信・キャッシュ挙動はVercelと区別する。`OUT` 未指定なら `.dev/visits/` 以下に結果を保存。全自動測定は長時間かかる。
- [集計](../tools/dev/trial-cost.mjs)は[採否の目安](immersion/trial.md#先に決める採否の案)に沿って、差とばらつきが仮の上限をまたぐ組のみ各2回追加する。`within` は範囲内、`hold` は保留、`invalid` は比較条件の不一致、`incomplete` は試行不足。発熱、音切れ、満足度は別に判断する。
- スマホ実機では [計測ありの4回](https://wonder-of-the-ikebukuro.vercel.app/?trial=blind&measure=1) か各記号のリンクに `&measure=1` を付けて開く。「各回の計測」または設定の「この回の計測」でコピーする。GPUタイマー未対応やヒープ欠測は `null`。計測を有効にした回と通常の試遊を混ぜない。自由記述を外部に渡す前に内容を確認する。

<a id="cafe-pair"></a>

## 通常のカフェと旧版の比較

[通常版への採用](../design/reviews/v1.6.3.md) ・ [店内試作の判定](../design/reviews/v1.6.2.md) ・ [Blenderの再生成](../workbench/atelier/README.md#cafe-counter)。Node 24 と上記の本番ビルド、Chromium、Python の画像検査環境が必要。WebKit は Playwright の Linux 版または `WEBKIT_EXECUTABLE_PATH` で指定。PCの縦画面はスマホ実機の発熱や処理速度を保証しない。

```sh
node --test --test-isolation=none --test-name-pattern="café comparison" tests/study.test.mjs
node tools/store-plan.mjs
npm run test:cafe-street
OUTPUT=.dev/cafe-street SEASON=winter SKY=rain node tests/cafe-street.mjs --phone --lite terrace
OUTPUT=.dev/cafe-retry node tests/cafe-street.mjs --recovery serve
node tests/cafe-controls.mjs
node tests/cafe-controls.mjs --webkit --phone
OUTPUT=.dev/cafe-touch SKIES=day node tests/cafe-pair.mjs --phone --hud --people serve coldcase seats hatch coffee
```

- 形状検査では開口の幅方向5列×進行方向15点と、左右の固定枠の手前各9点の計93点で、改善版の圧縮済みの床と歩行面の差が14mm未満かを測る。入口中央から左右1.2m、半径18.20〜19.10mでは比較用の歩行面を縦横1cm刻みで走査し、隣との差が3mm未満であることを確認。引き戸は左右の移動域を一つの直方体で覆い、固定部材の三角形が入らないことを調べる。
- `cafe-street` は実際の散策先 `counter` または引数で指定した各視点から、人物あり・比較指定なしで起動。改善版だけを取得し、同一フレームで通常の街 → 採用した比較モデル → 旧版 → 通常の街と切り替える。最初と採用版と復帰後の画素・カフェ描画回数、旧版の取得数と二重表示の有無を確認。四季・PCとスマホ・両画質の16条件に昼夕夜雨と入口・店内・テラスを割り振る。全視点・全環境の組み合わせは下の `cafe-pair` で検査する。
- `--recovery` は営業中に実行する。通常の街でカフェのGLBだけ連続2回のHTTP 503を返し、組み込みの店内・入口の開閉・木の床と、5秒・10秒後の自動再試行、復旧後の表示を確認する。
- `cafe-controls` は取得失敗と再試行、歩いた位置・時刻とリンク、縦横切替、閉店時刻、駅を指定したURL、保存した自由視点、比較対象のない古いURL、従来の3店比較との往復を検査。店巡りと「夕方の17時34分から巡る」の両方から通常版へ戻り、次の店と共有リンクが通常の順路に従うことも確かめる。フレームの描画負荷は別に計測する。
- 保存地点の検査では、ケースの右へ一歩動いた `here` だけを使う場合と `atelier=finish` が残った場合で、同じ姿勢とカフェの取得先を確認する。`npm run test:trial-controls -- switch` では逆に、4条件の試遊に通常の位置と比較用の指定を重ねても、試験当時の店内と開始地点を使うことを確認する。
- 同じゲームの同じ位置で `current` と `counter` を切り替える。次は全13視点の検査。通常と軽量、PCとスマホ縦画面、四季、昼・夕・夜・雨で計832組。画像解析の前に対象GLBの描画、カメラと環境の一致、雨だけの反射パス、歩行可否を検査する。人物は停止させず、同条件を保つため撮影時のみ非表示。比較用に `BASE` で固定した本番ビルドのフォルダーも指定できる。

```sh
for season in spring summer autumn winter; do
  for flags in "" "--lite" "--phone" "--phone --lite"; do
    SEASON="$season" OUTPUT=.dev/cafe-pair node tests/cafe-pair.mjs $flags || exit 1
  done
done
python3 workbench/atelier/counter_audit.py .dev/cafe-pair --out .dev/cafe-check
```

`summary.json` の要確認画像は `pairs.json` から元画像をたどる。画面の差の大小と改善の有無は分け、人が使える配置と写真との対応は目で再確認する。途中検査の `--partial`、`SKIES=day` や視点IDで絞った撮影を全件扱いしない。ガイドは ImageMagick の `convert` を使い、全件の秋・通常画質から単体HTMLを、別撮りの昼の画像からリンク付きPDFを作る。画質や撮影サイズを混ぜない。

```sh
OUTPUT=.dev/cafe-pair node workbench/atelier/counter_guide.mjs
OUTPUT=.dev/cafe-print SKIES=day node tests/cafe-pair.mjs --print
OUTPUT=.dev/cafe-print node workbench/atelier/counter_guide.mjs --pdf
```

<a id="shop-pass"></a>
## 既存店と接続街路の新旧比較

原則、1版ごとに変更前と候補版の本番ビルドを別のディレクトリに保存する。歩ける位置、時刻・天気と種、季節、端末、解像度をそろえる。巡回台帳から追加した店も含める。ブラウザの通信はローカル配信物に限定。計測用コードは検証側で一時挿入する。

通常は[容量管理手順](storage.md)の `storage build` と `storage capture` で版別に保存する。以下は管理外の既存ディレクトリを使ってv1.6.4の店舗比較を再現する例。下の2つのディレクトリにそれぞれ `version.json` と `assets` を含むビルドを置く。

```sh
views="cosme medfront drug-6 drug-1 drug-2 drug-3 drug ramen brothbar tickets noodles indigo basket mimosa pastry cakes sakeya cellar amber"
BASE=.dev/before OUTPUT=.dev/a node tools/dev/block-pass.mjs $views
BASE=.dev/after OUTPUT=.dev/b node tools/dev/block-pass.mjs $views
python3 tools/dev/block_diff.py .dev/a .dev/b .dev/checks.json $views
node tools/dev/block-guide.mjs design/reviews/routes/1.6.4.json .dev/a .dev/b
```

- [撮影](../tools/dev/block-pass.mjs)は店巡り、比較散策の視点名、または `POSES` のJSONを使用。追加の地点はキーごとに `pose` と必要なら縦用の `portrait` を指定する。順に東、南、向き、仰角、縦画角。既定の目線は地域の路面から1.61m。`target` に描画されるグループ名を指定すれば、画角内の描画も検査できる。
- v1.6.15の[117視点](../design/reviews/data/v1.6.15.json)は、`otherCameras` の値全体を `POSES` 用JSONに書き出し、`views` のキーを記載順で渡す。そのうち12地点はゲームの既定カメラ。先頭83視点、`gokotower` から `islandseat` の29視点、`civictogate` からの5視点で３回に分けて起動する。どの順に建物を読み込むかでGPUに残る形状や画像の数が変わるため、新旧とも同じ区切りと順序で撮影する。両方とも比較時の視点定義と撮影ツールを使い、`BASE` でゲームのビルドを指定する。
- 実行環境は `CHROME` または `WEBKIT_EXECUTABLE_PATH` で切り替える。PC通常・軽量、スマホ相当通常・軽量、春夏秋冬、昼夕夜雨で1視点64条件。営業時間や人の確認を追加するときは別ディレクトリに `CLOCK=02:50 SKIES=night` や `PEOPLE=1` で撮影する。対象を絞る再検査用に `PROFILES=pc-normal,phone-lite SEASONS=autumn` も使用できる。
- [差分](../tools/dev/block_diff.py)は全条件の過不足、目線、天候、時刻、当たり、未読込、黒・白の異常、差が大きい領域を検査する。部分比較には `--partial` が必要。小さな黒や白の塊は明部・暗部の変化と区別できないので新旧画像で判定する。画像が同じでも、接地、前後関係や実在の裏付けは別途見る。描画回数には雨の反射を含む。GPU資源の個数は使用バイト数や実機FPSを意味しない。
- [五差路](../tests/street-approach.mjs)は `BASE=.dev/after OUTPUT=.dev/walk node tests/street-approach.mjs`。旧v1.6.3には `OLD=1` を追加する。IT towerと三井住友銀行を昼・雨の固定画角で検査。v1.6.15では接続街路の五光ビルと39ビルも同じ手順で検査。遠景と近景の切り替え途中（25・50・75％）に両端のどちらにもない色が混ざる不具合も調べます。IT towerの柱はPCで8本、スマホ幅で画面内の3本を各5点ずつ測定。保存する通常の街と、他の物が柱を隠さないよう検査時だけ対象を絞った描画の両方で確認します。奥行き差・材質差を分け、実際の表示管理で近づき、引き返し、停止する。撮影用の値をそのまま歩行時のフレーム間の差と解釈しない。
- [五差路〜二又の14棟](../tests/kaname-lod.mjs)は `BASE=dist OUTPUT=.dev/kaname-lod python3 tools/dev heavy kaname-lod -- node tests/kaname-lod.mjs`。実際の散策線から各棟の切替距離の4m手前を選び、視点・時刻・照明を固定して遠景・中間・立体を3枚ずつ描く。PC通常の夕方と縦軽量の昼で、RGB各成分の平均絶対差と、明るさの差が45/255を超える画素の割合を確認。ホテルの袖看板と地下鉄の看板、C1bの階段とエレベーター周り、立教通りの屋上は範囲を囲って別に判定。基準を超えたら3枚を同時に見て、壁の見込みや凹凸、遠くから見たときの欠落を調べる。画像の保存が不要なら `OUTPUT` を省く。画面内の差の検出が目的で、距離に応じた実際の読み込み・移動中の描画は別途往復で確かめる。
- 小町通りの上階は五光ビルの2面と39ビルの正面を各26×21点で測る。カメラを固定し、遠景と近景の平均の明るさ、RGB各色の平均差、各点の絶対差を区別。袖看板は正面から見通せる8基を各5×16点で追加確認。昼・雨に薄暮・夜を加える場合は `SKIES=day,rain,dusk,night`。昼と夜で店の電源が違うので、実景と照合するときは時刻も記録する。
- 小町通りの[看板の消灯検査](../tests/komachi-lights.mjs)は `BASE=.dev/after OUTPUT=.dev/lights node tests/komachi-lights.mjs`。夜の空の明るさを固定し、五光ビル正面の２列と、街路樹に隠れる柳寿司の側面を路地の両方向から確認。遠景、形状を切り替えた直後、近景で、消灯する看板と明るいままの看板をそれぞれ比べる。
- [散策資料](../tools/dev/block-guide.mjs)にはゲーム内の画像から代表地点だけを採用する。街を開くときは保存位置と案内名を別々に確認する。カードの4項目目に地点名か `{"retail":"店巡りのID"}` を指定し、同一地区のときだけファイルの `area` にまとめる。HTMLとPDFの試遊リンクは同じ順で同じ場所に着くことを確認する。
- ガイド生成時に[版ごとの試遊リンク](../design/reviews/routes/replay)を保存し、画像入りのHTMLと一緒にコミットする。[20地点の比較散策](../design/views/west-1.6.15.html)は[撮影ID・地点名・見出し](../design/reviews/routes/replay/west-1.6.15.json)を[73地点の撮影記録](../design/reviews/data/v1.6.15-tour.json)に対応させる。
- `node --test --test-isolation=none tests/guide-links.test.mjs` で試遊先の表示名・通行・時刻・端末別の画角を照合する。手元では掲載順、全リンク、比較散策の画像寸法も確認する。配信の予行では `design/views` が空の状態と、ディレクトリごとない状態を試す。どちらも試遊先の検査は行う。一部のガイドだけが残る場合は欠落として検出する。
- 原本と個別ログはローカルに保ち、公開は選定画像と測定要約に限る。独立審査には元写真の利用条件、人物・位置情報の扱いを確認してから資料を用意する。

## 西口の往復と閉店時の復元

[通し点検の結果と測定条件](../design/reviews/v1.6.16.md) ・ [並列作業の手順](parallel.md)。配布ビルドで次を順番に実行。Chromium は CHROME、WebKit は WEBKIT_EXECUTABLE_PATH で実行ファイルを指定できる。検査のフックはローカル応答だけに挿入する。

```sh
mkdir -p .dev/circuit/square
BASE=dist OUTPUT=.dev/circuit PROFILES=pc-normal,phone-normal SKIES=day python3 tools/dev heavy west-day -- node tests/west-circuit.mjs
BASE=dist OUTPUT=.dev/circuit PROFILES=pc-lite,phone-lite SKIES=rain python3 tools/dev heavy west-rain -- node tests/west-circuit.mjs
# 路面の舗装材と、顔・髪のテクスチャを使わない衣服の頂点色。上のWebKit指定を併用。
BASE=dist python3 tools/dev heavy paving -- node tests/kaname-render.mjs
BASE=dist SQUARE_DIR=.dev/circuit/square python3 tools/dev heavy station -- node tests/station-resume.mjs
```

同一ビルドでは重複撮影を避ける。比較版ごとに別の出力先を使う。OUTPUT を省くと往復画像は保存しない。SQUARE_DIR は任意で、既存のディレクトリに正方形の店先6枚を記録する。実機では同じ道を反対向きにも歩き、雨夜のエソラと角を曲がるときの負荷、再読込、発熱を確認する。

<a id="mobile-stability"></a>
## 街区を延ばす前のスマホ検査

[公園から小町通りの初回計測](../design/reviews/v1.6.16.1.md)を基準に、次の街区へ向かう接続街路でも往復と再訪を確認します。

- 静止看板の原稿は `streetSheet(draw)` に登録。draw は同じ絵を毎回新しい原寸 Canvas に描きます。単一マテリアルの固定メッシュに map として付け、最初の World.frame より前にシーンに配置します。縮小時に古い原寸の画素は解放されます。別の用途で canvas を再利用したり、テクスチャを複製したりしません。動く表示、法線、GLB、ライブ更新する画像、後から読み込む区画は別管理です。
- 画面幅の小さい端末、タッチ主体の端末、軽量起動では初回に使用場所ごとの外接範囲を収集します。初回は32m、接近時は26m未満で原寸、離れると38m以上で縦横を半分にします。v1.6.17から初回72m以上、離れると84m以上で縦横を1/4にします。60m未満で保持済みの半分の画像に戻し、急な移動で原寸の再生成に失敗してもこの画像で補います。距離は歩行者から原稿を使う最も近い面までの水平距離です。試験では文字の線の欠落、上下階のちらつき、急な視点移動と往復時の再読込を確認します。
- 店舗GLBは既存の配信工程を通し、共通の木目と布は同じURLで再利用します。店ごとのUVと看板は個別です。最後の利用者まで画像を保ち、移動・中止・読込失敗・再訪も試します。共有するファイルを増やす場合は許可名、同時保持数と解放のテストも一緒に更新します。
- ビルド後に `python3 tools/dev heavy komachi -- node tests/mobile-route.mjs` を実行し、`LITE=1` でも繰り返します。PlaywrightのWebKitまたは `WEBKIT_EXECUTABLE_PATH` を使用。旧ビルドは `BASE`、保存先のJSONファイルは `OUTPUT` で指定できます。固定経路は58視点、推定ピーク420MiB未満、2周目の増分4MiB未満を回帰検査の目安とします。実機の限界値は別途確認します。対象を拡大するときは新経路と旧経路の両方を残し、単に上限を引き上げないでください。
- ガラスや開口から室内を見通せる沿道では、雨の日に窓の内側と屋外を分けて点検する。今回の14棟は[店舗の完成時の外形](../src/shops/frontSites.ts)を[路面マスク](../src/pavementWater.ts)に重ね、赤の254で店内の雨を切る。赤の255は庇、緑は点字ブロック。プレイヤーが歩ける範囲は別に検査する。[境界と細い入口の検査](../tests/kaname.test.mjs)でマスクの余白と2チャンネルを確認し、拡張時は走長の22ビット上限にも注意。
- `FORK=1` でも両画質で実行。五差路北側から二又の交番を回って南側へ戻る2周、約1.18km・59視点。再訪時の増分と上限を同じ基準で判定し、新12棟を2周とも読み込み・解放できたか確かめます。機器全体のメモリと区別するため、ここでは WebGL 2 の不変テクスチャの確保・解放だけを記録します。[新しい街路の実景・往復と四季の検査](../design/reviews/v1.6.17.md)を参照。
- 復帰は `python3 tools/dev heavy resume -- node tests/mobile-interrupt.mjs` を `MODE=context`、`MODE=interrupted`、`MODE=reload` で実行します。WebKitの実行パスがないときはChromiumを使います。`PC=1` でPC幅、`LITE=1` で軽量起動。GPUの喪失、最後の保存処理が実行されない場合の模擬、手動再読込を区別します。iPhoneのSafariでの発熱・強制終了は実機で確認します。
