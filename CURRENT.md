# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.14　五差路の北側と駅へ戻る歩道](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro&sky=day&season=autumn&at=12%3A04&here=23.21895%2C-119.06153%2C-1.2985%2C0.03831%2C59)**。フェーズ2。駅前・西口公園から[西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)まで。五差路の飲食店と薬局、銀行、石材店、携帯店、ホテル、91番と降車場を再制作。[同じ位置で新旧を比較](design/views/1.6.14.html) ・ [新旧を見比べる PDF](docs/guides/v1.6.14.pdf)
- 次は **v1.6.15 店巡りに出ない面と境界**。既存店と[駅から五差路までの大通り](docs/roadmap/stores.md#avenue)を仕上げてから西口大通りの延伸・横丁へ。歩行範囲の拡張時は必ず[間を結ぶ歩道と車道](docs/roadmap/west.md#links)も制作する。

## 制作と検証

- [通常版カフェの制作基準](design/retail.md#counter-standard)を全店に適用。位置・隣接・用途、歩いて横から見たときの厚みと、店員や客が実際に使える設備・陳列・通路を確認。[Blenderで店全体を制作](workbench/README.md)し、Three.jsで時刻・天候・動作・通行・描画負荷を管理。資料の確度、入店範囲、画質を別々に記録する。
- [今回の検証・独立レビュー](design/reviews/v1.6.14.md)と[新旧比較の手順](docs/testing.md#shop-pass)を参照。五差路から駅へ北側を歩き、看板と階段、棚と通路、到着・出発の区別を点検。[開発手順](docs/development.md)で対象を抽出し、CodexとClaude Codeは互いの判定を伏せて独立にレビュー。

## 次の作業・保留

- [店舗別の順序と完了条件](docs/roadmap/stores.md)に沿い、店巡りに出ない面と境界を[写真と照合](design/sources.md)。藤久ビルの空室やシャッター、夜間通用口、設備、車寄せ、境界側の店先。手の届く位置の金具と段差、閉じた面の奥行きも確認。背後が不明なら用途を断定しない。 各版の `npm run survey` と `node tools/store-plan.mjs` で台帳84区画・地点と店巡り53か所・159視点の担当漏れを確認。
- 休館のホテルは過去写真の外観と掲示。備品と商品、バス停の細部は推定。スマホ実機の複数店連続歩行、再読込時の発熱・メモリは通し点検に残す。自動巡回は別作業。
