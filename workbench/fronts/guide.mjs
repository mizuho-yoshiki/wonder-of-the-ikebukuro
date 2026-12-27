import { readFileSync as read, existsSync as exists } from 'node:fs'
import { join } from 'node:path'
import { catalogue, shopLink } from '../../design/retail.mjs'
import { chromium } from 'playwright'
import { retailFronts } from '../../src/shops/retailViews.ts'
import { streetRecord } from '../../design/addresses.mjs'
import { map } from './map.mjs'
import assert from 'node:assert/strict'

const shots = process.argv[2] || 'workbench/fronts/output/compare'
const output = process.argv[3] || 'docs/guides/v1.5.7.pdf'
const base = 'https://wonder-of-the-ikebukuro.vercel.app/'
const gh = 'https://github.com/mizuho-yoshiki/wonder-of-the-ikebukuro/blob/main/'
const source = gh + 'design/sources.md#sources157'
const gallery = gh + 'design/views/1.5.7.html'
const metadata = JSON.parse(read(new URL('./guide.json', import.meta.url)))
const start = retailFronts.findIndex((f) => f.views[0][0] === 'donut')
const survey = JSON.parse(read('workbench/fronts/survey.json'))
const front = metadata.map(([key, name, rank, look, note], i) => {
  const { views, title } = retailFronts[start + i]
  const { graphics, rank: r } = streetRecord(key, survey[key].bays[0])
  assert(name === title && r === rank)
  return { name, rank, look, note, key, level: graphics.level, ids: views.map((v) => v[0]) }
})
const num = (t) => String(t).padStart(2, '0')
function live(id, when = 'dusk') {
  const sky = { dusk: 'dusk', late: 'night', mobile: 'rain', noon: 'day' }[when]
  const clock = { dusk: '17:34', late: '23:35', mobile: '19:25', noon: '12:20' }[when]
  return (
    base +
    '?retail=' +
    id +
    '&sky=' +
    sky +
    '&at=' +
    clock +
    '&season=autumn&people=off' +
    (when === 'mobile' ? '&lite=1' : '')
  )
}
const a = (url, str, cl = '') => `<a class="${cl}" href="${url.replaceAll('&', '&amp;')}">${str}</a>`
const action = (url, label) => a(url, label + '　↗', 'action')
const link = (url, label) => a(url, label + ' ↗', 'link')
const sample = (id, when = 'dusk') => {
  const path = join(shots, when, id + '.jpg')
  assert(exists(path), path)
  return `<img alt="${id} / ${when}" src="data:image/jpeg;base64,${read(path).toString('base64')}">`
}
const season = '秋　／　17:34　夕方　・　通常画質'
const sections = []
const page = (tag, heading, inner, sourceLine, cls = '') =>
  sections.push(
    `<section class="${cls}"><header><b>WONDER <i>OF THE</i> IKEBUKURO</b><strong>${tag}</strong><span>西口　・　v1.5.7</span></header><div class="title">${heading}</div>${inner}<footer><div>${sourceLine}</div><b>${num(sections.length + 1)} <i> / </i>14</b></footer></section>`,
  )
const css = `
.others{display:grid; grid-template-columns:repeat(3,1fr);gap:28px 22px}
.others figcaption{display:flex;align-items:center;justify-content:space-between;margin:9px 0 4px;font-size:19px}
.others small{color:var(--terra);font-size:14px}
.others p{color:var(--soft);font-size:16px;line-height:1.6;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@page{size:1200px 920px;margin:0}
:root{--ink:#173337;--sage:#0e5e57;--green:#133d3f;--soft:#516565;--light:#c2d0c6;--paper:#f9f7ef;--terra:#a14927;--sand:#ffca83}
body{margin:0;color:var(--ink);background:var(--paper);font:18px/1.6 "Noto Sans CJK JP",sans-serif}
p,h1,h2,h3,figure,ol{margin:0;padding:0}
h1,h2{font-family:"Noto Serif CJK JP",serif;line-height:1.35}
h2{font-size:36px}
img{width:100%;height:auto;display:block}
a{color:inherit;text-decoration:none}
.link{color:var(--sage);font-weight:bold;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
.action{display:inline-block;font-size:17px;font-weight:700;letter-spacing:.04em;background:var(--green);color:white;padding:11px 18px;border-radius:3px}
section{height:920px;width:1200px;position:relative;padding:32px 50px 0;break-after:page;overflow:hidden}
section:last-of-type{break-after:auto}
header,footer,.title,.ref,.legend,.idline{display:flex;justify-content:space-between;align-items:center}
header{color:var(--sage);font-size:15px;letter-spacing:.08em;border-bottom:2px solid var(--green);padding-bottom:9px}
header b,.number,.paperType,footer b{font-family:Georgia,serif}
header b{font-size:18px;letter-spacing:.09em}
header i{font-size:12px}
header strong{font-weight:500}
header span{font:600 15px "Noto Sans CJK JP",sans-serif}
.title{height:82px}
.title>div{display:flex;align-items:center;gap:20px}
.subtitle{color:var(--soft);font-size:16px}
footer{position:absolute;bottom:18px;left:50px;right:50px;border-top:1px solid var(--light);padding-top:10px;font-size:15px;color:var(--soft);height:42px}
footer b{font-size:18px;font-weight:400;color:var(--green);letter-spacing:.06em}
footer i{font-size:14px;margin:0 7px;color:var(--terra)}
.cover{background:var(--green);padding:0;color:var(--paper);display:grid;grid-template-columns:490px 710px}
.cover .column{padding:50px 44px 42px 48px;display:flex;flex-direction:column;justify-content:space-between}
.brand{font:25px Georgia,serif;color:#e7eddf}
.cover .tag{font-size:16px;color:var(--sand);letter-spacing:.1em}
.cover h1{margin:19px 0 24px 0;font-size:57px;letter-spacing:.035em;line-height:1.41}
.cover p{font-size:20px;color:#e9eee5;line-height:1.85;margin:0 0 28px}
.cover .action{background:var(--sand);color:var(--green);font-size:19px}
.cover small{color:#d5e3da;font-size:15px}
.metric{border-top:1px solid #7b9993;padding:20px 0;display:flex;gap:0;justify-content:space-between;text-align:left}
.metric b{font:42px Georgia,serif;color:var(--sand);display:block}
.metric span{display:block;font-size:15px}
.photo{position:relative;height:460px;overflow:hidden}
.photo img{width:100%;height:100%;object-fit:cover}
.photo b, .sticker{position:absolute;bottom:15px;right:14px;padding:5px 13px;font-size:15px;color:white;background:#10282adc;border-radius:2px;font-weight:500}
.photo:nth-child(2){border-top:2px solid #e4dec5}
.overview{display:grid;grid-template-columns:637px 1fr;gap:36px}
.map{display:block;width:637px;height:622px;background:#fff;outline:1px solid #d6dccf}
.ref{height:42px;padding:9px 0;font-size:15px}
.ref b{font-size:22px;vertical-align:-1px}
.details{padding:0 0 6px;font-size:17px}
.details p{font-size:17px;line-height:1.7;padding:0 0 12px}
.route{display:grid;grid-template-columns:47px auto 36px;align-items:center;border-bottom:1px solid var(--light);height:43px;font-size:18px;font-weight:bold}
.route b,.number{color:var(--terra);font:24px Georgia,serif}
.route i{color:var(--sage);text-align:right;font-style:normal}
.details .compact{margin-top:17px;font-size:16px;color:var(--soft)}
.number{font-size:36px}
.quality{color:var(--sage);font-size:16px;margin-left:12px;font-weight:500}
.quality em{font-style:normal;margin-left:12px;color:var(--terra)}
.split{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.split .photo{height:auto}
.split .photo:nth-child(2){border:0}
.split .photo img{height:auto}
.sticker{bottom:auto;top:12px;right:auto;left:12px;background:#143538e0;font-size:16px}
.old{background:#412f2ae0}
.guide{padding:13px 0 15px}
.guide p{font-size:20px;font-weight:500;letter-spacing:.012em;line-height:1.56}
.guide .note{color:var(--soft);font-size:16px;margin-top:4px}
.note b{font-weight:700;color:var(--terra);margin-right:12px}
.row{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.row figcaption{font-size:16px;padding-top:5px;color:var(--sage);font-weight:bold}
.movie{display:grid;grid-template-columns:repeat(3,1fr) 1.42fr;gap:14px}
.movie img{object-fit:contain}
.movie figcaption{font-weight:700;margin:9px 0 0}
.movie small{font-size:15px;color:var(--soft)}
.movie .aside{background:var(--green);color:white;padding:26px 24px}
.movie h3{font-size:21px;color:var(--sand);margin-bottom:12px}
.movie p{font-size:17px;line-height:1.78}
.movie .action{background:var(--sand);color:var(--green);margin-top:18px}
.movienote{margin-top:24px;font-size:17px;color:var(--soft);padding:19px 0;border-top:1px solid var(--light)}
.finish{display:grid;grid-template-columns:1fr 1fr;gap:32px}
.finish h3{color:var(--sage);font-size:23px;font-weight:600;border-bottom:1px solid var(--light);padding-bottom:9px;margin-bottom:12px}
.finish p{font-size:18px;margin:0 0 20px;line-height:1.72}
.finish .mini{font-size:16px;color:var(--soft)}
.finish figure{margin-bottom:19px}
.finish img{height:238px;object-fit:cover;object-position:50% 55%}
.finish figcaption{margin-top:6px;color:var(--soft);font-size:15px}
.endbar{display:flex;justify-content:space-between;align-items:center;padding:17px 20px;background:#e7ede4;margin-top:13px}
`

sections.push(`<section class="cover">
<div class="column">
<div class="brand">Wonder <i>of the</i> Ikebukuro</div>
<div><div class="tag">池袋西口　／　街歩きガイド　1.5.7</div>
<h1>横丁から<br>駅の南まで</h1>
<p>提灯の下に置かれた樽。<br>ガラス越しに見える二階の席。<br>同じ場所で足を止めて、店先の変化を見比べてください。</p>
${action(live('donut'), '西口北から歩く')}</div>
<div><div class="metric"><div><b>23</b><span>街路の建物</span></div><div><b>9</b><span>追加した場所</span></div><div><b>27</b><span>比較する視点</span></div></div>
<small>掲載画像はゲーム画面です。<br>各ページの矢印から公開版が開きます。</small></div></div>
<div>${[
  ['donut', 'I.TOWER　／　17:34'],
  ['kogumaya', 'コグマヤ　／　17:34'],
]
  .map(([id, label]) => `<div class="photo">${a(live(id), sample(id))}<b>${label}</b></div>`)
  .join('')}</div>
</section>`)
page(
  '歩く前に',
  `<h2>九つの店先、三つの距離</h2><span class="subtitle">右の店名を選ぶと、その場所の全景から始まります。</span>`,
  `<div class="overview"><div>${map()}<div class="legend ref"><span><b style="color:#B2592F">■</b> 掲載した9棟</span><span><b style="color:#458b82">■</b> ほかの14棟</span><span>破線　散策範囲の外枠</span></div></div>
<div class="details"><p>西口北の細い通りから、大通りへ。最後にエソラの裏へ回ります。店先まで近づける14棟と、街並みの奥に見える9棟を作り直しました。</p>
${front.map((f, i) => a(live(f.ids[0]), `<b>${num(i + 1)}</b><span>${f.name}</span><i>↗</i>`, 'route')).join('')}
<p class="compact">ゲームの「操作方法と設定」から「西口の店を巡る」を開くと、全39か所を選べます。今回追加した店は通りから眺められます。</p>
<p class="compact">資料の確度はA・B・C、描画の細かさはLv.で示します。店名、業態、内装の推定は各ページに記載しました。</p></div>
</div>`,
  `地図は ${link(source, '国土交通省 PLATEAU 豊島区')} の建物・道路をゲーム用に加工　／　${link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}　　ゲーム内の位置を示した略図です。`,
)
const lightNotes = [
  'ビル玄関を残して消灯',
  '営業前の店先',
  '深夜まで営業',
  '閉店後の角',
  '閉店後の受付',
  '角窓のブラインド',
  '窓口のシャッター',
  '閉店後の店先',
  '24時間営業',
]
for (const [i, f] of front.entries()) {
  const [full, edge, detail] = f.ids
  const time = i === 1 ? 'noon' : 'late'
  const head = `<div><span class="number">${num(i + 1)}</span><h2>${f.name}</h2><span class="quality">資料 ${f.rank}<em>描画 Lv.${f.level}</em></span></div>${action(live(full), '全景から歩く')}`
  const compare = `<div class="split">
 <div class="photo">${sample(full, 'before')}<span class="sticker old">旧版　1.5.6.2</span></div>
 <div class="photo">${sample(full)}<span class="sticker">新版　1.5.7</span></div>
 </div>`
  const cards = [
    [edge, 'dusk', '店先'],
    [detail, 'dusk', '細部'],
    [full, time, lightNotes[i]],
  ]
  const gallery = `<div class="row">${cards.map(([id, when, action]) => `<figure>${a(live(id, when), sample(id, when))}<figcaption>${link(live(id, when), action + '　' + { dusk: '17:34', late: '23:35', noon: '12:20' }[when])}</figcaption></figure>`).join('')}</div>`
  const info = `<div class="guide"><p>${f.look}</p><p class="note"><b>資料の範囲</b>${f.note}</p></div>`
  page(
    i < 4 ? '西口北の横丁' : i < 7 ? '大通りと横道' : 'エソラ裏と南側',
    head,
    compare + info + gallery,
    `上段は旧版と新版を同じ画角で撮影　　${season}　　／　　${link(live(full, 'mobile'), '雨の夜を歩く')}　　${link(source, '実景資料')}`,
  )
}
page(
  '時間と天気',
  `<h2>雨の夜に、ガラスの前で</h2><span class="subtitle">秋　／　19:25　雨　・　軽量画質　390 × 754</span>`,
  `<div class="movie">
 ${[1, 3, 8]
   .map((i) => {
     const f = front[i],
       l = live(f.ids[0], 'mobile')
     return `<figure>${a(l, sample(f.ids[0], 'mobile'))}<figcaption>${link(l, f.name)}</figcaption><small>${['', '電球と提灯の暖色', '', '角のサインの緑', '', '', '', '', '三色の帯と冷蔵棚の白'][i]}</small></figure>`
   })
   .join('')}
 <div class="aside"><h3>歩道に映る色</h3><p>提灯が照らす軒下と、コンビニの長い店先。建物を見上げた後に少し視線を落とし、濡れた地面に映る光の幅を見比べてください。</p>
 <h3 style="margin-top:24px">夜が更けると</h3><p>深夜も明るい店と、ブラインドやシャッターを下ろす店があります。閉店後もビルの共用玄関は灯りが残ります。</p>
 ${action(live('printshop', 'late'), '深夜の角窓へ')}</div></div>
 <div class="movienote">ブラウザでスマホ幅に合わせた画像です。リンクは開いた端末の画面比率に合わせて表示します。<br>画質や雨の反射、描画の滑らかさは端末とブラウザによって異なります。</div>`,
  '営業時刻・点灯時刻はゲーム内の設定です。臨時休業などの実際の営業情報とは異なります。',
)
const around = catalogue()
const streets = [
  ['cd3d456d-5', '藤久ビル 西1号館', '通りに沿って車路と空室の窓が続く。看板の下に共用の玄関がある。'],
  ['f32b2fc9-1', '銀行棟の通用口', '大通り側の正面と区別し、裏道には通用口と設備を配置。建具は推定。'],
  ['f8f7157c-0', '事務所の入口', 'ガラスの奥のエレベーターと郵便受け。業務用途を基にした仮の配置。'],
  ['6ab42d76-1', 'コンビニの脇', '店の緑の帯の先に、窓を減らした壁。分電盤や室外機の位置は推定。'],
  ['b8d875a0-1', 'エソラの駐車場', '黒い庇、駐車場の案内と機械式の扉。右奥にはコンビニの角が見える。'],
  ['17ab934b-0', '南の宿泊施設', '庇をくぐった先に見えるロビーの灯り。車寄せとホテルの外装は仮設計。'],
]
page(
  '街路から見る',
  `<h2>通りの脇に目を向ける</h2><span class="subtitle">写真を選ぶと、ゲームで同じ場所から歩けます</span>`,
  `<div class="others">${streets
    .map(([id, label, note]) => {
      const row = around.find((r) => r.key === id)
      const url = shopLink(row, 'dusk') + '&at=17:34'
      return `<figure>${a(url, sample(id))}<figcaption>${link(url, label)}<small>資料 ${row.rank}</small></figcaption><p>${note}</p></figure>`
    })
    .join('')}</div>`,
  `${season}　　／　　車路・通用口・施設の内部は散策範囲外です。${link(gh + 'design/output/retail.md', '区画別の資料と視点')}`,
)
page(
  '制作の基準',
  `<h2>店の隣にあるもの</h2><span class="subtitle">旧版の平面31区画を、建物の境界に沿って23棟に整理</span>`,
  `<div class="finish">
<div><figure>${sample('cd3d456d-1')}<figcaption>藤久ビル西1号館　／　奥まった車路と換気口</figcaption></figure>
<h3>店とビルの入口を分ける</h3><p>地図上の建物の角と写真の窓割りを確かめ、店舗の隣にある階段、車路、通用口も同じ建物に戻しました。店舗全体をBlenderで作り、照明と開閉、遠近の切り替えをThree.jsで動かします。</p>
<p class="mini">OWNDAYS、グローバルリングカフェ、マツモトキヨシ、西口やの4店を主要店の基準にしています。</p></div>
<div><figure>${sample('eea67645-1')}<figcaption>藤久ビル西2号館　／　印刷店とは別の階段と玄関</figcaption></figure>
<h3>確認できた範囲を分ける</h3><p>資料Aは正面と地図、Bは建物と外観の一部、Cは位置や用途まで。描画Lv.3は店舗専用の立体モデル、Lv.4はさらに商品・什器・内装を細部まで作った店舗です。入れる範囲は別に記録しています。</p>
<p class="mini">串焼きと弁当は創作。中古ソフト店は過去の外観を参考にしています。最近の街並みの資料があれば再照合できます。</p></div>
</div>
<div class="endbar">${link(gh + 'design/output/retail.md', '区画と散策リンク')} ${link(gh + 'workbench/fronts/README.md', 'Blenderの手順')} ${link(gh + 'design/reviews/v1.5.7.md', '検証結果')} ${action(base, '街へ戻る')}</div>`,
  `${link(gallery, '新旧比較HTML')} はダウンロードしてブラウザで開くと、四つの条件で新旧の見え方を比べられます。`,
)
assert.equal(sections.length, 14)
const content = `<!doctype html><html lang="ja"><meta charset="utf-8"><title>西口の店先を歩く ｜ Wonder of the Ikebukuro　v1.5.7</title><style>${css}</style><body>${sections.join('')}</body></html>`
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 920 } })
  await p.setContent(content)
  const checks = await p.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((im) => im.decode()))
    return Array.from(document.querySelectorAll('section'), (s, i) => {
      const bottom =
        s.querySelector('footer')?.getBoundingClientRect().top || s.getBoundingClientRect().bottom
      const gap =
        bottom -
        Math.max(
          ...Array.from(s.children)
            .filter((o) => o.tagName !== 'FOOTER')
            .map((o) => o.getBoundingClientRect().bottom),
        )
      return [i + 1, +gap.toFixed(1), s.scrollWidth - s.offsetWidth, s.scrollHeight - s.offsetHeight]
    })
  })
  console.log(JSON.stringify(checks))
  assert(checks.every(([i, gap, w, h]) => gap >= (i === 1 ? -0.1 : 14) && w === 0 && h === 0))
  await p.pdf({ path: output, preferCSSPageSize: true, printBackground: true, tagged: true })
} finally {
  await browser.close()
}
