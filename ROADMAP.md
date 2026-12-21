# Wonder of the Ikebukuro 開発ロードマップ

[本番で歩く](https://wonder-of-the-ikebukuro.vercel.app/) ・ [各版のガイド](docs/README.md) ・ [実景の制作手順](design/workflow.md) ・ [配信手順](docs/deployment.md)

**現在は v1.2.21。フェーズ2では歩いて見える街の細部を優先しています。** 公園北のバス通りを更新しました。[独立レビューと修正記録](design/reviews/v1.2.21.md)

完成形は、昭和後期・現在・約50年後の池袋を行き来する長編ミステリーです。未来で街の一部が消えた理由を追い、過去への介入で結末が変わります。事件を追わずに散歩を続けることもできます。

## どこまで歩けるか

| 公開済みの版 | 主な到達点 | 試す場所 |
| --- | --- | --- |
| v0.5.0〜v0.6.0 | 西口公園、劇場前、カフェ、立体店舗、噴水と待ち合わせ | [公園の雨の夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=2&sky=rain) |
| v1.0.0〜v1.1.1 | 劇場1階、季節の服装、店の開閉、車両と信号、横断する人 | [劇場](https://wonder-of-the-ikebukuro.vercel.app/?spot=atrium&sky=day) ・ [閉店風景](https://wonder-of-the-ikebukuro.vercel.app/?spot=records&demo=close) |
| v1.2.0〜v1.2.8 | 公園から駅への約170m、西口中央の階段、地下1階の一部、広場とロータリー | [公園から駅へ](https://wonder-of-the-ikebukuro.vercel.app/?spot=towest&sky=day) ・ [駅前の俯瞰](https://wonder-of-the-ikebukuro.vercel.app/?spot=panorama&sky=day) |
| v1.2.9 | 中央出口の柱と通路、駐車場の入出庫路、晴雨で変わる住人の待ち合わせ | [階段上](https://wonder-of-the-ikebukuro.vercel.app/?spot=westexit&sky=day) ・ [比較ガイド PDF](docs/guides/v1.2.9.pdf) |
| v1.2.10 | 第一西池ビルとゲームセンター1階の入口、朝夕の通勤・雨宿り、仕事帰りの寄り道 | [ビル正面](https://wonder-of-the-ikebukuro.vercel.app/?spot=taito&sky=day) ・ [散策ガイド PDF](docs/guides/v1.2.10.pdf) |
| v1.2.11 | 朝夕の駅前、昼の待ち合わせ、劇場の2公演、すれ違い、眼鏡店と地下入口 | [朝の駅前](https://wonder-of-the-ikebukuro.vercel.app/?spot=commute&at=07:55) ・ [終演後](https://wonder-of-the-ikebukuro.vercel.app/?spot=curtain&at=21:05) ・ [散策ガイド PDF](docs/guides/v1.2.11.pdf) |
| v1.2.12 | 雨宿り、傘の開閉、店先と狭い路地ですれ違う動作 | [店先](https://wonder-of-the-ikebukuro.vercel.app/?spot=awning&sky=rain) ・ [路地](https://wonder-of-the-ikebukuro.vercel.app/?spot=narrow&sky=rain) ・ [バス停](https://wonder-of-the-ikebukuro.vercel.app/?spot=busroof&sky=rain) |
| v1.2.13 | 公園の駅側の角と横断歩道、案内板を読む人の寄り道、混雑時の傘の間隔 | [横断歩道](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkedge&sky=day) ・ [案内板](https://wonder-of-the-ikebukuro.vercel.app/?spot=busmap&sky=day) ・ [ガイド PDF](docs/guides/v1.2.13.pdf) |
| v1.2.14 | バスの乗降、夕方の待機列、横断口と柵の修正、北の細道の立体店舗5軒 | [バス停](https://wonder-of-the-ikebukuro.vercel.app/?spot=boarding&sky=day) ・ [信号待ち](https://wonder-of-the-ikebukuro.vercel.app/?spot=waiting&sky=dusk) ・ [ガイド PDF](docs/guides/v1.2.14.pdf) |
| v1.2.15 | タクシーの乗車順と車列、公園の車止めと駅前の植栽、南側の立体店舗5軒 | [乗車列](https://wonder-of-the-ikebukuro.vercel.app/?spot=taxiline&sky=day) ・ [花壇](https://wonder-of-the-ikebukuro.vercel.app/?spot=islandflowers&sky=day&season=summer) ・ [ガイド PDF](docs/guides/v1.2.15.pdf) |
| v1.2.16 | 西口公園のポールと鎖、歩いた地点の共有、街路の往復点検 | [劇場側](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkfold&sky=day&season=summer&people=off) ・ [カフェ側](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkchain&sky=day&season=autumn&people=off) ・ [ガイド PDF](docs/guides/v1.2.16.pdf) |
| v1.2.17 | 西口公園の南口、舞台棟の両翼、カフェの両面、ベンチと冬の並木 | [南口の比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=parkgate&season=winter&compare=1) ・ [散策ガイド](docs/guides/v1.2.17.pdf) |
| v1.2.18 | 公園から西口中央へ。メトロポリタン通りとバス停経由、平和の像と公園の建物裏 | [2経路の図](design/output/approach.svg) ・ [散策ガイド](docs/guides/v1.2.18.pdf) |
| v1.2.19 | 駅前の屋根と花壇、東武アネックス、公園南側の通りと店の側面 | [雨の夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=annexcorner&sky=rain) ・ [散策ガイド](docs/guides/v1.2.19.pdf) |
| v1.2.20 | 二灯と鐘、石鳥の花壇、2方向の横断、エソラとプラザ側の格子屋根 | [歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=clockbell&sky=day) ・ [画面と記録](design/reviews/v1.2.20.md) |
| v1.2.21 | 沿道4棟、赤い鉄骨と縦看板、焼鳥店、バス停と横断口 | [歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=northrow&sky=day) ・ [画面と記録](design/reviews/v1.2.21.md) |

地上の対象範囲は東西228m・南北210mの矩形です。建物内に入れる範囲は限られます。駅中央の地下と広場側の地下通路はまだつながっていません。季節は東京の暦に合わせ、[自動進行](https://wonder-of-the-ikebukuro.vercel.app/?spot=2&cycle=1)では朝・昼・夕・夜・雨が約3分で一巡します。

## これからの順序

**現代の街と人 → 現代の池袋全域 → 昭和・未来と物語** の順に進めます。以下は作業順の目安です。今後の版番号、公開日、全域の外周、対象施設の一覧は未確定です。

| 段階 | 作るもの | 次に進む目安 |
| --- | --- | --- |
| 1　現代の西口を作る（初版公開済み） | 公園・劇場・駅前をつなぐ散歩コース。昼と雨の夜の比較、PC・スマホ操作 | 公園から駅まで歩け、写真とゲームの同じ目印を見比べられる |
| **2　街と人の一日を作る（進行中）** | 広場と地下入口、通勤、待ち合わせ、雨宿り、店の開閉、地域による人出の違い | 同じ住人の朝から夜の行き先に筋が通り、雨や閉館で行動が変わる。人や建物が視界内で突然切り替わらない |
| 3　現代の地上を広げる | 対象街区を地図に記し、西口から隣接街区、駅の東西と周辺へ順次拡張 | 街区の境を歩いて越え、別の道から戻れる。移動中も時間、天気、交通が連続する |
| 4　主要地下道と施設をつなぐ | 駅の東西を結ぶ通路、地下街、劇場のアトリウム、商業施設の各階共用通路・広場・代表的な店内 | 対象にした地上・地下・公開フロアを階段や昇降機で往復でき、閉館時も退出できる。ここで現代全域の完成を判定する |
| 5　三時代の物語を作る | 物語で使う場所から昭和後期と約50年後を制作。古写真との照合、調査、時代をまたぐ謎解きと分岐 | 現代で得た手掛かりを過去で使い、未来で結果を確かめられる。散策をはさんでも捜査を再開できる |

## フェーズ2の進行案

| 区切り | 重点 |
| --- | --- |
| 2-A　v1.2.20〜24 | 公園南側、北側、芸術劇場周辺、駅前の残り、街区全体の順で実景照合 |
| 2-B　v1.3系 | 建材、季節の植栽、夜の光と雨、経年変化 |
| 2-C　v1.4系 | 人物の外見と動作、生活、仕事、地域ごとの人の流れ |
| 2-D　v1.5系 | 分割読み込み、スマホ負荷、街区追加の検査と総点検 |

版番号は目安です。確認できない地下の接続は資料待ちとします。

## 次に西口で確かめること

- [x] **店の外観と営業時間**　[第一西池ビル](https://wonder-of-the-ikebukuro.vercel.app/?spot=taito&sky=day)の1階は10時から24時まで入店できる。閉店時は客が出るまでシャッターを下ろさない。内装は写真がないため創作。地下や上階には入れない。
- [x] **通勤と寄り道**　[駅前の横断歩道](https://wonder-of-the-ikebukuro.vercel.app/?spot=rush&sky=morning)を渡る2人は朝夕で向きが変わる。別の2人は[夕方の店先](https://wonder-of-the-ikebukuro.vercel.app/?spot=games&sky=dusk)で合流し、雨なら庇の下で待つ。左側の台で遊び、帰りは別の方向へ歩く。
- [x] **駅前と劇場の時間差**　朝夕と昼夜の混雑、待ち合わせ、架空の昼夜2公演の入退場を6つの場面から観察できる。すれ違い、傘を差したときの間隔、両側のドアを検証。
- [x] **ゲームセンターの公園側**　眼鏡店の2方向の外観と白い屋根の下り口を写真・建物の外周と照合。踊り場までを先行制作。出口表示とその先の通路は要調査。
- [x] **雨の街の歩き方**　軒先やバス停、駅前で、雨宿りに立ち寄る人と先を急ぐ人を分けた。庇の下で傘を閉じ、路地では障害物を見て肩を引く。散策マップに繰り返し確認できる3地点を追加。[雨の散歩ガイド](docs/guides/v1.2.12.pdf)
- [x] **混雑時の雨傘**　歩行者の位置と傘の中心を別々に調べ、すれ違いの間隔と手元の傾きを補正。路地、駅、劇場、公園角で比較。[検証方法と結果](design/shops.md)
- [x] **西口公園の駅側の角**　公園の配置図から横断位置を修正。二段柵・案内板を追加。案内板から噴水へ寄り道する人が、雨が降り始めるとバス停の屋根へ向かう。
- [x] **バスと信号待ち**　公園前で停車後に中扉と前扉が開き、降りた人は公園へ向かう。朝夕は自販機の角に人が集まり、歩行者信号に合わせて順に横断。
- [x] **道路と沿道の整合**　歩道の縁を基準に横断歩道の塗装と柵・点字を修正。北の細道の平面5区画を立体化し、路面の立体店舗は28軒。
- [x] **タクシーの乗車列**　乗客が後部ドアから乗り、着席してドアが閉まると発車。後続車は前の車との距離を保ち、同じ乗車位置へ。晴天と雨天で先頭の交代を検証。
- [x] **公園と駅前の足元**　写真の赤丸にあった8本を撤去し、広場側の車止めと黄色いスタンドを再配置。駐輪場脇の花壇は駅前と同じ葉と花の造形に統一。
- [x] **南側の通り**　平面5区画を立体化。路面の立体店舗は計33軒。実景照合マップに公園、花壇と合わせて7件を追加。
- [x] **公園外周**　劇場側の折れとカフェ側の隅切りを施設図面と2方向から照合。点字の位置と歩道の鎖を修正。[配置図](design/output/park.svg)
- [x] **拡張前の検査**　ゲーム内から場所と向きをコピー可能にし、14経路の固定物との衝突、横断歩道9か所の通り抜け、信号付き7か所の警告ブロックを検査に追加。[手順](design/workflow.md)
- [x] **西口公園を一周**　園名板と車止め、舞台脇・裏手、劇場側のベンチ、カフェテラスと外周の並木を調整。豊島区の写真019・020を追加。22区間は足元の検査と画面の照合を分けて記録。[配置図](design/output/park-loop.svg)
- [x] **公園の追加写真**　カフェ棟の扉、舞台裏の菱形の壁と三角格子、平和の像と非核都市宣言碑を更新。両翼の開口や像の背面は一部推定。[資料と残る不明点](design/sources.md#公園から池袋駅西口へ)
- [x] **公園から駅まで**　横断口3か所、バス通りの安全島、店前の点字の分岐を調整。ホテルの連続写真と豊島区の記録写真で、コンビニ前、眼鏡店角、駅からの逆方向と自販機の角を照合。[駅まで歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=metroroute&sky=day)
- [x] **駅前から南側の通り**　階段のひさし、花壇、案内板の裏、南側の建物の角と隙間を点検。公園南口の先にある東武アネックスを高さ別に復元し、片道約24mの点検路を追加。[公園の南口](https://wonder-of-the-ikebukuro.vercel.app/?spot=annex&sky=day)
- [x] **南側の街時計と横断口**　写真をもとに時計の両側の鎖と歩道を整え、点字を店側につなぎました。針はゲーム内時刻に連動します。低い棟の自転車店は創作です。 [記録](design/reviews/v1.2.20.md)
- [x] **公園北のバス通り**　公園側と店先の両方から、屋根の高さ、窓や看板、歩道設備を見直しました。焼鳥店と一部の広告は創作です。 [記録](design/reviews/v1.2.21.md)
- [ ] **次の実景照合**　東京芸術劇場の外壁、出入口、裏手と隣の歩道を照合。南の通りを両方向から歩くスマホ実機での負荷と遠近の確認は継続。

- [x] **駅から横断歩道まで**　[広場から見た3本の柱](https://wonder-of-the-ikebukuro.vercel.app/?spot=piers&sky=day&people=off)を同じ面に揃え、中央・右の2本を階段側の列と揃えた。右の壁までの幅は模型上で約1.6m。[昇降機脇](https://wonder-of-the-ikebukuro.vercel.app/?spot=square&sky=day)から茶色の帯、点字の分岐と横断歩道への経路を確認。隠れた部分は推定。
- [x] **車道側から広場へ**　[駅前信号](https://wonder-of-the-ikebukuro.vercel.app/?spot=rotaryapproach&sky=day)と[駐車場入口](https://wonder-of-the-ikebukuro.vercel.app/?spot=parking&sky=day)から確認。タクシー専用帯と横断歩道を残し、出庫路に張り出していた分離帯の形状と白線・矢印・標識を修正。[照合メモ](design/rotary-check.md)
- [ ] **地上と地下の対応（資料待ち・保留）**　[北側](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycle-north&sky=day)と[公園側](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycle-south&sky=day)の屋根を地理データと照合し、地下街の案内図と駐車場の利用案内を確認。入口表示と階段下の接続先は両方とも未確定。屋根ごとに表示が読める地上写真と、下りた先の施設名・出口番号の組が分かってから通路を延ばす。[資料台帳](design/sources.md)
- [x] **一人の過ごし方**　16人から橙のリュックの人を選び、[晴れの昼](https://wonder-of-the-ikebukuro.vercel.app/?spot=appointment&sky=day)は噴水側、[雨の夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=appointment&sky=rain)はパラソルの下で友人と会うようにした。カフェに寄って公園北側に戻るまでをPCとスマホ相当のChromiumで確認。スマホ実機での確認はこれから。

## 街区を追加するたびに残す記録

1. [地理データ](design/data.md)と[資料台帳](design/sources.md)に、対象年代、位置、写真の向き、利用条件、推定箇所を記す。外観と地下は分けて **S〜D** で評価する。
2. 制作担当とは別の担当が、可能な限り調整に使っていない視点から照合する。[写真5の比較表](design/output/photo5.md)の数値は同じ写真への当てはまりを示す。別方向からの精度は別に検証する。
3. 昼と雨の夜に徒歩で往復し、段差、通行人との重なり、遠近の切り替え、スマホでの操作と描画負荷を確認する。
4. 公開時にこのページの現在地と未完了項目を更新し、[開発資料一覧](docs/README.md)から比較画像・ガイドを参照できるようにする。
