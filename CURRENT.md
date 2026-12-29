# 現在の引き継ぎ

## 公開・作業状態

- 公開中は **[v1.6.0　池袋西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro&sky=day&season=spring&at=12%3A20)**。フェーズ2-Fの最初の区間。駅前からアゼリア通り経由、西口公園から劇場通り経由の両方で五差路の各角まで地上を歩ける。店巡りは53か所・159視点。地図で選べる地点と店巡りの数は別集計。
- 五差路の試遊と並行して[光・生活・音の調査](docs/immersion/README.md)と[4条件の比較案](docs/immersion/trial.md)を整理。実装は方針の相談後。カフェの注文客の消失と紬との重なりは現行の未修正事項。
- 次の拡張候補は **v1.6系　西口大通り**。五差路の試遊結果を先に反映する。計画は[西口の詳細](docs/roadmap/west.md)。ロマンス通り・西一番街はその先。

## 採用した制作方針

- [店舗制作基準](design/retail.md#quality)を継続。写真の年月と地理データから間口・隣接関係を特定し、建物と売場を一体で[Blender制作](workbench/fronts/README.md)。Three.jsで時間・天候・動作・通行・負荷を管理。主要店はOWNDAYS、GLOBAL RING CAFÉ、マツモトキヨシ、西口やと同じ距離で比較。用途の異なる面は分け、資料の確度、入店範囲、画質を個別に記録する。
- [街路の作例](design/retail.md#tour160)は後退する庇・上層、複数テナントの点灯、ガラスと商品の見通し、実物の柱列と通行判定を確認する。店名が変わった旧リンクも残す。周辺の取得を止めるのは通信に進展がないとき。タブの非表示時間を障害に数えない。

## 未解決と次の作業

- [実景台帳](design/sources.md#sources160)参照。C8奥の入口、開業後のC7とタワーの位置関係、ホテルの現況を追加照合したい。地下出口6か所は地上部分のみ。現地の営業や信号周期は保証しない。
- v1.5.7の試遊はiPhone 17eで発熱・引っかかりが気にならなかったとの報告。今回の実機による連続歩行は未確認。[好日山荘](https://wonder-of-the-ikebukuro.vercel.app/?retail=outdoor&sky=day&season=autumn&at=14%3A20)から[都税事務所前](https://wonder-of-the-ikebukuro.vercel.app/?retail=pepper&sky=dusk&season=autumn&at=17%3A34)とC8を回り、[雨のタワー](https://wonder-of-the-ikebukuro.vercel.app/?spot=it-tower&sky=rain&season=summer&at=19%3A25)へ入り直すときの表示と操作を確認したい。都税事務所前は街路モデルの取得が2棟から6棟に増えた。歩き始めと振り返りの引っかかりに注意。

## 直近の検査

[計測と独立レビュー](design/reviews/v1.6.0.md)・[新旧比較](docs/guides/v1.6.0.pdf)・[経路](design/output/walks.md)。地図の一覧、雨の庇、点字タイル、車の停止、近景の取得・再訪を重点検査。通常と軽量、PCと縦画面、四季・昼・夕・夜・雨を維持。[開発手順](docs/development.md)で対象部分だけを抽出し、独立審査は相互の判定を伏せる。
