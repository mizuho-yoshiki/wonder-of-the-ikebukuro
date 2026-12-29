# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.2　グローバルリングカフェの店内比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&atelier=counter&retail=serve&sky=day&season=autumn&at=12%3A04)**。フェーズ2、西口大通りに進む前の1店舗の試作。次の版は未着手。[通常の街](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)の範囲は駅前・公園から西口五差路まで。店巡り53店・159視点、通常のカフェはv1.6.1のまま。
- [現行版](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&atelier=current&retail=serve&sky=day&season=autumn&at=12%3A04)と改善版を歩いて切り替える。13視点、営業中は店内、22時〜翌7時はテラスから。人物は動き続ける。[画像比較](design/views/1.6.2.html)と[ガイド](docs/guides/v1.6.2.pdf)は見た目の差を確かめるため人物を非表示にした。
- [前回の4条件](docs/immersion/play.md)では池袋らしさ・暮らし・滞在意向にほぼ差がなく、音に可能性。静止画の細部を比べた後、歩くと目立つ平面感と実際に使えない配置を今回の主題にした。

## 制作と検証

- 実景の位置・隣接と用途を優先。[Blenderで店舗全体を制作](workbench/atelier/README.md#cafe-counter)し、Three.jsで時刻・天候・通行・描画負荷を管理。主要店の基準はOWNDAYSとカフェ・マツモトキヨシ・西口や。[資料の確度、入店範囲、画質](design/retail.md#quality)を分ける。
- [現地写真と推定](design/sources.md#sources162)から、客側と店員側に分けて器具を配置。改善版のGLBは比較中の近景のみ。旧3店舗の比較・4条件比較とも別に保つ。
- [検査と独立レビュー](design/reviews/v1.6.2.md)と[再現手順](docs/testing.md#cafe-pair)を参照。店舗データの圧縮後も開口、床高、皿・カップ・流し台、店員の通路、引き戸と固定枠の干渉を確認。[開発手順](docs/development.md)で対象を抽出し、審査者同士の判定を伏せる。

## 保留・次の作業

- 量り売りとレジの位置関係、厨房奥、座席数と現況は推定を含む。入口からレジ・受取口・客席まで入る最近の写真で照合したい。テラスの足音と舗装の対応も次の検討材料。
- 今回のスマホはブラウザでの検査。以前のiPhone 17eの発熱・引っかかりなしはv1.5.7の結果。WebKitで再読込を重ねたときのメモリ増加を含め、実機の連続歩行・切替は別に確認する。
- 試遊で奥行き・配置が改善して見えるか、実機の負荷に無理がないかを見て通常版や他店への適用を決める。[五差路](design/reviews/v1.6.0.md)の指摘も反映してから[西口大通りと横丁](docs/roadmap/west.md)へ。自動巡回は別作業。
