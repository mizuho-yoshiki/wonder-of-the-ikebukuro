// Use the actual checked cameras to build a portable trip guide, never a render.
// node tools/dev/block-guide.mjs <content.json> <old-captures> <new-captures>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { Bounds } from '../../src/bounds.ts'
import { readPose } from '../../src/placeLink.ts'
import { guideTarget } from './guide-target.mjs'
import { closedEntry } from '../../src/daylight.ts'
import { formatMinute } from '../../src/timetable.ts'

const [config, old, current] = process.argv.slice(2)
const { title, intro, version, cards, note, area } = JSON.parse(readFileSync(config, 'utf8'))
assert(/^1\.6\.\d+$/.test(version) && cards.length >= 4)
assert.equal(new Set(cards.map(([key]) => key)).size, cards.length, 'Duplicate guide camera')
const bounds = new Bounds()
const html = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const num = (n) => String(n).padStart(2, '0')
const word = {
  spring: '春',
  summer: '夏',
  autumn: '秋',
  winter: '冬',
  day: '昼',
  dusk: '夕方',
  night: '夜',
  rain: '雨',
}
const views = cards.map(([key, label, text, place = area]) => {
  const id = /^(pc|phone)-/.test(key) ? key : 'pc-normal-autumn-day-' + key
  const prefix = id.split('-').slice(0, 3).join('-')
  const rows = [old, current].map((root) => {
    const item = JSON.parse(readFileSync(join(root, prefix + '.json'), 'utf8')).rows.find(
      (r) => r.name === id,
    )
    assert(item && !item.warn.length, id)
    const src = execFileSync('convert', [join(root, id + '.png'), '-strip', '-quality', '88', 'webp:-'])
    assert.equal(src.toString('utf8', 8, 12), 'WEBP')
    return { ...item, src: 'data:image/webp;base64,' + src.toString('base64') }
  })
  const [a, b] = rows
  assert.deepEqual(a.pose, b.pose)
  assert.equal(a.minute, b.minute)
  assert.equal(b.version, version)
  const here = b.pose.map((v) => +v.toFixed(5)).join(',')
  const pose = readPose(here, (x, z) => bounds.clear(x, z))
  assert(pose && !closedEntry(b.minute, 0, 0, pose.x, pose.z), id)
  // The link restores the precise camera, but the game also displays the area's title.
  const url = new URL('https://wonder-of-the-ikebukuro.vercel.app/')
  url.search = new URLSearchParams({
    ...guideTarget(place),
    sky: b.sky,
    season: b.season,
    at: formatMinute(b.minute),
    here,
    ...(b.profile.endsWith('lite') ? { lite: 1 } : {}),
  })
  const description = [
    word[b.season],
    word[b.sky],
    formatMinute(b.minute),
    b.profile.startsWith('phone') ? 'スマホ幅' : 'PC',
    b.profile.endsWith('lite') ? '軽量' : '通常',
  ].join('　')
  return { url: url.href, description, rows, label, text }
})
const page = (
  group,
  k,
) => `<section><div class="line"><span>池袋西口　｜　街を歩く</span><b>IKEBUKURO　/　v${version}　　${num(k + 1)}</b></div>
${k === 0 ? `<h1>${html(title)}</h1><p>${html(intro)}</p>` : ''}
${group
  .map(
    (
      { url, description, rows, label, text },
      i,
    ) => `<article><header><div><h2><em>${num(k * 2 + i + 1)}</em>${html(label)}</h2><small>${html(description)}</small></div><a href="${html(url)}">ここを歩く ↗</a></header>
<div class="pair">${rows.map((r, j) => `<figure><img src="${r.src}" width="${r.size[0]}" height="${r.size[1]}" alt="${html(label)} v${r.version}"><figcaption>${j ? '今回' : '前回'}　v${r.version}</figcaption></figure>`).join('')}</div>
<p>${html(text)}</p></article>`,
  )
  .join('')}
<footer>${html(note)}　リンク先は現在公開中の街です。</footer></section>`
const pages = Array.from({ length: Math.ceil(views.length / 2) }, (_, i) =>
  page(views.slice(2 * i, 2 * i + 2), i),
)
const doc = `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${html(title)}　｜　v${version}</title>
<style>
*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Hiragino Kaku Gothic ProN",sans-serif;font-size:16px;line-height:1.67;color:#182e38;background:#edf1ee;margin:0;-webkit-print-color-adjust:exact}section{max-width:1210px;margin:0 auto;padding:32px 4vw;background:#fcfbf6}h1,h2,figure,p{margin:0}h1{letter-spacing:.03em;font-size:clamp(24px,3vw,40px);line-height:1.35;margin:18px 0 10px}h2{font-size:clamp(17px,2vw,25px);line-height:1.35}small,footer{color:#4b646b}small{font-size:13px;letter-spacing:.04em}em{color:#af4e20;font-family:Georgia,serif;font-style:normal;margin-right:.7em}a,button{font:inherit;white-space:nowrap;color:#fff;background:#0c6364;font-size:14px;font-weight:bold;padding:9px 13px;border:none;text-decoration:none;border-radius:5px;cursor:pointer}a:hover,button:hover{background:#0a4548}button[aria-pressed=true]{background:#923e1d}nav{margin:0 auto;text-align:center;background:#163540;padding:9px;position:sticky;top:0;z-index:2}nav button{margin:0 2px}button:focus-visible,a:focus-visible{outline:3px solid #e79850;outline-offset:2px}.line,header{display:flex;gap:8px;align-items:center;justify-content:space-between}.line{font-weight:bold;font-size:13px;color:#075653;letter-spacing:.1em;padding-bottom:10px;border-bottom:2px solid #075653}article{margin-top:26px}header{margin-bottom:8px}figure{min-width:0;position:relative}figcaption{position:absolute;bottom:8px;left:8px;padding:3px 8px;border-radius:3px;color:white;background:#152734e8;font-size:13px}figure+figure figcaption{background:#075653ee}.pair{display:grid;gap:8px;grid-template-columns:1fr 1fr;margin-bottom:10px}img{display:block;background:#11212d;width:100%;height:auto;max-height:69vh;object-fit:contain}footer{margin-top:26px;padding-top:12px;border-top:1px solid #cdd9d5;font-size:13px}
@media screen{body[data-mode="1"] figure+figure,body[data-mode="2"] figure:first-child{display:none}body:not([data-mode="0"]) .pair{grid-template-columns:1fr}}
@media screen and (max-width:640px){section{padding:22px 14px}a,button{font-size:13px;padding:8px 9px}small,.line{font-size:11px;letter-spacing:0}.line{gap:2px;flex-wrap:wrap}p{font-size:15px}.pair{grid-template-columns:1fr}h2{margin-bottom:5px}}
@page{size:210mm 252mm;margin:0}
@media print{nav{display:none}body{font-size:14px;line-height:1.56}section{width:210mm;height:251.6mm;padding:11mm;break-after:page;position:relative}section:last-child{break-after:auto}h1{font-size:25px;margin:10px 0 6px}h2{font-size:18px}.line,small,footer,figcaption,a{font-size:11px}.pair{margin-bottom:6px}article{margin-top:22px}footer{position:absolute;bottom:9mm;left:11mm;right:11mm}section img{max-height:241px}a{padding:7px 10px}}
</style><body data-mode="0"><nav aria-label="画像の表示"><button aria-pressed="true">並べて比較</button><button aria-pressed="false">前回のみ</button><button aria-pressed="false">今回のみ</button></nav>
${pages.join('')}
<script>
const controls = [...document.querySelectorAll('button')]
controls.forEach((button,i) => button.onclick = () => {
 document.body.dataset.mode = i
 controls.forEach(b=>b.setAttribute('aria-pressed', String(b===button)))
})
document.addEventListener('keydown',e=>{
 if(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
 if(e.key==='ArrowLeft') controls[1].click()
 if(e.key==='ArrowRight') controls[2].click()
})
</script></body></html>`
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage'],
})
try {
  const p = await browser.newPage()
  await p.setContent(doc)
  for (const width of [320, 390, 1280]) {
    await p.setViewportSize({ width, height: 805 })
    for (const i of [1, 2, 0]) {
      await p.locator('button').nth(i).click()
      const stats = await p.evaluate(() => [
        document.documentElement.scrollWidth,
        [...document.images].filter((x) => x.naturalWidth && x.clientWidth).length,
      ])
      assert.deepEqual(stats, [width, views.length * (i ? 1 : 2)])
    }
  }
  // Print a JPEG stream directly. The HTML keeps the original sharp WebP.
  await p.evaluate(async () => {
    for (const img of document.images) {
      await img.decode()
      const c = document.createElement('canvas')
      c.width = img.naturalWidth
      c.height = img.naturalHeight
      c.getContext('2d').drawImage(img, 0, 0)
      img.src = c.toDataURL('image/jpeg', 0.9)
      await img.decode()
    }
  })
  await p.emulateMedia({ media: 'print' })
  await p.evaluate(() => document.fonts.ready)
  const gaps = await p
    .locator('section')
    .evaluateAll((list) =>
      list.map(
        (s) =>
          s.querySelector('footer').getBoundingClientRect().top -
          s.querySelector('article:last-of-type').getBoundingClientRect().bottom,
      ),
    )
  assert(
    gaps.every((v) => v > 8),
    String(gaps),
  )
  await p.pdf({
    path: 'docs/guides/v' + version + '.pdf',
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true,
  })
  console.log(views.length, 'pairs', pages.length, 'pages', gaps.map(Math.floor), 'px to footer')
  writeFileSync('design/views/' + version + '.html', doc)
  // Keep the exact saved destinations available to the deployment tests
  // without shipping any of the embedded before/after images.
  const replay = Object.fromEntries(views.map(({ url }, i) => [cards[i][0], new URL(url).search]))
  mkdirSync('design/reviews/routes/replay', { recursive: true })
  writeFileSync('design/reviews/routes/replay/' + version + '.json', JSON.stringify(replay, null, 2) + '\n')
} finally {
  await browser.close()
}
