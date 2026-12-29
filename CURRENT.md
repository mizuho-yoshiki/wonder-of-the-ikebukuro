# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.1　西口公園の比較散策](https://wonder-of-the-ikebukuro.vercel.app/?trial=blind)**。フェーズ2-F。西口大通りへの拡張に着手する前の比較。次の版番号は未定。通常は[駅前から公園・西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)までで、店巡りは53か所・159視点。
- 現在は[遊び比べ](docs/immersion/play.md)の感想と実機での操作・発熱・音切れを確認する段階。通常散策にもカフェの通行修正を反映。比較専用の光、接客と音を他の街区に採用するかは未決定。[事前の判定基準](docs/immersion/trial.md#先に決める採否の案)に沿って相談し、[西口の計画](docs/roadmap/west.md)へ戻る。

## 採用した制作方針

- 位置・間口・隣接関係を写真と地理データで照合。[店舗全体をBlenderで制作](workbench/fronts/README.md)し、Three.jsで時間・天候・動作・通行・負荷を扱う。[主要店の基準](design/retail.md#quality)はOWNDAYS、GLOBAL RING CAFÉ、マツモトキヨシ、西口や。資料の確度、入店範囲、画質を別に管理する。
- 今回は建物とGLBを固定し、[カフェの遮蔽と灯具の位置](workbench/atelier/README.md#cafe-light)を事前計算。照明と接客・音の2要因を同じ往復で切り替える。[通常の試遊](https://wonder-of-the-ikebukuro.vercel.app/?trial=blind)は内容を最後まで伏せ、[停止比較](https://wonder-of-the-ikebukuro.vercel.app/?trial=D)では同じ瞬間の差を確認する。回答の自動送信なし。

## 保留・次の作業

- Linux版WebKitは4回と再開まで通過。短時間に再読込を繰り返すと旧版同様にメモリ使用量が増える。iPhoneでの再現は未確認。
- 昼か雨の夜に同じ端末・音量で4本。理由が分かる差は同一条件の再試行と基準の2回で確認。前回iPhone 17eでの発熱・引っかかりなしはv1.5.7の報告。今回の実機計測と区別する。
- [五差路](design/reviews/v1.6.0.md)の試遊結果も先に反映する。都税事務所前の近景取得・振り返り、C8奥の入口、C7とタワー、ホテルの現況は[資料台帳](design/sources.md#sources160)を参照。地下出口6か所は地上部分のみ。西口大通り、横丁、ロマンス通り・西一番街の順。

## 直近の検査

[試遊の検査・独立レビュー](design/reviews/v1.6.1.md) ・ [比較PDF](docs/guides/v1.6.1.pdf) ・ [再現コマンド](docs/testing.md#西口公園の比較散策)。カフェの通行、光と影、受け渡し、音の復帰、4回の採点、季節・雨と遠近の切替を確認。画面の再生試験と実機の性能は分ける。[開発手順](docs/development.md)で必要部分を抽出し、各審査は互いの判定を伏せる。
