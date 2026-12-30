# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.7　劇場のビアバーと公園周りの居酒屋](https://wonder-of-the-ikebukuro.vercel.app/?retail=pils&sky=night&season=autumn&at=19%3A44)**。フェーズ2。駅前・西口公園から[西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)まで。ベル・オーブの注ぎ口とテラス、焼鳥店の厨房、串焼き路地と西口やの一席を調整。[同じ位置で新旧を比較](design/views/1.6.7.html) ・ [新旧を見比べる PDF](docs/guides/v1.6.7.pdf)
- 次は **v1.6.8 麺・食堂・酒場**。既存店と[駅から五差路までの大通り](docs/roadmap/stores.md#avenue)を仕上げてから西口大通りの延伸・横丁へ。歩行範囲の拡張時は必ず[間を結ぶ歩道と車道](docs/roadmap/west.md#links)も制作する。

## 制作と検証

- [通常版カフェの制作基準](design/retail.md#counter-standard)を全店に適用。位置・隣接・用途、歩いて横から見たときの厚みと、店員や客が実際に使える設備・陳列・通路を確認。[Blenderで店全体を制作](workbench/README.md)し、Three.jsで時刻・天候・動作・通行・描画負荷を管理。資料の確度、入店範囲、画質を別々に記録する。
- [今回の検証・独立レビュー](design/reviews/v1.6.7.md)と[新旧比較の手順](docs/testing.md#shop-pass)を参照。店員の出入口と敷地境界、配膳台の向き、営業中だけ残る一席を確認した。[開発手順](docs/development.md)で対象を抽出し、CodexとClaude Codeは互いの判定を伏せて独立にレビュー。

## 次の作業・保留

- [店舗別の順序と完了条件](docs/roadmap/stores.md)に沿い、麺・食堂・酒場を[写真と照合](design/sources.md)。厨房から丼・皿を出せる高さ、丸椅子を引ける奥行き、券売機と列、湯気越しの手前と奥。引き戸・腰壁・格子で店ごとに見え方を変える。 各版の `npm run survey` と `node tools/store-plan.mjs` で台帳82区画・地点と店巡り53か所・159視点の担当漏れを確認。
- ベル・オーブの席数と室内寸法は推定。ほか3店は創作店。地下や入店範囲は変更していない。スマホ実機の複数店連続歩行、再読込時の発熱・メモリは通し点検に残す。自動巡回は別作業。
