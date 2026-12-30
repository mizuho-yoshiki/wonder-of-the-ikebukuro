// Two sides of the depth exchange. Do not equate these stills with frames of a walk.
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Bounds } from '../../src/bounds.ts'
import { readPose } from '../../src/placeLink.ts'
import assert from 'node:assert/strict'

const [before, after] = process.argv.slice(2)
const plots = [
  [
    'sumitomo',
    '三井住友銀行',
    '丸い角の白い帯と、横に続く窓です。C8側から銀行を向き、横断歩道に沿って近づいたり、少し引き返したりしてみてください。',
    [-43.88, -138.49, 0.55, 0.25, 64],
  ],
  [
    'tower',
    'IT tower TOKYO',
    '空に抜ける高層部と、手前の石張りの低層部です。交差点の向こう側から塔へ向かい、上を向いたまま足を止めてみてください。',
    [-43.85, -183.84, -2.29, 0.36, 64],
  ],
]
const pages = plots.map(([key, title, description, pose], i) => {
  const id = 'pc-' + key + '-day'
  const bounds = new Bounds()
  assert(readPose(pose.join(','), (x, z) => bounds.clear(x, z)))
  const url =
    'https://wonder-of-the-ikebukuro.vercel.app/?' +
    new URLSearchParams({ spot: 'gosaro', here: pose.join(','), season: 'autumn', sky: 'day', at: '12:04' })
  const groups = [before, after].map((path, group) => {
    const sample = JSON.parse(readFileSync(join(path, 'results.json'), 'utf8')).find((r) => r.id === id)
    assert.equal(sample.band, group === 1)
    const pictures = ['far', 'depth'].map((state, j) => {
      const image = execFileSync('convert', [
        join(path, id + '-' + state + '.png'),
        '-strip',
        '-sampling-factor',
        '4:4:4',
        '-quality',
        '94',
        'jpeg:-',
      ]).toString('base64')
      return `<figure><img width="920" height="560" alt="${j ? '立体' : '遠景'}" src="data:image/jpeg;base64,${image}"><figcaption>${j ? '立体に切り替えた直後' : '切り替える直前の遠景'}</figcaption></figure>`
    })
    return `<article><header><h2>${group ? 'v1.6.4　同じ窓と外壁を引き継ぐ' : 'v1.6.3　従来の表示'}</h2><b>${sample.drift[1].toFixed(2)} %</b></header><div>${pictures.join('')}</div></article>`
  })
  return `<section><header class="top"><small>池袋西口　｜　五差路の遠景と近景</small><small>v1.6.4　　 0${i + 1} / 02</small></header>
 <header><h1>${title}</h1><a href="${url.replaceAll('&', '&amp;')}">この位置から歩く　↗</a></header><p>${description}</p>${groups.join('')}
 <footer>秋・昼　PC通常画質　｜　カメラを同じ位置で固定し、遠景と立体の境目だけを比較。右の数値は RGB 各成分の差の絶対値を平均し、255段階の25を超えた画素の割合です。実際の歩行中はこの切り替えの後、約15mかけて近景の素材や反射が見えてきます。歩行の連続フレームや実機の速度を測った数値ではありません。</footer></section>`
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage'],
})
try {
  const p = await browser.newPage({ viewport: { width: 840, height: 922 } })
  await p.setContent(`<!doctype html><html lang="ja"><meta charset="utf-8"><title>五差路で立ち止まる</title><style>
 @page{size:840px 922px;margin:0}
 *{box-sizing:border-box} body{font-family:"Noto Sans CJK JP",sans-serif;margin:0;color:#19383e;font-size:16px;line-height:1.65}section{height:922px;padding:26px 36px;break-before:page;position:relative}
 .top{color:#176a67;border-bottom:2px solid #207874;padding-bottom:7px;letter-spacing:.04em}header,div{display:flex;justify-content:space-between;align-items:center;gap:12px}a{background:#175951;color:white;padding:8px 13px;text-decoration:none;font-size:15px;border-radius:4px}
 h1{font-size:30px;margin:10px 0 5px}p{margin:0 0 6px}article header{padding:5px 0}h2{font-size:17px;margin:0}b{font-size:22px;color:#985032}article:last-of-type b{color:#09695e}
 figure{width:calc(50% - 6px);margin:0}img{width:100%;height:auto;display:block}figcaption{font-size:13px;margin:3px 0 5px}footer{font-size:13px;color:#344955;position:absolute;bottom:23px;left:36px;right:36px;border-top:1px solid #96b4b1;padding-top:11px}
 </style>${pages.join('')}`)
  await p.evaluate(() => document.fonts.ready)
  assert(
    await p
      .locator('section')
      .evaluateAll((nodes) =>
        nodes.every(
          (s) =>
            s.querySelector('footer').getBoundingClientRect().top -
              s.querySelector('article:last-of-type').getBoundingClientRect().bottom >
            6,
        ),
      ),
  )
  await p.pdf({
    path: 'docs/guides/v1.6.4-street.pdf',
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  })
} finally {
  await browser.close()
}
