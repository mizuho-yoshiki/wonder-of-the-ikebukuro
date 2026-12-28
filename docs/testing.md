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
- `npm run test:fronts` で23棟のうち店巡りに含めた9地点を両画質で検査。`npm run test:sight` はファミリーマートの3視点で遮蔽の有無を同じ時刻・フレームに固定し、色の全バイト、描画回数、三角形数、雨天での解除をPC・スマホ幅で比較します。
- `python3 tools/dev matrix pass --plan workbench/fronts/pass.json --before .dev/before --after dist --compact` で[全条件の画像比較](development.md#画像の比較)。旧版の配布物を先に保存し、比較中は入力に使うビルドと撮影処理を固定します。`PREVIOUS=.dev/before npm run measure:fronts` の計測はほかの描画処理と重ねません。
- ビルド後の `npm run test:clock` は冬の17時34分に東武アネックス前から街時計を見て、針が動いた後も時計の柱・花壇・低木の色が保たれるか、PC幅とスマホ幅で検査します。
- 3店の新旧比較はビルド後に `npm run test:atelier`。画角の保持、タッチ、戸口、旧版への復帰と再読込、遠近の切り替えを確認します。`npm run measure:atelier` で同じ画角の描画時間と形状容量を記録します。[撮影と測定の手順](../workbench/atelier/README.md)
- 西口の街路は `npm run test:fronts` で取得失敗時の復旧、見え方、閉店後の変化と解放を確認します。`npm run measure:fronts` で同じ画角での描画量を比較できます。[制作・検証の手順](../workbench/fronts/README.md)
- ビルド後の `npm run test:retail` で、通常・軽量の39か所117視点、公園から路地の往復、距離の切り替え、天候、閉店時の移動、縦横の回転を検査します。OUT で画面の保存先を指定できます。
- ビルド後の `npm run test:optician` で店舗の読込・再訪・復旧と旧版の切り替えを実描画で検査します。負荷の比較は `npm run measure:optician` で再現できます。[制作データと測定方法](../workbench/owndays/README.md)を参照してください。
- ビルド後の `npm run test:districts` で公園の境界3往復、雨天の7地点7周、街区の解放、反射、画面回転と計測パネルを検査します。描画を省いた検査です。
- `RESULTS=/tmp/west.json npm run measure` で4地点の春の昼・雨夜を2種類の画面で実際に描画します。`BASE` で別のビルドを指定できます。[比較条件と読み方](../design/performance.md)を参照してください。
- `npm run survey` で [照合マップ](../design/output/survey.html) と [写真5の計算表](../design/output/photo5.md) を再生成します。変更時は元データと生成結果を同じコミットで更新します。
