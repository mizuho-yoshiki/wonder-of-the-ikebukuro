# Wonder of the Ikebukuro　池袋駅西口・西口公園・池袋二又交番前　v1.6.17

現代の池袋駅西口から西口公園、西口五差路を経て池袋二又交番前までを、記録写真と照らし合わせて歩く WebGL 2 用の散策版です。新作専用のプロジェクトとして動作します。前作のセーブデータやログイン情報は使用しません。

[ゲームを開く](https://wonder-of-the-ikebukuro.vercel.app/) ・ [開発ロードマップ](ROADMAP.md) ・ [店先を巡る](design/output/retail.md) ・ [v1.5.2.1　OWNDAYSの修正前後](design/reviews/v1.5.2.1.md)

左下の地点名で撮影地点を選び、「実景と比較」で写真との境界を動かせます。散歩では店先まで近づいて、昼と夜、雨の日の違いを確かめられます。

[遊び方・操作・再現範囲](docs/play.md) ・ [五差路に立つ](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro&sky=day&season=spring&at=12%3A20) ・ [タワーの軒下](https://wonder-of-the-ikebukuro.vercel.app/?retail=it-patio&sky=dusk&season=autumn&at=17%3A34) ・ [新旧比較と地図](docs/guides/v1.6.0.pdf) ・ [検証結果](design/reviews/v1.6.0.md)

**五差路から二又交番前へ**　[北の歩道を西へ](https://wonder-of-the-ikebukuro.vercel.app/?spot=azalea-west&sky=day&season=spring&at=13%3A00) ・ [要町通りと立教通りの分岐](https://wonder-of-the-ikebukuro.vercel.app/?spot=futamata&sky=day&season=summer&at=14%3A10) ・ [冬の立教通り入口](https://wonder-of-the-ikebukuro.vercel.app/?spot=rikkyo&sky=dusk&season=winter&at=17%3A18) ・ [写真の出典と制作範囲](design/references/kaname-west.md) ・ [散策ガイド](docs/guides/v1.6.17.pdf) ・ [新旧比較](design/views/1.6.17.html) ・ [検証記録](design/reviews/v1.6.17.md)

**スマホでの散策**　[夜の公園から小町通りへ](https://wonder-of-the-ikebukuro.vercel.app/?spot=1&sky=night&season=winter&at=19%3A44) ・ [画像メモリと新旧の店先](docs/guides/v1.6.16.1.pdf) ・ [安定性の検証](design/reviews/v1.6.16.1.md)

**西口の散策**　[駅北のマクドナルドから歩く](https://wonder-of-the-ikebukuro.vercel.app/?retail=spice&sky=day&season=autumn&at=12%3A04) ・ [西口を一周するガイド](docs/guides/v1.6.16.pdf) ・ [入口と看板を見比べる](design/views/1.6.16.html) ・ [通し点検と検証](design/reviews/v1.6.16.md)

**五差路の散策**　[大浦ビルの角と路地、藤久ビルと街区の境界](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro&sky=day&season=autumn&at=12%3A04&here=38.87759%2C-140.64272%2C2.60318%2C0.09478%2C56)　カレーの家と路地4棟、五光ビルと39ビルのかつや、大通りの共用階段・通用口、南北の境界に見える店舗を実景に合わせて改修。[かつやの横へ](https://wonder-of-the-ikebukuro.vercel.app/?spot=bouquet&sky=day&season=autumn&at=12%3A04) ・ [切替画像](design/views/1.6.15.html) ・ [新旧を見比べる PDF](docs/guides/v1.6.15.pdf) ・ [検証](design/reviews/v1.6.15.md)

**[グローバルリングカフェを歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&sky=day&season=autumn&at=12%3A04)**　試遊いただいた店内を通常の街に採用しました。量り売りやコーヒー器具を横から見て、受け取り口から窓際まで歩けます。[スマホ用ガイド PDF](docs/guides/v1.6.3.pdf) ・ [採用時の検査](design/reviews/v1.6.3.md) ・ [既存店の改修順](docs/roadmap/stores.md)

**カフェの店内を見比べる**　[旧版から歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&atelier=current&retail=serve&sky=day&season=autumn&at=12%3A04) ・ [通常版から歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&atelier=counter&retail=serve&sky=day&season=autumn&at=12%3A04)。左上で切り替えながら注文台から右に歩き、タップ、青い皿、受け取り口、窓際の客席をたどれます。「戻す」で選んだ視点へ、「終了」で通常の街に戻ります。[試作時の比較ガイド](docs/guides/v1.6.2.pdf)の「現行版」が今の「旧版」、「改善版」が「通常版」です。[写真との照合](design/reviews/v1.6.2.md)

**[西口公園の比較散策](https://wonder-of-the-ikebukuro.vercel.app/?trial=blind)**　水盤からカフェの窓際まで同じ道を4回歩きます。音を出せる環境で「自動で歩く」「音ありで開始」を選んでください。1回約1分20秒です。[遊び方と結果の見方](docs/immersion/play.md) ・ [検査と資料](design/reviews/v1.6.1.md)

## 3D 描画を開始できないとき

v1.2.24.1 から、通常画質で起動できない場合は軽量設定とブラウザの既定値を自動で試します。[最初から軽量設定で開く](https://wonder-of-the-ikebukuro.vercel.app/?lite=1)こともできます。地点リンクには `&lite=1` を追加してください。どちらも WebGL 2 が必要です。

- 一時的な失敗なら、画面の「軽量設定で再試行」で同じ場所から起動できます。
- Chrome で続く場合は、アドレスバーに `chrome://settings/system` と入力し、グラフィック アクセラレーションをオンにして Chrome を完全に再起動してください。すでにオンの場合も再起動をお試しください。
- 改善しない場合は `chrome://gpu` の「Graphics Feature Status」で WebGL 2 の状態を確認し、その行とゲーム画面の版・エラー表示だけをお知らせください。Chrome が描画を無効にしている場合、ゲームから有効化はできません。

[起動時の検査とレビュー](design/reviews/v1.2.24.1.md)

## 開発資料を探す

| 確認したいこと | 参照先 |
| --- | --- |
| バージョンごとの比較写真とテストコース | [ガイドと画像の一覧](docs/README.md) |
| 制作手順、担当、S〜Dの評価 | [実景制作の手順](design/workflow.md) |
| 誤差、照合結果、次に調べる場所 | [写真5の9点](design/output/photo5.md) ・ [実景照合マップ HTML](design/output/survey.html) |
| 地理データ、写真、利用条件 | [地物の座標](design/data.md) ・ [資料台帳](design/sources.md) ・ [西池袋の写真索引](docs/photo-index.csv) |
| 店舗モデル | [店舗の設計](design/shops.md) |
| 開発環境、テスト、本番配信 | [開発と検証](#開発と検証) ・ [Vercel連携](docs/deployment.md) |

GitHub は HTML を実行しません。照合マップはファイル画面の「Download raw file」で保存し、ブラウザで開いてください。スマホでは [散策ガイド PDF](docs/guides/v1.2.19.pdf) から各地点を直接開けます。

## 開発と検証

作業開始時は [AGENTS.md](AGENTS.md) → [CURRENT.md](CURRENT.md) → [ROADMAP.md](ROADMAP.md) の順に確認します。対象の資料・コードと検査結果は[開発手順](docs/development.md)から選びます。

Node.js 24 で `npm ci` のあと `npm run dev` で起動します。`npm run deploy:check` でテスト、型検査、本番ビルド、配布ファイルの検査を行います。ブラウザ検査や計測は[コマンド一覧](docs/testing.md)を参照してください。

## これまでの開発

[公開履歴](docs/roadmap/releases.md) ・ [版別の検証とレビュー](design/reviews/README.md) ・ [過去の点検](docs/roadmap/checks.md)

旧READMEの試遊リンクと詳しい変更内容は以下に保存しています。

[v1.6系](docs/history/v1.6.md) ・ [v1.5.0〜v1.5.8](docs/history/v1.5.md) ・ [v1.4.0](docs/history/v1.4.md) ・ [v1.3.0〜v1.3.2](docs/history/v1.3.md) ・ [v1.2.13〜v1.2.24](docs/history/v1.2-late.md) ・ [v1.2.0〜v1.2.12](docs/history/v1.2-early.md) ・ [v1.1.0〜v1.1.1](docs/history/v1.1.md)

## 本番の更新

[本番サイト](https://wonder-of-the-ikebukuro.vercel.app/) は Vercel の既存プロジェクトを使います。Git 連携の設定後は、`main` への push を契機に `npm run deploy:check` を実行し、合格した `dist/` だけを配信します。バージョン番号の更新だけではデプロイしません。

詳しくは [初回連携、動作確認、手動復旧](docs/deployment.md) を参照してください。認証情報、端末固有の接続設定、ビルド結果は追跡しません。
