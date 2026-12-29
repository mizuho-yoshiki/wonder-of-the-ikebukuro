// Run from the project root after both full matrices. No remote images are fetched.
import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { checkGuide } from './check.mjs'
import { draw } from './map.mjs'
import { pages, maps } from './stories.mjs'
const out = process.env.OUT || 'workbench/fronts/output/guide160'
mkdirSync(out, { recursive: true })
const github = 'https://github.com/mizuho-yoshiki/wonder-of-the-ikebukuro/blob/main/'
const production = 'https://wonder-of-the-ikebukuro.vercel.app/'
const version = '1.6.0'
const previous = '1.5.8'
const short = version.replaceAll('.', '')
const survey = process.env.SURVEY || '.dev/images/survey' + short
const windows = process.env.WINDOWS || '.dev/images/windows' + short
const plan = JSON.parse(read('workbench/fronts/junction.json'))
const sources = github + 'design/sources.md#sources' + short
const skyNames = { day: '昼', dusk: '夕方', night: '夜', rain: '雨の夜' }
const seasonNames = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' }
const num = (n) => String(n).padStart(2, '0')
function pic(key, id) {
  const focused = ['seims-case', 'wine', 'galley'].includes(id)
  const folder = focused ? windows : survey
  const { rows } = JSON.parse(read(join(folder, key, 'data.json')))
  const r = rows.find((x) => x.id === id)
  assert.ok(r && r.draw.length === 2 && r.draw.every((d) => d.targetDraws), id)
  const stop = focused ? id : plan.views.find((v) => v.id === id)?.stop
  const live = new URL(production)
  live.search = new URLSearchParams({
    retail: stop,
    sky: r.sky,
    at: r.clock,
    season: r.season,
    people: 'off',
    ...(r.draw[0].target.startsWith('study/') ? { atelier: 'finish' } : {}),
    ...(key.includes('-lite-') ? { lite: 1 } : {}),
  })
  if (!stop) {
    live.searchParams.delete('retail')
    live.searchParams.set('spot', 'gosaro')
    live.searchParams.set('here', r.pose.filter((_, i) => i !== 1).join(','))
  }
  const type = r.profile.startsWith('pc') ? 'PC幅' : 'スマホ幅'
  const quality = r.profile.endsWith('lite') ? '軽量' : '通常'
  const time = seasonNames[r.season] + 'の' + skyNames[r.sky] + '　' + r.clock
  const img = (side, subject) =>
    `<img alt="${subject}　${time}　v${side === 'before' ? previous : version}" width="${r.size[0]}" height="${r.size[1]}" src="data:image/webp;base64,${read(join(folder, r[side])).toString('base64')}">`
  return { ...r, img, time, tag: type + '・' + quality, live: live.href }
}
const a = (href, label, attr = '') => `<a href="${href.replaceAll('&', '&amp;')}" ${attr}>${label}</a>`
function content(p, i) {
  const r = pic(p.key, p.id)
  const figure = (side, ver) => `<figure>${r.img(side, p.place)}<figcaption>v${ver}</figcaption></figure>`
  return `<section id="s${i + 1}" class="${r.profile.startsWith('phone') ? 'phone' : ''}"><header><b>池袋西口　五差路の歩き方</b> <span>WEST IKEBUKURO　 /　 ${version}</span><a class="return" href="#toc">目次へ</a><span>${num(i + maps.length + 1)}　/　${num(pages.length + maps.length)}</span></header>
 <article><div class="story"><div class="kicker"><i></i>${p.place}</div><h1>${p.name}</h1><p class="lead">${p.lead}</p></div>
 <div class="strip"><div class="compare" role="group" aria-label="${p.place}の表示">
 <button type="button" aria-pressed="true" data-mode="both">並べて見る</button>
 <button type="button" aria-pressed="false" data-mode="before">v${previous}</button>
 <button type="button" aria-pressed="false" data-mode="after">v${version}</button>
 </div><div class="pair">${figure('before', previous)}${figure('after', version)}</div>
 <div class="caption"><span>${r.time}　 ／　 ${r.tag}</span></div></div>
 <div class="notes"><p>${p.body}</p><p class="hint">${p.hint}</p></div>
 <div class="links">${a(r.live, 'この場所を歩く　↗', 'class="walk"')} ${a(...p.ref)} ${a(github + 'design/reviews/v1.6.0.md', '検証記録')}</div>
 </article><footer>WONDER OF THE IKEBUKURO <span>同地点・同条件のゲーム画面　 ／　 撮影は Chromium</span></footer>
 </section>`
}

function overview(d, i) {
  const svg = draw(i)
  return `<section class="road" id="m${i}"><header><b>池袋西口　五差路の歩き方</b><span>WEST IKEBUKURO　 /　 ${version}</span><a class="return" href="#toc">目次へ</a><span>${num(i + 1)}　/　${num(pages.length + maps.length)}</span></header><article>
 <div class="story"><div class="kicker"><i></i>${d.place}</div><h1>${d.title}</h1><p class="lead">${d.summary}</p>
 <div class="list">${d.list.map(([c, t, m]) => `<p><i style="background:${c}"></i>${t} ${m ? `<b>約 ${m} m</b>` : ''}</p>`).join('')}</div><p class="note">${d.body}</p>
 <div class="calls">${d.links.map(([s, t]) => a(production + '?spot=' + s + '&season=autumn&sky=' + (s === 'it-tower' ? 'dusk' : 'day'), t + '　↗', 'class="walk"')).join('')}</div>
 </div>
 <div>${svg}<p class="source">ゲーム地図　国土交通省の3D都市モデル（Project PLATEAU）豊島区を加工　／　${a(sources, '実景資料・推定の範囲')}</p></div>
 </article><footer>WONDER OF THE IKEBUKURO <span>地図上方が北　 ／　 本番へのリンクは現在の公開版を開きます</span></footer></section>`
}
const html = `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>池袋西口　五差路の歩き方 ／ v${version}</title>
<style>
@page{size:1200px 820px;margin:0}
:root{color-scheme:light;--ink:#142d35;--paper:#fffdf7;--brick:#a14425;--stone:#46605f;--line:#b9c7bf}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);background:#dde1db;font:16px/1.72 'Noto Sans CJK JP','Hiragino Kaku Gothic ProN',sans-serif;font-feature-settings:"palt"}
section{max-width:1200px;margin:24px auto;padding:36px 52px 25px;background:var(--paper);position:relative;display:flex;flex-direction:column}
header,footer,.caption,.links,.notes{display:flex;align-items:center;justify-content:space-between;gap:20px}
header,footer,.caption{font-weight:600;letter-spacing:.11em;font-size:13px; color:var(--stone)}
header{padding-bottom:14px;border-bottom:1px solid var(--line)}
header b{color:var(--ink);font-size:16px}
header span:last-child{margin-left:auto;color:var(--brick);font-variant-numeric:tabular-nums}
footer{font-size:11px;padding-top:12px;border-top:1px solid var(--line);letter-spacing:.16em}
footer span{font-weight:500;letter-spacing:.06em}
article{flex:1;display:grid;grid-template-columns:1fr;grid-template-rows:auto auto auto auto;align-content:center;gap:17px;padding:18px 0}
.story{display:grid;grid-template-columns: auto 44%;align-items:end;gap:2px 22px}
.kicker{font-weight:700;letter-spacing:.1em;color:var(--brick);font-size:15px;grid-column:1 / -1}
.kicker i{display:inline-block;background:var(--brick);width:25px;height:4px;margin:0 10px 5px 0}
h1,p,figure{margin:0}h1{font:700 clamp(32px,4vw,47px)/1.3 'Noto Serif CJK JP','Yu Mincho',serif;letter-spacing:.046em}
.lead{font-size:17px;line-height:1.62;padding-bottom:3px}
.pair{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:12px}
figure{position:relative}figure img{display:block;width:100%;height:auto}
figcaption{position:absolute;top:0;left:0;color:white;background:var(--stone);padding:4px 14px;letter-spacing:.09em;font-size:14px;font-weight:700}
figure+figure figcaption{background:var(--brick)}
.caption{font-size:13px;min-height:24px;margin-top:5px}
.notes{align-items:start;font-size:17px;gap:30px}.notes>p{width:58%}.notes .hint{width:42%;border-left:3px solid #d7b985;padding:3px 0 3px 20px;color:var(--stone);font-size:15px;line-height:1.76}
.links{justify-content:start;font-size:14px;font-weight:600;gap:25px}
a{color:var(--stone);text-underline-offset:5px}
a.walk{color:var(--paper);background:var(--ink);padding:9px 18px;text-decoration:none}a:hover,button:hover,a:focus-visible{color:var(--brick)}a.walk:hover,a.walk:focus-visible{background:var(--brick);color:white}
.phone article{grid-template-columns:39% 55%;justify-content:space-between;align-content:center;align-items:center;grid-template-rows:auto auto auto;gap:30px 0}
.phone .strip{grid-column:2;grid-row:1/4}.phone .story,.phone .notes{display:block}.phone .notes>p{width:auto}
.phone .lead,.phone .hint{margin-top:20px}.phone h1{margin-top:10px;font-size:42px}.phone .pair{max-width:532px;margin:auto}
.compare{display:flex;justify-content:center;gap:4px;margin:0 0 12px}
button{font-family:inherit;font-size:14px;font-weight:600;color:var(--ink);border:1px solid var(--line);border-radius:3px;background:transparent;min-height:44px;padding:6px 16px;cursor:pointer}
button[aria-pressed=true]{border-color:var(--ink);background:var(--ink);color:var(--paper)}
button:focus-visible{outline:3px solid var(--brick);outline-offset:1px}
.return{display:none}
@media screen{.return{display:inline;white-space:nowrap;margin-left:auto}header span:last-child{margin-left:0}nav{max-width:1200px;margin-inline:auto;padding-inline:12px}}
@media screen and (max-width:480px){header{gap:6px;letter-spacing:0}header b{font-size:14px}button{padding-inline:9px}}
nav{display:flex;gap:12px;align-items:center;justify-content:center;margin:12px auto;flex-wrap:wrap}nav a{padding:4px 8px;text-decoration:none;border-bottom:2px solid var(--stone)}
@media screen{
 .stack .pair{display:grid;grid-template-columns:1fr;margin:auto;max-width:920px}.stack .pair figure{grid-column:1;grid-row:1}.stack figure:first-child,.stack.old figure:last-child{visibility:hidden}.stack.old figure:first-child{visibility:visible}
 .phone .stack .pair{max-width:320px}
 .stack .caption{justify-content:center;flex-wrap:wrap}
}
@media screen and (max-width:900px){
 section{margin:12px auto;padding:22px}header span:first-of-type{display:none}
 article,.phone article{display:flex;flex-direction:column;align-items:stretch;gap:14px}
 .story,.notes{display:block}.notes>p,.notes .hint{width:auto}h1,.phone h1{font-size:35px}
 .lead,.hint,.phone .lead,.phone .hint{margin-top:12px}
 .links{flex-wrap:wrap;gap:12px}.caption{letter-spacing:0}
 footer span{display:none}
}
@media screen and (max-width:550px){
 section{padding:18px 14px}.caption{flex-wrap:wrap;gap:5px}.pair{gap:6px}
 section:not(.phone) .strip:not(.stack) .pair{grid-template-columns:1fr}
 .lead,.notes{font-size:16px} .links{font-size:13px} .walk{width:100%;text-align:center}
}
section.road article{grid-template-columns:32% 65%;justify-content:space-between;align-items:center;grid-template-rows:auto}
.road .story{display:flex;flex-direction:column;align-items:stretch;gap:20px}
.road .note{font-size:15px;color:var(--stone)}
.road svg{display:block;border:1px solid var(--line);width:100%;height:auto}
.road .source{font-size:12px;margin-top:8px;color:var(--stone)}
.road .list{font-size:17px;line-height:2.17}
.road .list p{border-bottom:1px solid var(--line)}
.road .list i{display:inline-block;width:16px;height:5px;vertical-align:middle;margin:0 13px 0 0}
.road .list b{float:right;font-size:15px;font-variant-numeric:tabular-nums}
.road .calls{display:flex;flex-wrap:wrap;gap:10px;font-size:14px}
@media screen and (max-width:920px){
section.road article{display:block}
section.road .story{display:flex;gap:14px;margin-bottom:20px}
section.road .calls{display:grid;grid-template-columns:1fr 1fr}
section.road a.walk{padding:8px 5px}
.road .list{font-size:16px}
}
@media print{
 body{background:white}section{margin:0;width:1200px;height:820px;break-after:page}
 section:last-of-type{break-after:auto}
 .compare,nav,.return{display:none}
}
</style>
<nav id="toc" aria-label="地点を選ぶ">${maps.map((p, i) => a('#m' + i, num(i + 1) + ' ' + p.title)).join('')}${pages.map((p, i) => a('#s' + (i + 1), num(i + maps.length + 1) + ' ' + p.name)).join('')}</nav>
${maps.map(overview).join('\n')}
${pages.map(content).join('\n')}
<script>
for (const group of document.querySelectorAll('.compare')) {
 const strip=group.closest('.strip')
 group.addEventListener('click',e=>{
  const chosen=e.target.closest('button')
  if(!chosen)return
  strip.classList.toggle('stack',chosen.dataset.mode!=='both')
  strip.classList.toggle('old',chosen.dataset.mode==='before')
  for(const b of group.children)b.setAttribute('aria-pressed',String(b===chosen))
 })
}
</script></html>`
const file = join(out, 'v' + version + '.html')

checkGuide(html, pages, pic)
write(file, html)
const chromiumBrowser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage'],
})
try {
  const page = await chromiumBrowser.newPage()
  await page.setContent(read(file, 'utf8'), { waitUntil: 'load', timeout: 90000 })
  await page.evaluate(async () => await document.fonts.ready)
  for (const w of [1200, 960, 768, 390, 320]) {
    await page.setViewportSize({ width: w, height: 860 })
    assert(await page.evaluate(() => [...document.images].every((i) => i.naturalWidth > 0)))
    for (const mode of ['after', 'before', 'both']) {
      const checks = await page.evaluate((mode) => {
        const strips = [...document.querySelectorAll('.strip')]
        for (const strip of strips) strip.querySelector('[data-mode=' + mode + ']').click()
        return {
          width: document.documentElement.scrollWidth,
          panels: strips.length,
          targets: [...document.querySelectorAll('a[href^="#"]')].every(
            (a) => !!document.getElementById(a.hash.slice(1)),
          ),
          visible: strips.every((strip) => {
            const buttons = strip.querySelectorAll('button[aria-pressed=true]')
            const [old, next] = Array.from(
              strip.querySelectorAll('figure'),
              (f) => getComputedStyle(f).visibility === 'visible',
            )
            return (
              buttons.length === 1 &&
              buttons[0].dataset.mode === mode &&
              old === (mode !== 'after') &&
              next === (mode !== 'before')
            )
          }),
        }
      }, mode)
      assert.deepEqual(
        checks,
        { width: w, panels: pages.length, targets: true, visible: true },
        'comparison at ' + w + 'px / ' + mode + ' ' + JSON.stringify(checks),
      )
    }
  }
  await page.emulateMedia({ media: 'print' })
  const clipped = await page.evaluate(() =>
    [...document.querySelectorAll('section')]
      .filter((s) => s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1)
      .map((s) => s.id),
  )
  assert.deepEqual(clipped, [], 'print overflow: ' + clipped.join(', '))

  await page.pdf({
    path: join(out, 'v' + version + '.pdf'),
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  })
} finally {
  await chromiumBrowser.close()
}
