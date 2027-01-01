# 進行中の分担と引き継ぎ

[制作の約束](parallel.md) ・ [西側の境界候補](roadmap/west-preflight.md)。開始前に依存先と編集先を確認し、統合時に担当者からメインへ返す。表は最新版に更新し、結果を版別レビューに残す。

| ID | 版 | 担当 | 作業範囲 | 依存ID | 編集先 | 進捗 | 成果物 | 留意点 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MAP | 1.6.16.1 | メイン | 公園発の旧版保全 | — | — | 完了 | v1.6.16 | 座標・地理・モデルは固定 |
| PRINT | 1.6.16.1 | メイン | 看板原稿と距離管理 | MAP | src/mobilePrints.ts src/world.ts tests/mobile-prints.test.mjs | 完了 | 近景原寸・遠景縮小 | 各原稿の登録もメイン |
| FINISH | 1.6.16.1 | 素材担当 | 店舗の下地画像の共有 | MAP | src/shops/studioAsset.ts src/shops/sharedFinish.ts tests/shared-finish.test.mjs | 完了 | 解放・再読込 | UVは店別 |
| WALK | 1.6.16.1 | 復帰担当 | 中断時の再開と診断 | MAP | src/mobileRecovery.ts src/main.ts tests/mobile-recovery.test.mjs | 完了 | タブ内一時保存 | 閉店時の扱いとループを確認 |
| QA | 1.6.16.1 | メイン | 統合、独立審査、配信 | PRINT FINISH WALK | design/reviews/v1.6.16.1.md design/views/1.6.16.1.html docs/guides/v1.6.16.1.pdf | 完了 | 同経路で比較 | 実機確認を区別 |
| BASE | N+1 | メイン | 延伸の地理基準確定 | QA | — | 未着手 | 共有辺と店ID | 試遊結果、用途を照合 |
| NORTH | N+1 | 北側担当 | C6側の間口と路地 | BASE | — | 未着手 | 店別原本と検証 | 対象確定後に編集先を記入 |
| SOUTH | N+1 | 南側担当 | C7側の店と歩道 | BASE | — | 未着手 | 店別原本と検証 | 角の二面は同じ担当 |
| CURB | N+1 | 設備担当 | 歩道の設備と植栽 | BASE | — | 未着手 | 点字と路縁の照合 | 境界の通行を再確認 |

IDは英大文字。依存IDと編集先は空白区切りで、なしは「—」。編集先はリポジトリ相対のファイルまたはディレクトリ。複数の担当で同じファイルの変更が必要な場合は時期を分け、統合後に担当を変更する。共有ファイルの残りと版管理はメインが担当する。未着手の行は着手前に編集先を確定する。
