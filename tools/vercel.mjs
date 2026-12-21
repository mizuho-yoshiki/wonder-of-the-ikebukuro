import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile, mkdir, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stageGame } from './bundle.mjs'
import { gameProject, productionDomain, checkDestination, checkGitProduction } from './release.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const cli = join(root, 'node_modules/vercel/dist/vc.js')
const config = join(root, '.vercel', 'wonder-of-the-ikebukuro.json')
const [task, ...argsIn] = process.argv.slice(2)

function run(cwd, args, json = false) {
  const flags = process.env.IKEBUKURO_VERCEL_CONFIG
    ? ['--global-config', process.env.IKEBUKURO_VERCEL_CONFIG]
    : []
  const result = spawnSync(process.execPath, [cli, ...flags, '--non-interactive', ...args], {
    cwd,
    env: { ...process.env, VERCEL_TELEMETRY_DISABLED: '1' },
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
    stdio: json ? ['ignore', 'pipe', 'inherit'] : 'inherit',
  })
  if (result.error) throw result.error
  if (result.status !== 0)
    throw Error('Vercel CLI の処理が失敗しました。接続先と認証を確認してください。')
  if (json) return JSON.parse(result.stdout)
}

async function target() {
  try {
    return JSON.parse(await readFile(config, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT')
      throw Error(
        'Vercel未接続です。初回は npm run vercel:connect -- プロジェクト名 チーム名 を実行してください。',
      )
    throw error
  }
}

// Vercel's file API identifies files by the SHA-1 digest of their bytes.
async function verifyOutput(staging, api, project, version, previewId) {
  const id = previewId ?? project.targets?.production?.id
  if (!id?.startsWith('dpl_')) throw Error('本番配信が見つかりません。')
  const live = api('/v13/deployments/' + id)
  if (previewId && (live.target === 'production' || project.targets?.production?.id === previewId))
    throw Error('プレビュー配信を確認できません。')
  if (live.projectId !== project.id || live.readyState !== 'READY')
    throw Error('配信のプロジェクトまたは状態が一致しません。')
  if (!previewId && (live.gitSource?.type === 'github' || live.meta?.githubCommitSha)) {
    const revision = spawnSync('git', ['rev-parse', 'HEAD'], {
      cwd: root,
      encoding: 'utf8',
    }).stdout?.trim()
    checkGitProduction(project, live, revision)
    const dir = join(staging, '.vercel', 'output', 'static')
    const files = (await readdir(dir, { recursive: true, withFileTypes: true })).filter((f) =>
      f.isFile(),
    )
    for (const file of files) {
      const name = join(file.parentPath, file.name)
        .slice(dir.length + 1)
        .replaceAll('\\', '/')
      const response = await fetch('https://' + productionDomain + '/' + name, {
        redirect: 'error',
        signal: AbortSignal.timeout(20000),
      })
      if (
        !response.ok ||
        !Buffer.from(await response.arrayBuffer()).equals(await readFile(join(dir, name)))
      )
        throw Error('Git配信の内容が異なります。 ' + name)
    }
    console.log(
      'Vercel READY  main@' +
        revision +
        '  v' +
        version +
        '  ' +
        files.length +
        ' ファイルが一致しました。',
    )
    return
  }
  if (live.meta?.gameVersion !== version) throw Error('本番配信のバージョンが一致しません。')
  const remote = new Map()
  function collect(nodes, prefix = '') {
    for (const node of nodes) {
      const name = prefix + node.name
      if (node.children) collect(node.children, name + '/')
      else remote.set(name, node.uid)
    }
  }
  collect(api('/v6/deployments/' + id + '/files'))
  const output = join(staging, '.vercel', 'output')
  const files = await readdir(output, { recursive: true, withFileTypes: true })
  const local = files.filter((x) => x.isFile())
  if (remote.size !== local.length) throw Error('配信ファイル数が一致しません。')
  for (const entry of local) {
    const path = join(entry.parentPath, entry.name)
    const key = 'src/.vercel/output/' + path.slice(output.length + 1).replaceAll('\\', '/')
    if (
      remote.get(key) !==
      createHash('sha1')
        .update(await readFile(path))
        .digest('hex')
    )
      throw Error('配信ファイルの照合に失敗しました。 ' + key)
  }
  console.log('Vercel READY　v' + version + '　' + local.length + ' ファイルが一致しました。')
  console.log(
    'https://' +
      (previewId
        ? live.url
        : live.alias?.includes(productionDomain)
          ? productionDomain
          : live.alias?.[0] || live.url) +
      '/',
  )
}

async function main() {
  if (task === 'check') {
    const { projectName, mode } = await target()
    console.log('Vercel:', projectName, mode)
    return
  }
  const staging = await mkdtemp(join(tmpdir(), 'wonder-of-the-ikebukuro-'))
  try {
    if (task === 'connect') {
      const [projectName, scope, mode = 'protected'] = argsIn
      if (
        !/^[a-z0-9][a-z0-9_.-]*$/.test(projectName || '') ||
        !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(scope || '') ||
        !['protected', 'production'].includes(mode)
      ) {
        throw Error('npm run vercel:connect -- プロジェクト名 チーム名 [protected|production]')
      }
      if (projectName !== gameProject) throw Error('接続先は wonder-of-the-ikebukuro 専用です。')
      const project = run(staging, ['api', '/v9/projects/' + projectName, '--scope', scope], true)
      if (!project.id?.startsWith('prj_') || !project.accountId || project.name !== projectName)
        throw Error('Vercelのプロジェクトを確認できませんでした。')
      const settings = { projectId: project.id, orgId: project.accountId, projectName, mode }
      await mkdir(join(root, '.vercel'), { recursive: true })
      await writeFile(config, JSON.stringify(settings, null, 2) + '\n', { mode: 0o600 })
      console.log('接続先を保存しました。', projectName, mode)
      return
    }
    const preview = task === 'private-preview'
    if (!['deploy', 'private-preview', 'dry', 'verify'].includes(task))
      throw Error('不明な操作です。')
    const bundle = await stageGame(root, staging)
    console.log(
      'Wonder of the Ikebukuro v' + bundle.version + '　配布対象 ' + bundle.count + ' ファイル',
    )
    if (task === 'dry') {
      console.log('配布ファイルの確認が完了しました。Vercelへの送信はありません。')
      return
    }
    const settings = await target()
    const { projectId, orgId, projectName, mode } = settings
    if (
      !/^prj_[a-z0-9]+$/i.test(projectId) ||
      !orgId ||
      !projectName ||
      !['protected', 'production'].includes(mode)
    )
      throw Error('接続先が不正です。')
    if (projectName !== gameProject) throw Error('配信先を確認してください')
    const api = (path) => run(staging, ['api', path, '--scope', orgId], true)
    function checkProject() {
      const project = api('/v9/projects/' + projectId)
      checkDestination(project, settings, preview)
      if (preview || mode === 'protected') {
        const team = api('/v2/teams/' + orgId + '/members')
        if (team.members?.length !== 1 || team.pagination?.next)
          throw Error('本人のみの配信先か確認できません。')
      }
      return project
    }
    const project = checkProject()
    if (task === 'verify') {
      await verifyOutput(staging, api, project, bundle.version)
      return
    }
    await writeFile(
      join(staging, '.vercel', 'project.json'),
      JSON.stringify({ orgId, projectId, projectName }),
    )
    const args = [
      'deploy',
      '--prebuilt',
      '--yes',
      '--scope',
      orgId,
      '--project',
      projectId,
      '--meta',
      'gameVersion=' + bundle.version,
    ]
    if (preview) {
      console.log(projectName, '認証付きプレビュー')
      const { deployment } = run(staging, args, true)
      if (
        !deployment?.id?.startsWith('dpl_') ||
        !deployment.deploymentProtection?.includes('vercel_authentication') ||
        deployment.target === 'production'
      )
        throw Error('プレビューの認証状態を確認できません。')
      const current = checkProject()
      if (current.targets.production.id !== project.targets.production.id)
        throw Error('本番の配信先が変更されました。')
      await verifyOutput(staging, api, current, bundle.version, deployment.id)
      return
    }
    args.push('--prod')
    console.log(
      projectName,
      mode === 'protected' ? '本人限定の本番配信' : '本番URLを更新 ' + productionDomain,
    )
    run(staging, args)
    await verifyOutput(staging, api, checkProject(), bundle.version)
  } finally {
    await rm(staging, { recursive: true, force: true })
  }
}
main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
