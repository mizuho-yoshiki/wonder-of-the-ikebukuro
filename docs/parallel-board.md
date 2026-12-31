# 進行中の分担と引き継ぎ

[制作の約束](parallel.md) ・ [西側の境界候補](roadmap/west-preflight.md)。開始前に依存先と編集先を確認し、統合時に担当者からメインへ返す。表は最新版に更新し、結果を版別レビューに残す。

| ID | 版 | 担当 | 作業範囲 | 依存ID | 編集先 | 進捗 | 成果物 | 留意点 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MAP | 1.6.16 | メイン | 位置基準と旧版保全 | — | — | 完了 | v1.6.15 基準 | 地図・歩行境界は固定 |
| WAY | 1.6.16 | 経路担当 | 公園から五差路を往復 | MAP | tests/west-circuit.mjs tests/west-circuit-data.mjs | 完了 | 連続移動と再読込 | 端末の発熱は別計測 |
| TAG | 1.6.16 | 巡回担当 | 採用済み2件の照合 | MAP | tests/patrol1616.test.mjs | 完了 | こめ屋、公園東の回帰検査 | 自動適用の保留を尊重 |
| STA | 1.6.16 | 駅担当 | 閉店時の保存位置 | MAP | src/main.ts src/daylight.ts tests/station-resume.mjs tests/station-resume.test.mjs | 完了 | 2店舗の入口と復元検査 | main.tsは復元部分に限定 |
| CAM | 1.6.16 | メイン | 視点と案内 | MAP | src/shops/retailViews.ts src/placeLink.ts tests/retail154.test.mjs | 完了 | 看板の投影検査 | 旧リンクを維持 |
| JOB | 開発 | 検査環境担当 | 重い処理の排他 | — | tools/dev/parallel.py tools/dev/test_parallel.py | 完了 | 共通ロック、軽量試験 | CLI登録はメイン |
| NEXT | N+1/N+2 | 地理担当 | 西端・横丁・北の候補 | MAP | docs/roadmap/west-preflight.md | 完了 | 共有辺と必要写真 | 道の呼称・境界未確定 |
| QA | 1.6.16 | メイン | 統合と独立審査 | WAY TAG STA CAM JOB | design/reviews/v1.6.16.md design/views/1.6.16.html docs/guides/v1.6.16.pdf | 完了 | 比較と通し点検 | 実機確認待ち |
| BASE | N+1 | メイン | 延伸の地理基準確定 | QA NEXT | — | 未着手 | 共有辺と店ID | 試遊結果、用途を照合 |
| NORTH | N+1 | 北側担当 | C6側の間口と路地 | BASE | — | 未着手 | 店別原本と検証 | 対象確定後に編集先を記入 |
| SOUTH | N+1 | 南側担当 | C7側の店と歩道 | BASE | — | 未着手 | 店別原本と検証 | 角の二面は同じ担当 |
| CURB | N+1 | 設備担当 | 歩道の設備と植栽 | BASE | — | 未着手 | 点字と路縁の照合 | 境界の通行を再確認 |

IDは英大文字。依存IDと編集先は空白区切りで、なしは「—」。編集先はリポジトリ相対のファイルまたはディレクトリ。複数の担当で同じファイルの変更が必要な場合は時期を分け、統合後に担当を変更する。共有ファイルの残りと版管理はメインが担当する。未着手の行は着手前に編集先を確定する。
