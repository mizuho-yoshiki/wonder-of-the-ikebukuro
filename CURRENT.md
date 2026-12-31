# 現在の引き継ぎ

## 公開・開発状態

- フェーズ2の公開版は **[v1.6.16　西口の通し点検](https://wonder-of-the-ikebukuro.vercel.app/?retail=spice&sky=day&season=autumn&at=12%3A04)**。池袋駅西口、西口公園、東京芸術劇場から五差路まで。新しい街区はまだ開けていない。駅北の2店で看板と入口を一緒に見られるようにし、店巡りの視点名と、閉店後に保存した駅前2店の再開位置を修正。[一周するガイド](docs/guides/v1.6.16.pdf) ・ [新旧の入口](design/views/1.6.16.html)
- 次版の番号・制作範囲は未確定。今は実機での折り返し、再読込と試遊指摘を確認する段階。[西口大通りと横丁、その次の候補](docs/roadmap/west-preflight.md)は道路の共有辺と資料を調査した。次の延伸でも[間をつなぐ歩道・車道](docs/roadmap/west.md#links)まで対象とする。

## 制作と検証

- [通常版カフェの制作基準](design/retail.md#counter-standard)を適用。[Blenderで店全体を制作](workbench/README.md)し、Three.jsで営業時間・環境・通行・負荷を管理。地理と実景を優先し、資料確度・入店範囲・画質を別に評価する。歴史的な店巡りIDは残し、現在の名称は台帳と実景で判断する。
- [点検・検査と独立審査](design/reviews/v1.6.16.md) ・ [台帳91区画・地点と店巡り53か所・159視点](docs/roadmap/stores.md) ・ [既存店を見比べる](docs/guides/v1.6.15-walk.pdf) ・ [撮影手順](docs/testing.md#shop-pass)。PCとスマホ幅の通常・軽量、四季、昼夕夜雨、閉店を維持。実機の熱や引っかかりは自動検査とは別に確認する。
- [並列制作](docs/parallel.md)を試行。[編集担当](docs/parallel-board.md)を確定し、共通仕様・地理・版と統合はメインが担う。重い処理は同じGitで1件ずつ。制作外のCodexとClaude Codeが独立に審査。

## 次の作業・保留

- 実機での連続歩行を確認後に延伸の街区を確定。既存店の見えない奥や境界の用途、代表営業時間に推定あり。保存した[花屋](workbench/bays/README.md#bouquet)は適地待ち。日次巡回はサイド側で実行。
