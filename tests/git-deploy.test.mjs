import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { checkGitProduction, gameProject } from '../tools/release.mjs'

const config = JSON.parse(readFileSync('vercel.json', 'utf8'))
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))

test('Git連携ではバージョン更新だけで配信せず、テストと検査済みのdistを使う', () => {
  assert.equal(pkg.scripts.postversion, undefined)
  assert.equal(config.outputDirectory, 'dist')
  assert.equal(config.buildCommand, 'npm run deploy:check')
  assert.equal(
    pkg.scripts['deploy:check'],
    'npm test && npm run build && node tools/vercel.mjs dry',
  )
  assert.equal(config.framework, 'vite')
})

test('本番の検証では対象リポジトリのmainとローカルのコミットが一致することを確認する', () => {
  const link = {
    type: 'github',
    org: 'mizuho-yoshiki',
    repo: gameProject,
    productionBranch: 'main',
  }
  const revision = 'b'.repeat(40)
  const d = { target: 'production', gitSource: { type: 'github', ref: 'main', sha: revision } }
  checkGitProduction({ link }, d, revision)
  checkGitProduction(
    { link },
    { target: 'production', meta: { githubCommitSha: revision, githubCommitRef: 'main' } },
    revision,
  )
  for (const bad of [{ org: 'another' }, { repo: 'other' }, { productionBranch: 'test' }])
    assert.throws(() => checkGitProduction({ link: { ...link, ...bad } }, d, revision))
  assert.throws(() => checkGitProduction({ link }, d, 'c'.repeat(40)))
  assert.throws(() => checkGitProduction({ link }, { ...d, target: 'preview' }, revision))
  assert.throws(() =>
    checkGitProduction({ link }, { ...d, gitSource: { ...d.gitSource, ref: 'test' } }, revision),
  )
})
