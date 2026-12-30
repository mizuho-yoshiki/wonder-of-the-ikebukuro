# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.4　マツモトキヨシと五差路の遠近表示](https://wonder-of-the-ikebukuro.vercel.app/?retail=drug&sky=day&season=autumn&at=12%3A04)**。フェーズ2。駅前・西口公園から[西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)まで。マツモトキヨシの棚と容器を立体化。五差路の外壁の明暗差を抑え、巡回で採用された4店を修正。[同じ位置で新旧を比較](design/views/1.6.4.html) ・ [新旧を見比べる PDF](docs/guides/v1.6.4.pdf)
- 次は **v1.6.5 コンビニ**。既存店と[駅から五差路までの大通り](docs/roadmap/stores.md#avenue)を仕上げてから西口大通りの延伸・横丁へ。歩行範囲の拡張時は必ず[間を結ぶ歩道と車道](docs/roadmap/west.md#links)も制作する。

## 制作と検証

- [通常版カフェの制作基準](design/retail.md#counter-standard)を全店に適用。位置・隣接・用途、歩いて横から見たときの厚みと、店員や客が実際に使える設備・陳列・通路を確認。[Blenderで店全体を制作](workbench/README.md)し、Three.jsで時刻・天候・動作・通行・描画負荷を管理。資料の確度、入店範囲、画質を別々に記録する。
- [今回の検証・独立レビュー](design/reviews/v1.6.4.md)と[新旧比較の手順](docs/testing.md#shop-pass)を参照。薬局の階段と会計の動線、入店制限と五差路での往復を確認。店先から離れても窓や壁の色を保つようにした。[開発手順](docs/development.md)で対象を抽出し、CodexとClaude Codeは互いの判定を伏せて独立にレビュー。

## 次の作業・保留

- [店舗別の順序と完了条件](docs/roadmap/stores.md)に沿い、コンビニを[写真と照合](design/sources.md)。セブン‐イレブンの2区画を1店として、入口・レジ・コーヒー・冷蔵ケースをつなぐ。PARK MARTとファミリーマートは窓の塞ぎ方と納品側を別々に。 各版の `npm run survey` と `node tools/store-plan.mjs` で台帳82区画・地点と店巡り53か所・159視点の担当漏れを確認。
- 薬局の品ぞろえ、価格、奥の棚と会計位置は推定。路上の入口は開いたまま通行制限を維持。スマホ実機の複数店連続歩行、再読込時の発熱・メモリは通し点検に残す。自動巡回は別作業。
