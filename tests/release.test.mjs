import test from 'node:test'
import assert from 'node:assert/strict'
import { gameProject, productionDomain, checkDestination } from '../tools/release.mjs'

const settings = {
  projectId: 'prj_example',
  orgId: 'team_example',
  projectName: gameProject,
  mode: 'production',
}
const project = {
  id: settings.projectId,
  accountId: settings.orgId,
  name: gameProject,
  ssoProtection: { deploymentType: 'all_except_custom_domains' },
  targets: { production: { id: 'dpl_example', alias: [productionDomain] } },
}

test('公開済みの本番ドメインは既存の認証範囲で更新し、プレビューには認証が必要', () => {
  const original = structuredClone(project)
  checkDestination(project, settings, false)
  checkDestination(project, settings, true)
  assert.deepEqual(project, original)
  const restricted = { ...settings, mode: 'protected' }
  assert.throws(() => checkDestination(project, restricted, false))
  const privateProject = { ...project, ssoProtection: { deploymentType: 'all' } }
  checkDestination(privateProject, restricted, false)
  assert.throws(() => checkDestination(privateProject, settings, false))
})
test('配信先や公開範囲が異なるときは配信しない', () => {
  for (const change of [
    { id: 'other' },
    { name: 'other' },
    { accountId: 'other' },
    { ssoProtection: null },
    { targets: {} },
    { deploymentProtectionExceptions: { example: {} } },
  ]) {
    for (const preview of [false, true])
      assert.throws(() => checkDestination({ ...project, ...change }, settings, preview))
  }
  assert.throws(() =>
    checkDestination(
      { ...project, targets: { production: { id: 'dpl_example', alias: ['other.vercel.app'] } } },
      settings,
      false,
    ),
  )
})
