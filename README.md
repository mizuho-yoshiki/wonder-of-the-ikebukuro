# Wonder of the Ikebukuro　池袋駅西口・西口公園　v1.5.7

現代の池袋駅西口と西口公園を、記録写真と照らし合わせて歩く WebGL 2 用の散策版です。新作専用のプロジェクトとして動作します。前作のセーブデータやログイン情報は使用しません。

[ゲームを開く](https://wonder-of-the-ikebukuro.vercel.app/) ・ [開発ロードマップ](ROADMAP.md) ・ [店先を巡る](design/output/retail.md) ・ [v1.5.2.1　OWNDAYSの修正前後](design/reviews/v1.5.2.1.md)

## v1.5.7　西口北の横丁から、エソラ裏の通りへ

[ミスタードーナツ](https://wonder-of-the-ikebukuro.vercel.app/?retail=donut&sky=dusk&at=17:34&season=autumn&people=off) ・ [コグマヤ](https://wonder-of-the-ikebukuro.vercel.app/?retail=chochin&sky=night&at=20:10&people=off) ・ [サブウェイ](https://wonder-of-the-ikebukuro.vercel.app/?retail=subway-west&sky=day&at=12:20&people=off) ・ [ファミリーマート](https://wonder-of-the-ikebukuro.vercel.app/?retail=family&sky=rain&at=19:25&people=off)

新しく作る店と作り直す店は、店舗全体をBlenderで制作します。今回の対象は、これまで平面だった31区画です。建物ごとに23棟にまとめ、駅に向いた入口と脇道の裏口、壁や車路を区別しました。「操作方法と設定」から「西口の店を巡る」を開くと、全39か所の全景・店先・陳列を選べます。今回の9か所は歩道や路地から見られます。創作店と推定箇所も含みます。

[比較ガイド PDF](docs/guides/v1.5.7.pdf) ・ [比較シート HTML](design/views/1.5.7.html) ・ [23棟の編集データ](workbench/fronts/README.md) ・ [実景資料](design/sources.md#sources157) ・ [負荷と独立レビュー](design/reviews/v1.5.7.md)

## v1.5.6.2　3店で試す、BlenderとThree.jsの分担

[グローバルリングカフェ](https://wonder-of-the-ikebukuro.vercel.app/?retail=terrace&atelier=finish&sky=dusk&season=autumn&people=off) ・ [マツモトキヨシ](https://wonder-of-the-ikebukuro.vercel.app/?retail=medfront&atelier=finish&sky=dusk&season=autumn&people=off) ・ [西口や](https://wonder-of-the-ikebukuro.vercel.app/?retail=izakaya-1&atelier=finish&sky=dusk&season=autumn&people=off)

「旧版 → 新形状 → 仕上げ」の順に押すと、その場所に立ったまま店の見え方を比較できます。新形状は専用モデルと簡易照明、仕上げは同じ形状に反射や店内の光を加えた表示です。各店7視点。下の左右ボタンで店を替え、「戻す」で指定の位置に戻り、「終了」で散策を続けられます。天気・時間帯のボタンやメニューの「街の描画を計測」も使えます。

カフェは営業時間中に客席へ入れます。マツキヨは開放した店先まで、西口やは格子越しに眺める創作店です。未確認の奥行きや商品は推定です。この3店とOWNDAYSの仕上がりを主要店の基準にしました。

[比較ガイド PDF](docs/guides/v1.5.6.2.pdf) ・ [360枚の比較シートを保存して開く](design/views/1.5.6.2.html) ・ [豊島区の写真と見比べる冬の夜景](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkcafe&sky=night&season=winter&people=off&compare=1) ・ [3店の編集データと制作手順](workbench/atelier/README.md) ・ [実景資料](design/sources.md#sources1562) ・ [検査と独立レビュー](design/reviews/v1.5.6.2.md)

## v1.5.6.1　店先から見えるもの

[藍のれんと丸い行灯](https://wonder-of-the-ikebukuro.vercel.app/?retail=noodles&sky=dusk&at=17:34&season=autumn&people=off) ・ [すだれの隙間から見る丼](https://wonder-of-the-ikebukuro.vercel.app/?retail=plates&sky=dusk&at=17:34&season=autumn&people=off) ・ [焼き台の小窓](https://wonder-of-the-ikebukuro.vercel.app/?retail=skewers&sky=dusk&at=17:34&season=autumn&people=off) ・ [窓際のカーテン](https://wonder-of-the-ikebukuro.vercel.app/?retail=parlor&sky=dusk&at=17:34&season=autumn&people=off) ・ [パンの陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=bakehouse&sky=dusk&at=17:34&season=autumn&people=off)

西口の架空の飲食・食品店19店で、通りから店内がどこまで見えるかを見直しました。「らーめん 灯」は板壁と型板ガラスで客席が隠れ、戸を開けると奥が見えます。「炭焼き 梢」は焼き台だけがのぞく店。洋菓子店とパン屋は商品がよく見える大窓を残しました。

[19店の新旧比較 PDF](docs/guides/v1.5.6.1.pdf) ・ [同じ視点の比較スライダー](design/views/1.5.6.1.html)（HTMLを保存して開く） ・ [参考にした写真](design/sources.md#sources1561) ・ [検証と独立レビュー](design/reviews/v1.5.6.1.md)

[![夕方のらーめん 灯。藍色の板壁と丸い行灯](design/views/1.5.6.1.jpg)](https://wonder-of-the-ikebukuro.vercel.app/?retail=noodles&sky=dusk&at=17:34&season=autumn&people=off)

## v1.5.6　西口公園と飲食店街を歩く

[公園のカフェ](https://wonder-of-the-ikebukuro.vercel.app/?retail=terrace&sky=dusk&at=17:34&season=autumn&people=off) ・ [ロビーのビールサーバー](https://wonder-of-the-ikebukuro.vercel.app/?retail=pils&sky=dusk&at=17:34&season=autumn&people=off) ・ [路地のレコード喫茶](https://wonder-of-the-ikebukuro.vercel.app/?retail=drip&sky=dusk&at=17:34&season=autumn&people=off) ・ [冬の時計台と植え込み](https://wonder-of-the-ikebukuro.vercel.app/?spot=station&sky=dusk&season=winter&at=17%3A34&here=35.26598%2C49.63513%2C-1.94471%2C0.07704%2C77)

GLOBAL RING CAFÉの白いパラソルの下から、窓辺の客席と注文台へ。東京芸術劇場のベル・オーブはテラスとロビーの両方から眺められます。飲食店街では業態ごとに調理場、のれん、陳列を作り分けました。「創作店」は実際の飲食店の写真を参考にした架空の店です。東武アネックス前の時計と花壇が黒くなる不具合も修正しました。

[地図付きの比較ガイド](docs/guides/v1.5.6.pdf) ・ [30地点のスライダー](design/views/1.5.6.html)（HTMLを保存してブラウザで開く） ・ [店巡りの90視点](design/retail.md#tour156) ・ [写真と未確認箇所](design/sources.md#sources156) ・ [レビューと検証](design/reviews/v1.5.6.md)

[![夕方のGLOBAL RING CAFÉ。白いパラソルと木の内装](design/views/1.5.6.jpg)](https://wonder-of-the-ikebukuro.vercel.app/?retail=terrace&sky=dusk&at=17:34&season=autumn&people=off)

## v1.5.5　池袋駅西口からエソラの窓辺へ

[東武の連絡橋側](https://wonder-of-the-ikebukuro.vercel.app/?retail=tobuwest&sky=dusk&at=17:34&season=autumn&people=off) ・ [三仲ビル](https://wonder-of-the-ikebukuro.vercel.app/?retail=dipunto&sky=dusk&at=17:34&season=autumn&people=off) ・ [エソラ公園側](https://wonder-of-the-ikebukuro.vercel.app/?retail=esolawest&sky=dusk&at=17:34&season=autumn&people=off) ・ [エソラ南面](https://wonder-of-the-ikebukuro.vercel.app/?retail=esolasouth&sky=dusk&at=17:34&season=autumn&people=off) ・ [鞄とニット](https://wonder-of-the-ikebukuro.vercel.app/?retail=handbags&sky=dusk&at=17:34&season=autumn&people=off)

駅の旅行窓口とカフェ、東武百貨店のガラス扉と飾り窓を更新しました。タイトーの駅側から、地下に下りる飲食店の入口を経てOWNDAYSの角へ。エソラでは駅3番出入口を回り込み、カウンターの奥、南面のサロン、館入口と婦人服店を歩道から見られます。各店の位置は写真やフロア図を基にし、寸法、商品の組み合わせと一部の営業時間は推定です。

[新旧比較 PDF](docs/guides/v1.5.5.pdf) ・ [18地点のスライダー](design/views/1.5.5.html)（HTMLを保存してブラウザで開く） ・ [店巡りの30視点](design/retail.md#tour155) ・ [実景と推定の区別](design/sources.md#sources155) ・ [レビューと検査結果](design/reviews/v1.5.5.md)

[![エソラ南面の婦人服店。窓の奥のラックと手前の鉄脚テーブル](design/views/1.5.5.jpg)](https://wonder-of-the-ikebukuro.vercel.app/?retail=boutique&sky=dusk&at=17:34&season=autumn&people=off)

## v1.5.4.2　マツキヨの階段と西口やの窓際

[階段前を見る](https://wonder-of-the-ikebukuro.vercel.app/?spot=gatefront&sky=dusk&season=autumn&people=off&here=124.03944,-139.98332,0.41849,-0.119,44&at=17:34) ・ [窓際の一席　17時34分](https://wonder-of-the-ikebukuro.vercel.app/?retail=table&sky=dusk&at=17:34&season=autumn&people=off) ・ [片付け後　17時45分](https://wonder-of-the-ikebukuro.vercel.app/?retail=table&sky=dusk&at=17:45&season=autumn&people=off) ・ [売り場の平面図](design/views/1.5.4.2-plan.svg) ・ [新旧比較 PDF](docs/guides/v1.5.4.2.pdf) ・ [実景照合と検証](design/reviews/v1.5.4.2.md)

マツモトキヨシはドアのない店先で立ち止まります。歩道から右の通路を見ると、棚の先に階段の上り口が見えます。西口やでは、退店直後の一席に飲みかけのジョッキと焼き鳥の皿を残しました。街の時刻に合わせた演出で、ほかの席は片付いています。

## 西口の店を巡る（39か所）

[コンビニのレジ](https://wonder-of-the-ikebukuro.vercel.app/?retail=seven&sky=dusk&at=17:34&season=autumn&people=off) ・ [酒場の窓際](https://wonder-of-the-ikebukuro.vercel.app/?retail=table&sky=dusk&at=17:34&season=autumn&people=off) ・ [ゲームセンターの入口](https://wonder-of-the-ikebukuro.vercel.app/?retail=arcade&sky=dusk&at=17:34&season=autumn&people=off) ・ [マツキヨの売り場](https://wonder-of-the-ikebukuro.vercel.app/?retail=medfront&sky=dusk&at=17:34&season=autumn&people=off) ・ [新旧比較 PDF](docs/guides/v1.5.4.1.pdf) ・ [実景照合と検証](design/reviews/v1.5.4.1.md)

「操作方法と設定」から「西口の店を巡る（39か所）」を開きます。上の「全景」「店先」「陳列」で距離を選び、下の矢印で店を切り替えます。夕方の17時34分から巡ると、カフェの窓辺や路地の看板に灯りがともります。「終了」でその場から歩き出せます。

[![タイトーステーションの1階。赤い矢印ボタンと決済端末、ガラスの中のぬいぐるみと箱の景品](design/views/1.5.4.1.jpg)](https://wonder-of-the-ikebukuro.vercel.app/?retail=claw&sky=dusk&at=17:34&season=autumn&people=off)

タイトーステーションは10時から24時まで左右の自動扉から1階に入れます。24時間営業のマツモトキヨシ、眼鏡店、セブン‐イレブン、創作の酒場「西口や」は歩道から店内を見る作りです。

実際の写真で確認できた範囲は[資料台帳](design/sources.md)に記録しました。レジとコーヒーマシンの位置、ゲーム機の配置、マツモトキヨシの棚割りや階段の段数は推定です。景品、値札、販促物にはゲーム用の創作を含みます。

## v1.5.3　眼鏡店の素材をほかの店先へ

[豊島会館の陳列](https://wonder-of-the-ikebukuro.vercel.app/?spot=sushi&sky=dusk&at=17:34&season=autumn&people=off&here=41.42,-47.18,1.26492,-0.20615,53) ・ [酒場の瓶](https://wonder-of-the-ikebukuro.vercel.app/?spot=izakaya&sky=dusk&at=17:34&season=autumn&people=off&here=41.5,-33.29,1.59,-0.51,43) ・ [新旧比較 PDF](docs/guides/v1.5.3.pdf) ・ [共通部品と再生成手順](workbench/shopkit/README.md) ・ [照合と負荷](design/reviews/v1.5.3.md)

![夕方の豊島会館。窓の帯と、奥の袋や値札](design/views/1.5.3.jpg)

## v1.5.2 系　OWNDAYS 池袋西口店

[駅側のショーウィンドウを縦画面で見る](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&sky=day&season=autumn&people=off&here=51.09375,-65.78259,2.86379,-0.43999,53)と、窓の左端で壁面棚と陳列台の間に空きが見えます。歩道に張り出していた窓の下枠を薄くし、フレームの形、色、並べ方を変えました。[窓際と歩行時の比較ガイド（2ページ）](docs/guides/v1.5.2.1.pdf)でv1.5.2とv1.5.2.1を見比べられます。

[横断口で新旧を比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&shopview=corner&sky=dusk&season=autumn&people=off) ・ [公園側の店先](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&shopview=west&sky=day&season=autumn&people=off) ・ [窓際の眼鏡](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&shopview=close&sky=dusk&season=autumn&people=off) ・ [歩いて近づく比較動画](design/views/1.5.2.1.mp4) ・ [Blender編集データと手順](workbench/owndays/README.md)

![西口のベルビルを横断口から見る。初回試作 v1.5.2](design/views/1.5.2.jpg)

比較リンクを開くと「旧版」（v1.5.1）と「試作」（現行の店舗）をその場で切り替えられます。PCは B キーでも操作できます。通常の散策では「操作方法と設定」から「OWNDAYS 池袋西口店」の比較地点を選べます。窓から見える内装の配置は推定で、入店はできません。上の横断口の画像は[初回試作 v1.5.2](design/reviews/v1.5.2.md)の記録です。

[南側階段の案内板を見る](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycle-south&sky=day&people=off&here=83.84895,-92.89007,-2.74433,0.102,47) ・ [北側階段の案内板を見る](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycle-north&sky=day&people=off&here=95.83103,-121.78445,0.39726,0.102,47) ・ [v1.2.24.3 の照合記録](design/reviews/v1.2.24.3.md)

## 3D 描画を開始できないとき

v1.2.24.1 から、通常画質で起動できない場合は軽量設定とブラウザの既定値を自動で試します。[最初から軽量設定で開く](https://wonder-of-the-ikebukuro.vercel.app/?lite=1)こともできます。地点リンクには `&lite=1` を追加してください。どちらも WebGL 2 が必要です。

- 一時的な失敗なら、画面の「軽量設定で再試行」で同じ場所から起動できます。
- Chrome で続く場合は、アドレスバーに `chrome://settings/system` と入力し、グラフィック アクセラレーションをオンにして Chrome を完全に再起動してください。すでにオンの場合も再起動をお試しください。
- 改善しない場合は `chrome://gpu` の「Graphics Feature Status」で WebGL 2 の状態を確認し、その行とゲーム画面の版・エラー表示だけをお知らせください。Chrome が描画を無効にしている場合、ゲームから有効化はできません。

[起動時の検査とレビュー](design/reviews/v1.2.24.1.md)

## 開発資料を探す

| 確認したいこと | 参照先 |
| --- | --- |
| バージョンごとの比較写真とテストコース | [ガイドと画像の一覧](docs/README.md) |
| 制作手順、担当、S〜Dの評価 | [実景制作の手順](design/workflow.md) |
| 誤差、照合結果、次に調べる場所 | [写真5の9点](design/output/photo5.md) ・ [実景照合マップ HTML](design/output/survey.html) |
| 地理データ、写真、利用条件 | [地物の座標](design/data.md) ・ [資料台帳](design/sources.md) ・ [西池袋の写真索引](docs/photo-index.csv) |
| 店舗モデル | [店舗の設計](design/shops.md) |
| 開発環境、テスト、本番配信 | [開発と検証](#開発と検証) ・ [Vercel連携](docs/deployment.md) |

GitHub は HTML を実行しません。照合マップはファイル画面の「Download raw file」で保存し、ブラウザで開いてください。スマホでは [散策ガイド PDF](docs/guides/v1.2.19.pdf) から各地点を直接開けます。

## v1.5.0　西口を往復して街区を点検

[雨の駅前を歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=crossreturn&sky=rain&at=21:15&season=spring&stats=1) ・ [タクシー乗り場から北へ](https://wonder-of-the-ikebukuro.vercel.app/?spot=cabstand&sky=day) ・ [薬局の角](https://wonder-of-the-ikebukuro.vercel.app/?spot=gatefront&here=104.227,-135.7215,1.18265,0.23,73.03311&sky=day&people=off&season=spring) ・ [西口交番を望む](https://wonder-of-the-ikebukuro.vercel.app/?spot=cabstand&here=99.31586,-137.45667,0.17255,0.08,53.3471&sky=day&people=off&season=spring) ・ [旧版との負荷比較](design/performance.md)

店の棚や花壇、建物の窓枠などは近くの街区から準備し、遠ざかったら形状を解放します。公園から劇場、商店、駅前へ移って、元の場所に戻ってみてください。「散歩の設定」の「街の描画を計測」で、読み込んでいる街区数や描画速度を画面内で確認できます。計測結果の自動送信はありません。

## v1.4.0　街を歩く人と紬の一日

[07時55分から通して追う](https://wonder-of-the-ikebukuro.vercel.app/?spot=rush&journey=morning&season=spring) ・ [雨の待ち合わせ](https://wonder-of-the-ikebukuro.vercel.app/?spot=appointment&journey=meet&sky=rain) ・ [閉館間際](https://wonder-of-the-ikebukuro.vercel.app/?spot=geigeki&journey=late) ・ [乗車の列](https://wonder-of-the-ikebukuro.vercel.app/?spot=boarding&journey=bus)

「散歩の設定」から「紬の一日」を選ぶと、青緑のリュックを目印に編集者の一日を追えます。雨を切り替えて2人の待つ場所を比べたり、場面を進めたりできます。「散歩に戻る」か Esc で元の位置へ。人物・公演・乗車時刻はゲーム内の設定です。

## v1.3.2　夕暮れから閉店後の灯り、雨と雨上がり

[夕暮れの駅前と写真を並べる](https://wonder-of-the-ikebukuro.vercel.app/?spot=station&sky=dusk&season=autumn&people=off&compare=1) ・ [夜の眼鏡店](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&at=19:44&sky=after&season=autumn&people=off) ・ [閉店後の同じ角](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&at=00:30&sky=night&season=autumn&people=off) ・ [雨のバス停](https://wonder-of-the-ikebukuro.vercel.app/?spot=busroof&sky=rain)

[公園東の横断歩道](https://wonder-of-the-ikebukuro.vercel.app/?spot=crossing&at=21:15&sky=rain&people=off)で「散歩の設定」を開くと、視点と時刻を保って乾いた道・雨・雨上がりを比べられます。「雨がやんでから乾くまで」で45秒間、白線の間や歩道のくぼみに残る光を追えます。水の引き方と店舗の消灯時刻は演出です。

## v1.3.1　四季の樹木・植え込み・落ち葉

西口公園の南口で、同じ木を [春](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkgate&sky=day&season=spring&people=off) ・ [夏](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkgate&sky=day&season=summer&people=off) ・ [秋](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkgate&sky=day&season=autumn&people=off) ・ [冬](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkgate&sky=day&season=winter&people=off) の順に見比べられます。[冬の点灯と豊島区の写真を並べる](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkgate&sky=night&season=winter&people=off&compare=1) と、枝が透ける木と葉が残る木の位置を確認できます。

[劇場側の木のベンチ](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkbench&sky=day&season=autumn&people=off)では植穴の縁に落ち葉が寄ります。秋も濃い緑が残る[カフェ棟の通り側](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkdoors&sky=day&season=autumn&people=off)から、[劇場通りの黄緑の並木](https://wonder-of-the-ikebukuro.vercel.app/?spot=westwalk&sky=day&season=autumn&people=off)や[駅前の低い花と円錐形の刈り込み](https://wonder-of-the-ikebukuro.vercel.app/?spot=plantwalk&sky=day&season=autumn&people=off)へ移動できます。樹種や季節ごとの葉の量、花の色は推定です。

## v1.3.0　駅の窓と広場の足元

[夕方の記録写真とゲームを比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=station&sky=dusk&season=autumn&people=off&compare=1) ・ [昇降機のガラスと扉](https://wonder-of-the-ikebukuro.vercel.app/?spot=liftarch&sky=day&season=autumn&people=off) ・ [乗り場の側溝](https://wonder-of-the-ikebukuro.vercel.app/?spot=taxiend&sky=day&season=autumn&people=off&here=87.92849,-105.48236,-0.27816,-0.52,70.17762) ・ [雨の夜に横断口から見る](https://wonder-of-the-ikebukuro.vercel.app/?spot=crossreturn&sky=rain&season=autumn&people=off)

写真5で東武の窓枠と暗い奥行き、JRと東武の駅名標の地色を見比べました。昇降機の周りを歩くと、見る角度でガラスの透け方と金属扉の光が変わります。広場の石とれんが、乗車帯、側溝の金属格子を描き分けました。映り込みや補修跡は写真を基にした近似です。

## v1.2.24　西口の通し点検

[新旧の比較と散策ガイド PDF](docs/guides/v1.2.24.pdf) ・ [全31経路](design/output/walks.md) ・ [広場の点字の分岐](https://wonder-of-the-ikebukuro.vercel.app/?spot=liftfork&sky=day&people=off) ・ [雨の横断口から駅へ](https://wonder-of-the-ikebukuro.vercel.app/?spot=crossreturn&sky=rain&people=off)

[北の階段](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycle-north&sky=day)には「池袋西口 地下駐車場」、[南の階段](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycle-south&sky=day)には電車のマークと「池袋駅」の案内があります。どちらも階段下で折り返します。従来の地点リンクは引き続き使用できます。

[北から乗り場を通り抜ける](https://wonder-of-the-ikebukuro.vercel.app/?spot=taxinorth&sky=day)と、柱に沿った縦長の案内と[三角花壇の黒い柵](https://wonder-of-the-ikebukuro.vercel.app/?spot=passagefront&sky=day)が続きます。公園と駅を結ぶ二つの道は、[カフェ側](https://wonder-of-the-ikebukuro.vercel.app/?spot=metroroute&sky=day)と[劇場側](https://wonder-of-the-ikebukuro.vercel.app/?spot=station&sky=day)から確認できます。

## v1.2.23　西口階段からロータリーへ

[変更前後と散策ガイド（PDF）](docs/guides/v1.2.23.pdf) ・ [階段上](https://wonder-of-the-ikebukuro.vercel.app/?spot=gateout&sky=day&season=autumn&people=off) ・ [花壇脇の案内図](https://wonder-of-the-ikebukuro.vercel.app/?spot=plazainfo&sky=day&season=autumn&people=off) ・ [雨の昇降機](https://wonder-of-the-ikebukuro.vercel.app/?spot=liftarch&sky=rain&season=autumn&people=off) ・ [タクシーの列](https://wonder-of-the-ikebukuro.vercel.app/?spot=cabstand&sky=day&season=autumn&people=off) ・ [地下駐車場の入口](https://wonder-of-the-ikebukuro.vercel.app/?spot=rampview&sky=day&season=autumn&people=off) ・ [エソラの奥](https://wonder-of-the-ikebukuro.vercel.app/?spot=plazatower&sky=day&season=autumn&people=off)

西口（中央）の階段を上ると、黄色い案内の下から柱越しにガラスの昇降機が見えます。右手のカフェを過ぎて花壇沿いに歩くと、茶色い屋根のタクシー乗り場です。[往復経路](design/output/walks.md)に5経路を追加しました。駅と広場の地下通路は引き続き別々です。

## v1.2.22.1　劇場に入って左右を見上げる

[左の上り口](https://wonder-of-the-ikebukuro.vercel.app/?spot=hallleft&sky=day&people=off) ・ [右の階段と窓口](https://wonder-of-the-ikebukuro.vercel.app/?spot=hallright&sky=day&people=off) ・ [西の並木](https://wonder-of-the-ikebukuro.vercel.app/?spot=westwalk&sky=day&season=autumn&people=off) ・ [東の外階段](https://wonder-of-the-ikebukuro.vercel.app/?spot=eaststeps&sky=day&people=off) ・ [公園から南を向く](https://wonder-of-the-ikebukuro.vercel.app/?spot=eastlane&sky=day&people=off) ・ [新旧画面と独立レビュー](design/reviews/v1.2.22.1.md)

公園から入って左は、吹き抜けの横を通る2本のエスカレーターです。右は階段とエスカレーターが並びます。上り口から踊り場まで、途中を横切っていた床と手すりを直しました。館内は引き続き1階を散策できます。外周では植栽の枝葉を細かくし、劇場通りの丸窓と庇、東の駐輪列と車道の向かいの搬入口を追加しました。

## v1.2.22　東京芸術劇場の正面と両側

[変更前後と散策ガイド（PDF）](docs/guides/v1.2.22.pdf) ・ [写真026と比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=4&sky=dusk&season=autumn&people=off&compare=1) ・ [雨の入口](https://wonder-of-the-ikebukuro.vercel.app/?spot=windlobby&sky=rain&season=autumn&people=off) ・ [テラス](https://wonder-of-the-ikebukuro.vercel.app/?spot=belgaube&sky=dusk&season=autumn&people=off) ・ [西の車寄せ](https://wonder-of-the-ikebukuro.vercel.app/?spot=marquise&sky=day&season=autumn&people=off) ・ [東の回廊](https://wonder-of-the-ikebukuro.vercel.app/?spot=eastwing&sky=day&season=autumn&people=off)

公園側の石柱の間に、二面から出入りできるガラスの風除室を作りました。円形の舗装に沿って右へ進むと、掲示板と曲面壁の先にベル・オーブのテラスがあります。反対側は金色の格子、銀の造形、外階段を目印に歩けます。テラスと車寄せは外観のみで、南西の駐車場側は散策範囲外です。

## v1.2.21.1　エソラ池袋と公園北のバス通り

[池袋駅3番出入口の前](https://wonder-of-the-ikebukuro.vercel.app/?spot=esola&sky=day) ・ [夕方の店先](https://wonder-of-the-ikebukuro.vercel.app/?spot=esola&sky=dusk) ・ [南面の入口とショーウィンドウ](https://wonder-of-the-ikebukuro.vercel.app/?spot=southwall&sky=day) ・ [ハウスメイトの看板前](https://wonder-of-the-ikebukuro.vercel.app/?spot=northrow&sky=day)

エソラの1階を写真とフロア図に合わせて作り直しました。公園側はガラス庇の下の踊り場まで歩けます。地下や館内には入れません。創作の4店は北西の平面店舗を置き換えました。公園北のバス通りを渡るときは劇場側の信号を使います。[確認画面とレビュー](design/reviews/v1.2.21.1.md) ・ [2経路の図](design/output/approach.svg)

## v1.2.21　公園北のバス通り

[南北の通りの更新前後を見比べる（PDF）](docs/guides/v1.2.21.pdf)

公園側と店先の両方から、屋根の高さ、窓や看板、歩道設備を見直しました。焼鳥店と一部の広告は創作です。

[昼](https://wonder-of-the-ikebukuro.vercel.app/?spot=northrow&sky=day) ・ [雨夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=northrow&sky=rain) ・ [独立レビューと修正](design/reviews/v1.2.21.md)

## v1.2.20　南側の街時計と横断口

写真をもとに時計の両側の鎖と歩道を整え、点字を店側につなぎました。針はゲーム内時刻に連動します。当時の創作の自転車店は v1.2.21.1 で北西に移しました。

[昼](https://wonder-of-the-ikebukuro.vercel.app/?spot=clockbell&sky=day) ・ [雨夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=clockbell&sky=rain) ・ [独立レビューと修正](design/reviews/v1.2.20.md)

## v1.2.19　駅前広場と、公園の南に立つ東武アネックス

[公園から見上げる](https://wonder-of-the-ikebukuro.vercel.app/?spot=annex&sky=day) ・ [雨夜の角](https://wonder-of-the-ikebukuro.vercel.app/?spot=annexcorner&sky=rain) ・ [駅前のひさし](https://wonder-of-the-ikebukuro.vercel.app/?spot=roofback&sky=day) ・ [南の路地](https://wonder-of-the-ikebukuro.vercel.app/?spot=southwall&sky=day)

- 東武アネックスは街路側の6段と銀色の円塔を再現。看板のある角から丸いひさしの下へ回り込めます。内部の探索は対象外です。
- 駅前は花壇やベンチ、階段の屋根と案内板の裏を更新。南の3棟は高さと壁の戻りを修正し、路地の5店は軒と足元を作り込みました。路地の店舗は創作です。
- 10地点を追加して散策地点は131か所。実景写真との比較は従来の12地点です。[実景資料](design/sources.md) ・ [街路の点検表](design/output/walks.md) ・ [Codex と Claude Code の独立レビューと修正内容](design/reviews/v1.2.19.md)

## v1.2.18　公園から池袋駅西口へ

[店前から歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=marketlane&sky=day) ・ [駅から振り返る](https://wonder-of-the-ikebukuro.vercel.app/?spot=arcadereturn&sky=day) ・ [駅前の雨](https://wonder-of-the-ikebukuro.vercel.app/?spot=gatewalk&sky=rain) ・ [2経路の図](design/output/approach.svg) ・ [資料台帳](design/sources.md#公園から池袋駅西口へ)

- 公園北東の案内板から横断し、コンビニと眼鏡店の角を通って、地下階段の建物側から駅前広場へ。バス通りから自販機の角を回る経路も残し、散策マップに両方を金色で表示しました。
- [平和の像](https://wonder-of-the-ikebukuro.vercel.app/?spot=peace&sky=day) の2羽の鳩と石碑、[カフェの通り側](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkdoors) と [舞台裏](https://wonder-of-the-ikebukuro.vercel.app/?spot=backstage) も更新。沿道の店と地下入口は外観までです。
- 散策地点は計121か所です。今回の照合写真は原典を参照し、ゲーム・ガイドには同梱していません。旧地点「sushi」のURLも引き続き使えます。[往復点検](design/output/walks.md) は11経路・81区間、[実景照合マップ](design/output/survey.html) は70項目です。

## v1.2.17　西口公園を一周する

[南の入口を実景と比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkgate&season=winter&compare=1) ・ [カフェと冬の並木を比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkcafe&season=winter&compare=1) ・ [夏のテラス](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkterrace&sky=day&season=summer) ・ [一周の配置図](design/output/park-loop.svg)

- 散策マップ「西口公園を一周」に10地点を追加。豊島区の写真019・020を含む計12枚の記録写真を比較できます。「散歩に戻る」で歩行に戻れます。
- 南の入口から園名板、弧を描く車止めと植え込みへ。舞台脇には楽屋口、裏には搬入口を設けました。劇場側は木のベンチと足元の光、カフェ側は木組み、テラスの家具、道路側の並木を見比べてください。
- [点検表](design/output/walks.md#西口公園を一周) の一周は228.8m、22区間。街全体では10経路・61区間です。カフェの道路側、舞台棟の両端などの推定と必要な写真は[資料台帳](design/sources.md#西口公園を一周する)にまとめています。

## v1.2.16　公園の角を両側から見る

[劇場側の並木と黒いオブジェ](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkfold&sky=day&season=summer&people=off) ・ [カフェ側の鎖越しに見るリング](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkchain&sky=day&season=autumn&people=off) ・ [ゲーム内配置図](design/output/park.svg)

散策マップの「西口公園の外周」に2地点を追加し、計100地点になりました。劇場側の植栽で曲がり、カフェ側の角を斜めに通るポールを、歩道の鎖付きの列から分けました。2枚目の視点から歩き出すとカメラは歩道に戻ります。

- 気になる場所では右上のメニューから **「この場所のリンクをコピー」**。ゲーム内の立ち位置・向き・画角・季節・時刻・天気などを記録します。自動送信はありません。コピーできない端末では表示されたURLを選択できます。
- リンクは現行版を開きます。人や車の瞬間の位置、画面の縦横比は記録しません。比較用の固定視点では開始地点を再現します。修正前の見え方を残すにはスクリーンショットも保存してください。
- [街路の点検表](design/output/walks.md) からは、人を隠して同じ区間の両端を昼・雨の夜に開けます。[区間の追加手順](design/workflow.md)

## v1.2.15　駅前でタクシーを待つ人たち

左下の地名から「タクシーと広場」「南側の通り」を開くと、新しい8地点を選べます。散策地点は計98か所です。

| 場所 | 見どころ |
| --- | --- |
| [タクシーを待つ列](https://wonder-of-the-ikebukuro.vercel.app/?spot=taxiline&sky=day) ・ [雨の日](https://wonder-of-the-ikebukuro.vercel.app/?spot=taxiline&sky=rain) | その場で20秒ほど待つと、先頭の人が乗り、次の車と列が順に前へ。地点を選び直すと最初から見られます。 |
| [リング正面の歩道](https://wonder-of-the-ikebukuro.vercel.app/?spot=ringwalk&sky=day) | 道路沿いの柵から案内板まで歩道を見渡し、中央の通り道から広場へ入れます。 |
| [地下通路入口脇の花壇](https://wonder-of-the-ikebukuro.vercel.app/?spot=islandflowers&sky=day&season=summer) | 三角形の花壇の葉と花を、奥の駅前花壇と見比べられます。 |
| [西池サイクル](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycles&sky=day) ・ [鯛焼き こがね](https://wonder-of-the-ikebukuro.vercel.app/?spot=taiyaki&sky=day) ・ [光映カメラ](https://wonder-of-the-ikebukuro.vercel.app/?spot=film&sky=day) | 自転車の壁掛け、鯛のうろこ、陳列棚のレンズを近くから。 |
| [担々麺 紅蓮](https://wonder-of-the-ikebukuro.vercel.app/?spot=tantan&sky=night) ・ [カプセル横丁](https://wonder-of-the-ikebukuro.vercel.app/?spot=capsule&sky=dusk) | 夕方から夜に店内の明かりを見比べてください。 |

「歩行者と店員」を表示すると、街の人がタクシーに乗り込む様子を観察できます。プレイヤーの乗車機能はありません。5軒は実際の建物の外周に合わせた架空の店です。店先からガラス越しに中を見られます。

## v1.2.14　公園前のバスと、夕方の横断歩道

左下の地名から「バスと横断歩道」または「北の細道」を開くと、新しい8地点を選べます。散策地点は計90か所です。人が見えないときはメニューの「歩行者と店員」で表示に切り替えてください。

| 場所 | 見どころ |
| --- | --- |
| [公園前のバス乗降](https://wonder-of-the-ikebukuro.vercel.app/?spot=boarding&sky=day) ・ [雨の便](https://wonder-of-the-ikebukuro.vercel.app/?spot=boarding&sky=rain) | 最初の約15秒はそのまま待ちます。中扉の人はベンチを回って公園へ。前扉の列は一人ずつ進み、読み取り機の前で足を止めます。同じ地点を選び直すと到着直前から見られます。 |
| [夕方の信号待ち](https://wonder-of-the-ikebukuro.vercel.app/?spot=waiting&sky=dusk) ・ [深夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=waiting&at=00:30) | 道路の両側に人が集まり、青になると前の列から歩き出します。奥の駅舎を目印に、同じ角で時間帯を変えてみてください。 |
| [自販機のある角](https://wonder-of-the-ikebukuro.vercel.app/?spot=junction&sky=day) | 手前の柵と縁石のカーブ、点字ブロックの先の警告ブロック、車道と歩道の境目に注目。 |
| [理容マツバ](https://wonder-of-the-ikebukuro.vercel.app/?spot=barber&sky=day) ・ [喫茶 銀の椅子](https://wonder-of-the-ikebukuro.vercel.app/?spot=parlor&sky=dusk) ・ [花と枝 風](https://wonder-of-the-ikebukuro.vercel.app/?spot=bouquet&sky=day) | 同じ通りの片側に、理容椅子、コーヒー器具、花鉢が並びます。斜めからも奥行きを見られます。 |
| [つけ麺 小町](https://wonder-of-the-ikebukuro.vercel.app/?spot=tsukemen&sky=night) ・ [弦楽器工房 奏](https://wonder-of-the-ikebukuro.vercel.app/?spot=guitar&sky=day) | 向かいの2軒。夜の22時にすると工房は閉まり、つけ麺店は営業を続けます。 |

バスは街の人が利用します。プレイヤーの乗車は未対応です。新しい5軒は実在する建物の輪郭に合わせた架空の店で、歩けるのは店先までです。位置の根拠と推定箇所は[資料台帳](design/sources.md)にまとめました。

## v1.2.13　西口公園の角で

画面左下の地名を押し、散策マップの「街の交通」を開きます。追加した2地点は同じ角を道路の両側から見たものです。

| 場所 | 見どころ |
| --- | --- |
| [駅側の横断歩道](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkedge&sky=day) | 正面にグローバルリング、右にバス案内板と二段の銀色の柵。信号が変わると、人がすれ違いながら渡ります。 |
| [公園角のバス案内板](https://wonder-of-the-ikebukuro.vercel.app/?spot=busmap&sky=day) | 5秒ほど待つと青緑のリュックの人が到着します。地図を見た後、晴れた昼は噴水へ。[雨の夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=busmap&sky=rain)は公園沿いのバス停へ直行します。 |
| [雨の路地](https://wonder-of-the-ikebukuro.vercel.app/?spot=narrow&sky=rain) | 喫茶店前ですれ違うとき、肩と足の運びに加えて傘の傾きも変わります。[駅の夕方](https://wonder-of-the-ikebukuro.vercel.app/?spot=commute&sky=rain&at=19:05)でも試せます。 |

新しい案内板はゲーム内の地図です。現地ののりば番号や運行情報は掲載していません。[配置の根拠](design/sources.md) ・ [歩行の検証](design/shops.md)

## v1.2.12　雨の散歩

画面左下の地名を押し、散策マップの「雨の散歩」から場所を選ぶと、雨の夜の短い場面を繰り返し試せます。選び直すと、その場所の人が歩き始めるところから見られます。

| 場所 | 見どころ |
| --- | --- |
| [軒先でひと休み](https://wonder-of-the-ikebukuro.vercel.app/?spot=awning&sky=rain) | 中華そば店の券売機の横で傘を閉じる人を、約15秒見てみてください。左のコンビニの前では、別の人が雨上がりを待ちます。 |
| [雨の路地ですれ違う](https://wonder-of-the-ikebukuro.vercel.app/?spot=narrow&sky=rain) | 喫茶店の庇と反対側の室外機の間で、向かい合う二人が速度を変え、肩や傘を傾けて通ります。 |
| [バス停で雨宿り](https://wonder-of-the-ikebukuro.vercel.app/?spot=busroof&sky=rain) | 公園沿いのベンチ脇で小休止。20秒ほど待つと、歩道に戻って傘を差し直します。 |

[タクシー乗り場](https://wonder-of-the-ikebukuro.vercel.app/?spot=lunch&sky=rain)や[JRの窓口前](https://wonder-of-the-ikebukuro.vercel.app/?spot=viewplaza&sky=rain)でも、屋根の下に留まる人がいます。人が着いたら、右上の月のボタンで雨をやませてみてください。三人称視点では自分の傘の開閉も確認できます。

## v1.2.11　駅と劇場の一日

右上のメニューで「駅と劇場の一日」を開くと、時刻と視点をそろえて見比べられます。時刻が止まっていても人は歩き続けます。同じボタンを押すと場面を最初から再生します。

- 西口中央の[朝](https://wonder-of-the-ikebukuro.vercel.app/?spot=commute&at=07:55)は駅へ、[夕方](https://wonder-of-the-ikebukuro.vercel.app/?spot=commute&at=18:10)は広場へ向かう人が多めです。[正午のタクシー乗り場](https://wonder-of-the-ikebukuro.vercel.app/?spot=lunch&at=12:04)では待ち合わせがあり、[深夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=commute&at=02:00)はまばらになります。人数は演出用の設定です。
- 東京芸術劇場の架空の公演「西池のワルツ」は14〜16時と19〜21時。[開演20分前](https://wonder-of-the-ikebukuro.vercel.app/?spot=curtain&at=18:40)と[終演5分後](https://wonder-of-the-ikebukuro.vercel.app/?spot=curtain&at=21:05)で、両側のドアを通る向きが変わります。公園の歩行者、観客、駅の通行人は前方の人やプレイヤーとの間合いを見て歩きます。
- [OWNDAYS 池袋西口店](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&sky=dusk)は外と窓越しの展示まで。10〜21時に点灯します。[ゲームセンター前の地下階段](https://wonder-of-the-ikebukuro.vercel.app/?spot=arcadestairs&sky=day)は公園側に向かって下り、踊り場で引き返せます。段数と下端は推定です。散策地点は全77か所です。

## v1.2.10　西口を出て左へ

- [第一西池ビル](https://wonder-of-the-ikebukuro.vercel.app/?spot=taito&sky=day)の正面に、タイトーステーション池袋西口店の赤い看板と映像用の画面、7〜9階の窓文字、左の青い縦看板を配置しました。正面と屋上の形状は[地理データ](design/data.md)、撮影時期や確認範囲は[資料台帳](design/sources.md)に記録しています。
- [夕方](https://wonder-of-the-ikebukuro.vercel.app/?spot=games&sky=dusk)と[雨の夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=games&sky=rain)に、店先で2人を待ってみてください。合流する場所が変わります。メニューの「仕事帰りの寄り道」から何度でも見直せます。
- 10時〜24時は[1階入口](https://wonder-of-the-ikebukuro.vercel.app/?spot=prizes&sky=dusk)から中に入り、中央の島を一周できます。内装、景品、住人の行動は創作です。現段階でプレイヤーが台を操作する機能はありません。閉店時に店内にいる場合は外に出られます。
- [通勤時間の横断歩道](https://wonder-of-the-ikebukuro.vercel.app/?spot=rush&sky=morning)では、2人の行き先を朝は駅、夕方は通りに切り替えます。青が短くなると次の信号を待ちます。散策地点は全71か所です。

## v1.2.9　階段上の柱と西口を歩く人

- [広場から駅へ](https://wonder-of-the-ikebukuro.vercel.app/?spot=piers&sky=day&people=off) は3本の黄柱と右側の通路を見比べる地点です。スマホは横画面がおすすめです。[階段から見返す](https://wonder-of-the-ikebukuro.vercel.app/?spot=westexit&sky=day&people=off)と、茶色い角柱の間からガラスのエレベーターが見えます。
- [駅から広場へ](https://wonder-of-the-ikebukuro.vercel.app/?spot=square&sky=day) 点字ブロックをたどり、[駅前信号から](https://wonder-of-the-ikebukuro.vercel.app/?spot=rotaryapproach&sky=day) 駐車場の入出庫路と分離帯を見返せます。[公式写真との照合](design/rotary-check.md)
- 当時の駐輪場の仮表示は v1.2.24 に撤去しました。[資料台帳](design/sources.md) と [照合マップ](design/output/survey.html) で、地上の表示と未確認の接続先を分けています。
- [晴れの昼](https://wonder-of-the-ikebukuro.vercel.app/?spot=appointment&sky=day) と [雨の夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=appointment&sky=rain) に、橙のリュックの人が友人と会い、カフェに寄って公園北側へ戻ります。右上メニューの「橙のリュックの人」から何度でも見られます。ゲーム内の服装は季節で変わります。
- 全67地点。PCとスマホ相当のChromiumで、柱と通路の当たり判定、点字の分岐、住人の晴雨両方の行程を確認しました。俯瞰の[9点のずれ](design/output/photo5.md)は平均4.7pxです。前版の3.8pxから増えたのは、正面と階段上の柱の並びを優先したためです。

## v1.2.8　写真5による再照合

- [西口広場を見渡す](https://wonder-of-the-ikebukuro.vercel.app/?spot=panorama&sky=day) で銀色の壁、JRの駅名標、3本の黄色い柱と、植栽付きの屋根3つ、ガラスの昇降機を見比べられます。歩き始めると地上の視点になります。
- [中央出口と広場](https://wonder-of-the-ikebukuro.vercel.app/?spot=plazafront&sky=day) から、曲面屋根の横の点字ブロックをたどれます。茶色のタイル帯は道路の縁まで続きます。歩行経路・開始位置・街灯も調整しました。
- [車の地下駐車場](https://wonder-of-the-ikebukuro.vercel.app/?spot=parking&sky=day) では、入口を示す白線と矢印、赤いタクシー専用帯、分離帯上のP標識を調整。タクシーは専用帯を通って戻ります。実際の回送経路や地下への走行は再現対象外です。
- [西口の実景照合マップ](design/output/survey.html) と [目印の計算表](design/output/photo5.md) は開発用の別ファイルです。Node.js 24 と npm で `npm ci` の後、`npm run survey` で更新できます。[手順と役割](design/workflow.md)・[使用資料と追加調査](design/sources.md) も参照してください。写真に写らない区間、寸法、看板の一部は推定です。

## v1.2.7　西口広場と車道沿いの階段（当時の仮配置）

[写真5に合わせた俯瞰](https://wonder-of-the-ikebukuro.vercel.app/?spot=panorama&sky=day) では、JRと東武の看板から広場の縁に向かって屋根の位置を見比べられます。移動を始めると歩道に降ります。駅ビルは北側の高層棟、ガラスの中央棟、通りに沿って折れる低層棟を作り分けました。

- [北側](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycle-north&sky=day) と [公園側](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycle-south&sky=day) の階段を追加。当時は駐輪場と仮定しており、現在は写真に合わせて駐車場と駅の地下通路の案内に更新済みです。
- [タクシー乗り場](https://wonder-of-the-ikebukuro.vercel.app/?spot=taxi&sky=day) は濃い色の屋根の1か所です。車線間の島は中央分離帯とし、短い横断歩道、歩行者の経路、乗車用設備を撤去しました。地下駐車場入口の視点は広場側になりました。
- 地点は全64か所、実景比較は10か所です。提供された写真は位置合わせにのみ使い、配布物には収録していません。広告、店の細部、地下の意匠は創作です。寸法は実測値ではありません。

## v1.2.6　池袋駅西口のロータリー（旧配置）

[写真5に近い俯瞰でスタート](https://wonder-of-the-ikebukuro.vercel.app/?spot=panorama&sky=day) すると、駅を正面に、右手前の横断歩道から左手の駐車場まで見渡せます。ドラッグやスワイプで周囲を見回せます。移動操作で視点が歩道の高さまで下がります。画面左下の地名から「ロータリーとタクシー乗り場」を開くと、各地点へ直接移れます。

- [乗り場](https://wonder-of-the-ikebukuro.vercel.app/?spot=taxi&sky=day) では、先頭のタクシーが発車すると後ろの車が順に進みます。PCは5台、スマホは4台が専用の車線を周回します。
- [地下駐車場の入口](https://wonder-of-the-ikebukuro.vercel.app/?spot=parking&sky=day) は当時の短い横断歩道を渡った安全地帯から見られます。青い看板の下を通る車両用スロープ、壁の赤い帯、六角形の換気口を再現しました。駐車場内部やタクシーの乗車機能はありません。
- [駅前広場の角](https://wonder-of-the-ikebukuro.vercel.app/?spot=zebra&sky=day) には二方向の横断歩道があります。[大通り側](https://wonder-of-the-ikebukuro.vercel.app/?spot=westview&sky=day) からは横断する人と車列、[雨の夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=panorama&sky=rain) には濡れた舗装と街灯が見えます。
- 全62地点、実景写真との比較は10地点。提供写真は作品や配布資料には収録していません。写真から読み切れない寸法や交通の流れは散策用に調整しました。

## v1.2.5　中央出口とJR側の店舗

- [駅前広場の正面](https://wonder-of-the-ikebukuro.vercel.app/?spot=plazafront&sky=day) から見ると中央出口の右手がガラス張りの [エレベーター](https://wonder-of-the-ikebukuro.vercel.app/?spot=lift&sky=day) です。左手の平屋根の手前に花壇があり、JR側に回ると [地下への階段](https://wonder-of-the-ikebukuro.vercel.app/?spot=hope&sky=day) を下りられます。エレベーターは行き先をタップ、またはEキーで乗降できます。地下での接続は短い再現区間です。
- [階段を上がったところ](https://wonder-of-the-ikebukuro.vercel.app/?spot=westexit&sky=day) は吊り下げの案内板、太い柱、横梁の広告と奥の柱を区別しました。[テイクアウト窓口](https://wonder-of-the-ikebukuro.vercel.app/?spot=takeout&sky=day) の右手を奥に下げました。
- [JRの駅名看板と店舗](https://wonder-of-the-ikebukuro.vercel.app/?spot=jrfront&sky=day) を見て、緑の [びゅうプラザ](https://wonder-of-the-ikebukuro.vercel.app/?spot=viewplaza&sky=day) に入れます。ゲーム内は9〜19時営業。閉店後も店内からは退出できます。実際の営業状況を示すものではありません。
- 全57地点、写真比較は10地点。今回提供された6枚は形状と並びの照合に使い、配布物には収録していません。

## v1.2.4　カフェの先の屋外広場

- [駅の黄色い案内板](https://wonder-of-the-ikebukuro.vercel.app/?spot=westexit&sky=day)を抜けると、[屋外広場](https://wonder-of-the-ikebukuro.vercel.app/?spot=square&sky=day)の右手にガラスの曲面屋根、左手に赤い看板のある平屋根が見えます。3つの屋外階段はすべて下りられます。
- [公園側の階段](https://wonder-of-the-ikebukuro.vercel.app/?spot=hope&sky=day)から地下1階へ下り、短い通路を直進します。扉が開いたら中に入り、画面の「地上へ」かPCのEキーを押してください。反対に[エレベーター](https://wonder-of-the-ikebukuro.vercel.app/?spot=lift&sky=day)から下りて階段で戻ることもできます。移動中に視点を操作すると自動の振り向きが解除されます。残りの階段は地下のシャッターまで、駅中央の地下とは未接続です。
- JR側に[ふくろう親子の花壇](https://wonder-of-the-ikebukuro.vercel.app/?spot=owls&compare=1)、ロータリー沿いに[季節の花壇](https://wonder-of-the-ikebukuro.vercel.app/?spot=beds&sky=day)を作りました。豊島区の写真040を追加し、全54地点のうち10地点で写真比較ができます。
- 公開写真・地図と推定箇所を [資料メモ](design/data.md) と [出典ページ](https://wonder-of-the-ikebukuro.vercel.app/credits.html) にまとめました。地下通路の形、エレベーターの扉、花壇の厳密な位置は未確認です。

## v1.2.3　東武の看板の下と、階段を上って右の店

- [西口駅前広場](https://wonder-of-the-ikebukuro.vercel.app/?spot=forecourt&sky=day) から東武の駅名看板を目印に進むと中央階段です。公園側に約16.5 m、駅の奥に7.5 m移し、上ったところの広場を広げました。移動量はゲーム内の値です。
- [階段の上](https://wonder-of-the-ikebukuro.vercel.app/?spot=landing&sky=day) から[黄色い案内板](https://wonder-of-the-ikebukuro.vercel.app/?spot=westexit&sky=day) の手前で右へ。スターバックスをモデルにした [角の店](https://wonder-of-the-ikebukuro.vercel.app/?spot=roastery&sky=dusk) には階段側の自動ドアから入れます。[入口からカウンターを見る](https://wonder-of-the-ikebukuro.vercel.app/?spot=coffeebar&sky=day) と、ガラスケースの焼き菓子やドリンクの機材が見えます。散策用で、注文機能はありません。
- [テイクアウト窓口](https://wonder-of-the-ikebukuro.vercel.app/?spot=takeout&sky=day) は広場側です。ご提供の写真から赤茶色の壁、折り畳まれた日よけ、ガラスの引き戸、カップ、案内用ポール、立て看板、格子照明を作りました。写真そのものは同梱していません。
- 散策地点は49か所、写真比較は9地点です。柱の間隔、店内の配置は推定です。マークやメニューは独自に制作しました。ゲーム内では7時から22時まで入れます。閉店後も店内から外に出られます。

## v1.2.2　池袋駅西口（中央）の地上と地下

- [駅前広場](https://wonder-of-the-ikebukuro.vercel.app/?spot=forecourt&sky=day) から西口の駅名看板へ進み、[下り階段](https://wonder-of-the-ikebukuro.vercel.app/?spot=steps&sky=day) を下りてください。地下1階で振り返ると、向かって右の上りエスカレーターで広場に戻れます。乗り口から先は操作を離しても進みます。この時点では屋外の地下入口は景観用でした。
- [地下から見上げる西口](https://wonder-of-the-ikebukuro.vercel.app/?spot=concourse&compare=1) で豊島区の写真050と比較できます。散策マップの「西口公園から池袋駅へ」に3地点を追加しました。全44地点、実景比較は9地点です。
- 2021〜2022年の記録写真に、2026年3月の駅前写真と鉄道各社の案内図を突き合わせた再現です。確認した箇所と推定した箇所は [出典と再現範囲](public/credits.html) にまとめています。

## v1.2.1　通りの店と働く人

- 散策地点は41か所です。画面左下の地名から「路地と大通りの店」を開くと、新しい6軒に移動できます。カフェを除いた路面の立体店舗は16軒から22軒、通常表示の平面店舗は119区画から53区画になりました。建物ごとに道路に面した正面を選び、立体店舗のある建物に平面の店先は割り当てません。店内は通りから見える範囲を再現しています。
- [炭焼き 梢](https://wonder-of-the-ikebukuro.vercel.app/?spot=skewers&sky=night) と [町中華 双葉](https://wonder-of-the-ikebukuro.vercel.app/?spot=wok&sky=night) は東の路地で向かい合っています。[洋菓子 ミモザ](https://wonder-of-the-ikebukuro.vercel.app/?spot=patisserie&sky=day) と [うつわ 土と音](https://wonder-of-the-ikebukuro.vercel.app/?spot=pottery&sky=day) は昼間のショーケース、[みどり薬局](https://wonder-of-the-ikebukuro.vercel.app/?spot=pharmacy&sky=dusk) と [カレー食堂 太陽](https://wonder-of-the-ikebukuro.vercel.app/?spot=curry&sky=dusk) は夕方の大通りから眺められます。屋号、品ぞろえや営業時間は架空です。
- [裏通りの自販機](https://wonder-of-the-ikebukuro.vercel.app/?spot=service&sky=day) には立体の缶とボトル、温冷と価格表示、決済端末を加えました。近くの壁際に事業ごみの袋や分別箱、空き瓶のケース、段ボール、電力量計を分散配置しました。小物は景観用です。
- [9時の出勤](https://wonder-of-the-ikebukuro.vercel.app/?spot=records&demo=open) と [21時の退勤](https://wonder-of-the-ikebukuro.vercel.app/?spot=records&demo=close) を再生できます。開店時は店員が画面の外から入口まで歩く時間が加わります。左右の経路がすべてカメラに収まる場合は、閉まったシャッターの内側から営業を始めます。閉店後はカメラに映っている間は姿を保ち、歩道の経路の端に着くと立ち止まります。劇場・カフェでも退出後の消去を画面外まで待ちます。
- [劇場の天井](https://wonder-of-the-ikebukuro.vercel.app/?spot=4&sky=night) の梁と照明をガラス屋根に収め、西口や・茶の香の上階に自動で付いていた看板を取り除きました。

## v1.2.0　公園から池袋駅西口（中央）へ

- [公園北側の横断歩道](https://wonder-of-the-ikebukuro.vercel.app/?spot=towest&sky=day) から、駅入口のひさしの下まで約170m歩けます。左下の地名をタップすると、散策マップに現在地と道順が表示されます。金色の点線をたどるか、地名を選んで直接移動してください。散策地点は6か所増えて35地点です。
- [西口の大通り](https://wonder-of-the-ikebukuro.vercel.app/?spot=avenue&sky=dusk) と [駅前のバス乗り場](https://wonder-of-the-ikebukuro.vercel.app/?spot=rotary&sky=day) に停車中のバス、シェルター、歩道の防護柵を追加しました。信号付き横断歩道は合計6か所。運転中の車両は自転車を含めてPC16台、スマホ14台です。
- [駅のひさしの下](https://wonder-of-the-ikebukuro.vercel.app/?spot=porch&at=08:00) で待ち合わせをする人、バスを待つ人がいます。駅前専用の12経路に、朝夕のピーク時にはPCで最大21人、スマホで最大12人が加わります。v1.2.0 時点では地下道・改札内・百貨店の各階は範囲外でした。
- 豊島区の [駅前の写真042](https://wonder-of-the-ikebukuro.vercel.app/?spot=station&compare=1) と [冬の写真029](https://wonder-of-the-ikebukuro.vercel.app/?spot=lights&compare=1) を追加し、実景比較は8地点になりました。冬季の16時30分から日付が変わるまでイルミネーションが点灯します。「西口のイルミネーション」を選ぶと冬の夜が始まります。[雨の夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=lights&sky=rain&season=winter) では、路面に映る看板や照明も見られます。

## v1.1.1　バス通りと閉館の風景

- [北側のバス停](https://wonder-of-the-ikebukuro.vercel.app/?spot=bus&sky=day) で車輪のバルブや印を見てください。停車時は回転を止め、発進すると前後輪が走行距離に応じて回ります。車内のつり革、運転席、乗客、窓の映り込みを加えました。[横断歩道](https://wonder-of-the-ikebukuro.vercel.app/?spot=crossing&sky=day) ではセダンとワゴンの屋根や窓、座席の違いが見えます。
- [豊島区のまち歩きアルバム](https://adeac.jp/toshima-history/top/topg/07graphics/photo/09nishiikebukuro.html) の西池袋 002・004・006・042 を参照し、西口周辺の角枠、横桟、チェーンの意匠を取り入れました。防護柵は19区間です。現地での位置や延長を測量したものではありません。バス乗降口、横断歩道、点字ブロックの経路に合わせて調整しました。
- [鮨 よし野と茶の香](https://wonder-of-the-ikebukuro.vercel.app/?spot=sushi&at=15:00)、[青果まるみ](https://wonder-of-the-ikebukuro.vercel.app/?spot=produce&at=15:00)、[立喰いそば 坂道](https://wonder-of-the-ikebukuro.vercel.app/?spot=soba&at=20:00) が増えました。屋号、業種、内装、営業時間は架空です。平面の店先を減らし、[裏通り](https://wonder-of-the-ikebukuro.vercel.app/?spot=service&sky=day) には自販機、分別ごみ箱、室外機や壁だけの区画があります。
- 閉館時の動きは [劇場の案内所](https://wonder-of-the-ikebukuro.vercel.app/?spot=atrium&demo=exit) と [カフェのカウンター](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&demo=exit) から再生できます。「≡」の「開店と店じまい」からも再生できます。21時59分から数秒で22時に切り替わります。時刻変更や散策地点の移動で実演は終了します。退館中は自動扉が開き、外からの新規入館はできません。営業再開時は逆の経路で持ち場に戻ります。

## v1.1.0　街の一日と交通

- [公園東の横断歩道](https://wonder-of-the-ikebukuro.vercel.app/?spot=crossing&sky=day) で10秒ほど待つと、車両信号の青から黄、赤を経て歩行者信号が青に変わります。車が残れば待ち時間が延びます。東側は左側通行、北側はバスと乗用車の周回路です。4か所の横断歩道で歩行者は青の間に渡り始め、青の点滅中に新たな横断は始めません。車と自転車は雨で減速し、前車、横断待ちの信号や車道にいるプレイヤーに応じて停止します。
- [公園北のバス停](https://wonder-of-the-ikebukuro.vercel.app/?spot=bus&sky=morning) では、バスが約7秒停車してから発車します。PCは14台、スマホは12台で、自転車を含みます。車両は街を行き交う演出です。プレイヤーは徒歩で散策します。信号の位置と周期、交通量、カーブの形状やバスのダイヤはゲーム用の推定と創作です。
- [9時の開店](https://wonder-of-the-ikebukuro.vercel.app/?spot=records&demo=open) と [21時の閉店](https://wonder-of-the-ikebukuro.vercel.app/?spot=records&demo=close) は「≡」の「開店と店じまい」からも繰り返し再生できます。路面の立体店舗では消灯、店員の退店、シャッターの下降までが約12秒です。開店時は逆順です。時刻が戻るとその位置から折り返します。平面の店は照明とシャッターの変化のみ、24時間営業のコンビニは常時点灯です。
- [閉館後の東京芸術劇場](https://wonder-of-the-ikebukuro.vercel.app/?spot=atrium&at=23:00) は両入口、[閉店後のカフェ](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&at=23:00) は公園側の自動ドアが施錠されます。劇場は9時〜22時、カフェは7時〜22時の設定で、閉館後も中から退出できます。実際の施設の営業案内とは異なります。
- 12通りの体型をベースに肩、腕、腰、身長、厚み、前傾姿勢を調整しました。近景と遠景の人物モデルは約17〜24mで同じ骨格を使って滑らかに切り替えます。小物類は距離に合わせて変化します。通勤、昼食、夕食の各時間帯でバス停、路面店、東の路地の人出が変わります。

## 時刻と店舗

- [東の路地の古書店](https://wonder-of-the-ikebukuro.vercel.app/?spot=books&at=15:00)の両隣は酒店とパン屋です。「≡」の「東の路地　店先の比較」で同じ位置と向きから3店の平面版と立体版を切り替えます。「店の前へ」は3店すべてが営業している15時に移動します。`detail=flat` で平面版から始まります。立体版は窓、奥行きのある棚、商品、カウンター、庇などを描き、離れると商品から順に省略します。切替は表示の比較用で、平面版でも立体モデルを保持します。
- 「≡」で街の時刻を1分単位で選択できます。`at=HH:MM` で指定した時刻が優先され、自動進行中は朝から夜まで約3分で一巡します。設定画面の三角形数と描画回数は直前のメイン描画での値です。影や反射用の別描画、端末のフレームレートは含みません。
- [5月の噴水](https://wonder-of-the-ikebukuro.vercel.app/?spot=2&season=spring&at=19:44)は19時51分に停止します。[夏限定の水盤](https://wonder-of-the-ikebukuro.vercel.app/?spot=2&season=summer&at=12:16)は通常の休止時間にも水面が広がります。公園公式の[2026年の案内](https://globalring-theatre.com/news/)を年間モデルとし、4月28日〜12月7日の8時から20時まで、毎時00・20・40分から11分間、8月3日〜9月30日の12時から17時は特別演出を連続運転として表現しています。冬季は停止します。催事、臨時点検、翌年の再開日は連動しません。手動の季節は5月15日・8月18日・10月15日・1月15日を使います。
- 道沿いの立体店舗は店ごとに開閉し、通りの平面店舗も業種別に開閉します。コンビニは終日営業です。カフェはゲーム内で7時〜22時の営業とし、閉店時も中からは出られます。営業時間と店員の動きは創作です。店舗のない建物や上階の広告は個別の営業を表しません。
- PLATEAUの建物と道路を使い、壁面区画の5点で正面の空きと接道を調べます。3.5m以内に別の外壁がある面や間口の狭い面、道路のない中庭は一般店舗の割り当てから除きます。点字ブロックの位置は映像と通行の整合のために推定した経路です。現地のバリアフリー案内には使えません。

## 散策コース

- [昼のアトリウム](https://wonder-of-the-ikebukuro.vercel.app/?spot=atrium&sky=day) から円形の吹き抜けを回り、ガラス屋根の方向へ戻ります。公園側の2か所に自動扉があります。エスカレーターと階段は眺める範囲です。
- [カフェの窓辺](https://wonder-of-the-ikebukuro.vercel.app/?spot=window&sky=rain) からは、雨の広場が見えます。テラスから入る場合は、店を正面に見て左手の自動扉からカウンター沿いを進んでください。
- [東の路地](https://wonder-of-the-ikebukuro.vercel.app/?spot=alley&sky=rain) は中華そば 梟と餃子酒場 池ふくの間から東へ抜けられます。立ち飲み屋、喫茶店、ラーメン屋を追加しました。提灯と濡れた路面を見比べられます。
- [バス停](https://wonder-of-the-ikebukuro.vercel.app/?spot=bus&sky=dusk) は公園の北側にあります。乗車機能はありません。
- 左下の地名か M キーで散策マップを開きます。水色の矢印が現在地と向きです。地図の地名、下の地点一覧、比較写真を押して移動できます。移動先の地名は歩き出した後も最後に選んだ地点を表します。
- 「≡」の「環境音・足音」で音をオンにできます。噴水や道路からの距離、屋内外、雨や歩行に応じてブラウザで音を合成します。初期設定はオフです。
- [噴水で待ち合わせ](https://wonder-of-the-ikebukuro.vercel.app/?spot=meet&sky=morning&cycle=1) から始めると、先に着いた一人が相手を待ち、二人で劇場方面へ向かいます。左下の散策地点から「噴水で待ち合わせ」を選ぶと、二人の待ち合わせをもう一度見られます。
- 「≡」の「時間と天気を動かす」で、朝、昼、夕暮れ、夜、雨の夜を約3分で一周します。上部の天気ボタンと設定内の「朝の光」は固定表示です。散策地点や設定を開いたときと写真比較中は自動進行が止まります。比較中は人物が非表示になり、資料に合わせた天気になります。
- 季節の標準設定は東京の暦です。設定から四季を指定して、木陰のベンチ付近の葉の量や色を比較できます。通行人と店員の表示も切り替えられます。
- カフェを含めて計17店に立体の内装があります。路面の16店は歩道から眺める形式です。コンビニの傘は雨の夜に少なくなります。建物の位置と向きは PLATEAU に基づき、路面店の業種、屋号、内装は創作です。買い物や注文はできません。
- 写真04「東京芸術劇場」で、手前の黒いオブジェの輪郭、背景のひさし、ガラス屋根の位置を比較できます。写真05「木陰のベンチ」で同じオブジェを別方向から確認できます。
- 一人称・三人称のどちらでも、スワイプ・ドラッグした方向にカメラが向きます。

## まず試すこと

1. 広場を見渡してから、左下の地点名で撮影地点を選びます。地点ごとに推定した向き・画角・光の条件に移動します。
2. 「実景と比較」で中央の境界線を左右に動かします。撮影時の縦横比に合わせるため、スマホは横向きがおすすめです。地点を変えずに「散歩に戻る」を押すと移動前の視点と天候に戻ります。
3. 散歩中に右上の太陽・夕日・月・雨雲を切り替え、路面の照り返しや劇場のガラスを見比べます。「≡」で画質を軽量にできます。

スマホは左スティックで移動、空いた場所をスワイプして視点移動。足跡で歩く・走る、人型または目のアイコンで三人称・一人称を変更します。

PC は WASD または矢印で移動、Shift で走り、ドラッグで視点移動、ホイールでズーム。V で視点切り替え、M で地点一覧、R で構図をリセット、C で実景比較、Esc で比較を終了、H で表示を切り替えます。

URL の spot は 1〜6 または cafe / meet / izakaya / mart / ramen / gyoza / rice / flowers / atrium / gallery / counter / window / alley / bus / charcoal / records / noodles / books / crossing / sushi / produce / soba / service / station / lights / porch / rotary / avenue / towest / skewers / wok / patisserie / pottery / pharmacy / curry / forecourt / steps / concourse / landing / roastery / coffeebar / takeout / westexit、sky は morning / day / dusk / night / rain、view=third は三人称、compare=1 は比較開始です。cycle=1 で自動進行、season=spring / summer / autumn / winter で季節指定、people=off で通行人・店員非表示です。比較時は写真の光の条件を使います。URL は地点単位で、散歩中の座標は保存しません。

## 再現範囲

水盤を基準に東西228m・南北210mの地上区画に加え、西口の階段から地下1階の一部まで歩けます。劇場1階とカフェの一部にも入れます。区画寸法は地上の外接矩形です。出典と推定範囲は [ゲーム内資料](public/credits.html)、地理データの処理方法と配置図の照合値は [地理データ](design/data.md) に記載しました。写真と3Dではレンズ、撮影位置、舗装や外装、照明が異なります。記録写真に写る通行人、催事、雨の日の実測記録は含んでいません。

人物には新たに生成した架空の成人16人の顔素材を使用し、既存の歩行用骨格に輪郭や鼻筋、髪色、眼鏡を組み合わせています。春のシャツ、夏の半袖、秋の重ね着、冬の防寒着を季節に合わせて変更します。横断歩道を渡る人を含めて通行人は最大PC46人、スマホ30人です。うち16人には朝、昼、夕方、夜で変わる行き先を設定しました。店舗・案内所の人が18人、ベンチで冊子を読む人が2人います。同時に見える人数は場所や距離で変化します。個々の住人の丸一日の生活、全域の地上と主要な地下道、他の施設の屋内、昭和と未来、物語は今後の開発範囲です。

## 開発と検証

Node.js 24 と npm を使います。地理データと資料写真を同梱しており、通常の起動時に再取得する必要はありません。

- npm ci で依存を復元し、npm run dev で開発用サーバーを起動します。
- npm run deploy:check でテスト、型検査、本番ビルド、配布ファイルの検査を行います。外部への配信はありません。
- npm run preview でビルドした dist を配信します。直接ファイルを開くと地図の読み込みが制限されるため HTTP で開きます。
- ビルド後の `npm run test:startup` で WebGL 無効時の案内、取得の遅延、手動再試行、描画器の初期化、軽量起動、通信・データ異常を検査します。成功時には WebGL 2 の実描画ができる Chromium が必要です。
- ビルド後の npm run test:browser で Chromium による PC とスマホの操作・遷移を検査します。CHROME 環境変数で実行ファイルを指定できます。既定では描画命令を省略します。npm run test:browser -- --render で描画結果も保存できます。OUT で出力先を指定できます。
- ビルド後の `node workbench/shopkit/compare.mjs seven crate mini` で同じ位置・視線のゲーム画面と描画量を保存。詳細は[陳列部品と撮影方法](workbench/shopkit/README.md)を参照してください。
- ビルド後の `npm run test:clock` は冬の17時34分に東武アネックス前から街時計を見て、針が動いた後も時計の柱・花壇・低木の色が保たれるか、PC幅とスマホ幅で検査します。
- 3店の新旧比較はビルド後に `npm run test:atelier`。画角の保持、タッチ、戸口、旧版への復帰と再読込、遠近の切り替えを確認します。`npm run measure:atelier` で同じ画角の描画時間と形状容量を記録します。[撮影と測定の手順](workbench/atelier/README.md)
- 西口の街路は `npm run test:fronts` で取得失敗時の復旧、見え方、閉店後の変化と解放を確認します。`npm run measure:fronts` で同じ画角での描画量を比較できます。[制作・検証の手順](workbench/fronts/README.md)
- ビルド後の `npm run test:retail` で、通常・軽量の39か所117視点、公園から路地の往復、距離の切り替え、天候、閉店時の移動、縦横の回転を検査します。OUT で画面の保存先を指定できます。
- ビルド後の `npm run test:optician` で店舗の読込・再訪・復旧と旧版の切り替えを実描画で検査します。負荷の比較は `npm run measure:optician` で再現できます。[制作データと測定方法](workbench/owndays/README.md)を参照してください。
- ビルド後の `npm run test:districts` で公園の境界3往復、雨天の7地点7周、街区の解放、反射、画面回転と計測パネルを検査します。描画を省いた検査です。
- `RESULTS=/tmp/west.json npm run measure` で4地点の春の昼・雨夜を2種類の画面で実際に描画します。`BASE` で別のビルドを指定できます。[比較条件と読み方](design/performance.md)を参照してください。
- `npm run survey` で [照合マップ](design/output/survey.html) と [写真5の計算表](design/output/photo5.md) を再生成します。変更時は元データと生成結果を同じコミットで更新します。

## 本番の更新

[本番サイト](https://wonder-of-the-ikebukuro.vercel.app/) は Vercel の既存プロジェクトを使います。Git 連携の設定後は、`main` への push を契機に `npm run deploy:check` を実行し、合格した `dist/` だけを配信します。バージョン番号の更新だけではデプロイしません。

詳しくは [初回連携、動作確認、手動復旧](docs/deployment.md) を参照してください。認証情報、端末固有の接続設定、ビルド結果は追跡しません。
