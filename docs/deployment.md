# 本番の更新と確認

| 項目 | 設定 |
| --- | --- |
| GitHub | [mizuho-yoshiki/wonder-of-the-ikebukuro](https://github.com/mizuho-yoshiki/wonder-of-the-ikebukuro) |
| Vercel | [wonder-of-the-ikebukuro](https://vercel.com/mizuho-yoshikis-projects/wonder-of-the-ikebukuro) |
| 本番 | [ゲーム](https://wonder-of-the-ikebukuro.vercel.app/) ・ [版番号](https://wonder-of-the-ikebukuro.vercel.app/version.json) |
| 本番ブランチ | `main` |
| ビルド | リポジトリ直下で Node.js 24、`npm ci --include=dev`、`npm run deploy:check` |
| 出力 | `dist/`。静的ファイルのみ |

## 初回連携

Vercel の既存プロジェクトの Settings → Git で、上記リポジトリを接続します。GitHub の Vercel アプリが対象リポジトリを読み取れ、連携を操作するアカウントに GitHub と Vercel 双方の権限が必要です。Production の追跡ブランチを `main` とし、ルートディレクトリはリポジトリ直下にします。既存の本番ドメインとプレビュー認証は維持します。

[vercel.json](../vercel.json) はビルド設定です。Vercel 側のリポジトリ接続は別途必要です。通常の配信に GitHub Actions 用トークンや Vercel の認証情報をコミットする必要はありません。

## 変更を反映する

1. `npm ci`、`npm run deploy:check` で、テスト、型検査、ビルド、配信許可リスト、版番号を確認します。ゲームの版を上げる場合は `npm version patch --no-git-tag-version` などで変更し、表示や資料の版番号も更新します。これだけでは配信されません。
2. 地図を変更した場合は `npm run survey` を実行し、[照合マップ](../design/output/survey.html) と [比較表](../design/output/photo5.md) も確認します。歩行の検査は `npm run test:browser` です。
3. 変更をコミットし、`main` に push するかプルリクエストをマージします。Git 連携後は Vercel が自動でビルドし、成功した成果物が本番に反映されます。バージョン番号を据え置いた変更も対象です。
4. Deployments で対象が Production、ブランチが `main`、コミットが `git rev-parse HEAD` と同じで READY になったことを確認します。[西口の俯瞰](https://wonder-of-the-ikebukuro.vercel.app/?spot=panorama&sky=day) と版番号を開きます。同じ版のコミットを区別するには SHA を使います。

## 照合と復旧

- 任意のローカル照合には Vercel CLI のログインと端末ごとの接続が必要です。初回は `npm run vercel:connect -- wonder-of-the-ikebukuro <チーム名> production` で既存のプロジェクトを選びます。接続情報は Git 管理外の `.vercel/` に保存されます。
- 本番と同じコミットをビルドし、`npm run deploy:verify` を実行します。Git 経由の本番ではプロジェクト、公開範囲、リポジトリ、ブランチ、コミット、配信ファイルを照合します。
- ビルドに失敗したら Vercel のログを調べ、修正したコミットを反映します。公開済みの問題を戻すときは、直前の正常なデプロイにロールバックし、Git 側の修正も行います。
- `npm run deploy:manual` は既存の手動配信を残した復旧用コマンドです。本番が直接更新されるため、Git からの通常配信と重複して実行しないでください。
- GitHub のリポジトリが公開なら開発資料も公開されます。Vercel の配信対象とは別に、原写真、認証情報、第三者資料の利用条件をコミット前に確認してください。
