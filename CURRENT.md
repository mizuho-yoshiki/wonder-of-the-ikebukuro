# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.13　五差路の店先とアゼリア通り南側](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro&sky=day&season=autumn&at=12%3A04&here=12.16496%2C-102.36587%2C-2.00066%2C0.10348%2C56)**。フェーズ2。駅前・西口公園から[西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)まで。駅側のビックカメラとスーツ店を追加し、五差路の売り場とバス1〜3番の歩道を再制作。[同じ位置で新旧を比較](design/views/1.6.13.html) ・ [新旧を見比べる PDF](docs/guides/v1.6.13.pdf)
- 次は **v1.6.14 五差路の対岸と角**。既存店と[駅から五差路までの大通り](docs/roadmap/stores.md#avenue)を仕上げてから西口大通りの延伸・横丁へ。歩行範囲の拡張時は必ず[間を結ぶ歩道と車道](docs/roadmap/west.md#links)も制作する。

## 制作と検証

- [通常版カフェの制作基準](design/retail.md#counter-standard)を全店に適用。位置・隣接・用途、歩いて横から見たときの厚みと、店員や客が実際に使える設備・陳列・通路を確認。[Blenderで店全体を制作](workbench/README.md)し、Three.jsで時刻・天候・動作・通行・描画負荷を管理。資料の確度、入店範囲、画質を別々に記録する。
- [今回の検証・独立レビュー](design/reviews/v1.6.13.md)と[新旧比較の手順](docs/testing.md#shop-pass)を参照。大通りの両端を往復し、広い間口の明暗、接客する側から見た商品棚、乗降部の切れ目を確認。[開発手順](docs/development.md)で対象を抽出し、CodexとClaude Codeは互いの判定を伏せて独立にレビュー。

## 次の作業・保留

- [店舗別の順序と完了条件](docs/roadmap/stores.md)に沿い、五差路の対岸と角を[写真と照合](design/sources.md)。セイムスと地下飲食店、エクセルシオール・新時代・センタービーフ、銀行、auと別館、石材店、ホテル。商品棚・相談席・曲面の映り込みまで確認。 各版の `npm run survey` と `node tools/store-plan.mjs` で台帳84区画・地点と店巡り53か所・159視点の担当漏れを確認。
- バス1〜3番の柱・背板の寸法、売り場の奥と商品配置は推定。スマホ実機の複数店連続歩行、再読込時の発熱・メモリは通し点検に残す。自動巡回は別作業。
