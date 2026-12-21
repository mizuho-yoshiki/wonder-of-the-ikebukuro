// Only read the project's protection settings. Production releases must
// retain the existing public alias and protected Vercel preview URLs.
export const gameProject = 'wonder-of-the-ikebukuro'
export const productionDomain = gameProject + '.vercel.app'

export function checkDestination(project, settings, preview) {
  if (
    settings.projectName !== gameProject ||
    project.name !== gameProject ||
    project.id !== settings.projectId ||
    project.accountId !== settings.orgId
  )
    throw Error('接続したプロジェクトと一致しません。')
  const protection = project.ssoProtection?.deploymentType
  const current = project.targets?.production
  if (preview) {
    if (!current?.id) throw Error('本番配信のないプロジェクトではプレビューを作成できません。')
    if (!['all', 'all_except_custom_domains'].includes(protection))
      throw Error('プレビューの認証を確認できません。')
  } else if (settings.mode === 'production') {
    if (protection !== 'all_except_custom_domains' || !current?.alias?.includes(productionDomain))
      throw Error('本番URLまたは公開範囲が変更されています。配信先を確認してください。')
  } else if (settings.mode !== 'protected' || protection !== 'all') {
    throw Error('本人限定の本番配信には全環境の認証が必要です。')
  }
  if (Object.keys(project.deploymentProtectionExceptions ?? {}).length)
    throw Error('認証の例外設定を確認してください。')
}

// Git builds expose repository files through Vercel's file API. Check the
// public static responses instead, and pin those checks to the pushed commit.
export function checkGitProduction(project, live, revision) {
  const link = project.link
  const source = live.gitSource
  const meta = live.meta
  if (
    link?.type !== 'github' ||
    link.org !== 'mizuho-yoshiki' ||
    link.repo !== gameProject ||
    link.productionBranch !== 'main' ||
    live.target !== 'production' ||
    (source?.ref ?? meta?.githubCommitRef) !== 'main' ||
    !/^[0-9a-f]{40}$/.test(revision) ||
    (source?.sha ?? meta?.githubCommitSha) !== revision
  )
    throw Error('GitHubの配信元、mainブランチまたはコミットが一致しません。')
}
