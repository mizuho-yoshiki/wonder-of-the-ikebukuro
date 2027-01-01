# v1.6.17　池袋二又交番と立教通りの両側

[区間全体](kaname-west.md) ・ [要町通り北側](kaname-north.md) ・ [交差点と歩道](kaname-street.md) ・ [造形の基準](../retail.md#quality) ・ [制作手順](../../workbench/fronts/README.md)

IT tower TOKYOの西側道を渡ると、一平ビルの角に神田屋が見える。交番を右手に見ながら立教通りを進むと、左手に医院、地下の店、書店の通路、たこ焼きの窓、飲食店ビルの玄関が続く。右手のカレー店は裏の入口から要町通り側まで一つの店。建物の輪郭と間口の取り方は [PLATEAUから切り出した座標](../../workbench/fronts/survey.json)に合わせた。辺の番号は元の建物外形で、写真の左右は歩道から建物を見たときのもの。以下の寸法はモデル内の値で、現地での実測値ではない。

| 原本・建物ID | 照合した面・目印 | 歩道から確かめる範囲 |
| --- | --- | --- |
| [一平ビル](../../workbench/fronts/kandaya.blend) `6c14b33a` | 辺0の正面約5.97 m、辺1の角窓、辺4の東側道約14.59 m | 池袋ランドセル館の手前から試着台と展示棚。側道からビルの玄関と鶴亀八番の暖簾 |
| [池袋二又交番](../../workbench/fronts/koban.blend) `fd1e4078` | 辺3付近が東側の弧の入口。北が辺8、南が辺12 | 細い庇、白い壁の重なり、二灯の赤灯、ガラスブロックの両面と案内板 |
| [江沢ビル](../../workbench/fronts/ezawa.blend) `b342f771` | 辺1にカレー店の北口、辺3にビルの階段、辺5に店の南口 | 異なる入口の間に続く客席、券売機、通路の奥にある厨房 |
| [福しん](../../workbench/fronts/fukushin.blend) `866a44bb` | 辺1が青い看板のある入口、辺4が立教通り側 | 木目のカウンターとメニュー、2階への案内 |
| [矢島ビル](../../workbench/fronts/yajima.blend) `3d41f8b1` | 辺4が豚山、辺0が立教通り側、辺1が斜めの壁 | 券売機と丸椅子の列、上階の別入口と階段 |
| [武蔵屋ビルから泉ビル](../../workbench/fronts/rikkyo.blend) `c8495a44` | 辺13の約11.13 mと辺0の約9.18 mが、辺14の19 cmの段差でつながる | 医院の受付、ベガスの戸、逢鳥の階段、大地屋の書架、はち八の持ち帰り台 |
| [泉ビルの自販機から梅本ビル](../../workbench/fronts/campus.blend) `a9af7f43` | 辺0の約8.63 m。青い自販機、ファーストビル、梅本ビルの順 | ひなたの階段、牛角の戸と客席の一部、丸い庇の奥の玄関 |

5棟とも外から見るための造形。入口の内側、階段、売場の動線は見通しと什器配置の確認に使う。プレイヤーの入店や上階・地下への移動には対応していない。写真は位置や形、並びを読む資料として利用。商品、ポスター、地図、店の案内、料理の絵柄はゲーム用に作成し、写真の画素、通行人やナンバーは取り込んでいない。

## 一平ビルと神田屋の角

- [店舗一覧の外観](https://kandaya-kaban.net/store/)と[池袋ランドセル館の所在地・店内](https://kandaya-kaban.net/store/ikebukuro/)、[会社の沿革](https://kandaya-kaban.net/about/)を照合。西池袋3-29-14。塔側からは紺灰色の帯と白い切り文字が見え、角を回るとポスターと独立した展示窓になる。[2026年3月15日撮影の交差点](https://view.tokyo/?p=77295)、[駐車場から見た交番と看板](https://btimes.jp/tokyo/park/66440/)、[12月19日の立教通り](https://note.com/yuu_cycle_ryokou/n/n8662ca5948ba)で窓の並び、帯の下の明かり、交番との向きを照合した。
- [賃貸資料の側道と昇降機前](https://www.chintai-jimusho.com/building/19092/)と[一平ビルの外観](https://officee.jp/catalog/30373)から、地上7階・地下1階、褐色の縦枠と側面の灰色の階段室、飴色のタイル張りの共用部を確認。古い写真の広告は現在の表示に使わず、[6階の美容室](https://beauty.rakuten.co.jp/s4000053533/)の案内も参照した。
- [鶴亀八番の地下店舗](https://ideaco.jp/tsurukame.html)と[外観写真](https://tabelog.com/tokyo/A1305/A130501/13250498/dtlphotolst/4/smp2/)から、東側道の木の庇、紅白の暖簾、床柄、酒樽と献立台を配置。ビル用の両開き戸と分けた。見える範囲は暖簾の下から奥まった踊り場まで。地下の客席と下り切った先は省略。
- [一平ビルの造形](../../workbench/fronts/kaname_kandaya.py)では、窓際のランドセルに背あて、かぶせ、肩紐、縁、金具を作り、奥の棚は距離に応じて部品数を減らした。模様の異なる見本と色札、椅子、鏡、注文台、会計を分けた。色の組み合わせと在庫の数、机の間隔、側道奥の室内は推定。

## 交番と二つの屋根

- [警視庁の案内と正面写真](https://www.keishicho.metro.tokyo.lg.jp/about_mpd/shokai/ichiran/kankatsu/ikebukuro/koban/03.html)は2023年3月27日更新、西池袋5-1-11。[BUNGA NET の建築記事](https://bunganet.tokyo/futamata/)で1992年竣工、設計は林賢次郎と確認。2020年3月の記事中の昼夜の写真に加え、同ページに追記された2026年5月の俯瞰で、曲面壁が接する位置と二つの屋根、庇の下に並ぶ白い自転車を照合した。
- [交番の造形](../../workbench/fronts/kaname_koban.py)では白いタイルを張った壁、縁金物と軒裏、ガラスの内側の丸い記入台を別に組んだ。北と南はガラスブロックの厚み、窓、目地、掲示板を作り分けた。自転車2台にはタイヤとリム、スポーク、荷台、箱と足を設けた。建物と離れた規制標識・車止め・街灯は[街路側](kaname-street.md)で扱う。
- 屋根の曲率と縁の寸法、窓から見える机の位置、夜の光量は推定。掲示面や地図は概略。業務区画の奥は対象外。

## 江沢ビルと日乃屋カレーの両入口

- [建物の所在地](https://www.homes.co.jp/archive/b-14259792/)と[日乃屋カレー西池袋店](https://hinoya.jp/shops/nishi-ikebukuro/)は西池袋5-1-10。上の交番の俯瞰と[外観写真](https://tabelog.com/tokyo/A1305/A130501/13214166/dtlphotolst/4/smp2/)を照合。要町通り側の間口約2.38 mに緑の看板と黒い引き戸、その右に茶色いタイルのビル階段がある。立教通り側の間口約5.71 mには木の縦格子、店内への上り、献立台と幟。交番に面する辺は通り抜ける側壁として扱った。
- [店内写真](https://tabelog.com/tokyo/A1305/A130501/13214166/dtlphotolst/3/smp2/)で青い天井、卓上のメニュー、黒い椅子、給水ポット、券売機、カウンターの向きを確認。[江沢ビルの造形](../../workbench/fronts/kaname_ezawa.py)では2方向の地上の戸から上った床をつなぎ、配膳台、鍋、下ごしらえの棚、フードと券売機を独立させた。卓上は皿、ご飯、カツ、ソース、調味料と受け皿を別々に制作。公式のカウンター15席・テーブル12席の総数、間口の奥の折れ方、厨房と裏動線の全配置までは確認できず、見える席と通路を優先した。

## 福しん バス通り店と矢島ビル

日乃屋の西の二つの細い敷地も歩道から正面・裏面を見通せる。[福しんの店舗一覧](http://fuku-sin.co.jp/shop.html)と[豚山 池袋西口店](https://shop.butayama.com/detail/112205/)の所在地だけでは日乃屋と区別できない。[江沢ビル西側の連続写真](https://tabelog.com/tokyo/A1305/A130501/13214166/dtlphotolst/4/smp2/)と[以前の間口](https://www.livex-inc.com/search/detail/facility_index.php?id=74039)を重ね、要町通りを交番から西へ歩く順に、日乃屋、福しん、豚山を配置。さらに西の[5丁目1番8号](https://www.office-navi.jp/building/02035032/)とは区別した。

- [福しんの外観](https://tabelog.com/tokyo/A1305/A130501/13074344/dtlphotolst/4/smp2/)で青い幕板と袖、外置きのタンメンの写真、狭い風除け、緑のマット、2階の案内を照合。[店内](https://tabelog.com/tokyo/A1305/A130501/13074344/dtlphotolst/3/smp2/)は両側の鏡と木の縁、コの字に回ったカウンター、厨房側に寄せた注文端末、ピッチャーとメニュー、奥の厨房を手掛かりにした。鏡は反射色で近似。2階へ上がる立教通り側の扉、給排気と縦配管は案内と建物幅からの推定。
- [豚山の正面と裏面](https://tabelog.com/tokyo/A1305/A130501/13267996/dtlphotolst/4/smp2/)で黄色の箱看板、短い庇、右の排気口と丼のポスター、左の電飾スタンド、黒いガラス戸を確認。[カウンターの内側](https://tabelog.com/tokyo/A1305/A130501/13267996/dtlphotolst/3/smp2/)に沿って丸椅子、足掛け、注文の案内、調味料、手渡し台、奥の調理器具を造形。麺量と卓上札の用語は[豚山のメニューとコール一覧](https://www.butayama.com/menu)で確認し、札の版面、券売機のボタンと排気設備の内側は推定。空いた席に料理は置かない。
- 矢島ビルは[エノテカ・ラウラ](https://enotecalaura.com/shop.html)と[外階段から青い扉まで](https://tabelog.com/tokyo/A1305/A130501/13258063/dtlphotolst/4/smp2/)を照合。2階は立教通り側から、豚山は大通り側からという案内を両面に出し分けた。赤茶色の段と両側の手すり、踊り場、庇裏を作り分けた。蹴上げ・段数は推定。扉の先は制作対象外。

## 武蔵屋ビルと大地屋ビル

西池袋3-29-12に同じ番地を使う建物が並ぶ。[造形](../../workbench/fronts/kaname_rikkyo.py)では建物外形の段差に合わせ、歩道から見た左を武蔵屋、右を大地屋と泉ビルの一部に割り当てた。

- [ライフサポートクリニックの写真](https://life-support-clinic.com/clinic.html)と[所在地・診療時間](https://life-support-clinic.com/access.html)で武蔵屋ビル1〜5階を確認。横に並ぶ角の丸い窓、上端の白い看板、一段奥の入口、曇りガラス、明るい受付と濃色の長椅子を採用。[旧テナントの写真](https://tokyo.kashi-jimusho.com/detail/79185/)と[賃貸図面](https://officee.jp/catalog/66853)は躯体の形、脇の戸と段差の確認に使用。2026年3月の通りの写真で閉まったシャッターの範囲を確認した。受付背後の部屋と機器、室内寸法は推定。
- [池袋ベガス](https://ikebukurovegas.com/)と[住所・店舗情報](https://www.hotpepper.jp/strJ003806903/)は同ビルB1。低い赤黒の表示と別の戸を医院の西隣に置いた。地下室は省略。
- [大地屋ビルの旧外観](https://tokyo.kashi-jimusho.com/detail/27049/)、[外壁と窓の列](https://officee.jp/catalog/38216)、[2階への案内写真](https://sato-mental.com/access.html)、[3階のイワサキ歯科](https://www.hk-iwasaki-shika.jp/)を照合。地上8階の記載があるが、路上から見える白いタイルの正面は上の窓列を4組とし、背の高い部分を後退させた。背面の高さ変化と屋上設備は推定。
- [炭火焼鳥 逢鳥](https://r.gnavi.co.jp/k66tbhjm0000/)と[地下入口の写真](https://tabelog.com/tokyo/A1305/A130501/13158727/dtlphotolst/4/smp2/)から、左の細い口に紫の暖簾、右の献立台、壁の手すりと階段を配置。辺0左端から1.202〜2.453 m、奥行き1.449〜5.819 mを[地面の開口](../../src/kanameSurface.ts)と合わせた。奥の踊り場まで14段、踏面0.261 m、蹴上げ0.166 m。段数と下端の位置は見通しに合わせた推定。医院と逢鳥のシャッターは別々に開閉する。
- [書店への通路](https://officee.jp/detail/38216/177585)、[2024年9月の訪問記](https://note.com/junya_m/n/nea9015836a50)、[2025年5月の店舗紹介](https://ikebukuro-journal.com/bunko-box-ohchiya-ikebukuro/)、[文庫ボックス大地屋書店の紹介](https://machihon.tokyo/bookstore/287/)を参照。通路に2鉢の植栽、左側に3台の自販機、右に掲示面。通路の奥へ進むにつれてガラスの展示ケース、書棚、店名の入った灯箱と入口の順に見える。自販機の中の缶・ボトルと押しボタン、棚の背表紙と面陳列の本を作った。書名と装丁、棚の本数、戸までの距離は再構成した。

## 泉ビルの持ち帰り窓と階段

- [泉ビルの玄関と上階](https://www.office-navi.jp/building/02031271/)は西池袋3-29-11。[はち八の店舗一覧](https://daieicorp.com/pages/店舗一覧)と[現在の外観写真](https://tabelog.com/tokyo/A1305/A130501/13222469/dtlphotolst/4/smp2/)で、旧写真の赤い布庇から灰色の壁、赤い切り文字、黒い庇に変わったことを確認。木の入口に格子入りのガラスと丸い引手、隣に持ち帰り窓と張り出した受け台、下に六つの丸い排気口。[内観](https://tabelog.com/tokyo/A1305/A130501/13222469/dtlphotolst/3/smp2/)を参考に、窓の内側へ鉄板とたこ焼き、調理道具、調味料、客席と吊り照明を置いた。
- 2階の[BAR RUDOLPH](https://barrudolph.owst.jp/)・[the BAR ACE](https://www.bar-ace.net/)、3階の[ALOHA WHISKY](https://alohawhisky.jp/)を案内板と照合した。店名の並びと縦の看板の一部は写真からの読み取り。テナント変更の可能性がある。
- 実景の共用口は外形データの2棟の境をまたぐ。約0.65 mの隙間に覆いと入口の一部を足し、奥の案内板に向かって右へ上がる階段の最初の3段を `rikkyo`、続く4段と青い自販機を `campus` に収めた。上階の褐色の帯、外壁の目地と縦格子もこの線をまたいで続く。[歩行判定](../../src/shops/frontSites.ts)と[遠景](../../src/shops/frontStreet.ts)は同じ補完形状を参照。現地の敷地境界・階段の全長や折り返しは未確認。

## ファーストビルと梅本ビル

- [ファーストビルの正面と玄関](https://www.office-navi.jp/building/02005899/)と[2026年10月の外観](https://tokyo.kashi-jimusho.com/detail/27063/)、[玄関の別角度](https://www.chintai-jimusho.com/building/24806/)を照合。西池袋3-29-11。[茜設計](https://akanesekkei.com/about.php)の切り文字が載る赤い壁、大きな窓の縦割り、外開きの窓、足元の白いパネルと青いテナント案内を採った。ひなたの大型看板は新しい写真で見える花木の絵に合わせ、店名を横の袖に残した。建物資料の上階の数え方には差があり、通りから見える窓と欄間の列に合わせた。
- [牛角 池袋西口立教通り店](https://map.reins.co.jp/gyukaku/detail/359604429)は1階の奥。[やきとんひなた](https://tabelog.com/tokyo/A1305/A130501/13211817/)は左の上り階段から2階へ進む。[アミューズ](https://mj-king.net/tempos/view/8820)の橙色の表示はその隣。階段の側壁に描いた絵、金属の手すり、床の点検口、右壁の昇降機と呼出しボタン、立て看板とその脚・重しを分けて置いた。階段の折り返しは推定。奥が見えない地下通路と2階の客席は省略。
- [牛角の入口](https://tabelog.com/tokyo/A1305/A130501/13072848/dtlphotolst/4/smp2/)の前の角を落とした二段の上りと戸の引手を確認。[客席の写真](https://tabelog.com/tokyo/A1305/A130501/13072848/dtlphotolst/3/smp2/)に合わせ、黒い傘の照明、革張りの椅子、仕切り、木の卓に埋めた焼き台、網、三つに分かれた小皿、トング、献立を作った。入口からの奥行き、卓数、配膳口は推定。
- 西隣は西池袋3-29-3、[梅本ビル](https://www.office-navi.jp/building/02009668/)。立教通り側はファーストビルの写真に写る湾曲した庇と赤いタイル、[2階のSOUL IZAKAYA MJ](https://tabelog.com/tokyo/A1305/A130501/13099394/dtlmap/)の緑文字の楕円看板、鉢のある小窓を参照。反対側にある車路、うどん店の入口とは分けた。奥の玄関の階段、郵便受け、ガラス越しの棚と上階の表示は写真の一部から補った。[この一帯の造形](../../workbench/fronts/kaname_campus.py)では、先に見える二つのビルの間口を外形データの幅に収めている。

## 平日の時刻と見通しを確かめる

[時刻による点灯](../../src/shops/frontHours.ts)と[建物ごとの基準時刻](../../src/shops/frontSites.ts)は通常の平日を想定した演出。交通整理中の光や臨時休業、休日、曜日ごとの受付変更、すべての上階テナントの営業時間は追っていない。

| 場所 | 参考にした時刻と設定 |
| --- | --- |
| 一平ビル | 池袋ランドセル館10:00〜18:00。実店は祝日を除く火曜定休。[鶴亀八番](https://www.hotpepper.jp/strJ003366278/)は17:00〜23:45。ビルの入口には残灯 |
| 池袋二又交番、江沢ビル | 交番は赤灯と窓口を終日点灯。日乃屋は月〜土11:00〜22:00を採用。日祝は実店で20:00まで |
| 福しん、豚山 | 平日11:00〜翌2:00を基準に点灯。福しんの日曜短縮と、上階のワイン店の個別営業日は省略 |
| 武蔵屋ビル | 医院の診療は10:00〜13:00、16:30〜19:30。昼の活動を考慮し、シャッターは日中開けておく。池袋ベガスは店舗サイトの平日17:30〜翌1:00を採用 |
| 大地屋ビル、泉ビル | 逢鳥は17:00〜22:50、[大地屋書店](https://www.tokyo-shoten.or.jp/seinenbu/shop/tokyo/2992)は10:00〜19:00、はち八は16:00〜23:30。共用の通路は店の照明と分ける |
| 飲食店ビル | 牛角とひなたを基準に16:00〜23:00。個別の曜日の延長は省略 |

生成には[部品](../../workbench/fronts/kaname_south.py)と[印刷面](../../workbench/fronts/kaname_south_print.py)を使用。共通の素材と文字は[作業台の手順](../../workbench/fronts/README.md)で準備する。印刷面と外形が一致した状態で原本、近景のGLB、遠景用の正面画像を順に書き出す。下の追加カメラには、歩道からの視点に加えて、什器の干渉を確認するために室内に置いたものがある。

```bash
python3 workbench/fronts/kaname_south_print.py kandaya koban ezawa rikkyo campus
python3 workbench/fronts/printwork.py fukushin yajima
EXTRA_VIEWS="detail dining rear" bash workbench/fronts/export.sh fukushin
EXTRA_VIEWS="detail dining rear stairs through" bash workbench/fronts/export.sh yajima
EXTRA_VIEWS="corner case lane pub inside swatch" bash workbench/fronts/export.sh kandaya
EXTRA_VIEWS="north south detail roof" bash workbench/fronts/export.sh koban
EXTRA_VIEWS="detail rikkyo hall meal" bash workbench/fronts/export.sh ezawa
EXTRA_VIEWS="life desk stair arcade books counter izumi" bash workbench/fronts/export.sh rikkyo
EXTRA_VIEWS="detail stairs elevator soda grill ume" bash workbench/fronts/export.sh campus
```

交番の白タイルの目地を細い面で再現すると、低解像度で壁に縞が走った。写真の腰壁を参考に約57mm角に見立て、曲がった長さに沿って目地を看板と共通の画像に割り当てた。白壁の反りとカウンターの曲面、側面のガラスブロックは立体を維持。

見直し時は昼と夜、近景と遠景の切り替えに加え、ランドセルの棚と試着台の隙間、交番の自転車の間、カレー店のテーブルと配膳口、通路の鉢植えの間、階段の各段から天井まで、立て看板と昇降機の前を確認する。逢鳥の地面を変更するときは、最上段の奥行きと下の踊り場の端を同時に合わせる。
