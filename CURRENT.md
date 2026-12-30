# 現在の引き継ぎ

## 公開・開発状態

- 公開版は **[v1.6.3　グローバルリングカフェを通常の街に採用](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&sky=day&season=autumn&at=12%3A04)**。フェーズ2。歩ける範囲は駅前・西口公園から[西口五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro)まで。次は **v1.6.4 マツモトキヨシ**（計画、未着手）。西口大通り・横丁は既存店の見直し後。
- カフェの試作はスマホを含む試遊で改善を確認いただいた。同じGLBを通常の散策と店巡りで使用。営業中は店内、22時〜翌7時はテラスから。[旧版と通常版を13視点で比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&atelier=counter&retail=serve&sky=day&season=autumn&at=12%3A04)できる。過去の[画像資料](design/views/1.6.2.html)の「改善版」が現在の通常版。従来の3店舗と4条件の実験は比較当時のカフェを維持。

## 制作と検証

- [通常版カフェの制作基準](design/retail.md#counter-standard)を全店に適用する。優先は位置・隣接・用途。歩いて横から見たときの厚みと、店員や客が実際に使える設備・陳列・通路を確認。[店舗全体をBlender制作](workbench/README.md)し、Three.jsで時刻・天候・動作・通行・描画負荷を管理。資料の確度、入店範囲、画質は別々に判定。
- [検証と独立レビュー](design/reviews/v1.6.3.md)と[再現手順](docs/testing.md#cafe-pair)を参照。通常起動時の旧版取得がなく、比較から通常に戻っても同じ店が見えることを検査。[開発手順](docs/development.md)で対象を抽出し、CodexとClaude Codeは判定を伏せて独立にレビュー。

## 次の作業・保留

- [店舗別の順序と完了条件](docs/roadmap/stores.md)に沿い、[マツモトキヨシ](https://wonder-of-the-ikebukuro.vercel.app/?retail=drug&sky=day&season=autumn&at=12%3A04)の歩道・開放口・左右斜めから写真と照合。商品と棚、値札・POPの奥行き、階段・補充通路、閉店時を検査。入店不可を維持する。各版で `npm run survey` と `node tools/store-plan.mjs` により台帳82区画・地点と店巡り53か所・159視点の担当漏れを確認する。
- [カフェの量り売りとレジの関係、厨房奥、席数](design/sources.md#sources162)は推定を含む。v1.6.2試作のスマホ試遊で動作上の問題なし。拡張前に通常の街で複数店を続けて歩き、再読込時のメモリ・発熱も確認する。自動巡回は別作業。
