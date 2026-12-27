# Wonder of the Ikebukuro 開発ロードマップ

[本番で歩く](https://wonder-of-the-ikebukuro.vercel.app/) ・ [各版のガイド](docs/README.md) ・ [実景の制作手順](design/workflow.md) ・ [配信手順](docs/deployment.md)

## 現在地

**フェーズ2　西口3店の比較版** ・ [v1.5.6.2](design/reviews/v1.5.6.2.md) ・ [新旧を切り替える](https://wonder-of-the-ikebukuro.vercel.app/?retail=terrace&atelier=finish&sky=dusk&season=autumn&people=off) ・ [比較資料](docs/guides/v1.5.6.2.pdf) ・ [Blenderの制作手順](workbench/atelier/README.md)

地上の対象範囲は東西228m・南北210mの矩形です。建物内に入れる範囲は限られます。駅中央の地下と広場側の地下通路はまだつながっていません。季節は東京の暦に合わせ、[自動進行](https://wonder-of-the-ikebukuro.vercel.app/?spot=2&cycle=1)では朝・昼・夕・夜・雨が約3分で一巡します。

## 立体店舗の品質向上

地理の整合性、リアリティ、PC・スマホの快適さ、制作効率の順で判断します。[カフェ](https://wonder-of-the-ikebukuro.vercel.app/?retail=order&atelier=finish&sky=dusk&season=autumn&people=off)・[マツモトキヨシ](https://wonder-of-the-ikebukuro.vercel.app/?retail=medfront&atelier=finish&sky=dusk&season=autumn&people=off)・[西口や](https://wonder-of-the-ikebukuro.vercel.app/?retail=izakaya-1&atelier=finish&sky=dusk&season=autumn&people=off)の旧版、新形状、仕上げを比較できます。

[店舗配置図と散策リンク](design/output/retail.md) ・ [店舗の制作基準](design/retail.md) ・ [写真と未確認箇所](design/sources.md)

| 予定版 | 作業 | 完了の目安 |
| --- | --- | --- |
| テストプレイ後 | 3店舗とOWNDAYSの品質・負荷を再評価 | 指摘を反映し、池袋全域に適用する制作方式を決定 |
| v1.5.7 | 平面の店先と仮の用途を再点検 | 近くの陳列は立体化。遠景の外観、裏口や壁を区別し、仮の店名の反復を減らす |
| v1.5.8 | 店舗の通し点検 | 通常・軽量で昼、夜、雨、閉店、遠近、当たり判定を比較。v1.5.0と同条件で測る |

**拡張の前に**　スマホ実機で連続歩行時の発熱と描画負荷を確認します。次の候補は五差路方面です。[西口の制作基準・資料待ち・地域別目標](docs/roadmap/west.md)

## 全10フェーズ

**v5.0 で現代の池袋を歩ける街に仕上げ、v10.0 で三時代を行き来する長編ミステリーを正式リリースします。** 事件を追わずに、自由に池袋を散歩できる遊び方も残します。

| フェーズ | 版の目安 | 到達目標 | 進捗 |
| --- | --- | --- | --- |
| [1　街のリアリティの確立](docs/roadmap/phases.md#フェーズ1-街のリアリティの確立) | v0.1〜v1.0 | 西口公園を今後の街づくりの基準にする | 初版公開済み。一部を継続 |
| [2　池袋西口エリアの拡張](docs/roadmap/west.md) | v1.1〜v2.0 | 西口の街区をつなぎ、人と交通が行き交う街にする | **進行中。五差路へ広げる前に、現行範囲の店舗を優先** |
| [3　池袋駅・地下空間](docs/roadmap/phases.md#フェーズ3-池袋駅と地下空間) | v2.1〜v3.0 | 地下で西口と東口を往復できるようにする | 予定。西口の一部を先行公開 |
| [4　池袋東口エリア](docs/roadmap/phases.md#フェーズ4-池袋東口エリア) | v3.1〜v4.0 | 東口駅前からサンシャインシティまでをつなぐ | 予定 |
| [5　池袋全域・施設内部](docs/roadmap/phases.md#フェーズ5-池袋全域と施設内部) | v4.1〜v5.0 | 現代の地上・地下・主要施設を一続きで歩けるようにする | 予定。劇場1階や一部店舗は入場可 |
| [6　昭和の池袋](docs/roadmap/phases.md#フェーズ6-昭和の池袋) | v5.1〜v6.0 | 古写真と地図から昭和後期の街を再現する | 構想 |
| [7　約50年後の池袋](docs/roadmap/phases.md#フェーズ7-約50年後の池袋) | v6.1〜v7.0 | 再開発された街と、街の一部が消えた異常区域を描く | 構想 |
| [8　ゲームシステム](docs/roadmap/phases.md#フェーズ8-ゲームシステム) | v7.1〜v8.0 | 三時代を移動し、調査と介入の結果を確かめられるようにする | 構想 |
| [9　長編ミステリー](docs/roadmap/phases.md#フェーズ9-長編ミステリー) | v8.1〜v9.0 | 選択に応じて結末が変わる物語を完成させる | 構想 |
| [10　正式リリース](docs/roadmap/phases.md#フェーズ10-正式リリース) | v9.1〜v10.0 | 全編の品質と安定性を確認し、PC・スマホ向けに公開する | 構想 |

版番号は目安です。公開日、街区の外周、対象施設と入れる階は、資料と実機検証の結果に応じて決めます。

## 更新方法

普段の開発ではこのページを先に読み、必要なときだけ詳細を開きます。公開時は現在地を更新し、公開した版を予定表から外して[公開履歴](docs/roadmap/releases.md)の先頭に1版1行で追記します。詳しい検証結果は[版別レビュー](design/reviews/README.md)に残します。

[西口の計画](docs/roadmap/west.md) ・ [他のフェーズと完成条件](docs/roadmap/phases.md) ・ [公開履歴](docs/roadmap/releases.md) ・ [過去の点検記録](docs/roadmap/checks.md)
