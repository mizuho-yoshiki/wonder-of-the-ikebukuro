# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.11　東武・JR・エソラと駅前から大通りへの横断](https://wonder-of-the-ikebukuro.vercel.app/?retail=tobuwest&sky=day&season=autumn&at=12%3A04)**。フェーズ2。駅前・西口公園から[西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)まで。東武の窓、旅行相談、駅カフェ、エソラの飲食・衣料・駐車場を整え、8・9番出口と横断を接続。[同じ位置で新旧を比較](design/views/1.6.11.html) ・ [新旧を見比べる PDF](docs/guides/v1.6.11.pdf)
- 次は **v1.6.12 駅北と周辺の街路**。既存店と[駅から五差路までの大通り](docs/roadmap/stores.md#avenue)を仕上げてから西口大通りの延伸・横丁へ。歩行範囲の拡張時は必ず[間を結ぶ歩道と車道](docs/roadmap/west.md#links)も制作する。

## 制作と検証

- [通常版カフェの制作基準](design/retail.md#counter-standard)を全店に適用。位置・隣接・用途、歩いて横から見たときの厚みと、店員や客が実際に使える設備・陳列・通路を確認。[Blenderで店全体を制作](workbench/README.md)し、Three.jsで時刻・天候・動作・通行・描画負荷を管理。資料の確度、入店範囲、画質を別々に記録する。
- [今回の検証・独立レビュー](design/reviews/v1.6.11.md)と[新旧比較の手順](docs/testing.md#shop-pass)を参照。窓越しの陳列と作業幅、地下への下り段、歩行者信号と対向車の離隔を点検した。[開発手順](docs/development.md)で対象を抽出し、CodexとClaude Codeは互いの判定を伏せて独立にレビュー。

## 次の作業・保留

- [店舗別の順序と完了条件](docs/roadmap/stores.md)に沿い、駅北と周辺の街路を[写真と照合](design/sources.md)。ミスタードーナツ、焼肉、サブウェイ、ストレッチ、印刷、弁当、中古ソフト。ケース前の客、レジの背後、隣の閉じた区画まで横切って点検。 各版の `npm run survey` と `node tools/store-plan.mjs` で台帳82区画・地点と店巡り53か所・159視点の担当漏れを確認。
- 商品と価格、各窓の取扱いは推定。地下の先はフェーズ3。スマホ実機の複数店連続歩行、再読込時の発熱・メモリは通し点検に残す。自動巡回は別作業。
