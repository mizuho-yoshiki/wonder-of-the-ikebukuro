# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.8　ラーメン店から町中華、立ち飲みまで9店](https://wonder-of-the-ikebukuro.vercel.app/?retail=ramen&sky=day&season=autumn&at=12%3A04)**。フェーズ2。駅前・西口公園から[西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)まで。麺の湯切り、餃子の焼き場、カレーの見本と串の返し方を店ごとに作り分け、作業台の裏を通れるようにした。[同じ位置で新旧を比較](design/views/1.6.8.html) ・ [新旧を見比べる PDF](docs/guides/v1.6.8.pdf)
- 次は **v1.6.9 喫茶・食品・持ち帰り**。既存店と[駅から五差路までの大通り](docs/roadmap/stores.md#avenue)を仕上げてから西口大通りの延伸・横丁へ。歩行範囲の拡張時は必ず[間を結ぶ歩道と車道](docs/roadmap/west.md#links)も制作する。

## 制作と検証

- [通常版カフェの制作基準](design/retail.md#counter-standard)を全店に適用。位置・隣接・用途、歩いて横から見たときの厚みと、店員や客が実際に使える設備・陳列・通路を確認。[Blenderで店全体を制作](workbench/README.md)し、Three.jsで時刻・天候・動作・通行・描画負荷を管理。資料の確度、入店範囲、画質を別々に記録する。
- [今回の検証・独立レビュー](design/reviews/v1.6.8.md)と[新旧比較の手順](docs/testing.md#shop-pass)を参照。券売機の受皿、湯気とガラス、厨房を横切る通路、店ごとの見通しを確認した。[開発手順](docs/development.md)で対象を抽出し、CodexとClaude Codeは互いの判定を伏せて独立にレビュー。

## 次の作業・保留

- [店舗別の順序と完了条件](docs/roadmap/stores.md)に沿い、喫茶・食品・持ち帰りを[写真と照合](design/sources.md)。珈琲 栞、銀の椅子、小麦と月、ミモザ、こめ屋、藤屋酒店、青果店。パンや菓子の厚み、トングとトレイ、瓶の底、箱の積み方と包装場所。 各版の `npm run survey` と `node tools/store-plan.mjs` で台帳82区画・地点と店巡り53か所・159視点の担当漏れを確認。
- 9店は池袋の同業店を参照した創作。店内の自由歩行や料理の注文には対応していない。スマホ実機の複数店連続歩行、再読込時の発熱・メモリは通し点検に残す。自動巡回は別作業。
