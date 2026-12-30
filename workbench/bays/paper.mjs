// Regenerate Blender's reference swatches from the very same canvases.
// The game owns these textures. They are never shipped a second time.
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
const js = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import {paintedSigns} from "./src/shops/signs.ts"
import {nameplates} from "./src/shops/hours.ts"
import {printed} from "./src/fixtures.ts"
import {marketSigns} from "./src/shops/marketSigns.ts"
import {diningArt} from "./src/shops/diningArt.ts"
import {productAtlas} from "./src/shops/packaging.ts"
import {metroSigns} from "./src/shops/metroSigns.ts"
import {prizeAtlas} from "./src/shops/prizeArt.ts"
import {parkArt} from "./src/shops/parkArt.ts"
import {southSigns} from "./src/shops/southSigns.ts"
import {northSigns} from "./src/shops/northSigns.ts"
import {lettering} from "./src/shops/lettering.ts"
import {northArt} from "./src/shops/northRow.ts"
import {palette} from "./src/shops/esolaArt.ts"
import {coffeeArt} from "./src/coffeeArt.ts"
import {travelArt} from "./src/travel.ts"
import {plazaArt} from "./src/shops/plazaArt.ts"
const w={mobile:false,tick(){}}
window.sample = () => Object.fromEntries(Object.entries({sign:paintedSigns(),eats:diningArt(false),street:printed(w),prices:productAtlas(false),food:marketSigns(),names:nameplates(w),west:metroSigns(false),cranes:prizeAtlas(false),plaza:plazaArt(w),north:northArt(w),park:parkArt(w),letters:lettering(w),upper:northSigns(false),south:southSigns(false),mall:palette(w).tex,train:travelArt(),brew:coffeeArt()}).map(([name,t])=>[name,t.image.toDataURL().split(',')[1]]))`,
  },
  write: false,
  bundle: true,
  format: 'iife',
  logLevel: 'error',
})
const out = process.env.BAYS || 'workbench/bays/output'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/*', (r) => r.abort())
  await page.addScriptTag({ content: js.outputFiles[0].text })
  if (errors.length) throw new Error(errors.join('\n'))
  const frames = await page.evaluate(async () => {
    await document.fonts.ready
    return window.sample()
  })
  for (const [name, data] of Object.entries(frames))
    writeFileSync(join(out, name + '.png'), Buffer.from(data, 'base64'))
  console.log(Object.keys(frames))
} finally {
  await browser.close()
}
