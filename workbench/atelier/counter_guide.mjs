// Pair the actual game buffers. Only the documented stills are embedded.
// Keep URLs in sync with the live controls, including the portrait stop IDs.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cafePoints } from '../../src/shops/studyViews.ts'
import { cafeVersions } from '../../src/shops/study.ts'
import { preset, formatMinute } from '../../src/timetable.ts'

const here = fileURLToPath(new URL('.', import.meta.url))
const destination = 'https://wonder-of-the-ikebukuro.vercel.app/'
const edition = '1.6.2'
const printOnly = process.argv.includes('--pdf')
const folder = process.env.OUTPUT || '.dev/cafe-pair'
const guide = process.env.GUIDE || (printOnly ? 'docs/guides/v1.6.2.pdf' : 'design/views/1.6.2.html')
const skies = { day: '昼', dusk: '夕方', night: '夜', rain: '雨' }
const notes = {
  serve:
    '注文から受け取りまで、カウンターに沿って右へ歩いてみてください。レジの先はタップと木箱、その奥に瓶のケースと受け取り口が続きます。',
  nuts: '筒の中身はカシューナッツ、ドライフルーツ、バナナチップス、アーモンド。横から見ると、ラベルの丸みと注ぎ口の下にカップを差し込む余白が分かります。',
  coffee:
    '黒い全自動機の上に二つの豆容器。紙コップを機械の横へ寄せ、抽出口の下には水切り台と白いカップを置きました。',
  cash: '足元の水受け、二口のタップ、横の小箱をたどってみてください。ストローと紙包みを仕切りで分け、手を伸ばす側を空けました。',
  coldcase:
    '瓶は高さも残りの本数も違います。側面へ回ると、ラベルの奥の列、皿の縁、スプーンを支える仕切りまで見えます。',
  pass: '黒い枠に下がる PICK UP が目印です。受け渡し用のトレーを置く幅と、奥でスタッフが行き来する幅を確かめてください。',
  shelves:
    '入口からメニューの上を見上げると、白いフクロウ、時計、立てかけた冊子、つる性の植物が見えます。横に動くと照明の枠との距離が分かります。',
  seats:
    '背のない長いベンチと、窓側の木椅子を青のチェックで揃えました。椅子ごとに引き具合や向きを変えています。',
  books:
    'モニターの下に前後二列の冊子。窓際には手元灯と平積みの地図があり、斜めからは卓上のスタンドと紙の厚みが見えます。',
  hatch:
    '丸い案内マークと SOFT SERVE の下に、引き違いの窓と金属の受け台。コーンの台と機械を左右に寄せ、中央を空けました。',
  lunch:
    '入口の脇に独立した白い額のスタンドを置きました。テラス側から回り込み、支え脚と通れる足元を見比べてください。',
  'cafe-4':
    'ガラス越しに、量り売りの案内と背後の木の棚が重なります。開店中はこの位置から自動ドアを通って注文台まで歩けます。',
  terrace:
    '噴水側から建物の円弧、斜材、パラソルを確認できます。窓の奥と足元の舗装を見ながら入口へ近づいてみてください。',
}
function play(stop, sky, atelier, people = false) {
  const url = new URL(destination)
  url.search = new URLSearchParams({
    spot: stop.spot,
    atelier,
    retail: stop.id,
    sky,
    at: formatMinute(preset[sky]),
    season: 'autumn',
    people: people ? 'on' : 'off',
  })
  return url.href
}
const points = cafePoints.map(({ stop, label }, i) => {
  assert(notes[stop.id])
  const links = Object.fromEntries(
    Object.keys(skies).map((s) => [s, cafeVersions.map((v) => play(stop, s, v))]),
  )
  return { id: stop.id, label, n: String(i + 1).padStart(2, '0'), note: notes[stop.id], links }
})
const times = Object.keys(skies).map((s) => [s, skies[s], formatMinute(preset[s])])
const toImage = (src, type, quality) => {
  const file = execFileSync('convert', [src, '-strip', '-quality', String(quality), type + ':-'], {
    maxBuffer: 5e6,
  })
  return 'data:image/' + type + ';base64,' + file.toString('base64')
}
const source = 'https://toshima-life.com/global-ring-cafe/'
if (printOnly) {
  const { chromium } = await import('playwright')
  const take = (id, mode) =>
    toImage(join(folder, 'pc-normal-autumn-day-' + id + '-' + mode + '.png'), 'jpeg', 91)
  const target = (id) => points.find((pt) => pt.id === id)
  const panels = [
    ['量り売りから注文へ', '注ぎ口と受け皿の間に、カップが収まるかを見てください。', 'nuts', 'coffee'],
    [
      '注文台を横切る',
      '一歩ずつ横へ動くと、手前の木箱と奥の厨房の位置関係が変わります。',
      'cash',
      'coldcase',
    ],
    [
      '受け取り口と飾り棚',
      '受け取り口に立った後、入口に戻って、照明の枠越しに棚を見上げてください。',
      'pass',
      'shelves',
    ],
    [
      '窓辺でひと休み',
      '座面、机の脚、棚に立てた冊子のように、近くで見える部分を作り直しました。',
      'seats',
      'books',
    ],
    [
      '公園側へ回り込む',
      '側面の受け台から正面の店頭メニューへ。円弧に沿って外からも歩けます。',
      'hatch',
      'lunch',
    ],
    [
      '入口から広場まで',
      '店を出たら振り返って、テラスからガラス越しに見える店内を比べてください。',
      'cafe-4',
      'terrace',
    ],
  ]
  assert.deepEqual(
    ['serve', ...panels.flatMap((row) => row.slice(2))],
    points.map((p) => p.id),
  )
  const link = (href, caption) => '<a href="' + href.replaceAll('&', '&amp;') + '">' + caption + '</a>'
  const cover = target('serve')
  const book = {
    hero: take('serve', 'counter'),
    photo: source,
    walk: cafeVersions
      .map((v, i) =>
        link(play(cafePoints[0].stop, 'day', v, true), ['現行版で歩く', '改善版で歩く'][i] + '　↗'),
      )
      .join(''),
    nav: points.map((p) => link(p.links.day[1], p.n + '　' + p.label)).join(''),
    first: cover.note,
    rows: panels.map(([title, sub, a, b], i) => ({
      page: i + 2,
      title,
      sub,
      tables: [a, b].map((id) => {
        const p = target(id)
        return {
          label: p.n + '　' + p.label,
          note: p.note,
          pair: cafeVersions
            .map((v, k) => link(p.links.day[k], '<img alt="' + p.label + '" src="' + take(id, v) + '">'))
            .join(''),
        }
      }),
    })),
  }
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/chromium',
    args: ['--disable-dev-shm-usage'],
  })
  try {
    const page = await browser.newPage()
    const template = readFileSync(join(here, 'counter_print.html'), 'utf8')
    await page.setContent(template.replace('/*BOOK*/', () => JSON.stringify(book)))
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((img) => img.decode()))
    })
    const sheets = await page.evaluate(() =>
      [...document.querySelectorAll('article')].map((el) => {
        const footer = el.querySelector('footer').getBoundingClientRect()
        const content = el.querySelector('footer').previousElementSibling.getBoundingClientRect()
        return [el.offsetHeight, el.scrollHeight, Math.round(footer.top - content.bottom)]
      }),
    )
    assert(
      sheets.length === 1 + panels.length && sheets.every(([a, b, gap]) => a >= b && gap >= 1),
      JSON.stringify(sheets),
    )
    await page.pdf({ path: guide, preferCSSPageSize: true, printBackground: true, tagged: true })
    console.log('saved', guide, sheets.length, 'pages')
  } finally {
    await browser.close()
  }
} else {
  const pictures = {}
  for (const screen of ['pc', 'phone']) {
    const prefix = screen + '-normal-autumn'
    const results = JSON.parse(readFileSync(join(folder, prefix + '.json'), 'utf8')).results
    for (const { id } of points)
      for (const [sky] of times) {
        const key = [screen, sky, id].join('/')
        const rows = results.filter((r) => r.sky === sky && r.id === id)
        assert.deepEqual(
          rows.map((r) => r.mode),
          cafeVersions,
        )
        assert.deepEqual(rows[0].pose, rows[1].pose)
        assert.deepEqual(rows[0].conditions, rows[1].conditions)
        pictures[key] = rows.map((r) => {
          assert(r.clear && r.model && r.context && r.targetDraws > 0)
          return toImage(join(folder, [prefix, sky, id, r.mode].join('-') + '.png'), 'webp', 81)
        })
      }
  }
  const template = readFileSync(join(here, 'counter_compare.html'), 'utf8')
  writeFileSync(
    guide,
    template.replace('/*DATA*/', () => JSON.stringify({ points, pictures, times, edition, source })),
  )
  console.log('saved', guide, Object.keys(pictures).length, 'pairs')
}
