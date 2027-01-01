# 現在の引き継ぎ

## 公開・開発状態

- フェーズ2の公開版は **[v1.6.17　西口五差路から池袋二又交番前へ](https://wonder-of-the-ikebukuro.vercel.app/?spot=azalea-west&sky=day&season=spring&at=13%3A00)**。駅・公園・劇場・五差路から地上で連続。駅側の8番と10番出口は点字と街灯の間隔も修正。C6側は横丁の入口とC1b、C7側はIT towerの西面、立教通りの入口と交番の両脇まで。[散策ガイド](docs/guides/v1.6.17.pdf) ・ [新旧比較](design/views/1.6.17.html) ・ [点検と独立審査](design/reviews/v1.6.17.md)
- 次は[ロマンス通り・西一番街方面の接続を調査](docs/roadmap/west-preflight.md)。手前の歩道からの見通し、曲がった先の間口、信号と店先を同時に確かめて範囲を決める。新しい街区の入口で[既存側の通り](docs/roadmap/west.md#links)も往復する。

## 制作と検証

- [実景と推定を分ける](design/references/kaname-west.md)。Blenderで店舗全体を作り、[カフェの基準](design/retail.md#counter-standard)で棚・商品・扉の厚みや使える配置を確かめる。街路の寸法はPLATEAUと改修資料を照合。立教通りの歩道拡幅とC1bの増築棟は元データを保って反映。店舗GLBは52棟、店巡りは68か所・204視点。
- [並列制作](docs/parallel.md)の[分担と編集先](docs/parallel-board.md)を版ごとに更新。メインが地理・共有仕様・公開を管理。重い処理を直列化し、制作外のCodexとClaude Codeが独立に審査。
- [撮影・モバイル安定性](docs/testing.md#mobile-stability)は両画質と四季・昼夕夜雨で確認。タッチ端末等は静的看板を遠方でさらに縮小し、手前で原寸へ。店を離れても既に読み取り中の画像のURLは復号が終わるまで有効にする。公園からかつやへの従来経路に加え、二又往復でも再訪時の画像増分と解放を検査。iPhoneの従来経路は前版で再発なしとの報告。今回の延伸区間の発熱・引っかかりは実機待ち。

## 次の作業・保留

- ホテルストリックスの喫茶側の角窓は、休館後も残る装飾と掲示が未確認。IT towerの車路側は追加資料で設備箱・樹木の並びを照合済み。駅の地下接続は別工程。保存した[花屋](workbench/bays/README.md#bouquet)は適地待ち。日次巡回はサイド側で実行。
