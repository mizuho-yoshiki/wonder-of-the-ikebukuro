# 検証出力の保管と自動整理

[開発手順](development.md) ・ [店舗の比較検査](testing.md#shop-pass) ・ [実装](../tools/dev/storage.py)

## 開発を始めるとき

Linux のリポジトリ直下で実行する。通常の開発ディスクと独立した一時ディスクを分けて計測する。

```sh
python3 tools/dev storage status
python3 tools/dev storage prepare
```

- `status` は候補の確認のみ。操作に迷ったらここから始める。
- `prepare`、検査用の `python3 tools/dev run`、下記のビルド・撮影の開始時、保管確認時に自動整理する。常駐処理はない。通常の `npm run build`、ゲームの起動、本番配信では自動削除しない。
- 開発側で空き1.5 GiB、一時側で6 GiBを下回ると警告する。必要量が分かる場合は `storage prepare --need-mib 512` のように指定する。独立した一時ディスクを使う場合は `--fast` を付ける。
- 出力予定に加えて開発側に128 MiB、一時側を使う場合はそちらに512 MiBの予備を確保できないときは開始しない。撮影中も各視点の開始前に残量を確認する。空き不足なら視点単位で分割して全条件を検証する。品質・検査数を削らない。

## 比較用ビルドと撮影

次は2視点の例。実際には担当する視点をすべて含める。名前は版と用途を含む未使用のものにする。撮影には既存の `block-pass.mjs` を使い、通常の4季節・昼夕夜雨・PCとスマホ幅の両画質を維持する。

```sh
# 変更前の状態で
python3 tools/dev storage build --fast v1616-old
# 変更・制作後に
python3 tools/dev storage build --fast v1616-new

views="drug ramen"
BASE="$(python3 tools/dev storage path v1616-old)" python3 tools/dev storage capture --fast v1616-a $views
BASE="$(python3 tools/dev storage path v1616-new)" python3 tools/dev storage capture --fast v1616-b $views

a="$(python3 tools/dev storage path v1616-a)"
b="$(python3 tools/dev storage path v1616-b)"
python3 tools/dev/block_diff.py "$a" "$b" .dev/v1616-checks.json $views
```

`--fast` は独立した一時ボリュームがある環境で、再生成できる出力だけに使う。この環境では `/tmp/codex-swift` 上のチェックアウト専用の場所を使う。一時領域は環境再起動で失われうる。別のボリュームがない場合は `--fast` を外すと `.dev/disposable` を使う。どちらも既存先への上書きは行わない。見積もりは1ビルド128 MiB、撮影は1枚0.75 MiBに固定費96 MiBを加えたもの。大きな検査の同時実行は避ける。

## 公開後に保管を確認する

1. 撮影条件、変化の大きい箇所と異常箇所、実景、独立レビューを確認する。最終比較・代表画像・再発防止に必要な証拠と計測値を永続領域に取り出す。制作原本や実景資料は最初から専用出力先に置かない。
2. 通常の公開手順でGitHubと本番の一致を確認する。公開版のレビュー、比較HTML、ガイドPDFを確認する。保留中の検査は残す。
3. 再生成可能で用済みの出力名だけをまとめて指定する。下のコマンドは配信を行わない。公開前に実行しない。

```sh
python3 tools/dev storage finish --release 1.6.16 v1616-old v1616-new v1616-a v1616-b
```

`finish` は手元の `origin/main` にある `design/reviews/v<版>.md`、`design/views/<版>.html`、`docs/guides/v<版>.pdf` の識別子を記録する。本番確認そのものは開発担当が行う。資料の形式が異なる版は対象外。計測JSONは `.dev/storage-metrics` にも圧縮して残す。

## 何を残すか

保管確認後、通常は7日間、予想残量が警告水準を下回るときも最低24時間は残す。その後の実行時に記録と照合し、専用コマンドが作ったビルドの配布用ファイルと検証用PNGだけを整理する。撮影JSON、保管台帳、検査ログ、確定した資料は残す。

- 未登録、失敗・中断、未確認、生成後の変更、別ファイルの追加、リンク、公開記録の不一致、現用の出力先への接続があればその回の整理を見送る。明示的に保持したい場合は出力内に `KEEP` を置く。重要な資料は別途永続保存する。
- `.dev/storage/<名前>.json` に開始時・終了時の空き、出力量、保管と整理の状態を記録する。直近の整理結果は `.dev/storage-last.json`。容量不足時は台帳と実際の保存先を照合する。
- 過去の共有作業フォルダ、既存の `dist`、Blender原本、実景写真、ソース、他プロジェクト、Git履歴、依存パッケージ、誰かが手で作った出力は自動整理の対象外。過去の保管データの一括削除や、ディスク全体の探索は行わない。
