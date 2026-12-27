import { readFileSync, writeFileSync } from 'node:fs'
import { frontLayout } from '../../src/shops/frontSites.ts'
const city = JSON.parse(readFileSync(new URL('../../public/city.json', import.meta.url)))
export function surveyText() {
  const { sites, ...atlas } = frontLayout(city.buildings)
  const data = { atlas, ...Object.fromEntries(sites.map((s) => [s.name, s])) }
  return (
    JSON.stringify(data, (_, x) => (typeof x === 'number' ? Number(x.toFixed(6)) : x), 2) + '\n'
  )
}
if (import.meta.main) {
  const filename = new URL('./survey.json', import.meta.url)
  const text = surveyText()
  if (process.argv.includes('--check')) {
    if (readFileSync(filename, 'utf8') !== text)
      throw Error('Rebuild the frontage survey and check the Blender frames')
  } else writeFileSync(filename, text)
}
