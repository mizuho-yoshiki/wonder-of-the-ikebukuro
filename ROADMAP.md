# Wonder of the Ikebukuro 開発ロードマップ

[本番で歩く](https://wonder-of-the-ikebukuro.vercel.app/) ・ [各版のガイド](docs/README.md) ・ [実景の制作手順](design/workflow.md) ・ [配信手順](docs/deployment.md)

**公開版は v1.2.23。次は v1.2.24 の西口の通し点検です。** 公園の両側から駅までを往復し、各区間の境目を重点的に見ます。街の仕上げを優先し、人物の追加とエリア拡張はその後に進めます。

[再開時の手順](#次に西口で確かめること) ・ [フェーズ2の予定](#フェーズ2の進行案) ・ [池袋全域と物語](#フェーズ3以降の進め方) ・ [公開履歴](#どこまで歩けるか)

## 現在地

地上の対象範囲は東西228m・南北210mの矩形です。建物内に入れる範囲は限られます。駅中央の地下と広場側の地下通路はまだつながっていません。季節は東京の暦に合わせ、[自動進行](https://wonder-of-the-ikebukuro.vercel.app/?spot=2&cycle=1)では朝・昼・夕・夜・雨が約3分で一巡します。

| v1.2.23 時点の記録 | 確認できたこと | 残る確認 |
| --- | --- | --- |
| [池袋駅西口](design/reviews/v1.2.23.md) | [花壇から駅正面](https://wonder-of-the-ikebukuro.vercel.app/?spot=gatefront&sky=day&season=autumn&people=off)、昇降機と横断口、乗り場、駐車場、エソラ奥の高層部 | 足元の分岐、掲示裏面、階段ごとの出口番号と地下の接続 |
| [劇場の館内と外周](design/reviews/v1.2.22.1.md) | [吹き抜けと上り口](https://wonder-of-the-ikebukuro.vercel.app/?spot=hallleft&sky=day&people=off)、[正面とテラス](design/reviews/v1.2.22.md)、植栽、西の庇、東の外階段と向かいの搬入口。平面店舗は31軒 | 上階・地下の移動、東の扉の用途、歩行範囲外の南西面 |
| [エソラの再照合](design/reviews/v1.2.21.1.md) | [公園側の庇と店舗](https://wonder-of-the-ikebukuro.vercel.app/?spot=esola&sky=day)、南面、北の横断歩道撤去。創作4店を移し当時の平面店舗は33軒 | 駅3番出入口の地下接続、館内、南面各区画の正確な幅 |
| [南北の変更前後を比較する PDF](docs/guides/v1.2.21.pdf) | [南の街時計と横断口](design/reviews/v1.2.20.md)、[北の4棟とバス停](design/reviews/v1.2.21.md)を更新 | 南の高層部、北の店舗と広告の現況。一部の店は創作 |
| [実景照合マップ](design/output/survey.html) | 建物や設備など99件に根拠と未確認点を記録。[路面の立体店舗](design/shops.md)は34軒 | 外観・内部・地下の確度を分けて更新。S〜Dは資料の充実度を示す |
| [街路の点検表](design/output/walks.md) | 自動テスト180件合格。PC・スマホ相当のChromiumで29経路214区間を往復。横断歩道10か所、誘導路78区間を検査 | 全経路の昼夜の目視、スマホ実機での操作・発熱・描画負荷 |

## 次に西口で確かめること

### v1.2.22　東京芸術劇場の外周（現行の歩行範囲を確認済み）

[新旧画面と散策ガイド](docs/guides/v1.2.22.pdf) ・ [独立レビューと未確認箇所](design/reviews/v1.2.22.md) ・ [写真026と比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=4&sky=dusk&season=autumn&people=off&compare=1) ・ [写真027と比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=5&sky=day&season=autumn&people=off&compare=1)

- [x] **資料**　豊島区の写真、劇場公式図、店舗・駐車場の写真、PLATEAUと公園図を照合。[台帳](design/sources.md)に年月と利用範囲を記録。
- [x] **公園から入口へ**　大屋根、石柱と風除室、同心円の舗装、掲示を更新。[公園から両扉を通る](design/output/walks.md#公園から劇場の両扉を通って並木へ)。
- [x] **角を曲がった先**　北の曲面壁からテラスと西の車寄せへ。東は銀の造形、植栽と外階段の下を通り、歩行範囲の端から公園まで往復。
- [x] **仕上げ**　昼・夕方・雨の夜を撮影。PC・スマホ相当のブラウザで4経路33区間を追加検査。

### v1.2.22.1　劇場の館内と追加写真4点（完了）

[新旧の画面と独立レビュー](design/reviews/v1.2.22.1.md) ・ [左手の上り口](https://wonder-of-the-ikebukuro.vercel.app/?spot=hallleft&sky=day&people=off) ・ [西の並木](https://wonder-of-the-ikebukuro.vercel.app/?spot=westwalk&sky=day&people=off) ・ [東の通り](https://wonder-of-the-ikebukuro.vercel.app/?spot=eastlane&sky=day&people=off)

- [x] **館内**　公式案内図と見上げ・見下ろしの写真で確認し、円形の吹き抜けと左右の上り口を分離。回廊の床、踊り場と手すりの干渉を検査。
- [x] **外周**　若木と低木を公園の枝葉の描画に統一。西の庇・段差・丸窓、東の折返し・駐輪場と通りの向かい側を照合。
- [x] **点検**　8視点と3経路19区間を追加。館内の散策は1階まで。南西の駐車場は歩行範囲を広げる時に勾配と接続先を調べる。

### v1.2.23　池袋駅西口（完了）

[比較と散策ガイド](docs/guides/v1.2.23.pdf) ・ [独立レビュー](design/reviews/v1.2.23.md) ・ [階段から広場へ](https://wonder-of-the-ikebukuro.vercel.app/?spot=gateout&sky=day&season=autumn&people=off) ・ [ロータリーを見る](https://wonder-of-the-ikebukuro.vercel.app/?spot=plazareturn&sky=day&season=autumn&people=off)

- [x] **西口（中央）**　写真5の[目印9点](design/output/photo5.md)と地上の写真を併用。前後の柱と右の通路を維持し、黄色い案内、駅名標、カフェの窓口を修正。
- [x] **広場の往復**　階段の背、常緑の花壇、案内図、昇降機の扉とアーチ。二つの横断口の白線と誘導路、乗り場の庇、駐車場を照合。9視点と5経路38区間を追加。
- [x] **南の見上げ**　エソラ上部と奥のメトロポリタンプラザを高さ別に確認。地下の接続は資料待ちのまま。

### v1.2.24　次の点検

| 予定 | 取り組む範囲 | 完了の目安 |
| --- | --- | --- |
| v1.2.24　西口の通し点検 | [公園を一周](design/output/walks.md#西口公園を一周)し、[メトロポリタン通り](design/output/walks.md#メトロポリタン通りから西口中央へ)と[バス通り側](design/output/walks.md#公園から西口中央へ)を行き帰りで使い分ける。南北の店先と劇場周りも点検 | 既存29経路を両方向に通れ、角での重なりや歩道の途切れを解消。昼夜の見え方、スマホ実機の結果と未測定項目を記録し、次の修正順を決める |

### 資料待ちと継続確認

- [ ] **地上と地下の対応（資料待ち・保留）**　[北側](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycle-north&sky=day)と[公園側](https://wonder-of-the-ikebukuro.vercel.app/?spot=cycle-south&sky=day)の屋根を地理データと照合し、地下街の案内図と駐車場の利用案内を確認。入口表示と階段下の接続先は両方とも未確定。屋根ごとに表示が読める地上写真と、下りた先の施設名・出口番号の組が分かってから通路を延ばす。[資料台帳](design/sources.md)
- [ ] **撮影時期の差**　北側の4棟は2011年の写真を含む。新しい正面写真、庇の裏から見たバス停、標識が分かる資料を優先する。南の時計の面数、花壇の寸法、鎖の開口も推定。追加写真がなくても公開資料のある箇所から進める。
- [ ] **スマホ実機**　[南側の通り](design/output/walks.md#南側の通り)と[北のバス停](design/output/walks.md#バス停の裏から北の並木へ)を昼と雨の夜に歩き、近づくと突然変わる建物や植栽、操作の遅れ、長く歩いた後の変化を確認する。端末・ブラウザ・視点リンクを添え、ブラウザの画面幅を変えた検査と区別する。

## フェーズ2の進行案

| 区切り | 作業順 | 次に進む目安 |
| --- | --- | --- |
| **2-A　v1.2.20〜v1.2.24** | 南側・北側・劇場・駅前まで公開済み。次は街区全体 | 重点区間の写真比較と往復検査がそろい、残る推定箇所を地図からたどれる |
| 2-B　v1.3系 | ① 建物のガラス・金属・石材と舗装の補修跡　② 四季の樹冠・植え込み・落ち葉　③ 夕暮れの灯り・雨の反射・雨上がり | 同じ場所で時間帯・天気・季節を変えて比較。屋根の下と路上の濡れ方、閉店後の明るさ、遠近の植栽が自然につながる |
| 2-C　v1.4系 | ① 顔・髪・体格・季節の服　② 歩き出しと狭い路地のすれ違い　③ 通勤・仕事・待ち合わせ・観劇・乗り換えを一日につなぐ | 一人の住人を追って、雨や閉館で行き先が変わる理由が分かる。駅前と公園で人出に差があり、退店や乗車の途中で人が消えない |
| 2-D　v1.5系 | ① 端末別の描画負荷を計測　② 街区単位の読み込みと解放、遠近の切り替え　③ 拡張前の総点検 | 街区境界を繰り返し往復しても建物が抜けず、時間・天候・人・車の移動が続く。PCとスマホの測定結果を次の街区の比較基準にする |

## これからの順序

完成形は、昭和後期・現在・約50年後の池袋を行き来する長編ミステリーです。未来で街の一部が消えた理由を追い、過去への介入で結末が変わります。事件を追わずに散歩を続けることもできます。

**現代の街と人 → 現代の池袋全域 → 昭和・未来と物語** の順に進めます。今後の版番号と街区の順序は目安です。公開日、全域の外周、対象施設の一覧は未確定です。

| 段階 | 作るもの | 次に進む目安 |
| --- | --- | --- |
| 1　現代の西口を作る（初版公開済み） | 公園・劇場・駅前をつなぐ散歩コース。昼と雨の夜の比較、PC・スマホ操作 | 公園から駅まで歩け、写真とゲームの同じ目印を見比べられる |
| **2　街と人の一日を作る（進行中）** | 広場と地下入口、通勤、待ち合わせ、雨宿り、店の開閉、地域による人出の違い | 同じ住人の朝から夜の行き先に筋が通り、雨や閉館で行動が変わる。人や建物が視界内で突然切り替わらない |
| 3　現代の地上を広げる | 対象街区を地図に記し、西口から隣接街区、駅の東西と周辺へ順次拡張 | 街区の境を歩いて越え、別の道から戻れる。移動中も時間、天気、交通が連続する |
| 4　主要地下道と施設をつなぐ | 駅の東西を結ぶ通路、地下街、劇場のアトリウム、商業施設の各階共用通路・広場・代表的な店内 | 対象にした地上・地下・公開フロアを階段や昇降機で往復でき、閉館時も退出できる。ここで現代全域の完成を判定する |
| 5　三時代の物語を作る | 物語で使う場所から昭和後期と約50年後を制作。古写真との照合、調査、時代をまたぐ謎解きと分岐 | 現代で得た手掛かりを過去で使い、未来で結果を確かめられる。散策をはさんでも捜査を再開できる |

## フェーズ3以降の進め方

### 3　現代の地上を街区ごとに広げる

1. **範囲を決める。** 地図に「計画範囲」「歩ける範囲」「背景のみ」を分けて記し、境界を越える道と戻る道を選ぶ。資料の充実度と歩道のつながりで着手順を決める。
2. **西口の隣接街区で試す。** 候補は劇場通り沿い、メトロポリタン方面、西口北側の飲食店街。最初の街区で建物、路面店、路地、公共設備、交通をそろえ、既存街区からの往復と負荷を確認する。
3. **東西の街をつなぐ。** 地上で線路を越えられる経路を調べ、東口駅前、サンシャイン通り方面などへ展開する。街区ごとに表通りと裏道を歩き、幹線道路だけ整って住宅や路地が仮のまま残る箇所を洗い出す。

### 4　主要地下道と一般公開フロアをつなぐ

- **駅と地下街**　地上の出口番号、階段・昇降機の向き、地下の施設名と階を一組で照合。東西の主要通路と地下街を順につなぎ、通行可能な時間も確認する。
- **主要施設**　劇場のアトリウム、商業施設の各階共用通路・広場、代表的な店内を段階的に広げる。地上・地下からの出入り、階を移る動線、閉館後の退出を検査する。
- **現代全域の完成判定**　対象街区・地下道・施設の一覧と歩ける地図を突き合わせる。主要な移動経路を遮る仮接続を解消し、未公開区画・推定箇所・実機検査の結果を残してから、三時代の制作へ進む。

### 5　三時代をまたぐ長編ミステリー

1. 物語に使う場所を選び、同じ地点の昭和後期・現在・約50年後で「残るもの」「変わるもの」「変化の原因」を整理。昭和は古写真と地図、未来は現代からの変化を根拠に制作する。
2. 最初の一区間で、未来で消えた場所を調べ、現代の別地点で手掛かりを探し、過去への介入後に未来へ戻って結果を確かめる流れを試す。
3. 調査記録、セーブと再開、選択による結末の変化を組み込み、一本の長編に広げる。散歩だけを続けた後でも、次の調査先と選択の結果をたどれるようにする。

## 街区を追加するたびに残す記録

1. [地理データ](design/data.md)と[資料台帳](design/sources.md)に、対象年代、位置、写真の向き、利用条件、推定箇所を記す。外観と地下は分けて **S〜D** で評価する。
2. 制作担当とは別の担当が、可能な限り調整に使っていない視点から照合する。[写真5の比較表](design/output/photo5.md)の数値は同じ写真への当てはまりを示す。別方向からの精度は別に検証する。
3. 昼と雨の夜に徒歩で往復し、段差、通行人との重なり、遠近の切り替え、スマホでの操作と描画負荷を確認する。
4. 各ゲーム版で、実装から独立したCodexサブエージェントとClaude Codeが、実景・建物の位置関係・描画・コードを個別に確認する。指摘、対応または保留の理由、再検査結果を[レビュー記録](design/reviews/README.md)に残す。
5. 各版の公開時に GitHub の `main` と Vercel 本番の対応を確認する。このページの現在地と未完了項目を更新し、[開発資料一覧](docs/README.md)から比較画像・ガイドを参照できるようにする。

## どこまで歩けるか

各版のゲームリンクは最新の本番環境を開きます。当時の画面はガイドとレビュー記録を参照してください。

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
| v1.2.21.1 | エソラ1階、3番出入口、北西の4店、ハウスメイト前の横断歩道撤去 | [歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=esola&sky=day) ・ [照合と記録](design/reviews/v1.2.21.1.md) |
| v1.2.22 | 東京芸術劇場、円形広場、テラス、車寄せと外階段 | [歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=geigeki&sky=day&season=autumn&people=off) ・ [照合と記録](design/reviews/v1.2.22.md) |
| v1.2.22.1 | 劇場の吹き抜けと上り口、植栽、東西の通り | [歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=atriumview&sky=day&people=off) ・ [新旧画面](design/reviews/v1.2.22.1.md) |
| v1.2.23 | 池袋駅西口・広場・ロータリーと南の高層部 | [歩く](https://wonder-of-the-ikebukuro.vercel.app/?spot=gatefront&sky=day&season=autumn&people=off) ・ [比較](design/reviews/v1.2.23.md) |

<details>
<summary>西口で完了した作業の詳細（v1.2.23まで）</summary>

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
- [x] **南側の街時計と横断口**　写真をもとに時計の両側の鎖と歩道を整え、点字を店側につなぎました。針はゲーム内時刻に連動します。創作の自転車店は後に北西へ移設しました。 [記録](design/reviews/v1.2.20.md)
- [x] **公園北のバス通り**　公園側と店先の両方から、屋根の高さ、窓や看板、歩道設備を見直しました。焼鳥店と一部の広告は創作です。 [記録](design/reviews/v1.2.21.md)
- [x] **公園南東とバス通りの再照合**　エソラの庇と外壁を別に扱い、創作店を移設。ハウスメイト前から横断設備を撤去し、駅への案内を劇場側の既存横断に変更しました。 [記録](design/reviews/v1.2.21.1.md)
- [x] **東京芸術劇場の外周**　公園側の入口、北の曲面とテラス、東西の庇と歩道に8視点を追加。[記録](design/reviews/v1.2.22.md)
- [x] **劇場の館内と東西の段差**　吹き抜けを囲む上り口と踊り場、植栽、外階段、駐輪場と通り沿いの壁。[記録](design/reviews/v1.2.22.1.md)
- [x] **池袋駅西口**　階段上からエレベーター、花壇、乗り場、駐車場入口と二つの横断口。[記録](design/reviews/v1.2.23.md)
- [x] **駅から横断歩道まで**　[広場から見た3本の柱](https://wonder-of-the-ikebukuro.vercel.app/?spot=piers&sky=day&people=off)を同じ面に揃え、中央・右の2本を階段側の列と揃えた。右の壁までの幅は模型上で約1.6m。[昇降機脇](https://wonder-of-the-ikebukuro.vercel.app/?spot=square&sky=day)から茶色の帯、点字の分岐と横断歩道への経路を確認。隠れた部分は推定。
- [x] **車道側から広場へ**　[駅前信号](https://wonder-of-the-ikebukuro.vercel.app/?spot=rotaryapproach&sky=day)と[駐車場入口](https://wonder-of-the-ikebukuro.vercel.app/?spot=parking&sky=day)から確認。タクシー専用帯と横断歩道を残し、出庫路に張り出していた分離帯の形状と白線・矢印・標識を修正。[照合メモ](design/rotary-check.md)
- [x] **一人の過ごし方**　16人から橙のリュックの人を選び、[晴れの昼](https://wonder-of-the-ikebukuro.vercel.app/?spot=appointment&sky=day)は噴水側、[雨の夜](https://wonder-of-the-ikebukuro.vercel.app/?spot=appointment&sky=rain)はパラソルの下で友人と会うようにした。カフェに寄って公園北側に戻るまでをPCとスマホ相当のChromiumで確認。スマホ実機での確認はこれから。

</details>
