# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.15　大浦ビルの角と路地、藤久ビルと街区の境界](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro&sky=day&season=autumn&at=12%3A04&here=38.87759%2C-140.64272%2C2.60318%2C0.09478%2C56)**。フェーズ2。駅前・西口公園から[西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)まで。カレーの家と路地4棟、五光ビルと39ビルのかつや、大通りの共用階段・通用口、南北の境界に見える店舗を実景に合わせて改修。[同じ位置で新旧を比較](design/views/1.6.15.html) ・ [新旧を見比べる PDF](docs/guides/v1.6.15.pdf)
- 次は **v1.6.16 全区間の通し点検**。既存店と[駅から五差路までの大通り](docs/roadmap/stores.md#avenue)を仕上げてから西口大通りの延伸・横丁へ。歩行範囲の拡張時は必ず[間を結ぶ歩道と車道](docs/roadmap/west.md#links)も制作する。

## 制作と検証

- [通常版カフェの制作基準](design/retail.md#counter-standard)を全店に適用。位置・隣接・用途、歩いて横から見たときの厚みと、店員や客が実際に使える設備・陳列・通路を確認。[Blenderで店全体を制作](workbench/README.md)し、Three.jsで時刻・天候・動作・通行・描画負荷を管理。資料の確度、入店範囲、画質を別々に記録する。
- [v1.6.3との比較](docs/guides/v1.6.15-walk.pdf)、[負荷が高い地点から試遊](design/reviews/west-1.6.15.md)、[今回の検証・独立レビュー](design/reviews/v1.6.15.md)、[撮影手順](docs/testing.md#shop-pass)を参照。路地4棟と五光ビルの計7区画を台帳に追加。小町通りの創作の[花屋](workbench/bays/README.md#bouquet)は制作原本を保管。巡回で採用された[池ふくの提灯と掲示](design/views/1.6.15-gyoza.png)を反映。エキニアや藤久ビルの上下階、終日営業と閉店した店の明かりを分けて確認。[開発手順](docs/development.md)で対象を抽出し、CodexとClaude Codeは互いの判定を伏せて独立にレビュー。

## 次の作業・保留

- [店舗別の順序と完了条件](docs/roadmap/stores.md)に沿い、全区間の通し点検を[写真と照合](design/sources.md)。公園・劇場 ⇄ 駅前・エソラ ⇄ 駅北・五差路を往復。複数店の同時表示、再読込、営業の切り替わりとスマホ実機の連続歩行を再確認。各版の `npm run survey` と `node tools/store-plan.mjs` で台帳91区画・地点と店巡り53か所・159視点の担当漏れを確認。
- 店舗の見えない奥と、劇場の東側や境界側の一部は推定。営業時間は主に平日の代表値。スマホ実機の複数店連続歩行、再読込時の発熱・メモリは通し点検に残す。巡回の[採用分と保留理由](design/reviews/west-1.6.15.md)も確認する。
