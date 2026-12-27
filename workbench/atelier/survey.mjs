import { writeFileSync, readFileSync } from 'node:fs'
import { surveyGame, surveyText } from '../../design/atelier.mjs'
const json = surveyText(surveyGame())
const url = new URL('survey.json', import.meta.url)
if (process.argv.includes('--check')) {
  if (readFileSync(url, 'utf8') !== json)
    throw Error('Sites changed. Recheck building footprints before repacking.')
} else writeFileSync(url, json)
