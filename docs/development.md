# 必要な資料と検査結果の取り出し方

最初に [AGENTS](../AGENTS.md) → [現在地](../CURRENT.md) → [ロードマップ](../ROADMAP.md) を読む。変更する地物・機能、比較元の版、実景で合わせる特徴、影響を受けそうな隣の区間を先に決める。

削るのは繰り返し読む量。実景調査、店全体のBlender制作、独立した二つのレビュー、PC・スマホの全検証、公開確認は維持する。数値が合っても、実景と違う、通れない、近づくと不自然といった問題を残したまま採用しない。

## 環境

大きなビルドや撮影の前に `python3 tools/dev storage prepare` で容量を確認する。[検証出力の保管と自動整理](storage.md)に従い、比較用の出力には専用コマンドを使う。`run` も実行前に期限を過ぎた確認済み出力だけを整理する。

- [開発・配信](../README.md#開発と検証)の環境に Python 3.10 以上を用意。`python3 tools/dev --help` と `npm run -s desk -- --help` は同じ。外部への送信処理はない。
- 画像と開発ツールのテストには NumPy、Pillow（WebP対応）が必要。`python3 -m pip install "Pillow>=10" numpy` を仮想環境で実行する。撮影には `npm ci`、ビルド済みの2版、WebGL 2で動くChromiumが必要。標準は `/usr/bin/chromium`、変更は `CHROME` で指定。
- Blender・gltfpackは[制作ライブラリ](../workbench/README.md)を参照。`npm run desk:check` は開発補助の回帰テスト。ゲームのテストと分け、Vercelに制作ツールをインストールさせない。
- 以下のコマンドはリポジトリ直下で実行。出力は `.dev/` にまとめ、GitとVercelの対象外にする。生ログや写真を直接コミットしない。検査と資料は用途と版を含む未使用の名前を付ける。

## 必要箇所を読む

`read` は原本を検索し、行番号またはJSONの位置を付ける。見出し、区間、対象の順で絞り、表の列名や単位も確認する。既定で16行、各320字。該当なしは終了値2。長い行やデータの省略、表示件数と全件数に注意する。

```sh
python3 tools/dev read sources 西口や
python3 tools/dev read walks --section 駐車場の階段 --links --width 800
python3 tools/dev read shops カフェ
python3 tools/dev read quality --index
python3 tools/dev read workbench/fronts/family.py --start 325 --end 359 --limit 40
python3 tools/dev read city --index
python3 tools/dev read city --path buildings --where lod=1 --fields id,h,lod --limit 3
python3 tools/dev read design/reviews/data/v1.5.7.json --path rows --where phone=true --fields id,version,calls,triangles
```

- `sources` は[資料台帳](../design/sources.md)、`walks` は[散策経路](../design/output/walks.md)、`shops` は[店舗一覧](../design/output/retail.md)。`--links` で出典を開き、年代・方向と利用条件を確認する。必要なら同じ地点を逆方向から見た資料まで広げる。
- `--index` はMarkdownの見出し、JSONでは配列件数と先頭行の構造。`--path buildings.0` のように配列も指定できる。`--fields` には項目をカンマ区切りで渡す。生成済みの巨大な一行やBase64を貼り付けず、生成元か計測した値を使う。
- `--start` と `--end` は原文の行番号。境界条件や依存処理が見えなければ関数単位で読み足す。履歴が必要なときだけ[過去の開発](../README.md#これまでの開発)から該当版に進む。

## 既存テストをそのまま実行

[テスト一覧](testing.md)で対象を選ぶ。共通部分の変更時は、関連する全店舗への波及、既存の歩行、起動・復帰、読み込みと解放も確認する。`run` は `--` の後ろを変更せず実行し、標準出力と標準エラーを `.dev/logs/名前/full.log` に保存する。

```sh
python3 tools/dev run --minimum 66 build-check -- npm run deploy:check
python3 tools/dev run street -- npm run test:fronts
python3 tools/dev run --known .dev/logs/street/result.json street-recheck -- npm run test:fronts
python3 tools/dev read .dev/logs/street/full.log --start 40 --end 52
```

標準出力には件数、時間、主な描画量、警告と失敗箇所だけを出す。詳細は同じ場所の `result.json`、要約は `summary.txt`。`--minimum` は明示する下限。`--known` には内容を確認した同じ検査の記録を渡す。コマンドと引数のハッシュが違うときは開始せず、比較元の実施件数・下限を引き継ぐ。実際に数えるのは tests / Ran、描画行、PASS または OK 行の順。報告された件数がゼロ、一部未実施、合格数不一致、下限割れなら終了値1。件数だけでは試験の入れ替えを検出できないので、対象一覧も確認する。警告は繰り返しを数え、既知と新規を分ける。既知の警告の増加分も表示。非表示行は既知とみなさない。既知でも失敗は失敗。元コマンドが非ゼロなら終了値を保持し、0でも失敗を検出したときは要確認として1で終了する。空出力は要確認。出力形式が未知で件数の根拠がなければ「件数未確認」とする。重大な警告、件数の変化や不明点は原文を調べる。

初回は、検査コードと直近の実施数に合わせて最低件数を決める。たとえば v1.5.7 の[店舗巡回](../design/reviews/development.md#ゲームの再検査)は `python3 tools/dev run --minimum 117 retail-pc -- npm run test:retail -- --pc` と `python3 tools/dev run --minimum 117 retail-phone -- npm run test:retail -- --mobile` に分割できる。39か所×3視点に再訪もあるため、次回はそれぞれの確認済み記録を `--known` に渡す。片方で中断したらその試験を新しい名前で再実行し、両方が同じビルドで完了したことを確かめる。

### 前版との性能差

```sh
python3 tools/dev perf design/reviews/data/v1.5.7.json --name street
python3 tools/dev perf design/reviews/data/v1.5.6.2.json --variants old finish --name three
python3 tools/dev perf design/output/measure-v1.5.0.json --previous design/output/measure-v1.4.0.json --name city
python3 tools/dev perf design/output/optician-v1.5.2.1.json --previous design/output/optician-v1.5.2.json --name eyewear
```

2版を含む記録では先に現れる版を比較元とする。別ファイルなら旧版を `--previous` で渡す。同一版の3店比較には `--variants` を使う。端末・画質・ブラウザ・描画サイズ・位置・時刻・天候・フレーム数など、記録にある条件を照合する。条件が違う行や欠測は比較に混ぜず、重複、失敗や未描画を見逃さない。両方の記録にない条件は人が確認する。

`.dev/perf/名前.json` に各地点の増減量・増減率と端末・画質別の中央値を保存。`--limit calls=5 --limit ms=10` のように今回許容する悪化率を明示できる。これは書式例。欠測・条件違い・閾値超過は終了値1、入力の不備は2。閾値なしの集計は採否を決めない。FPSだけは低下が悪化。同期読み戻しを含む計測と実機FPSを分ける。[街区](../design/performance.md)のフレーム時間は中央値、眼鏡店は平均、3店・街路の集計済み指標は記録値を用いる。

閾値がないときは差分を集計するだけで、許容範囲内と判断しない。合否判定に使うときは `--gate` を指定し、閾値の指定漏れを防ぐ。消失や読み込み失敗も疑う場合は `--both --limit calls=5` のように増減両方向を検査。基準値が0のときは割合を計算せず、絶対差で検査する。欠測があれば一致した組だけの中央値を示して1で終了する。

## 独立レビューの準備

[審査基準](../design/reviews/README.md#criteria)と[連携の手順](../design/workflow.md#各版の独立レビュー)に沿う。各担当に同じ位置・検査条件と事実を渡し、相手の判断を先に見せない。実装担当をレビュアーに兼任させない。

| 変更の範囲 | 最初に選ぶ資料 |
| --- | --- |
| 1店舗・1地点 `local` | 差分、依存関数、対象の仕様、実景の出典・方角と観察、代表画像と全警告への導線、テスト要約 |
| 共通部品・大きな更新 `shared` | 上記に全利用箇所の一覧、異なる用途での比較、境界値、旧版との性能差、広域・再訪試験を加える |
| 修正後 `followup` | 当該部分の新しい差分、影響先、問題を再現する条件、再検査、必要な比較画像 |

`.dev/brief.json` に対象を明示する。次の例では `BASE_SHA` を比較元のコミットに変更し、実際の変更ファイルと行範囲に合わせる。写真やゲーム画像は権利と映り込みを確認したものだけを指定する。

```json
{
  "scope": "コンビニの棚と通路の再確認",
  "impact": "local",
  "base": "BASE_SHA",
  "changes": [{"file":"workbench/fronts/family.py"}],
  "context": [{"file":"workbench/fronts/fittings.py","lines":[103,157]}],
  "tests": ["street"],
  "checks": ["入口からレジと通路を確認。商品のない段でも枠・側板が完成すること。"],
  "images": [{"file":".dev/diff/front/pair.jpg","caption":"コンビニ正面の変更前後","cleared":true}]
}
```

`python3 tools/dev pack shop-check .dev/brief.json` で `.dev/reviews/shop-check/` に本文・画像・検算用のハッシュと文字数・枚数を作る。`changes` は基準コミットから作業ツリーまで。`lines` を指定する場合は変更後の行番号で、新規ファイルでは指定した行だけ、既存ファイルでは指定行内に収まる変更だけを扱う。境界をまたぐ場合は文脈を確認して指定し直す。仕様・依存先の `context` は範囲必須。目安は1件12,000字、共通変更30,000字。足りないときは処理ごとに分割するか `maxChars` を増やす。自動で途中を切らない。

- `checks` には再発防止の観点と確認できた事実だけを入れる。過去の判定や会話の全文は入れない。URLを除き、秘密・個人情報が疑われる文字列を検査し、画像のメタデータや透明部分を除く。機械判定には見落としがある。**共有直前に本文と全画像を目視し、掲載権、顔・氏名、非公開情報を確認する。** 許諾がない場合は、写真の向き・年代・目印など観察した事実を短く書く。
- Codexサブエージェントには担当、資料の場所、必要な検査、成果物を明示する。通常は会話履歴の継承を外す。単純な集計・検索はコマンドに任せ、設計、実景の照合、画質、複雑な原因調査は十分に検討する。親には結論・根拠・問題・変更ファイルを簡潔に返す。独立性のための重複検証を残す。
- Claude Codeには上記で点検した共有可能な抜粋を渡す。どちらも追加資料が必要なら該当箇所を再抽出。修正後の再確認まで記録し、未完了を合格扱いしない。

## 画像の比較

```sh
# 編集前に旧ビルドを退避。既存の保存先は上書きしない
npm run build
mkdir -p .dev
test ! -e .dev/before && cp -R dist .dev/before
# 変更後
npm run build
python3 tools/dev matrix cafe --before .dev/before --after dist
python3 tools/dev detail cafe --warnings
```

1. [撮影設定](../tools/dev/cafe.json)に対象ノードと店内・店外の正面、斜め、近景、遠景を登録する。実際の店ごとに設定を作って `--plan .dev/店名.json` で指定する。`stop` は既存の店巡り・比較視点。独自の `pose` は `[x, z, 水平角, 仰角, 垂直画角]`、角度は前2つがラジアン、画角は度。縦画面の `portrait`、目線の `height` も指定できる。立入不可の店は窓や入口から見える店内を確認し、入店実績と区別する。
2. 無指定でPC幅・スマホ幅、通常・軽量、春夏秋冬、昼・夕方・夜・雨をすべて撮影。カフェは9視点なので64条件×9視点×前後の1,152枚。`--profiles phone-lite --seasons winter --skies rain` 等は部分確認。条件を省いたまま完了しない。旧モデルを使った実差分の例は `--before dist --before-mode old --before-target original/cafe --after dist --after-mode finish`。`--exact` は表示を変えない改修用。`--compact` は画素検査後だけ保存用のWebPに変換する。完全一致の画像は1枚を共有する。
3. ローカルのビルドをChromiumで開き、揺らぎを抑えるため人物を止め、乱数・時刻・カメラをそろえる。対象の主カメラ描画、接地位置での通行、読み込み、画質、雨の反射、全画素の差、黒・白・単色・透過・異常色、局所的な黒白の変化を調べる。店舗の検査に必要な読み込み状態を取得できないビルドは撮影を止める。主カメラへの描画命令があっても手前の物で隠れる場合がある。人物、操作、時間経過や再訪は既存の別テストで確認する。
4. `.dev/images/cafe/` の `progress.txt` で完了分を確認。プロセスが止まったら同じ引数で `--resume`。計画、両ビルド、撮影・画素検査の処理、保存済みの組と画像を照合し、未完の組を撮り直す。別の入力には新しい名前を付ける。撮影中に `dist` を更新しない。
5. `report.json` に全判定を残す。`index.md` で全画像を参照でき、要確認を先に表示。`review-*.jpg` は左から変更前、変更後、等倍の比較。最初の数枚で視点と環境を一巡し、残りの警告も後続シートに全件載せる。橙枠が優先差分。いずれかのチャンネルで12を超える差を主な変化とし、微差も別に数える。16px四方の95%以上が極端に暗く、または明るく変わった場所も検出候補。全候補の座標は各組の `regions` に残す。代表画像だけで済ませず、異常と意図した変更を確認する。`detail cafe --key pc-normal-spring-day-entry` などで再撮影せず個別に比較。`--changed` は微差を含む全変更、`--warnings` は全警告。単独レンダー2枚は `python3 tools/dev diff front 旧.png 新.png --exact`。
6. 要確認は終了値1、撮影不能や設定不備は2。実景・目印の順序、反射や光、商品密度、個性をAIが目視する。必要なら判定ごとに原寸画像や別方向の実景に戻る。自動検査で写実性や実機での発熱は判定できない。

揺らぎを調べる際は両側に同じビルドとモードを指定して `--exact` で再撮影し、次に同じ条件の新旧を比較する。日没、映り込み、広域の色変化で差が出ても、周囲を自動で除外しない。局所的な欠け、接地、看板、奥の見通しは個別に拡大する。`targetDraws` は対象部分の主カメラへの描画数で、物の数や画面全体の描画負荷とは異なる。

## 効果を測る

```sh
python3 tools/dev stats example --base 42154c3 \
  --excerpt 'sources 西口や' --excerpt 'walks --section 駐車場の階段 --links --width 800' \
  --log build-check --images cafe --packet shop-check
```

`.dev/metrics/example.json` で文字数・行数・枚数を別々に確認する。`--usage .dev/counts.json` は任意。`[{"agent":"Claude Code","sentChars":1200,"sentImages":2}]` のように実際に渡した数値だけを指定する。担当は `Codex` または `Claude Code`。取得できたときだけ `input_tokens`、`output_tokens`、`cache_read_input_tokens`、`cache_creation_input_tokens` を加える。元の応答や会話ログを丸ごと渡さない。準備した枚数と実際に渡した枚数を区別する。30〜50%の目標は同等の開発の実測で評価し、文字数や画像数の変化から全体のトークン削減率を推定しない。

## 作業を終えるとき

[CURRENT](../CURRENT.md)を1,000〜2,000字程度の最新状態に置き換える。予定と公開履歴は[ロードマップのルール](../ROADMAP.md#更新方法)に従う。技術情報、前後比較、未解決と再検査は[版別の記録](../design/reviews/README.md)へ。ゲーム版を公開するときはGitHub mainとVercelのコミット・配布内容まで確認する。報告は版、テストプレイURL、主な変更、比較資料、独立レビューと対応、残る問題、次の予定に絞る。開発環境だけの変更ではゲームの版を維持する。
