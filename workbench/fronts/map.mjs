import { readFileSync as read } from 'node:fs'
const city = JSON.parse(read('public/city.json')),
  survey = JSON.parse(read('workbench/fronts/survey.json'))
const data = JSON.parse(read(new URL('./guide.json', import.meta.url)))
const focus = data.map(([id]) => id)
const ink = '#163F41',
  verd = '#1B6963',
  terra = '#B2592F'
const idx = Object.fromEntries(Object.values(survey).map((v) => [v.lot, v.name]))
const pt = ([x, y]) => [(x + 125) * 2.525, (y + 176) * 2.525].map((v) => +v.toFixed(1))
function geometry({ p, id }, fill, stroke) {
  const coords = p.map(pt)
  if (
    coords.every(([x]) => x < 0) ||
    coords.every(([x]) => x > 690) ||
    coords.every(([, y]) => y < 0) ||
    coords.every(([, y]) => y > 674)
  )
    return ''
  return `<polygon points="${coords.map((p) => p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width=".75"/>`
}
function pin(q, i) {
  const { faces } = survey[q]
  const { l, r } = faces[0]
  const p = pt([(l[0] + r[0]) * 0.5, (l[1] + r[1]) * 0.5])
  const t = pt(
    [
      [82, -165],
      [50, -162],
      [28, -142],
      [75, -113],
      [-50, -136],
      [-109, -85],
      [6, -91],
      [105, -6],
      [90, 37],
    ][i],
  )
  const badge = String(i + 1).padStart(2, '0')
  return `<g><path d="M ${p} L ${t}" stroke="#fff" stroke-width="4"/><path d="M ${p} L ${t}" stroke="${ink}" stroke-width="1.7"/><circle cx="${p[0]}" cy="${p[1]}" r="3.4" stroke="#fff" stroke-width="1.7" fill="${ink}"/><circle cx="${t[0]}" cy="${t[1]}" r="15.5" stroke="#fff" stroke-width="2" fill="${ink}"/><text x="${t[0]}" y="${t[1] + 5.5}" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" fill="#fff" font-weight="700">${badge}</text></g>`
}
function label(q, p) {
  const [x, y] = pt(p)
  return `<text x="${x}" y="${y}" text-anchor="middle" fill="${ink}" stroke="#f9f8ee" stroke-width="4.5" font-size="15" font-weight="700" stroke-linejoin="round" paint-order="stroke fill">${q}</text>`
}
export function map() {
  return `<svg viewBox="0 0 690 674" xmlns="http://www.w3.org/2000/svg" font-family="Noto Sans CJK JP" class="map">
 <rect width="690" height="674" fill="#faf9f4"/>
 ${city.roads.map((g) => geometry(g, '#ddede7', '#ddede7')).join('')}
 ${city.buildings
   .map((g) => {
     const key = idx[g.id.slice(5, 13)]
     return geometry(
       g,
       key ? (focus.includes(key) ? terra : '#458b82') : '#e0dfd6',
       key ? '#edece6' : '#d1d2cb',
     )
   })
   .join('')}
 <rect x="${pt([-99, 0])[0]}" y="${pt([0, -146])[1]}" width="${228 * 2.525}" height="${210 * 2.525}" fill="none" stroke="#30605b" stroke-dasharray="6,5" stroke-width="1.4"/>
 ${Object.values(survey)
   .filter((v) => v.lot)
   .flatMap(({ faces }) =>
     faces.map(({ l, r }) => `<path d="M${pt(l)}L${pt(r)}" stroke="#234f50" stroke-width="1.7" />`),
   )
   .join('')}
 <circle cx="${pt([110, -76])[0]}" cy="${pt([110, -76])[1]}" r="5" fill="${ink}"/>
 <circle cx="${pt([0, 0])[0]}" cy="${pt([0, 0])[1]}" r="38" stroke="#76a588" stroke-width="4" fill="#d2e4cf"/>
 ${label('池袋駅 西口', [110, -66])}
 ${label('西口公園', [0, 2])}
 ${label('東京芸術劇場', [-55, 17])}
 ${focus.map(pin).join('')}
 <g fill="${ink}"><rect x="15" y="16" width="39" height="65" fill="#faf9f4" rx="5"/><text x="34" y="36" font-size="15" text-anchor="middle" font-weight="700">N</text><path d="M 34 41 l -9 28 l 9 -6 l 9 6 Z"/>
 <rect x="14" y="615" height="43" width="156" fill="#faf9f4" rx="4"/>
 <path d="M 30 636 v 6 h 63.13 v -6" stroke="${ink}" stroke-width="2" fill="none"/><text x="105" y="645" font-size="15">25 m</text></g></svg>`
}
