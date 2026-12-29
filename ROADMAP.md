# Wonder of the Ikebukuro 開発ロードマップ

[本番で歩く](https://wonder-of-the-ikebukuro.vercel.app/) ・ [各版のガイド](docs/README.md) ・ [実景の制作手順](design/workflow.md) ・ [配信手順](docs/deployment.md)

## 現在地

**フェーズ2　グローバルリングカフェの店内比較** ・ [v1.6.2](design/reviews/v1.6.2.md) ・ [現行版](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&atelier=current&retail=serve&sky=day&season=autumn&at=12%3A04) ・ [改善版](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&atelier=counter&retail=serve&sky=day&season=autumn&at=12%3A04) ・ [比較ガイド](docs/guides/v1.6.2.pdf) ・ [西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)

駅前・西口公園から劇場通りと五差路の各角まで歩けます。店巡りは53か所・159視点。地上の範囲は外接矩形で東西約254m・南北268mです。建物内に入れる範囲は限られます。駅中央の地下と広場側の地下通路はまだつながっていません。季節は東京の暦に合わせ、[自動進行](https://wonder-of-the-ikebukuro.vercel.app/?spot=2&cycle=1)では朝・昼・夕・夜・雨が約3分で一巡します。

[西口公園の4条件](docs/immersion/play.md)では体感差が小さく、音に可能性が残りました。今回はカフェ1店で、歩くと見える小物の奥行きと使いやすい配置を比較します。試遊と実機の負荷を見て、通常版や他店への採用範囲を決めます。

## 立体店舗の品質向上

**店舗全体をBlenderで制作し、Three.jsで時間・天候・動き・通行・描画負荷を管理します。** v1.5.6.2の試遊を経て全域で採用しました。接近できる店舗は画質Lv.3以上、主要店はOWNDAYSと次の3店を基準にLv.4以上を目指します。[カフェ](https://wonder-of-the-ikebukuro.vercel.app/?retail=order&atelier=finish&sky=dusk&season=autumn&people=off)・[マツモトキヨシ](https://wonder-of-the-ikebukuro.vercel.app/?retail=medfront&atelier=finish&sky=dusk&season=autumn&people=off)・[西口や](https://wonder-of-the-ikebukuro.vercel.app/?retail=izakaya-1&atelier=finish&sky=dusk&season=autumn&people=off)の旧版、新形状、仕上げを比較できます。

[店舗配置図と散策リンク](design/output/retail.md) ・ [店舗の制作基準](design/retail.md) ・ [写真と未確認箇所](design/sources.md)

| 予定版 | 作業 | 完了の目安 |
| --- | --- | --- |
| v1.6系 | 西口大通りと横丁への接続 | カフェと五差路の試遊結果を反映し、駅へ戻る道と路地の入口を昼と雨の夜に往復 |
| その次 | ロマンス通り・西一番街 | 角の目印、商店街の入口、裏道の明暗と見通しを実景で確認 |

[西口の制作基準・資料待ち・地域別目標](docs/roadmap/west.md)

## 全10フェーズ

**v5.0 で現代の池袋を歩ける街に仕上げ、v10.0 で三時代を行き来する長編ミステリーを正式リリースします。** 事件を追わずに、自由に池袋を散歩できる遊び方も残します。

| フェーズ | 版の目安 | 到達目標 | 進捗 |
| --- | --- | --- | --- |
| [1　街のリアリティの確立](docs/roadmap/phases.md#フェーズ1-街のリアリティの確立) | v0.1〜v1.0 | 西口公園を今後の街づくりの基準にする | 初版公開済み。一部を継続 |
| [2　池袋西口エリアの拡張](docs/roadmap/west.md) | v1.1〜v2.0 | 西口の街区をつなぎ、人と交通が行き交う街にする | **進行中。店舗を通し点検し、五差路まで公開** |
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
