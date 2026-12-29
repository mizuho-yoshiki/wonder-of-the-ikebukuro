// A compact contact sheet of the actual game frames, with the same camera at left and right.
import { readFileSync as read, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const out = process.env.OUT || 'workbench/fronts/output/guide160'
mkdirSync(out, { recursive: true })
const dest = join(out, '1.6.0-street.jpg')

const refs = [
  ['gosaro', '夏', '昼', 'アゼリア通りから五差路へ', 'pc-normal-summer-day'],
  ['outdoor', '秋', '夕暮れ', '西口公園前の好日山荘と1b出口', 'pc-normal-autumn-dusk'],
  ['seims', '秋', '雨の夜', '要町通りのセイムス', 'pc-normal-autumn-rain'],
]
const row = (k, i) => {
  let [key, season, sky, label, profile] = k
  const file = process.env.SURVEY || '.dev/images/survey160'

  const e = JSON.parse(read(join(file, profile, 'data.json'))).rows.find((r) => r.id === key)
  assert.ok(e.draw[1].clear && e.draw[1].targetDraws > 0)
  assert.deepEqual(e.size, [920, 560])
  const frame = (side) =>
    `<img src="data:image/webp;base64,${read(join(file, e[side])).toString('base64')}">`
  return `<section><div class="label"><b>0${i + 1}</b>${label}<span>${season}の${sky}　　 ${e.clock}</span></div><div class="pair">${frame('before')}${frame('after')}</div></section>`
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1372, height: 950 }, deviceScaleFactor: 1 })
  await page.setContent(
    `<!doctype html><html lang="ja"><meta charset="utf-8"><style>
 *{box-sizing:border-box}body{margin:0;background:#faf8f2;color:#152e35;padding:31px 34px;font-family:'Noto Sans CJK JP',sans-serif}
 header,.label,footer{display:flex;align-items:center} header{border-bottom:3px solid #14393c;margin-bottom:19px;padding-bottom:17px}
 header strong{font:700 43px/1.45 'Noto Serif CJK JP',serif;letter-spacing:.055em}
 header span, footer span, .label span{margin-left:auto}header span{font:700 19px/1.3 sans-serif;letter-spacing:.2em;color:#9c4126}
 .pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}.versions{color:#fff;font:700 24px/1.3 sans-serif;letter-spacing:.02em}
 .versions div{padding:9px 16px 10px;background:#46585d}.versions div+div{background:#135655}
 .label{font-size:27px;font-weight:700;padding:17px 1px 11px}
 .label b{font:700 23px sans-serif;color:#9c4126;font-variant-numeric:tabular-nums;border-right:2px solid #9c4126;padding-right:14px;margin-right:14px}
 .label span{font-size:21px;color:#46585d;font-weight:500}
 img{display:block;width:644px;height:392px}
 footer{margin-top:20px;border-top:1px solid #8d9d99;padding-top:15px;font-size:19px;line-height:1.6;color:#425557}
 </style><header><strong>池袋西口　五差路と公園前</strong><span>WONDER OF THE IKEBUKURO</span></header>
 <div class="pair versions"><div>v1.5.8　拡張前</div><div>v1.6.0　拡張後</div></div>
 ${refs.map(row).join('')}
 <footer>同じ位置・画角・時刻のゲーム画面。旧範囲の外には比較用カメラを置いて撮影。<span>PC幅　／　通常画質</span></footer></html>`,
    { timeout: 60000 },
  )
  await page.evaluate(async () => await document.fonts.ready)
  assert(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth === innerWidth &&
        [...document.images].every((x) => x.naturalWidth === 920),
    ),
  )
  await page.screenshot({ path: dest, fullPage: true, type: 'jpeg', quality: 96 })
} finally {
  await browser.close()
}
