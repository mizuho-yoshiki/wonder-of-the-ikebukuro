# Wonder of the Ikebukuro 開発ロードマップ

[本番で歩く](https://wonder-of-the-ikebukuro.vercel.app/) ・ [各版のガイド](docs/README.md) ・ [実景の制作手順](design/workflow.md) ・ [配信手順](docs/deployment.md)

## 現在地

**フェーズ2　西口五差路から池袋二又交番前へ** ・ [v1.6.17](design/reviews/v1.6.17.md) ・ [五差路から歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=azalea-west&sky=day&season=spring&at=13%3A00) ・ [散策ガイド](docs/guides/v1.6.17.pdf) ・ [新旧比較](design/views/1.6.17.html)

駅前・西口公園から劇場通りと五差路を経て、二又交番、C1b出口、立教通りの入口まで歩けます。店巡りは68か所・204視点。地上の範囲は外接矩形で東西約334m・南北276mです。建物内に入れる範囲は限られます。駅中央の地下と広場側の地下通路はまだつながっていません。季節は東京の暦に合わせ、[自動進行](https://wonder-of-the-ikebukuro.vercel.app/?spot=2&cycle=1)では朝・昼・夕・夜・雨が約3分で一巡します。

## 次の街区と制作基準

西口五差路の西側は、交番前で分かれる2本の通りと横丁の入口まで[両歩道を制作](design/references/kaname-west.md)。次も[接続街路の制作・往復点検](docs/roadmap/west.md#links)と[スマホの画像使用量の計測](docs/testing.md#mobile-stability)を継続します。試遊の指摘と共有台帳の採用案を毎版確認し、カフェを基準に小物の厚み、店内の見通し、客と店員が使える配置を点検します。

[店舗別の制作順・対象一覧・完了条件](docs/roadmap/stores.md) ・ [改修前後を見比べる散策ガイド](docs/guides/v1.6.15-walk.pdf) ・ [制作基準](design/retail.md#counter-standard) ・ [店舗配置図](design/output/retail.md) ・ [写真と未確認箇所](design/sources.md)

| 予定版 | 対象 | 重点 |
| --- | --- | --- |
| 次の拡張 | [ロマンス通り・西一番街](docs/roadmap/west-preflight.md) | 入口と隣棟、夜の営業、みずき通り側の接続街路を往復 |
| その次 | [西口繁華街・飲食店街](docs/roadmap/west.md) | 表通りから路地、搬入口、閉店後の見え方まで確認 |

[並列制作の試行](docs/parallel.md) ・ [担当と依存関係](docs/parallel-board.md) ・ [五差路の先と次の区間の地理調査](docs/roadmap/west-preflight.md)

## 全10フェーズ

**v5.0 で現代の池袋を歩ける街に仕上げ、v10.0 で三時代を行き来する長編ミステリーを正式リリースします。** 事件を追わずに、自由に池袋を散歩できる遊び方も残します。

| フェーズ | 版の目安 | 到達目標 | 進捗 |
| --- | --- | --- | --- |
| [1　街のリアリティの確立](docs/roadmap/phases.md#フェーズ1-街のリアリティの確立) | v0.1〜v1.0 | 西口公園を今後の街づくりの基準にする | 初版公開済み。一部を継続 |
| [2　池袋西口エリアの拡張](docs/roadmap/west.md) | v1.1〜v2.0 | 西口の街区をつなぎ、人と交通が行き交う街にする | **進行中。五差路まで公開。次の拡張前に既存店を改修** |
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

開始時は [AGENTS.md](AGENTS.md) → [CURRENT.md](CURRENT.md) → このページ。引き継ぎは最新の状態に置き換えます。[開発手順](docs/development.md)から対象ごとの資料を選びます。公開時は現在地を更新し、公開した版を予定表から外して[公開履歴](docs/roadmap/releases.md)の先頭に1版1行で追記します。詳しい検証結果は[版別レビュー](design/reviews/README.md)に残します。

[西口の計画](docs/roadmap/west.md) ・ [他のフェーズと完成条件](docs/roadmap/phases.md) ・ [公開履歴](docs/roadmap/releases.md) ・ [過去の点検記録](docs/roadmap/checks.md)
