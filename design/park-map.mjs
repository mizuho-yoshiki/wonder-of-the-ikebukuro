import { parkPosts, parkStands } from '../src/parkAccess.ts'
import { runs } from '../src/traffic/rails.ts'
import { tactile } from '../src/tactile.ts'
import { nearby } from '../src/shots.ts'
import { pedestal } from '../src/sculpture.ts'

// Game axes, drawn at ten units per metre. Keep the eye and the foot
// distinct for a view from the street. This diagram is not a basemap.
export function parkMap() {
  const at = ([x, z]) => [+(370 + x * 10).toFixed(1), +(450 + z * 10).toFixed(1)]
  const path = (line, color, width, extra = '') =>
    '<polyline fill="none" stroke="' +
    color +
    '" stroke-width="' +
    width +
    '" points="' +
    line.map(at).join(' ') +
    '" ' +
    extra +
    '/>'
  const marker = ([x, z], r, color) =>
    '<circle cx="' + x + '" cy="' + z + '" r="' + r + '" fill="' + color + '"/>'
  const cameras = ['parkfold', 'parkchain'].map((slug, i) => {
    const { x, z, yaw, offset: [dx, dz] = [0, 0] } = nearby.find((n) => n.slug === slug).place
    const eye = [x + dx, z + dz]
    const [cx, cy] = at(eye),
      direction = [eye[0] + 14 * Math.sin(yaw), eye[1] - 14 * Math.cos(yaw)]
    return (
      path([eye, direction], '#b34931', 3, 'marker-end="url(#end)"') +
      marker([cx, cy], 13, '#b34931') +
      '<text x="' +
      cx +
      '" y="' +
      (cy + 5) +
      '" fill="white">' +
      (i + 1) +
      '</text>'
    )
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 516" width="740" height="516" role="img" aria-labelledby="t">
  <title id="t">西口公園のゲーム内配置。劇場側の植栽の角とカフェ側の隅切りをつなぐ車止めの列</title>
  <defs><marker id="end" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#b34931"/></marker></defs>
  <rect width="740" height="516" fill="#f5efe2" rx="12"/>
  <g font-family="Noto Sans CJK JP,sans-serif" text-anchor="middle" font-size="15" font-weight="600" fill="#1a3c41">
  <path d="M0 0H740V516H685L677 55L637 0L552 49H0Z" fill="#d4dfe0"/>
  <circle cx="370" cy="450" r="176" stroke="#b9cfc7" stroke-width="22" fill="#e0ebe3"/>
  <circle cx="370" cy="450" r="51" fill="#a3d4db"/>
  <path d="M566 394Q580 455 563 516H624Q638 449 624 383Z" fill="#d0b48a"/>
  <path d="M0 230Q205 271 0 466" fill="#dcd3bf"/>
  ${tactile
    .slice(0, 3)
    .map((line) => path(line, '#cfa347', 4))
    .join('')}
  ${runs
    .filter(([[x, z], , kind]) => kind === 'chain' && x > 30 && x < 32 && z >= -37.3 && z < -6)
    .map(([a, b]) => path([a, b], '#536c87', 5, 'stroke-dasharray="9 4"'))
    .join('')}
  ${path(parkPosts, '#90a79d', 2)}
  ${parkPosts.map((p) => marker(at(p), 3.85, '#163939')).join('')}
  ${parkStands.map(({ x, z, width, yaw }) => '<rect x="-' + width * 4 + '" y="-3.6" width="' + width * 8 + '" height="7.2" rx="2" fill="#ffc332" stroke="#97631e" transform="translate(' + at([x, z]).join(' ') + ') rotate(' + (-yaw * 180) / Math.PI + ')"/>').join('')}
  ${marker(at([pedestal.x, pedestal.z]), 7, '#20262b')}
  <text x="163" y="234">黒いオブジェ</text><text x="52" y="336">芸術劇場</text>
  <text x="370" y="327">GLOBAL RING</text><text x="370" y="455">噴水</text>
  <text x="598" y="458">カフェ</text><text x="146" y="29">バス乗り場</text>
  <text x="490" y="29">池袋駅方面 ↑</text>
  <text x="288" y="187">植栽の角</text><text x="552" y="189">隅切り</text>
  <text x="561" y="303" fill="#1d5364">鎖付きの柵</text><path d="M611 298H678" stroke="#536c87" stroke-width="1.5"/>
  <text x="382" y="91" fill="#836017" font-size="13">点字ブロック</text>
  ${cameras.join('')}
  </g></svg>\n`
}
