# 本番の更新と確認

| 項目 | 設定 |
| --- | --- |
| GitHub | [mizuho-yoshiki/wonder-of-the-ikebukuro](https://github.com/mizuho-yoshiki/wonder-of-the-ikebukuro) |
| Vercel | [wonder-of-the-ikebukuro](https://vercel.com/mizuho-yoshikis-projects/wonder-of-the-ikebukuro) |
| 本番 | [ゲーム](https://wonder-of-the-ikebukuro.vercel.app/) ・ [版番号](https://wonder-of-the-ikebukuro.vercel.app/version.json) |
| 本番ブランチ | `main` |
| ビルド | リポジトリ直下で Node.js 24、`npm ci --include=dev`、`npm run deploy:check` |
| 出力 | `dist/`。静的ファイルのみ |

## Node.js のバージョン

[package.json](../package.json) の `engines.node` と Vercel のプロジェクト設定「Node.js Version」はともに `24.x` です。異なる場合は `engines.node` が優先され、Vercel に「Node.js Version Override」と表示されます。

次のメジャー版に移行する際は、[公式のサポート期間](https://github.com/nodejs/Release#release-schedule)を確認し、新しい Node.js で `npm ci` と `npm run deploy:check` を実行します。ロックファイルのルート、開発手順、Vercel の設定も同じ版に揃え、次の自動ビルドのログで上書き警告がないことを確認します。

## 初回連携

このリポジトリは個人所有です。[Vercel の接続条件](https://vercel.com/docs/git/vercel-for-github#personal-account-repositories)により、初回接続や再接続には所有者の GitHub アカウントが必要です。候補にリポジトリが出ない場合は、Vercel の [Authentication](https://vercel.com/account/settings/authentication) で GitHub の接続先が `mizuho-yoshiki` か確認します。

Vercel の既存プロジェクトの Settings → Git で、上記リポジトリを接続します。GitHub の Vercel アプリが対象リポジトリを読み取れ、連携を操作するアカウントに GitHub と Vercel 双方の権限が必要です。Production の追跡ブランチを `main` とし、ルートディレクトリはリポジトリ直下にします。既存の本番ドメインとプレビュー認証は維持します。

[vercel.json](../vercel.json) はビルド設定です。Vercel 側のリポジトリ接続は別途必要です。通常の配信に GitHub Actions 用トークンや Vercel の認証情報をコミットする必要はありません。

## 変更を反映する

1. `npm ci`、`npm run deploy:check` で、テスト、型検査、ビルド、配信許可リスト、版番号を確認します。ゲームの版を上げる場合は `npm version patch --no-git-tag-version` などで変更し、表示や資料の版番号も更新します。これだけでは配信されません。
   - テストに新しい参照先を加えたら、`git ls-files -ci -X .vercelignore` でビルドから除く資料も確認します。座標は `public/city.json` とゲームの変換処理から取得します。Blender原型との照合は制作環境で実行し、`workbench/` がない配信環境でも座標・画角の検査は続けます。
   - 修正版の4桁表示は、npm の SemVer で末尾をビルド情報にします。例として `1.2.21+1` は [共通変換](../tools/version.mjs) を通して `version.json`、配信検証、照合図に `1.2.21.1` と出ます。通常の3桁の版はそのまま表示します。
2. 地図を変更した場合は `npm run survey` を実行し、[照合マップ](../design/output/survey.html) と [比較表](../design/output/photo5.md) も確認します。歩行の検査は `npm run test:browser` です。
3. 変更をコミットし、`main` に push するかプルリクエストをマージします。Git 連携後は Vercel が自動でビルドし、成功した成果物が本番に反映されます。バージョン番号を据え置いた変更も対象です。
4. Deployments で対象が Production、ブランチが `main`、コミットが `git rev-parse HEAD` と同じで READY になったことを確認します。[西口の俯瞰](https://wonder-of-the-ikebukuro.vercel.app/?spot=panorama&sky=day) と版番号を開きます。同じ版のコミットを区別するには SHA を使います。
5. 自動デプロイの確認時は、手動配信や Redeploy を行わず、push 後に GitHub から作成されたデプロイが本番ドメインに割り当てられたことを確認します。`npm run deploy:verify` の出力に `main@` と対象のコミット SHA が表示されれば、そのコミットと本番の配信内容を照合できています。

## 照合と復旧

- 任意のローカル照合には Vercel CLI のログインと端末ごとの接続が必要です。初回は `npm run vercel:connect -- wonder-of-the-ikebukuro <チーム名> production` で既存のプロジェクトを選びます。接続情報は Git 管理外の `.vercel/` に保存されます。
- 本番と同じコミットをビルドし、`npm run deploy:verify` を実行します。Git 経由の本番ではプロジェクト、公開範囲、リポジトリ、ブランチ、コミット、配信ファイルを照合します。
- ビルドに失敗したら Vercel のログを調べ、修正したコミットを反映します。公開済みの問題を戻すときは、直前の正常なデプロイにロールバックし、Git 側の修正も行います。
- `npm run deploy:manual` は既存の手動配信を残した復旧用コマンドです。本番が直接更新されるため、Git からの通常配信と重複して実行しないでください。
- GitHub のリポジトリが公開なら開発資料も公開されます。Vercel の配信対象とは別に、原写真、認証情報、第三者資料の利用条件をコミット前に確認してください。
