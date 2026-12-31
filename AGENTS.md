# Wonder of the Ikebukuro の開発

- 開発開始時は `python3 tools/dev storage prepare`。比較用ビルド・全景撮影は[容量管理手順](docs/storage.md)の `storage build`・`storage capture` を使用。公開と必要な記録の保管を確認してから対象名を `storage finish` に渡す。未確認の資料や共有フォルダを一括削除しない。
- 最初にこのファイル → [CURRENT.md](CURRENT.md) → [ROADMAP.md](ROADMAP.md) を読む。あとは[開発手順](docs/development.md)から対象の仕様・資料・差分を選ぶ。大きな台帳や生成コードは `python3 tools/dev read` で抽出。CURRENTは最新状態だけに更新する。
- [並列制作](docs/parallel.md)は[分担表](docs/parallel-board.md)で依存・編集先を固定し、`node tools/check-parallel.mjs` で確認。メインが座標・共有仕様・公開を管理。次版は独立区画、次々版は調査まで先行。試遊待ちの決定は保留。重い処理は `python3 tools/dev heavy <作業名> -- <コマンド>` で直列化する。
- 優先順は池袋の地理的整合性、実景に近い表現、PC・スマホの快適さ、トークンの最適化、制作効率。節約目的で調査・制作・検査を省かない。街路を優先し、写真に合わせて建物や歩道を動かさない。[実景制作手順](design/workflow.md)で写真・地理資料の裏付けと推定を分ける。
- [店舗全体をBlenderで制作](workbench/README.md)。Three.jsで環境・動作・通行・描画を管理。部品は店ごとに調整し、壁を架空の店にしない。[資料の確度・入店範囲・画質](design/retail.md#quality)は別々に記録。[通常版カフェの小物の厚み・使える配置](design/retail.md#counter-standard)を全店で守る。接近可能ならLv.3以上、主要店はOWNDAYSと基準3店相当のLv.4以上。新旧比較を残し、[既存店の改修](docs/roadmap/stores.md)を次の拡張に先行する。
- 各版で実装外のCodexサブエージェントとClaude Codeが独立に[実景・位置・画質・コードを審査](design/reviews/README.md#criteria)。他者の判定を伏せ、対象・必要資料・成果物を指定。秘密・個人情報・非公開リンク・許諾外画像は渡さない。クラウドでは `/workspace/claude-review/HANDOFF.md` も参照。
- [検査・配信](README.md#開発と検証)はPCとスマホ、両画質、時間帯・天候・四季を維持。指摘への対応・保留理由・再検査を `design/reviews/v<版>.md` に残す。公開時はGitHub mainとVercel本番の対応を確認し、Claude Codeの結果・修正内容・未実施項目も報告する。公開範囲を維持する。
