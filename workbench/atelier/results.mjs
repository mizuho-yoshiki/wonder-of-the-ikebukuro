// Assemble only complete, comparable runs. Keep timing samples and poses, not
// the browser profile, machine identifiers, credentials or an entire trace.
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { versions } from '../../src/shops/study.ts'
import { gameVersion } from '../../tools/version.mjs'

const source = process.env.OUTPUT ?? 'workbench/atelier/output/timing'
const destination = process.argv[2] ?? join(source, 'report.json')
const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const edition = gameVersion(pkg.version)
const rows = []
const targets = {
  terrace: ['cafe'],
  medfront: ['drug'],
  'izakaya-1': ['izakaya'],
  pair: ['cafe', 'izakaya'],
}
for (const screen of ['pc', 'phone']) {
  for (const tier of ['normal', 'lite']) {
    for (const [key, shops] of Object.entries(targets)) {
      let previous
      for (const mode of versions) {
        const id = [key, screen, tier, mode].join('_')
        const row = JSON.parse(await readFile(join(source, id + '.json'), 'utf8'))
        const { pose, width, height, frames, bootMs, readyMs, splashMs, firstDrawMs, browser } = row
        assert.equal(row.id, id)
        assert.equal(row.mode, mode)
        assert.equal(row.key, key)
        assert.equal(row.phone, screen === 'phone')
        assert.equal(row.lite, tier === 'lite')
        assert.equal(edition, row.version)
        assert.equal(browser, rows[0]?.browser ?? browser, id)
        assert.deepEqual(row.errors, [], id)
        assert.equal(pose[6], 1054, id)
        assert.equal(pose[7], 0, id)
        assert.ok(
          splashMs > 0 && splashMs <= bootMs && bootMs <= readyMs && readyMs <= firstDrawMs,
          id,
        )
        assert.ok(row.bytes > 0 && row.calls > 0 && row.triangles > 0, id)
        assert.equal(frames.length, 6, id)
        assert.equal(row.warm.length, 2, id)
        assert.ok(
          frames.every((f) => f.ms > 0 && f.calls > 0 && f.triangles > 0),
          id,
        )
        const mean = (key) => frames.reduce((sum, frame) => sum + frame[key], 0) / frames.length
        assert.equal(row.ms, +mean('ms').toFixed(2), id)
        assert.equal(row.fps, +(1000 / mean('ms')).toFixed(4), id)
        assert.equal(row.calls, Math.round(mean('calls')), id)
        assert.equal(row.triangles, Math.round(mean('triangles')), id)
        for (const name of shops) {
          assert.ok(row.draws[name] > 0, id + ' ' + name)
          if (mode !== 'old')
            assert.ok(
              row.loaded.some((s) => s.name === name && s.visible),
              id,
            )
        }
        if (mode === 'old') assert.equal(row.transfer.length, 0)
        if (mode === 'finish') {
          // The shader changes, the geometry and camera do not. Detect an
          // unfinished load or LOD change before comparing the two passes.
          const geometry = (r) => ({
            draws: r.draws,
            stores: r.loaded.map(({ name, visible, bytes }) => [name, visible, bytes]),
            calls: r.calls,
            triangles: r.triangles,
          })
          const form = rows.at(-1)
          assert.equal(form.mode, 'form')
          assert.deepEqual(geometry(row), geometry(form), id)
        }
        const condition = { pose, width, height, mobile: row.mobile }
        if (previous) assert.deepEqual(condition, previous, id)
        previous = condition
        rows.push(row)
      }
    }
  }
}
const header = {
  version: edition,
  renderer: 'Chromium / SwiftShader',
  scope:
    'Autumn, 17:34. Pedestrians hidden. DPR 1. Cold context per variant. 2 warmups, 6 synchronized frames. Geometry includes hidden meshes. Heap is a snapshot. Neither measures VRAM.',
}
await mkdir(dirname(destination), { recursive: true })
await writeFile(
  destination,
  JSON.stringify(header).slice(0, -1) +
    ',"rows":[\n' +
    rows.map((r) => JSON.stringify(r)).join(',\n') +
    '\n]}\n',
)
console.log(edition, rows.length, 'runs', destination)
