# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.10　楽器・理容・生花・調剤・古書・器・カメラの8店](https://wonder-of-the-ikebukuro.vercel.app/?spot=guitar&sky=day&season=autumn&at=12%3A04)**。フェーズ2。駅前・西口公園から[西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)まで。弦楽器の吊り具からカメラの値札まで、手に取れる寸法で陳列。店ごとに作業台と通れる幅を確保した。[同じ位置で新旧を比較](design/views/1.6.10.html) ・ [新旧を見比べる PDF](docs/guides/v1.6.10.pdf)
- 次は **v1.6.11 駅前とエソラ**。既存店と[駅から五差路までの大通り](docs/roadmap/stores.md#avenue)を仕上げてから西口大通りの延伸・横丁へ。歩行範囲の拡張時は必ず[間を結ぶ歩道と車道](docs/roadmap/west.md#links)も制作する。

## 制作と検証

- [通常版カフェの制作基準](design/retail.md#counter-standard)を全店に適用。位置・隣接・用途、歩いて横から見たときの厚みと、店員や客が実際に使える設備・陳列・通路を確認。[Blenderで店全体を制作](workbench/README.md)し、Three.jsで時刻・天候・動作・通行・描画負荷を管理。資料の確度、入店範囲、画質を別々に記録する。
- [今回の検証・独立レビュー](design/reviews/v1.6.10.md)と[新旧比較の手順](docs/testing.md#shop-pass)を参照。楽器と壁の吊り具、理容椅子、花器と作業台、薬のトレー、本棚、器の内外、カメラの段差と値札を点検した。[開発手順](docs/development.md)で対象を抽出し、CodexとClaude Codeは互いの判定を伏せて独立にレビュー。

## 次の作業・保留

- [店舗別の順序と完了条件](docs/roadmap/stores.md)に沿い、駅前とエソラを[写真と照合](design/sources.md)。東武の窓・JR旅行窓口・駅カフェを別途照合。エソラは公園側の豆乳と甘味、南面のボトル、衣料、館入口と駐車場を分け、通路を確保。 各版の `npm run survey` と `node tools/store-plan.mjs` で台帳82区画・地点と店巡り53か所・159視点の担当漏れを確認。
- 8店の店名・内装は創作。同業店の写真に基づき道具の使い方を合わせた。スマホ実機の複数店連続歩行、再読込時の発熱・メモリは通し点検に残す。自動巡回は別作業。
