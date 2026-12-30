# 歩道から確かめる店舗の品質

[店舗配置図と昼・雨夜のリンク](output/retail.md) ・ [写真の出典](sources.md) ・ [作業の順序](../ROADMAP.md#立体店舗の品質向上)

<a id="quality"></a>

## v1.5.7からの標準　店舗全体をBlenderで制作

[7視点ずつの比較ガイド](../docs/guides/v1.5.6.2.pdf) ・ [試作データと再生成手順](../workbench/atelier/README.md) ・ [実景との照合](sources.md#sources1562) ・ [数値・独立レビュー・制約](reviews/v1.5.6.2.md)

v1.5.6.2の試遊を経て、下記4店を主要店舗の画質基準に決定した。店舗全体の形・材質はBlender、環境・動作・通行・負荷管理はThree.jsが担う。当時の3店比較も残す。そこでのカフェの「仕上げ」は、店内比較の「旧版」にあたる。撮影地点を変えずに **旧版**（v1.5.6.1の店舗）、**新形状**（新しい形と印刷面、簡易照明）、**仕上げ**（木目・布・光沢・ガラス反射・個別の照明）を切り替える。新形状にも配色、商品ラベル、接地陰影は残る。旧版との比較は形状以外の差を含む。新形状と仕上げの比較では同じGLB、同じ扉と時計を使う。

| 対象 | 店ごとに見る違い | 資料 | 入店範囲 | グラフィック |
| --- | --- | --- | --- | --- |
| [OWNDAYS](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&shopview=close&sky=dusk&people=off) | ガラスと黒い枠、斜めから見た棚、フレームや値札の重なり、歩行時の変化 | A | 窓越し | Lv.4・基準 |
| [GLOBAL RING CAFÉ](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&sky=day&season=autumn&at=12%3A04) | 弧を描くガラスと家具、[量り売り](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&atelier=counter&retail=nuts&sky=day&season=autumn&at=12%3A04)・注文台の立体感、受取口と客席を使える配置 | A | 注文台と窓際の通路 | Lv.4・基準 |
| [マツモトキヨシ](https://wonder-of-the-ikebukuro.vercel.app/?retail=medfront&atelier=finish&sky=dusk&season=autumn&people=off) | 折れた壁面、開放口、棚の密度、[値札と容器](https://wonder-of-the-ikebukuro.vercel.app/?retail=cosme&atelier=finish&sky=dusk&season=autumn&people=off)、[階段までの通路](https://wonder-of-the-ikebukuro.vercel.app/?retail=drug-6&atelier=finish&sky=dusk&season=autumn&people=off) | B | 歩道から見る。入口は開放、入店不可 | Lv.4・基準 |
| [居酒屋 西口や](https://wonder-of-the-ikebukuro.vercel.app/?retail=izakaya-1&atelier=finish&sky=dusk&season=autumn&people=off) | 格子とすりガラス、のれん、[厨房](https://wonder-of-the-ikebukuro.vercel.app/?retail=izakaya-6&atelier=finish&sky=dusk&season=autumn&people=off)、[17時34分の一席](https://wonder-of-the-ikebukuro.vercel.app/?retail=table&atelier=finish&sky=dusk&season=autumn&people=off)と片付け後 | C・創作 | 戸と窓の外まで | Lv.4・基準 |

上部の一覧で視点、下部の矢印で店、天気ボタンで昼・夕・夜・雨を変更する。「戻す」で同じ位置に戻り、「標準／軽量」で描画解像度を変える。「終了」はその場で散歩に戻る。メニューの現在地コピーでも比較モードを共有できる。席の割付や商品など資料で確かめられない内容は現況の案内に使わない。

<a id="counter-standard"></a>

### v1.6.3からの共通基準　横から見た厚みと実際に使える配置

[通常の街](https://wonder-of-the-ikebukuro.vercel.app/?spot=counter&sky=day&season=autumn&at=12%3A04)で見えるカフェを新規・[改修する既存店](../docs/roadmap/stores.md)の基準にする。[写真で分かる範囲](sources.md#sources162) → [Blenderでの作り方](../workbench/atelier/README.md#cafe-counter) → [13視点の比較](views/1.6.2.html) → [通常散策の検査](reviews/v1.6.3.md)。当時の資料の「現行版」は今の「旧版」、「改善版」は今の「通常版」。

| 見る場面 | 合格の目安 |
| --- | --- |
| 道から近づく | 実景での入口、隣との境、開口の高さ、店内が見える割合が合う。のれんや腰壁、窓の目隠し、裏口も残す。 |
| 窓や台の前を横切る | 手前の物が奥を隠し、角度を変えると側面と隙間が現れる。手の届く商品の底・縁・注ぎ口・取っ手、トレイや棚の断面を形にする。印刷面は形状に沿わせる。 |
| 一つの作業をたどる | 客は取り出す・会計する・受け取る、店員は補充する・作る・渡す・片付ける。作業面・置き場・通路がつながり、扉や引き出しを開けられる。客席では腰掛ける余地と膝下も見る。 |
| 立ち止まって見下ろす | 重い物は台や棚で支え、食器を重ねても底が貫通しない。流しの穴や台の接触陰影は形状と一致。補充量と向きには業態・使われ方に応じた差を持たせる。 |
| 営業・閉店、再訪 | 空席に料理が並び続けない。閉店時に客・扉・陳列・照明が矛盾しない。近くで小物が一斉に消えず、比較終了や再読込で店が二重にならない。 |

[工程](workflow.md)に沿い、写真と同じ視点に加えて[左右に一歩ずつ移動](views/1.6.3.html)し、圧縮したモデルを通常のゲーム画面で判定する。接地・開閉の干渉・通路は代表寸法とゲームの衝突判定でも確かめる。動作を追加しなくても、使うための空間は設計する。近くで見える商品・設備は基準店と同じ密度で仕上げ、外から見えない奥は資料と用途で判断する。

カフェの量り売りとレジの位置関係、厨房奥・席数は推定を含む。配置は店ごとに調べ、同じ商品が繰り返し並ぶ棚では品種のまとまり、ラベルの向き、前後のずれも写真と比べる。

各店で制作前に、近景GLBの容量・同時に読み込む店の数・再訪時のメモリを旧版の同じ道で測り、増やせる範囲を決める。カフェは通常散策で1店分（約2.39 MB）、比較している間だけ新旧2店分。複数の大型店が見える場所では、角を曲がった先も含めて測り、不要なモデルを解放する。各版でスマホ幅と実機の結果を分け、実機で引っかかりが出たら次の店へ広げる前に原因を調べる。

### グラフィックの評価

[台帳](output/retail.md)は建物ID・店舗キーごとに①資料の確度S〜D、②見える範囲・入店範囲、③ゲーム内グラフィックを分ける。ここでいう画質は制作物の段階を表す。画面の標準・軽量設定は測定条件。資料を増やしても、入店できるようにしても、画質評価は自動で上がらない。

| 段階 | 判定に使うもの | 想定 |
| --- | --- | --- |
| Lv.1 | 平面的な外観やテクスチャ | 遠景・背景 |
| Lv.2 | 外形や建具、窓、入口などの立体 | 住宅、オフィス、既存のプログラム生成店 |
| Lv.3 | 寸法と用途に合わせた店舗・建物専用のBlenderモデルをゲーム内で確認 | 接近できる路面店の目標 |
| Lv.4 | 専用モデルの外装・内装・商品・什器が接近時も自然。OWNDAYSの反射・見切り・LODと通常版カフェの立体感・配置が最低基準 | 主要店舗、飲食店の目標 |
| Lv.5 | 写実的な外装と入店可能な内装・設備。人の目線で歩行、営業中と閉店、設備の動作まで確認 | 重要店舗、主要施設 |

既存の平面・建具・窓越し・入店可の区分は継続。新しい専用モデルのない店舗は平面と建具の現状で暫定分類する。通りの全景と歩行距離で判断し、住宅、事務所、空きテナント、閉店中、通用口、搬入口を実景に合わせて作り分ける。看板や商品が少ない裏面を陳列窓に置き換えない。

## v1.5.1 で固定した比較条件

公園から駅へ歩き、反対方向からも同じ角を見る。正対だけでは陳列窓の中の平面と奥行きの区別がつきにくい。横断口からの全景、3〜5mからの入口、窓から1m前後の陳列を、昼・夕・雨夜・閉店後に確認する。画角、視線の高さ、天候、季節と人の表示をそろえて保存する。比較の際は撮影年の差や遮蔽も記録する。

当時の「立体化」は見える範囲と入店の可否を指す。旧資料の平面は看板や店の絵、旧Lv.1は建具、旧Lv.2は外から見る内装や陳列、旧Lv.3は一部入店可。以降の表では言葉で記載し、Lv.1〜5は上のグラフィック評価に使う。窓の奥の商品まで全て立体とは限らない。資料の確度は別軸で、Sは複数方向・寸法・位置、Aは正面と地理資料、Bは外形と一部の外観、Cは建物位置のみ、Dは仮置き。台帳の確度は店内・商品・営業時間の保証を含まない。

| 業態と観察地点 | v1.5.1で確認したこと | 次の比較の目安 |
| --- | --- | --- |
| 眼鏡・ベルビルの角 | 看板の下の斜め部分までガラス。壁面棚の眼鏡は繰り返しの絵 | O1・O2 の角の暗い面と左右の窓、O3 の傾斜台、横から見た棚とフレームの視差 |
| ゲーム・第一西池ビル | 壁面サインと入店動線はある。奥の筐体と手前の景品の印象が単調 | 駅側の大型画面と庇、入口内外の明暗、退店時の見通し |
| 薬局・駅北側 | 黄色い外壁と赤い文字。窓内の箱は似た形が続く | 俯瞰とタクシー乗り場からの写真で外形を固定。庇下、商品、価格札は要近景 |
| コンビニ・豊島会館と比較用の創作店 | 実在店の2区画と、南のPARK MARTは別物。陳列の色・大きさの反復が目立つ | ホテル道順⑧の入口と窓のつながりを優先。冷蔵扉、商品、値札を別の距離に置く |
| 飲食・酒場と中華そば | のれん、券売機とカウンターは立体。奥の瓶や照明の表現に差 | 昼・営業中・閉店の差、厨房機器や食器が見える位置を確認。店名と内装は創作 |

## v1.5.2 の試作と v1.5.2.1 の修正

[横断口から比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&shopview=corner&sky=dusk&season=autumn&people=off) ・ [窓際で見る](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&shopview=close&sky=dusk&season=autumn&people=off) ・ [編集と再生成](../workbench/owndays/README.md)

ベルビルの角は引き続き窓越しに見る。旧版の看板と棚の絵を、Blenderで作った窓枠、切り文字、陳列台、眼鏡に差し替えた。[修正版](reviews/v1.5.2.1.md)では窓の下枠と台の干渉を直し、既存の街路と上階を維持した。眼鏡はズームや描画解像度に合わせて、画面上の大きさで細部を調整する。地図上の角と外観の確度Aは内装や掲示内容には及ばない。

## v1.5.3　素材・照明・陳列の共通化

[新旧の画面](../docs/guides/v1.5.3.pdf) ・ [豊島会館の窓](https://wonder-of-the-ikebukuro.vercel.app/?spot=sushi&sky=dusk&at=17:34&season=autumn&people=off&here=41.42,-47.18,1.26492,-0.20615,53) ・ [西口やの瓶](https://wonder-of-the-ikebukuro.vercel.app/?spot=izakaya&sky=dusk&at=17:34&season=autumn&people=off&here=41.5,-33.29,1.59,-0.51,43) ・ [再生成と撮影の手順](../workbench/shopkit/README.md)

木・金属・ガラスなどの粗さと反射の計算は眼鏡店と共有し、色温度、灯具の間隔、庇の深さを業態に合わせる。営業状態は外の明るさと別に確認。濡れる外窓と室内のケースを区別する。棚板の高さと前縁から商品、影、値札を置き、斜めや低い位置から台に隠れないか見る。近くの細部と中距離の輪郭を分け、同じ部品が重なったり一斉に消えたりしないよう検査する。

## v1.5.4.2　5店を同じ条件で比較する

[5店のガイド](../docs/guides/v1.5.4.pdf) ・ [4業態の再照合](../docs/guides/v1.5.4.1.pdf) ・ [2店の修正前後](../docs/guides/v1.5.4.2.pdf) ・ [座標と画角](../src/shops/retailViews.ts) ・ [確認記録](reviews/v1.5.4.2.md)

| 店 | 全景 | 店先 | 陳列 | 近づいて確かめるところ |
| --- | --- | --- | --- | --- |
| OWNDAYS　外から見る | [corner](https://wonder-of-the-ikebukuro.vercel.app/?retail=corner&sky=dusk&at=17:34&season=autumn&people=off) | [door](https://wonder-of-the-ikebukuro.vercel.app/?retail=door&sky=dusk&at=17:34&season=autumn&people=off) | [close](https://wonder-of-the-ikebukuro.vercel.app/?retail=close&sky=dusk&at=17:34&season=autumn&people=off) | 斜めのガラス、眼鏡と傾けた卓上鏡、ケースの縁 |
| タイトー　一部入店可 | [taito](https://wonder-of-the-ikebukuro.vercel.app/?retail=taito&sky=dusk&at=17:34&season=autumn&people=off) | [arcade](https://wonder-of-the-ikebukuro.vercel.app/?retail=arcade&sky=dusk&at=17:34&season=autumn&people=off) | [claw](https://wonder-of-the-ikebukuro.vercel.app/?retail=claw&sky=dusk&at=17:34&season=autumn&people=off) | 左右の自動扉、赤い矢印、読取機、爪と景品、カプセル機 |
| マツモトキヨシ　外から見る | [drug](https://wonder-of-the-ikebukuro.vercel.app/?retail=drug&sky=dusk&at=17:34&season=autumn&people=off) | [medfront](https://wonder-of-the-ikebukuro.vercel.app/?retail=medfront&sky=dusk&at=17:34&season=autumn&people=off) | [cosme](https://wonder-of-the-ikebukuro.vercel.app/?retail=cosme&sky=dusk&at=17:34&season=autumn&people=off) | 右の通路から見通せる階段、棚とワゴンの間の空き |
| 豊島会館　外から見る | [fronts](https://wonder-of-the-ikebukuro.vercel.app/?retail=fronts&sky=dusk&at=17:34&season=autumn&people=off) | [aisle](https://wonder-of-the-ikebukuro.vercel.app/?retail=aisle&sky=dusk&at=17:34&season=autumn&people=off) | [seven](https://wonder-of-the-ikebukuro.vercel.app/?retail=seven&sky=dusk&at=17:34&season=autumn&people=off) | 左のレジ列とコーヒー機、正面の通路、奥の冷蔵棚、右の買い物かご |
| 西口や　外から見る・創作 | [izakaya](https://wonder-of-the-ikebukuro.vercel.app/?retail=izakaya&sky=dusk&at=17:34&season=autumn&people=off) | [inn](https://wonder-of-the-ikebukuro.vercel.app/?retail=inn&sky=dusk&at=17:34&season=autumn&people=off) | [table](https://wonder-of-the-ikebukuro.vercel.app/?retail=table&sky=dusk&at=17:34&season=autumn&people=off) | 窓際一席の食べ残し、ほかの空席とカウンター奥の厨房 |

表のリンクは秋の17時34分、通行人を非表示にした状態で始まる。画面上の距離を選ぶと同じ店を3方向から、下の左右で同じ距離区分のまま次の店を見る。カメラは店ごとに道路、店舗の奥行き、通行可能範囲に合わせる。マツモトキヨシは開いた店先まで歩ける。右の通路から階段を見通し、斜めに寄っても入店しないことを確認する。西口やは[17時45分の同じ席](https://wonder-of-the-ikebukuro.vercel.app/?retail=table&sky=dusk&at=17:45&season=autumn&people=off)で、食器とジョッキが下がり、窓や調味料が残ることを確かめる。タイトーの陳列は営業時間内のみ。閉店時は店先に移動したことを表示する。通常の散策に戻るには「終了」を選ぶ。

<a id="tour155"></a>

## v1.5.5　駅前とエソラを含む10か所30視点

「操作方法と設定」から「西口の店を巡る」を選ぶ。上の5店と次の5か所を同じ時刻で比べられる。東武は距離ごとに別の入口や窓を見る。エソラの飲食2店は同じ庇の角を挟んだ一組。

| 場所 | 全景 | 店先 | 陳列 | 歩道から見比べるところ |
| --- | --- | --- | --- | --- |
| 東武百貨店　外から見る | [tobuwest](https://wonder-of-the-ikebukuro.vercel.app/?retail=tobuwest&sky=dusk&at=17:34&season=autumn&people=off) | [tobugate](https://wonder-of-the-ikebukuro.vercel.app/?retail=tobugate&sky=dusk&at=17:34&season=autumn&people=off) | [tobusilk](https://wonder-of-the-ikebukuro.vercel.app/?retail=tobusilk&sky=dusk&at=17:34&season=autumn&people=off) | 広場の掲示とガラス扉、JR寄りの花と案内板、連絡橋側のストール |
| 三仲ビル　外から見る | [sannaka](https://wonder-of-the-ikebukuro.vercel.app/?retail=sannaka&sky=dusk&at=17:34&season=autumn&people=off) | [dipunto](https://wonder-of-the-ikebukuro.vercel.app/?retail=dipunto&sky=dusk&at=17:34&season=autumn&people=off) | [wineboard](https://wonder-of-the-ikebukuro.vercel.app/?retail=wineboard&sky=dusk&at=17:34&season=autumn&people=off) | 左右の看板、共同入口、Di PUNTOの電球、地下へ向かう手すり |
| 豆乳専科・鮮芋仙　外から見る | [esolawest](https://wonder-of-the-ikebukuro.vercel.app/?retail=esolawest&sky=dusk&at=17:34&season=autumn&people=off) | [meetfresh](https://wonder-of-the-ikebukuro.vercel.app/?retail=meetfresh&sky=dusk&at=17:34&season=autumn&people=off) | [soymilk](https://wonder-of-the-ikebukuro.vercel.app/?retail=soymilk&sky=dusk&at=17:34&season=autumn&people=off) | 3番出入口の庇、角を回った窓の植栽、銀の椅子と商品棚 |
| エステプロ・ラボ　外から見る | [esolasouth](https://wonder-of-the-ikebukuro.vercel.app/?retail=esolasouth&sky=dusk&at=17:34&season=autumn&people=off) | [prolabo](https://wonder-of-the-ikebukuro.vercel.app/?retail=prolabo&sky=dusk&at=17:34&season=autumn&people=off) | [bottles](https://wonder-of-the-ikebukuro.vercel.app/?retail=bottles&sky=dusk&at=17:34&season=autumn&people=off) | 館入口とサロンの順、黒い柱と金縁、ボトルの高さと間隔 |
| BEARDSLEY　外から見る | [boutique](https://wonder-of-the-ikebukuro.vercel.app/?retail=boutique&sky=dusk&at=17:34&season=autumn&people=off) | [beardsley](https://wonder-of-the-ikebukuro.vercel.app/?retail=beardsley&sky=dusk&at=17:34&season=autumn&people=off) | [handbags](https://wonder-of-the-ikebukuro.vercel.app/?retail=handbags&sky=dusk&at=17:34&season=autumn&people=off) | 壁の服、トルソー、奥のラック、鞄の持ち手と鉄脚のテーブル |

新しい5か所は地上から見る範囲。入館、階段の上下、地下への接続は含めない。第一西池ビルの駅側と駅のカフェ、旅行窓口の近景は[比較ガイド](../docs/guides/v1.5.5.pdf)、[18地点のスライダー](views/1.5.5.html)と[検査記録](reviews/v1.5.5.md)へ。

<a id="tour156"></a>

## v1.5.6〜v1.5.6.1　公園と飲食店街を含む30か所90視点

v1.5.6.1 で創作店19店の店構えを改修。全景は同じ場所から撮り、近景の `basket` は「灯」の行灯、`plates` は「小町」のすだれの左端に合わせた。[店構えの比較 PDF](../docs/guides/v1.5.6.1.pdf) ・ [19店の比較スライダー](views/1.5.6.1.html) ・ [根拠と見え方の検査](reviews/v1.5.6.1.md)

### v1.5.6 公開時の資料

[散策ガイド（地図と新旧比較）](../docs/guides/v1.5.6.pdf) ・ [新旧を重ねて比較するHTML](views/1.5.6.html) ・ [資料と再現範囲](sources.md#sources156) ・ [検証](reviews/v1.5.6.md) ・ [冬の時計と花壇](https://wonder-of-the-ikebukuro.vercel.app/?spot=station&sky=dusk&season=winter&at=17%3A34&here=35.26598%2C49.63513%2C-1.94471%2C0.07704%2C77)

「操作方法と設定」から「西口の店を巡る（30か所）」を開き、地域、店先、距離を選ぶ。上の10か所に次の20か所を加えた。「全景」「店先」「陳列」の3種類がある。縦画面では店ごとの画角に切り替わる。元の[西口や](https://wonder-of-the-ikebukuro.vercel.app/?retail=izakaya&sky=dusk&at=17:34&season=autumn&people=off)も厨房とのれんを更新したため、今回手を入れたのは合計21店。

| 店 | 全景 | 店先 | 陳列 | 確認するところ |
| --- | --- | --- | --- | --- |
| GLOBAL RING CAFÉ　一部入店可 | [terrace](https://wonder-of-the-ikebukuro.vercel.app/?retail=terrace&sky=dusk&at=17:34&season=autumn&people=off) | [library](https://wonder-of-the-ikebukuro.vercel.app/?retail=library&sky=dusk&at=17:34&season=autumn&people=off) | [order](https://wonder-of-the-ikebukuro.vercel.app/?retail=order&sky=dusk&at=17:34&season=autumn&people=off) | 白いパラソル、窓辺の客席、注文台 |
| ベル・オーブ　外から見る | [brewery](https://wonder-of-the-ikebukuro.vercel.app/?retail=brewery&sky=dusk&at=17:34&season=autumn&people=off) | [brasserie](https://wonder-of-the-ikebukuro.vercel.app/?retail=brasserie&sky=dusk&at=17:34&season=autumn&people=off) | [pils](https://wonder-of-the-ikebukuro.vercel.app/?retail=pils&sky=dusk&at=17:34&season=autumn&people=off) | テラス、ロビー、銀色のビールサーバー |
| 公園北の焼鳥店　創作 | [grill](https://wonder-of-the-ikebukuro.vercel.app/?retail=grill&sky=dusk&at=17:34&season=autumn&people=off) | [yakitoridoor](https://wonder-of-the-ikebukuro.vercel.app/?retail=yakitoridoor&sky=dusk&at=17:34&season=autumn&people=off) | [stall](https://wonder-of-the-ikebukuro.vercel.app/?retail=stall&sky=dusk&at=17:34&season=autumn&people=off) | 斜めの敷地と焼き台 |
| 洋菓子 ミモザ　創作 | [mimosa](https://wonder-of-the-ikebukuro.vercel.app/?retail=mimosa&sky=dusk&at=17:34&season=autumn&people=off) | [pastry](https://wonder-of-the-ikebukuro.vercel.app/?retail=pastry&sky=dusk&at=17:34&season=autumn&people=off) | [cakes](https://wonder-of-the-ikebukuro.vercel.app/?retail=cakes&sky=dusk&at=17:34&season=autumn&people=off) | 焼き菓子と生菓子 |
| おむすび こめ屋　創作 | [rice](https://wonder-of-the-ikebukuro.vercel.app/?retail=rice&sky=dusk&at=17:34&season=autumn&people=off) | [ricecase](https://wonder-of-the-ikebukuro.vercel.app/?retail=ricecase&sky=dusk&at=17:34&season=autumn&people=off) | [onigiri](https://wonder-of-the-ikebukuro.vercel.app/?retail=onigiri&sky=dusk&at=17:34&season=autumn&people=off) | 売り窓と木箱 |
| 餃子酒場 池ふく　創作 | [gyoza](https://wonder-of-the-ikebukuro.vercel.app/?retail=gyoza&sky=dusk&at=17:34&season=autumn&people=off) | [dumplings](https://wonder-of-the-ikebukuro.vercel.app/?retail=dumplings&sky=dusk&at=17:34&season=autumn&people=off) | [skillet](https://wonder-of-the-ikebukuro.vercel.app/?retail=skillet&sky=dusk&at=17:34&season=autumn&people=off) | 店口の提灯と鉄板 |
| 中華そば 梟　創作 | [ramen](https://wonder-of-the-ikebukuro.vercel.app/?retail=ramen&sky=dusk&at=17:34&season=autumn&people=off) | [brothbar](https://wonder-of-the-ikebukuro.vercel.app/?retail=brothbar&sky=dusk&at=17:34&season=autumn&people=off) | [tickets](https://wonder-of-the-ikebukuro.vercel.app/?retail=tickets&sky=dusk&at=17:34&season=autumn&people=off) | 赤いカウンターと食券機 |
| 町中華 双葉　創作 | [wok](https://wonder-of-the-ikebukuro.vercel.app/?retail=wok&sky=dusk&at=17:34&season=autumn&people=off) | [wokbar](https://wonder-of-the-ikebukuro.vercel.app/?retail=wokbar&sky=dusk&at=17:34&season=autumn&people=off) | [simmer](https://wonder-of-the-ikebukuro.vercel.app/?retail=simmer&sky=dusk&at=17:34&season=autumn&people=off) | ガス台と中華鍋 |
| 炭焼き 梢　創作 | [skewers](https://wonder-of-the-ikebukuro.vercel.app/?retail=skewers&sky=dusk&at=17:34&season=autumn&people=off) | [lanterns](https://wonder-of-the-ikebukuro.vercel.app/?retail=lanterns&sky=dusk&at=17:34&season=autumn&people=off) | [coal](https://wonder-of-the-ikebukuro.vercel.app/?retail=coal&sky=dusk&at=17:34&season=autumn&people=off) | 格子越しの灯りと焼き台 |
| たち呑み 千鳥　創作 | [charcoal](https://wonder-of-the-ikebukuro.vercel.app/?retail=charcoal&sky=dusk&at=17:34&season=autumn&people=off) | [standing](https://wonder-of-the-ikebukuro.vercel.app/?retail=standing&sky=dusk&at=17:34&season=autumn&people=off) | [charcoalgrill](https://wonder-of-the-ikebukuro.vercel.app/?retail=charcoalgrill&sky=dusk&at=17:34&season=autumn&people=off) | 一列の提灯と串焼き |
| 小麦と月　創作 | [bakehouse](https://wonder-of-the-ikebukuro.vercel.app/?retail=bakehouse&sky=dusk&at=17:34&season=autumn&people=off) | [bread](https://wonder-of-the-ikebukuro.vercel.app/?retail=bread&sky=dusk&at=17:34&season=autumn&people=off) | [crust](https://wonder-of-the-ikebukuro.vercel.app/?retail=crust&sky=dusk&at=17:34&season=autumn&people=off) | 窯とパンの陳列 |
| 珈琲 栞　創作 | [records](https://wonder-of-the-ikebukuro.vercel.app/?retail=records&sky=dusk&at=17:34&season=autumn&people=off) | [sleeves](https://wonder-of-the-ikebukuro.vercel.app/?retail=sleeves&sky=dusk&at=17:34&season=autumn&people=off) | [drip](https://wonder-of-the-ikebukuro.vercel.app/?retail=drip&sky=dusk&at=17:34&season=autumn&people=off) | レコードとハンドドリップ |
| らーめん 灯　創作 | [noodles](https://wonder-of-the-ikebukuro.vercel.app/?retail=noodles&sky=dusk&at=17:34&season=autumn&people=off) | [indigo](https://wonder-of-the-ikebukuro.vercel.app/?retail=indigo&sky=dusk&at=17:34&season=autumn&people=off) | [basket](https://wonder-of-the-ikebukuro.vercel.app/?retail=basket&sky=dusk&at=17:34&season=autumn&people=off) | 藍のれんと丸い行灯 |
| 藤屋酒店　創作 | [sakeya](https://wonder-of-the-ikebukuro.vercel.app/?retail=sakeya&sky=dusk&at=17:34&season=autumn&people=off) | [cellar](https://wonder-of-the-ikebukuro.vercel.app/?retail=cellar&sky=dusk&at=17:34&season=autumn&people=off) | [amber](https://wonder-of-the-ikebukuro.vercel.app/?retail=amber&sky=dusk&at=17:34&season=autumn&people=off) | 角打ちと瓶の棚 |
| 立喰いそば 坂道　創作 | [soba](https://wonder-of-the-ikebukuro.vercel.app/?retail=soba&sky=dusk&at=17:34&season=autumn&people=off) | [buckwheat](https://wonder-of-the-ikebukuro.vercel.app/?retail=buckwheat&sky=dusk&at=17:34&season=autumn&people=off) | [broth](https://wonder-of-the-ikebukuro.vercel.app/?retail=broth&sky=dusk&at=17:34&season=autumn&people=off) | 立ち席とそば釜 |
| 喫茶 銀の椅子　創作 | [parlor](https://wonder-of-the-ikebukuro.vercel.app/?retail=parlor&sky=dusk&at=17:34&season=autumn&people=off) | [lounge](https://wonder-of-the-ikebukuro.vercel.app/?retail=lounge&sky=dusk&at=17:34&season=autumn&people=off) | [siphon](https://wonder-of-the-ikebukuro.vercel.app/?retail=siphon&sky=dusk&at=17:34&season=autumn&people=off) | 深紅のベンチとサイフォン |
| つけ麺 小町　創作 | [tsukemen](https://wonder-of-the-ikebukuro.vercel.app/?retail=tsukemen&sky=dusk&at=17:34&season=autumn&people=off) | [shiro](https://wonder-of-the-ikebukuro.vercel.app/?retail=shiro&sky=dusk&at=17:34&season=autumn&people=off) | [plates](https://wonder-of-the-ikebukuro.vercel.app/?retail=plates&sky=dusk&at=17:34&season=autumn&people=off) | 白のれんと丼 |
| カレー食堂 太陽　創作 | [curry](https://wonder-of-the-ikebukuro.vercel.app/?retail=curry&sky=dusk&at=17:34&season=autumn&people=off) | [spice](https://wonder-of-the-ikebukuro.vercel.app/?retail=spice&sky=dusk&at=17:34&season=autumn&people=off) | [samples](https://wonder-of-the-ikebukuro.vercel.app/?retail=samples&sky=dusk&at=17:34&season=autumn&people=off) | 黄色い庇と食品サンプル |
| 鯛焼き こがね　創作 | [taiyaki](https://wonder-of-the-ikebukuro.vercel.app/?retail=taiyaki&sky=dusk&at=17:34&season=autumn&people=off) | [iron](https://wonder-of-the-ikebukuro.vercel.app/?retail=iron&sky=dusk&at=17:34&season=autumn&people=off) | [bream](https://wonder-of-the-ikebukuro.vercel.app/?retail=bream&sky=dusk&at=17:34&season=autumn&people=off) | 焼き型と持ち帰り窓口 |
| 担々麺 紅蓮　創作 | [tantan](https://wonder-of-the-ikebukuro.vercel.app/?retail=tantan&sky=dusk&at=17:34&season=autumn&people=off) | [pepper](https://wonder-of-the-ikebukuro.vercel.app/?retail=pepper&sky=dusk&at=17:34&season=autumn&people=off) | [sesame](https://wonder-of-the-ikebukuro.vercel.app/?retail=sesame&sky=dusk&at=17:34&season=autumn&people=off) | 紅のれんと香辛料の壺 |

- 公園のカフェには営業時間内に入れる。劇場はロビーとテラス側から店内を見られる。閉館時に店内のリンクを開くと、屋外の全景へ移る。営業時間や休業日はゲーム用に簡略化した。
- 創作店の陳列は歩道側から見られる。名称と価格はゲーム用。店員が動く場所では調理台や棚と移動経路が重ならないか、外では雨宿りやシャッターの開閉を妨げないかを確認する。
- 見比べる順路は[カフェの客席](https://wonder-of-the-ikebukuro.vercel.app/?retail=library&sky=dusk&at=17:34&season=autumn&people=off)からテラスを出て、公園東の横断歩道を渡り、[おむすび屋](https://wonder-of-the-ikebukuro.vercel.app/?retail=rice&sky=dusk&at=17:34&season=autumn&people=off)から北へ。餃子酒場の先で東へ曲がり、たち呑み、喫茶、そばの店へ進む。[劇場](https://wonder-of-the-ikebukuro.vercel.app/?retail=brasserie&sky=dusk&at=17:34&season=autumn&people=off)と[時計台](https://wonder-of-the-ikebukuro.vercel.app/?spot=station&sky=dusk&season=winter&at=17%3A34&here=35.26598%2C49.63513%2C-1.94471%2C0.07704%2C77)は別の経路として点検する。

<a id="tour157"></a>

## v1.5.7　西口北とエソラ裏の街路

「操作方法と設定」から「西口の店を巡る（39か所）」を開き、「西口北の横丁」「大通り・駅南側」へ。**今回の9か所は歩道・路地から見る店**で、入店範囲はすべて「外から見る」。正面・店先・陳列のリンクは秋の17時34分にそろえた。天候はゲーム内で変更できる。

| 店巡りの順 | 資料 | 描画 | 距離を選ぶ | 確認点と推定 |
| --- | --- | --- | --- | --- |
| ミスタードーナツ | A | Lv.4 | [全景](https://wonder-of-the-ikebukuro.vercel.app/?retail=donut&sky=dusk&at=17:34&season=autumn&people=off) ・ [店先](https://wonder-of-the-ikebukuro.vercel.app/?retail=iced&sky=dusk&at=17:34&season=autumn&people=off) ・ [陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=glaze&sky=dusk&at=17:34&season=autumn&people=off) | 入口右の陳列とトレー、会計、2階の窓際。独立したビル玄関は店の右。 店内の奥行き、売場の品数は推定。 |
| 大衆焼肉コグマヤ | B | Lv.4 | [全景](https://wonder-of-the-ikebukuro.vercel.app/?retail=kogumaya&sky=dusk&at=17:34&season=autumn&people=off) ・ [店先](https://wonder-of-the-ikebukuro.vercel.app/?retail=chochin&sky=dusk&at=17:34&season=autumn&people=off) ・ [陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=barrels&sky=dusk&at=17:34&season=autumn&people=off) | 通りから少し奥まったのれん、電球、提灯、店先の冷凍庫と樽。 卓数や厨房、メニューは推定。 |
| 串焼きの路地 | C | Lv.3 | [全景](https://wonder-of-the-ikebukuro.vercel.app/?retail=yakitori-lane&sky=dusk&at=17:34&season=autumn&people=off) ・ [店先](https://wonder-of-the-ikebukuro.vercel.app/?retail=lattice&sky=dusk&at=17:34&season=autumn&people=off) ・ [陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=hearth&sky=dusk&at=17:34&season=autumn&people=off) | 木格子、曇りガラスと焼き台。通りから奥まで見通せる幅を絞った。 業態と店内は創作。 |
| サブウェイ | A | Lv.4 | [全景](https://wonder-of-the-ikebukuro.vercel.app/?retail=subway-west&sky=dusk&at=17:34&season=autumn&people=off) ・ [店先](https://wonder-of-the-ikebukuro.vercel.app/?retail=subdoor&sky=dusk&at=17:34&season=autumn&people=off) ・ [陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=topping&sky=dusk&at=17:34&season=autumn&people=off) | 不動産店と駅側に並ぶ入口。壁際の席、具材ごとに分かれた注文台。 店境と側壁、座席の位置は推定。 |
| Dr.stretch | A | Lv.3 | [全景](https://wonder-of-the-ikebukuro.vercel.app/?retail=stretch&sky=dusk&at=17:34&season=autumn&people=off) ・ [店先](https://wonder-of-the-ikebukuro.vercel.app/?retail=fascia&sky=dusk&at=17:34&season=autumn&people=off) ・ [陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=reception&sky=dusk&at=17:34&season=autumn&people=off) | 左の階段と右の黒い店先、カウンターと奥の施術室。 受付とベッドの位置は推定。 |
| キンコーズ | A | Lv.3 | [全景](https://wonder-of-the-ikebukuro.vercel.app/?retail=printshop&sky=dusk&at=17:34&season=autumn&people=off) ・ [店先](https://wonder-of-the-ikebukuro.vercel.app/?retail=printdoor&sky=dusk&at=17:34&season=autumn&people=off) ・ [陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=copiers&sky=dusk&at=17:34&season=autumn&people=off) | 斜めに切った角の掲示、その右の入口。複合機と赤い作業椅子。 機器配置とブラインドの開閉時刻は推定。 |
| 持ち帰り弁当 | C | Lv.3 | [全景](https://wonder-of-the-ikebukuro.vercel.app/?retail=bento&sky=dusk&at=17:34&season=autumn&people=off) ・ [店先](https://wonder-of-the-ikebukuro.vercel.app/?retail=takeout&sky=dusk&at=17:34&season=autumn&people=off) ・ [陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=boxlunch&sky=dusk&at=17:34&season=autumn&people=off) | 手前に見本と温かいおかず。隣の閉じた区画とも見比べる。 業態と売場は創作。 |
| 中古ソフト店 | B | Lv.3 | [全景](https://wonder-of-the-ikebukuro.vercel.app/?retail=media&sky=dusk&at=17:34&season=autumn&people=off) ・ [店先](https://wonder-of-the-ikebukuro.vercel.app/?retail=used&sky=dusk&at=17:34&season=autumn&people=off) ・ [陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=discs&sky=dusk&at=17:34&season=autumn&people=off) | 青い広告面と赤い庇、棚で色と向きが変わるジャケット。 2011年の街並みを参考にした創作店。現況は未確認。 |
| ファミリーマート | A | Lv.4 | [全景](https://wonder-of-the-ikebukuro.vercel.app/?retail=family&sky=dusk&at=17:34&season=autumn&people=off) ・ [店先](https://wonder-of-the-ikebukuro.vercel.app/?retail=martdoor&sky=dusk&at=17:34&season=autumn&people=off) ・ [陳列](https://wonder-of-the-ikebukuro.vercel.app/?retail=fm-chilled&sky=dusk&at=17:34&season=autumn&people=off) | 連続する帯、目隠しと透明な入口。棚と冷蔵ケース、右のレジ。 棚と会計の配置、広告は推定。 |

- [キンコーズの閉店後](https://wonder-of-the-ikebukuro.vercel.app/?retail=printshop&sky=night&at=22:20&season=autumn&people=off)、[コグマヤの開店前](https://wonder-of-the-ikebukuro.vercel.app/?retail=kogumaya&sky=day&at=13:00&season=autumn&people=off)、[雨のファミリーマート](https://wonder-of-the-ikebukuro.vercel.app/?retail=family&sky=rain&at=20:15&season=autumn&people=off)で、窓の明るさ、ガラス、路面の映り込みを見る。曜日や年末年始の営業時間は省略した。
- [資料と判断の根拠](sources.md#sources157) ・ [制作と再生成](../workbench/fronts/README.md) ・ [9か所の比較ガイド](../docs/guides/v1.5.7.pdf) ・ [旧版と重ねる](views/1.5.7.html) ・ [測定と独立レビュー](reviews/v1.5.7.md)
- 複数の窓や異なる面を持つ棟をまとめて作り直した。かつての平面31区画に対応するのは23棟で、接近できる14棟、範囲外の9棟。車路、シャッター、事務所、通用口も数に入る。近づけない棟も範囲拡張時に台帳から再評価する。

## v1.5.8　店舗の通し点検

[同じ画角で撮り直す20視点](../workbench/fronts/pass.json)・[試遊と計測結果](reviews/v1.5.8.md)・[再現する手順](../docs/testing.md)

- 街路の設置物は足元の舗装からの高さを点ごとに比較する。平面図の輪郭だけで判断しない。厚みのある袖看板、金具、庇の下端も含める。
- 発光文字は入口を正面と左右から見て、文字の面、厚み、背後の空間をそれぞれ確かめる。スマホ幅の軽量画質でも字の内側が潰れていないか見る。
- 同じ建物を複数の店舗で共有するときは営業時刻と点灯範囲を分ける。材質をまとめても、色、光沢、金属度、照明、視野判定は元の部材ごとに残す。
- 見えないと判断した物が本当に隠れているかを実描画で確かめる。雨の鏡像、遠近の移行、取得失敗中は判定を解除する。

<a id="tour160"></a>

## v1.6.0　西口公園前と五差路

[建物別の出典](sources.md#sources160) ・ [編集用9棟](../workbench/fronts/README.md#gosaro) ・ [散策路と比較画像](../docs/guides/v1.6.0.pdf) ・ [読み込みと描画の検証](reviews/v1.6.0.md)

店巡りは53か所・159視点。各店の広がりに合わせて全景・入口・細部を選ぶ。竣工年の異なる外観と資料上の地物を区別し、既存の創作店は実景に置き換えた。以前の位置リンクは現在の地表を開くため、旧ビルの記録を確認するときは比較資料を使う。

- [好日山荘](https://wonder-of-the-ikebukuro.vercel.app/?retail=outdoor&sky=day&season=autumn&at=14%3A20)の入口前は石柱の両側を歩ける。柱の奥の壁面・1b階段・ガラス扉を別々に扱う。小物の密度を変え、登山靴・ザック・ポールの間に売場の通路を取った。
- [センタービル](https://wonder-of-the-ikebukuro.vercel.app/?retail=iron&sky=day&season=summer&at=12%3A20)と[五差路](https://wonder-of-the-ikebukuro.vercel.app/?spot=gosaro&sky=day&season=spring&at=12%3A20)は地下の飲食店入口・売り場・路地の順序を確認する。調剤と物販、カフェと上階のレストランで点灯時刻を共用しない。ホテルは旧外観のため営業案内をしない。
- [IT tower TOKYO](https://wonder-of-the-ikebukuro.vercel.app/?retail=it-patio&sky=dusk&season=autumn&at=17%3A34)は上階・1階の後退・北側の返りを別々に測る。代替形状を出している間も同じ柱脚と机の手前で止まり、雨の反射には画面外の景色も残す。軒裏の文字の反射は乾いた昼にも見える。

## 数え方と再検査

- `npm run survey` で [台帳](output/retail.md) と [配置図](output/retail.svg) を再生成。路面と街路は描画用の間口と地物の辺を参照。角の眼鏡店と専用の5地点は代表点を記録する。地物IDは建物IDの先頭8桁。専用箇所の未計測の幅は「—」。
- 店先の中心が範囲外でも歩道から見える場合はリンクを残す。歩道内に立てない場合は「遠景のみ」。番号は北から並べ直すので、改修対象の記録にはキーと版を使う。各区画の情報は登記上の店舗数と異なる。
- `node --test tests/retail.test.mjs` で通常・軽量の配置、リンクの展開、実在店の複数区画、生成物との一致を検査する。実際の遮蔽や周りの信号柱は画面でも再確認。
- Blenderでの形状はメートル単位。地物を動かさず、面の向きと足元の高さを確認してGLBを読み込む。時間、雨、当たり判定、遠近切替はゲーム側で検証。機材や資料の制約はレビューに記録。
