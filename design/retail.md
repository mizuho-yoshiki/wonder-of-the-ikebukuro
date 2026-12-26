# 歩道から確かめる店舗の品質

[店舗配置図と昼・雨夜のリンク](output/retail.md) ・ [写真の出典](sources.md) ・ [作業の順序](../ROADMAP.md#立体店舗の品質向上)

## v1.5.1 で固定した比較条件

公園から駅へ歩き、反対方向からも同じ角を見る。正対だけでは陳列窓の中の平面と奥行きの区別がつきにくい。横断口からの全景、3〜5mからの入口、窓から1m前後の陳列を、昼・夕・雨夜・閉店後に確認する。画角、視線の高さ、天候、季節と人の表示をそろえて保存する。比較の際は撮影年の差や遮蔽も記録する。

立体化は平面（看板や店の絵）、Lv.1（外壁の凹凸と建具）、Lv.2（窓の奥の立体や陳列）、Lv.3（客として歩ける区間あり）の4段階。Lv.2でも品物がすべて立体とは限らない。資料の確度は別軸で、Sは複数方向・寸法・位置、Aは正面と地理資料、Bは外形と一部の外観、Cは建物位置のみ、Dは仮置き。台帳の確度は店内・商品・営業時間の保証を含まない。

| 業態と観察地点 | v1.5.1で確認したこと | 次の比較の目安 |
| --- | --- | --- |
| 眼鏡・ベルビルの角 | 看板の下の斜め部分までガラス。壁面棚の眼鏡は繰り返しの絵 | O1・O2 の角の暗い面と左右の窓、O3 の傾斜台、横から見た棚とフレームの視差 |
| ゲーム・第一西池ビル | 壁面サインと入店動線はある。奥の筐体と手前の景品の印象が単調 | 駅側の大型画面と庇、入口内外の明暗、退店時の見通し |
| 薬局・駅北側 | 黄色い外壁と赤い文字。窓内の箱は似た形が続く | 俯瞰とタクシー乗り場からの写真で外形を固定。庇下、商品、価格札は要近景 |
| コンビニ・豊島会館と比較用の創作店 | 実在店の2区画と、南のPARK MARTは別物。陳列の色・大きさの反復が目立つ | ホテル道順⑧の入口と窓のつながりを優先。冷蔵扉、商品、値札を別の距離に置く |
| 飲食・酒場と中華そば | のれん、券売機とカウンターは立体。奥の瓶や照明の表現に差 | 昼・営業中・閉店の差、厨房機器や食器が見える位置を確認。店名と内装は創作 |

## v1.5.2 の試作と v1.5.2.1 の修正

[横断口から比較](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&shopview=corner&sky=dusk&season=autumn&people=off) ・ [窓際で見る](https://wonder-of-the-ikebukuro.vercel.app/?spot=owndays&shopview=close&sky=dusk&season=autumn&people=off) ・ [編集と再生成](../workbench/owndays/README.md)

ベルビルの角はLv.2のまま。旧版の看板と棚の絵を、Blenderで作った窓枠、切り文字、陳列台、眼鏡に差し替えた。[修正版](reviews/v1.5.2.1.md)では窓の下枠と台の干渉を直し、既存の街路と上階を維持した。眼鏡はズームや描画解像度に合わせて、画面上の大きさで細部を調整する。地図上の角と外観の確度Aは内装や掲示内容には及ばない。

## v1.5.3　素材・照明・陳列の共通化

[新旧の画面](../docs/guides/v1.5.3.pdf) ・ [豊島会館の窓](https://wonder-of-the-ikebukuro.vercel.app/?spot=sushi&sky=dusk&at=17:34&season=autumn&people=off&here=41.42,-47.18,1.26492,-0.20615,53) ・ [西口やの瓶](https://wonder-of-the-ikebukuro.vercel.app/?spot=izakaya&sky=dusk&at=17:34&season=autumn&people=off&here=41.5,-33.29,1.59,-0.51,43) ・ [再生成と撮影の手順](../workbench/shopkit/README.md)

木・金属・ガラスなどの粗さと反射の計算は眼鏡店と共有し、色温度、灯具の間隔、庇の深さを業態に合わせる。営業状態は外の明るさと別に確認。濡れる外窓と室内のケースを区別する。棚板の高さと前縁から商品、影、値札を置き、斜めや低い位置から台に隠れないか見る。近くの細部と中距離の輪郭を分け、同じ部品が重なったり一斉に消えたりしないよう検査する。

## v1.5.4.2　5店を同じ条件で比較する

[5店のガイド](../docs/guides/v1.5.4.pdf) ・ [4業態の再照合](../docs/guides/v1.5.4.1.pdf) ・ [2店の修正前後](../docs/guides/v1.5.4.2.pdf) ・ [座標と画角](../src/shops/retailViews.ts) ・ [確認記録](reviews/v1.5.4.2.md)

| 店 | 全景 | 店先 | 陳列 | 近づいて確かめるところ |
| --- | --- | --- | --- | --- |
| OWNDAYS　Lv.2 | [corner](https://wonder-of-the-ikebukuro.vercel.app/?retail=corner&sky=dusk&at=17:34&season=autumn&people=off) | [door](https://wonder-of-the-ikebukuro.vercel.app/?retail=door&sky=dusk&at=17:34&season=autumn&people=off) | [close](https://wonder-of-the-ikebukuro.vercel.app/?retail=close&sky=dusk&at=17:34&season=autumn&people=off) | 斜めのガラス、眼鏡と傾けた卓上鏡、ケースの縁 |
| タイトー　Lv.3 | [taito](https://wonder-of-the-ikebukuro.vercel.app/?retail=taito&sky=dusk&at=17:34&season=autumn&people=off) | [arcade](https://wonder-of-the-ikebukuro.vercel.app/?retail=arcade&sky=dusk&at=17:34&season=autumn&people=off) | [claw](https://wonder-of-the-ikebukuro.vercel.app/?retail=claw&sky=dusk&at=17:34&season=autumn&people=off) | 左右の自動扉、赤い矢印、読取機、爪と景品、カプセル機 |
| マツモトキヨシ　Lv.2 | [drug](https://wonder-of-the-ikebukuro.vercel.app/?retail=drug&sky=dusk&at=17:34&season=autumn&people=off) | [medfront](https://wonder-of-the-ikebukuro.vercel.app/?retail=medfront&sky=dusk&at=17:34&season=autumn&people=off) | [cosme](https://wonder-of-the-ikebukuro.vercel.app/?retail=cosme&sky=dusk&at=17:34&season=autumn&people=off) | 右の通路から見通せる階段、棚とワゴンの間の空き |
| 豊島会館　Lv.2 | [fronts](https://wonder-of-the-ikebukuro.vercel.app/?retail=fronts&sky=dusk&at=17:34&season=autumn&people=off) | [aisle](https://wonder-of-the-ikebukuro.vercel.app/?retail=aisle&sky=dusk&at=17:34&season=autumn&people=off) | [seven](https://wonder-of-the-ikebukuro.vercel.app/?retail=seven&sky=dusk&at=17:34&season=autumn&people=off) | 左のレジ列とコーヒー機、正面の通路、奥の冷蔵棚、右の買い物かご |
| 西口や　Lv.2・創作 | [izakaya](https://wonder-of-the-ikebukuro.vercel.app/?retail=izakaya&sky=dusk&at=17:34&season=autumn&people=off) | [inn](https://wonder-of-the-ikebukuro.vercel.app/?retail=inn&sky=dusk&at=17:34&season=autumn&people=off) | [table](https://wonder-of-the-ikebukuro.vercel.app/?retail=table&sky=dusk&at=17:34&season=autumn&people=off) | 窓際一席の食べ残し、ほかの空席とカウンター奥の厨房 |

表のリンクは秋の17時34分、通行人を非表示にした状態で始まる。画面上の距離を選ぶと同じ店を3方向から、下の左右で同じ距離区分のまま次の店を見る。カメラは店ごとに道路、店舗の奥行き、通行可能範囲に合わせる。マツモトキヨシは開いた店先まで歩ける。右の通路から階段を見通し、斜めに寄っても入店しないことを確認する。西口やは[17時45分の同じ席](https://wonder-of-the-ikebukuro.vercel.app/?retail=table&sky=dusk&at=17:45&season=autumn&people=off)で、食器とジョッキが下がり、窓や調味料が残ることを確かめる。タイトーの陳列は営業時間内のみ。閉店時は店先に移動したことを表示する。通常の散策に戻るには「終了」を選ぶ。

## 数え方と再検査

- `npm run survey` で [台帳](output/retail.md) と [配置図](output/retail.svg) を再生成。路面と汎用は描画用の間口データを参照。角の眼鏡店と専用の5地点は代表点を記録する。地物IDは建物IDの先頭8桁。専用箇所の未計測の幅は「—」。
- 店先の中心が範囲外でも歩道から見える場合はリンクを残す。歩道内に立てない場合は「遠景のみ」。番号は北から並べ直すので、改修対象の記録にはキーと版を使う。各区画の情報は登記上の店舗数と異なる。
- `node --test tests/retail.test.mjs` で通常・軽量の配置、リンクの展開、実在店の複数区画、生成物との一致を検査する。実際の遮蔽や周りの信号柱は画面でも再確認。
- Blenderでの形状はメートル単位。地物を動かさず、面の向きと足元の高さを確認してGLBを読み込む。時間、雨、当たり判定、遠近切替はゲーム側で検証。機材や資料の制約はレビューに記録。
