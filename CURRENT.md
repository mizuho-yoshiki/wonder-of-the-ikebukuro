# 現在の引き継ぎ

## 公開・開発状態

- フェーズ2の公開版は **[v1.6.16.1　スマホでの散策と中断後の復帰](https://wonder-of-the-ikebukuro.vercel.app/?spot=1&sky=night&season=winter&at=19%3A44)**。西口公園・東京芸術劇場から駅・五差路まで。地図とモデルを維持。タッチ端末・小画面・軽量起動では遠方の静的看板だけを縮小し、店舗の木目と布の画像は全画質で共有。[ガイド](docs/guides/v1.6.16.1.pdf) ・ [新旧比較](design/views/1.6.16.1.html)
- 次の版・延伸範囲は未確定。まずiPhoneのSafariで公園発、マクドナルドからかつやの角を曲がる散策を再点検。[西口大通りと横丁、その次の候補](docs/roadmap/west-preflight.md)では[間をつなぐ歩道・車道](docs/roadmap/west.md#links)まで対象とする。

## 制作と検証

- [メモリと再開の検査](docs/testing.md#mobile-stability)を拡張にも使用。WebKitの通常画質・約238mの画像割当推定ピークは485.1→403.5MiB。実機の総メモリと再読込の原因は未確定。通常散策は同じタブに位置・天候などを最大5分間保存。メニュー「描画と散策の再開」で起動理由の手掛かりを確認する。
- [通常版カフェの制作基準](design/retail.md#counter-standard)を適用。[Blenderで店全体を制作](workbench/README.md)し、Three.jsで営業時間・環境・通行・負荷を管理。地理と実景を優先し、資料確度・入店範囲・画質を別に評価する。歴史的な店巡りIDは残し、現在の名称は台帳と実景で判断する。
- [点検・検査と独立審査](design/reviews/v1.6.16.1.md) ・ [台帳91区画・地点と店巡り53か所・159視点](docs/roadmap/stores.md) ・ [既存店を見比べる](docs/guides/v1.6.15-walk.pdf) ・ [撮影手順](docs/testing.md#shop-pass)。PCとスマホ幅の通常・軽量、四季、昼夕夜雨、閉店を維持。実機の熱や引っかかりは自動検査とは別に確認する。
- [並列制作](docs/parallel.md)を試行。[編集担当](docs/parallel-board.md)を確定し、共通仕様・地理・版と統合はメインが担う。重い処理は同じGitで1件ずつ。制作外のCodexとClaude Codeが独立に審査。

## 次の作業・保留

- 実機での連続歩行を確認後に延伸の街区を確定。既存店の見えない奥や境界の用途、代表営業時間に推定あり。保存した[花屋](workbench/bays/README.md#bouquet)は適地待ち。日次巡回はサイド側で実行。
