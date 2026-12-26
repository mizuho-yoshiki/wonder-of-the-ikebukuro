import { catalogue, retailMap, retailReport } from '../design/retail.mjs'
import { gameVersion } from './version.mjs'
import { approachMap } from '../design/approach-map.mjs'
import { parkLoopMap } from '../design/park-loop.mjs'
import { parkMap } from '../design/park-map.mjs'
import { walksReport } from '../design/walks.mjs'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { mapData } from '../design/survey.mjs'
import { report } from '../design/photo5.mjs'
const dir = new URL('../design/', import.meta.url)
const data = mapData()
const template = readFileSync(new URL('survey.html', dir), 'utf8')
const version = gameVersion(JSON.parse(readFileSync(new URL('../package.json', dir))).version)
// Frozen, HUD-free, 3:2 game captures. Never embed reference photography.
// The photo 5 residuals belong to this pair, independently of the atlas version.
const frames = ['1.2.7', '1.2.9'].map(
  (v) =>
    'data:image/jpeg;base64,' +
    readFileSync(new URL('views/' + v + '.jpg', dir)).toString('base64'),
)
const output = new URL('output/', dir)
mkdirSync(output, { recursive: true })
writeFileSync(
  new URL('survey.html', output),
  template.replace('/*SURVEY_DATA*/', () =>
    JSON.stringify({ ...data, version, frames }).replaceAll('<', '\\u003c'),
  ),
)
writeFileSync(new URL('photo5.md', output), report())
writeFileSync(new URL('walks.md', output), walksReport(version))
writeFileSync(new URL('park.svg', output), parkMap())
writeFileSync(new URL('park-loop.svg', output), parkLoopMap())
writeFileSync(new URL('approach.svg', output), approachMap())
console.log(
  '西口照合図',
  version,
  data.records.length,
  '件 / PLATEAU 外形',
  data.parcels.length,
  '件',
)
const retail = catalogue()
writeFileSync(new URL('retail.md', output), retailReport(retail, version))
writeFileSync(new URL('retail.svg', output), retailMap(retail, version))
