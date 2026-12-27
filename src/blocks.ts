import { pharmacyId, drugstoreEdge } from './shops/drugPlan.ts'
import { linearTint } from './vertexData.ts'
import { districtAt, extent, include, type Extent } from './detailStream.ts'
import { elevation } from './pavement.ts'
import { northRow, northTop } from './shops/northRow.ts'
import { annex, annexId } from './shops/annex.ts'
import { esola } from './shops/esola.ts'
import { skyWindows, plazaSkyline } from './shops/southSkyline.ts'
import { southTiers, southUpper, southReturn } from './shops/southReturns.ts'
import { arcadeStairs } from './arcadeStairs.ts'
import { westCanopy, westCorner } from './westCorner.ts'
import { eyewear, glassesCorner, glassesParapet } from './shops/eyewear.ts'
import { shopPlan, streetside } from './shops/neighbours.ts'
import { arcade, entrances } from './west.ts'
import { utilities, useBay } from './shops/service.ts'
import { parcelShop, shopRow } from './shops/row.ts'
import { frontage } from './frontage.ts'
import { nishiike, shopFootprint, walkway, local as gameLocal } from './nishiike.ts'
import { firstNishiike } from './shops/gameFront.ts'
import { trading } from './timetable.ts'
import { addArcade } from './shops/arcade.ts'
import * as T from 'three'
import type { World } from './world'
import { storefronts, tenancy } from './shops/street.ts'

type Pt = [number, number]
type Parcel = { id: string; p: Pt[]; h: number }
type Region = [number, number, number, number]
const greyTile: Region = [870, 1990, 88, 54]
const stone: Region = [1990, 2020, 16, 16]
const lamp: Region = [2020, 2020, 16, 16]
const front = (i: number): Region => [(i % 4) * 512, (i >> 2) * 512, 512, 512]
const shop = (i: number): Region => [(i % 4) * 512, 1024 + (i >> 2) * 256, 512, 256]
const strip = (i: number): Region => [(i % 4) * 512, 1536 + (i >> 2) * 80, 512, 80]
const fin = (i: number): Region => [i * 72, 1696, 72, 352]
const panel = (i: number): Region => [576 + (i % 4) * 368, 1696 + (i >> 2) * 144, 368, 144]
function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

// The two sheets share UVs. At dusk individual rooms, shop signs and
// stairwell lights remain on independently of the sunlight on the walls.
function sheets(mobile: boolean) {
  const next = random(320)
  const ctx = () => {
    const c = document.createElement('canvas')
    c.width = c.height = mobile ? 1536 : 2048
    const g = c.getContext('2d')!
    g.scale(c.width / 2048, c.width / 2048)
    g.fillStyle = '#111822'
    g.fillRect(0, 0, 2048, 2048)
    return g
  }
  const a = ctx(),
    e = ctx()
  e.fillStyle = '#000'
  e.fillRect(0, 0, 2048, 2048)
  function rect(x: number, y: number, w: number, h: number, c: string, glow?: string) {
    a.fillStyle = c
    a.fillRect(x, y, w, h)
    if (glow) {
      e.fillStyle = glow
      e.fillRect(x, y, w, h)
    }
  }
  function letters(
    s: string,
    x: number,
    y: number,
    w: number,
    size: number,
    c: string,
    glow?: string,
    face = 'sans-serif',
  ) {
    for (const g of [a, e]) {
      if (g === e && !glow) continue
      g.font = 'bold ' + size + 'px ' + face
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = g === e ? glow! : c
      g.fillText(s, x, y, w)
    }
  }
  const masonry = [
    '#456072',
    '#96604d',
    '#c6bdb0',
    '#8097a0',
    '#aaaeb4',
    '#e3dfd4',
    '#585a59',
    '#374551',
  ]
  for (let i = 0; i < 8; i++) {
    const [tx, ty] = front(i)
    rect(tx, ty, 512, 512, masonry[i])
    // Brick joints and fine panel seams.
    for (let j = 0; j < 512; j += i === 1 ? 5 : 32) {
      rect(tx, ty + j, 512, 1, 'rgba(17,24,32,.25)')
      for (let k = (j % 2) * 6; k < 512; k += i === 1 ? 13 : 32)
        rect(tx + k, ty + j, 1, i === 1 ? 5 : 32, 'rgba(17,24,32,.2)')
    }
    const columns = [5, 4, 4, 5, 5, 4, 4, 6][i]
    const sash = 512 / columns
    for (let floor = 0; floor < 4; floor++) {
      const y = ty + floor * 128
      const height = [90, 66, 75, 91, 62, 87, 68, 98][i]
      const pad = [1, 18, 14, 2, 2, 7, 4, 2][i]
      for (let n = 0; n < columns; n++) {
        const w = sash - 2 * pad,
          x = tx + n * sash + pad,
          t = y + 14
        const lit = next() < (i === 5 ? 0.24 : 0.46)
        const m = lit ? (next() < 0.63 ? '#d8ba82' : '#c8d5ce') : '#15191e'
        const grad = a.createLinearGradient(0, t, 0, t + height)
        grad.addColorStop(0, i === 7 ? '#243039' : '#36434a')
        grad.addColorStop(0.46, next() < 0.5 ? '#6d879c' : '#728b97')
        grad.addColorStop(1, next() < 0.5 ? '#323942' : '#565d63')
        rect(x, t, w, height, '#23252b')
        rect(x + 3, t + 2, w - 6, height - 6, '#242f34', m)
        a.fillStyle = grad
        a.fillRect(x + 3, t + 2, w - 6, height - 6)
        if (next() > 0.5) rect(x + 4, t + 4, w - 8, height - 8, 'rgba(12,30,48,.23)')
        // Venetian blinds, morning reflections, desks and fluorescent tubes.
        if (next() < 0.47) {
          const h = height * (0.23 + next() * 0.66)
          rect(x + 3, t + 2, w - 6, h, 'rgba(218,214,189,.53)', 'rgba(24,31,43,.3)')
          for (let r = 0; r < h; r += 4)
            rect(x + 3, t + 2 + r, w - 6, 1.4, 'rgba(14,23,23,.44)', 'rgba(0,0,0,.13)')
        } else {
          rect(x + w * 0.24, t + 11, w * 0.52, 2.1, '#92a8ad', lit ? '#fffdeb' : '#303b3f')
          for (let j = 0; j < 4; j++) {
            const sh = next() ** 2 * height * 0.3 + 1
            rect(
              x + 4 + next() * (w - 25),
              t + height - 4 - sh,
              8 + next() * 10,
              sh,
              'rgba(19,25,38,.41)',
              'rgba(9,17,34,.71)',
            )
          }
        }
        for (const r of [0, 0.5, 1]) {
          rect(x + r * (w - 3), t, 3, height, '#333940', '#131b21')
          rect(x + r * (w - 3), t, 1, height, '#abb7bb', '#1b2328')
        }
        if (i % 2 === 0) rect(x, t + height * 0.75, w, 2, '#262d35', '#20222b')
        rect(x, t, w, 6, 'rgba(7,14,21,.48)', 'rgba(0,0,0,.6)')
        rect(x, t + height, w, 2, '#adb4af')
        if (i === 5) {
          rect(x, y + 72, w, 38, 'rgba(36,39,39,.55)', '#201917')
          for (let b = 0; b < w; b += 6) rect(x + b, y + 72, 1.8, 37, '#666665', '#0c1015')
          rect(x, y + 71, w, 4, '#898b88', '#191a1b')
        }
      }
      rect(tx, y, 512, 4, 'rgba(0,0,0,.33)')
      rect(tx, y + 118, 512, 1.8, 'rgba(0,0,0,.23)')
      rect(tx, y + 113, 512, 2, 'rgba(255,255,255,.32)')
    }
  }
  const products = [
    '#f4cd84',
    '#7a94ac',
    '#cf6448',
    '#d8cebf',
    '#636157',
    '#bea744',
    '#535551',
    '#6d3a3a',
  ]
  for (let i = 0; i < 8; i++) {
    const [x, y] = shop(i)
    rect(x, y, 512, 256, '#333237', '#131113')
    for (let k = 0; k < 6; k++) {
      const q = x + 7 + k * 84
      rect(q, y + 8, 79, 239, i % 2 ? '#917e65' : '#6b7376', i % 2 ? '#f0ba77' : '#b4a888')
      rect(q + 5, y + 23, 68, 5, '#eae5c6', '#fffecb')
      rect(q + 15, y + 48, 45, 3, '#c5b299', '#ffe9be')
      rect(q, y + 68, 79, 3, '#322a21', '#2c291d')
      if (k === 2 || k === 3) {
        rect(q + 5, y + 71, 68, 171, '#49535d', '#574632')
        rect(q + (k === 2 ? 64 : 11), y + 138, 5, 44, '#dbd0b0', '#d9bf90')
        rect(q + 12, y + 103, 52, 11, '#cad0cb', '#725e4f')
      } else {
        for (let row = 0; row < 4; row++) {
          const u = y + 102 + row * 37
          rect(q + 4, u, 71, 5, '#483b31', '#492d1e')
          for (let b = 0; b < 7; b++) {
            const h = 8 + next() * 22
            const c = products[Math.floor(next() * products.length)]
            rect(q + 5 + 10 * b, u - h, 9, h, c, c)
          }
        }
      }
      // Less prominent frontages use the existing two atlases. Keep their
      // goods, colour temperature and posters consistent with their business.
      if (i === 3) {
        rect(q, y + 9, 79, 16, '#e9fff9', '#dcffff')
        rect(q, y + 28, 79, 8, '#008697', '#00baa9')
        rect(q, y + 38, 79, 5, '#ffc147', '#ffbf49')
        rect(q, y + 137, 79, 7, '#1b7783', '#448878')
      }
      if (i === 4 || i === 5) {
        const ramen = i === 5
        if (k === 2 || k === 3) {
          for (let l = 0; l < 2; l++) {
            const idx = (k - 2) * 2 + l
            const bg = ramen ? '#ffe5ab' : '#212744',
              fg = ramen ? '#45170d' : '#ffefbc'
            rect(q + l * 40, y + 67, 38, 62, bg, bg)
            letters(
              (ramen ? 'らーめん' : '炭火酒場')[idx],
              q + 19 + l * 40,
              y + 98,
              32,
              29,
              fg,
              fg,
              'serif',
            )
          }
          rect(q, y + 163, 79, 80, '#47221b', '#31201a')
        } else {
          rect(q, y + 69, 79, 176, '#9d5d35', '#d48147')
          for (let j = 0; j < 3; j++) {
            const dx = q + 4 + j * 25
            rect(dx, y + 74, 20, 50, '#f4c287', '#ffc182')
            const food = (ramen ? ['醤油', '味玉', '餃子'] : ['地酒', '串焼', '煮込'])[j]
            for (let n = 0; n < 2; n++)
              letters(food[n], dx + 10, y + 86 + 20 * n, 18, 16, '#452118', '#512216', 'serif')
          }
          rect(q, y + 131, 79, 7, '#edb16d', '#ffbd79')
          rect(q, y + 138, 79, 104, '#39211a', '#432317')
          rect(q + 11, y + 154, 52, 12, '#962b19', '#a7361d')
          rect(q + 31, y + 166, 10, 25, '#231c1b', '#281813')
          rect(q, y + 184, 79, 61, '#492820', '#522818')
          for (let j = 0; j < 8; j++) rect(q + j * 10, y + 185, 4, 60, '#22130f', '#261510')
          if (k === 0 || k === 5) {
            rect(q + 27, y + 9, 21, 118, '#301d14', '#1f140b')
            rect(q + 17, y + 38, 42, 78, '#dc4318', '#fe5520')
            for (let n = 0; n < 2; n++)
              letters(
                (ramen ? '中華' : '酒場')[n],
                q + 38,
                y + 62 + n * 31,
                31,
                27,
                '#200f09',
                '#301a14',
                'serif',
              )
          }
        }
      }
      rect(q, y + 8, 79, 239, 'rgba(22,38,53,.19)', 'rgba(25,20,12,.31)')
      rect(q, y + 8, 2, 239, '#a6a8a7')
      rect(q + 15, y + 8, 11, 239, 'rgba(163,187,203,.15)')
      if (i !== 4 && i !== 5 && (i + k) % 3 === 0) rect(q + 8, y + 63, 62, 61, '#ece2c9', '#c8c1a5')
      if (i !== 4 && i !== 5 && (i + k) % 3 === 0)
        letters(
          ['珈琲', '新刊', 'くすり', '24H', '', '', '眼鏡', '花束'][i],
          q + 39,
          y + 92,
          51,
          18,
          '#592c22',
          '#502622',
        )
    }
  }
  const colors = [
    '#26342c',
    '#213248',
    '#2b816f',
    '#066770',
    '#4b2e1d',
    '#962818',
    '#37628a',
    '#255148',
  ]
  for (let i = 0; i < 8; i++) {
    const [x, y] = strip(i),
      [vx, vy] = fin(i),
      [ax, ay] = panel(i)
    rect(x, y, 512, 80, colors[i], colors[i])
    rect(x, y + 70, 512, 3, '#cbb381', '#9f7953')
    letters(
      streetNames[i],
      x + 256,
      y + 38,
      440,
      40,
      '#f9eed3',
      '#fff4cf',
      i % 3 ? 'sans-serif' : 'serif',
    )
    const s = [
      '眼鏡ライフ',
      'カラオケ',
      '珈琲店',
      'コンビニ',
      '大衆酒場',
      'らーめん',
      'サウンド',
      '駅前薬局',
    ][i]
    const bg = [
      '#ffcf40',
      '#be3042',
      '#47372d',
      '#f3e9d8',
      '#2c6a85',
      '#f5e4c8',
      '#15456e',
      '#378675',
    ][i]
    const fg = [0, 3, 5].includes(i) ? '#201b24' : '#f5eeda'
    rect(vx, vy, 72, 352, bg, bg)
    rect(vx + 4, vy + 4, 64, 3, fg, fg)
    for (let j = 0; j < s.length; j++)
      letters(s[j], vx + 36, vy + 174 + (j - (s.length - 1) / 2) * 57, 59, 48, fg, fg, 'serif')
    rect(vx + 4, vy + 341, 64, 3, fg, fg)
    const ad = [
      '音楽スタジオ',
      '西口書房',
      'RE : CYCLE',
      '西池袋クリニック',
      '和の台所',
      '24h  FITNESS',
      'いけぶくろ学舎',
      'TOKYO  WEST',
    ]
    const text = [3, 5].includes(i) ? '#39323a' : '#fff7dc'
    rect(
      ax,
      ay,
      368,
      144,
      ['#c3343d', '#354362', '#232526', '#fdf8ef', '#a33621', '#f5b534', '#2b757b', '#384057'][i],
    )
    e.drawImage(
      a.canvas,
      (ax * a.canvas.width) / 2048,
      (ay * a.canvas.width) / 2048,
      (368 * a.canvas.width) / 2048,
      (144 * a.canvas.width) / 2048,
      ax,
      ay,
      368,
      144,
    )
    letters(ad[i], ax + 184, ay + 57, 313, 54, text, text)
    letters(
      [
        'SOUND & LIVE',
        'BOOKS AND MUSIC',
        'NISHI IKEBUKURO',
        '土曜・日曜も診療',
        '４Ｆ　ご予約受付中',
        '3F   OPEN',
        '受付 ８階',
        'THEATRE AVE.',
      ][i],
      ax + 184,
      ay + 114,
      327,
      24,
      text,
      text,
    )
  }
  for (let j = 0; j < 5; j++) {
    rect(604, 1990 + j * 10, 222, 10, '#a6a6a4')
    rect(604, 1990 + j * 10, 222, 2, '#656567')
    rect(604, 1993 + j * 10, 222, 1, '#d1cec7')
  }
  rect(...greyTile, '#bfc1c1')
  for (let y = 1992; y < 2043; y += 3) rect(870, y, 88, 0.66, '#858b8d')
  for (let x = 872; x < 957; x += 4) rect(x, 1990, 0.64, 54, '#909495')
  skyWindows(rect)
  rect(1632, 1990, 316, 54, '#c5cccd')
  letters('Esola', 1790, 2017, 280, 49, '#1e242e', '#e7e3d8')
  rect(...stone, '#ffffff')
  rect(...lamp, '#fff8d1', '#ffe8a9')
  const texture = (g: CanvasRenderingContext2D) => {
    const t = new T.CanvasTexture(g.canvas)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    return t
  }
  return [texture(a), texture(e)]
}

// Each wall is generated in metres along its original surveyed line. Keeping
// the storefront and the upper storeys on that line avoids projection gaps.
class Walls {
  pos: number[] = []
  uv: number[] = []
  cols: number[] = []
  indices: number[] = []
  private tint = new T.Color()
  private vertex(p: Pt, y: number, u: number, v: number, tint: number, shade = 1) {
    this.pos.push(p[0], y, p[1])
    this.uv.push(u / 2048, 1 - v / 2048)
    const c = this.tint.setHex(tint)
    this.cols.push(c.r * shade, c.g * shade, c.b * shade)
  }
  wall(a: Pt, b: Pt, lo: number, hi: number, region: Region = stone, tint = 0xffffff, shadow = 1) {
    const [x, y, w, h] = region,
      n = this.pos.length / 3
    const sx = Math.min(2, w * 0.1),
      sy = Math.min(2, h * 0.1)
    this.vertex(a, lo, x + sx, y + h - sy, tint, shadow)
    this.vertex(b, lo, x + w - sx, y + h - sy, tint, shadow)
    this.vertex(b, hi, x + w - sx, y + sy, tint)
    this.vertex(a, hi, x + sx, y + sy, tint)
    this.indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  cap(p: Pt[], y: number, tint: number, down = false) {
    const n = this.pos.length / 3
    for (const v of p) this.vertex(v, y, 1998, 2028, tint)
    if (p.length === 4) {
      this.indices.push(
        ...(down ? [n + 2, n + 1, n, n + 3, n + 2, n] : [n, n + 1, n + 2, n, n + 2, n + 3]),
      )
      return
    }
    for (const [a, b, c] of T.ShapeUtils.triangulateShape(
      p.map(([x, z]) => new T.Vector2(x, z)),
      [],
    ))
      this.indices.push(n + c, n + b, n + a)
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('color', linearTint(this.cols))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    return g
  }
  mesh(m: T.Material, near: boolean) {
    const mesh = new T.Mesh(this.geometry(), m)
    mesh.castShadow = mesh.receiveShadow = near
    mesh.name = near ? '西池袋・公園の周囲' : '西池袋・遠景'
    return mesh
  }
}
// The front of every mullion and horizontal string course remains in the
// base mesh. Only the narrow side returns disappear from distant views.
// Deep projections, shop signs and parapets are always modelled in full.
type Return = { p: Pt; q: Pt; r: Pt; s: Pt; lo: number; hi: number; c: number }
function returns(w: Walls, { p, q, r, s, lo, hi, c }: Return) {
  w.wall(q, r, lo, hi, stone, c, 0.67)
  w.wall(s, p, lo, hi, stone, c, 0.67)
  w.cap([p, q, r, s], hi, c)
  w.cap([p, q, r, s], lo, 0x57545a, true)
}
class Reveals {
  private parts = new Map<string, { bounds: Extent; list: Return[] }>()
  add(part: Return) {
    const { p, q } = part
    const key = districtAt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
    let cell = this.parts.get(key)
    if (!cell) this.parts.set(key, (cell = { bounds: extent(...p), list: [] }))
    include(cell.bounds, ...p)
    include(cell.bounds, ...q)
    cell.list.push(part)
  }
  mount(world: World, material: T.Material) {
    for (const [key, { bounds, list }] of this.parts) {
      const mesh = new T.Mesh(undefined, material)
      mesh.name = 'Facade returns/' + key
      mesh.receiveShadow = true
      world.scene.add(mesh)
      // Store cut points, not a guessed number of triangles per strip.
      // Window and cornice returns must disappear as complete units.
      const ends = new Uint32Array(list.length + 1)
      world.detail.register(key, bounds, world.mobile ? 55 : 70, {
        mesh,
        build: () => {
          const walls = new Walls()
          for (let i = 0; i < list.length; i++) {
            returns(walls, list[i])
            ends[i + 1] = walls.indices.length
          }
          return walls.geometry()
        },
        range: (d, radius, g) => {
          const fraction = 1 - T.MathUtils.smoothstep(d, 0.74 * radius, radius)
          const count = Math.ceil(fraction * list.length)
          mesh.visible = count > 0
          g.setDrawRange(0, ends[count])
        },
      })
    }
  }
}
function edge(w: Walls, a: Pt, b: Pt, reveals?: Reveals) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz)
  const tx = dx / len,
    tz = dz / len
  const at = (u: number, d: number = 0): Pt => [a[0] + u * tx - d * tz, a[1] + u * tz + d * tx]
  function block(
    u: number,
    lo: number,
    width: number,
    h: number,
    d: number,
    depth: number,
    c: number,
    region = stone,
  ) {
    const p = at(u, d + depth),
      q = at(u + width, d + depth),
      r = at(u + width, d),
      s = at(u, d)
    w.wall(p, q, lo, lo + h, region, c)
    const part = { p, q, r, s, lo, hi: lo + h, c }
    if (reveals && depth <= 0.15) reveals.add(part)
    else returns(w, part)
    return { p, q, r, s }
  }
  return { len, at, block }
}

// Theatre east lane, looking south (December 2019). The return is a
// service entrance. Keep the curved park frontage on the other edges.
function theatreLane(w: Walls, a: Pt, b: Pt, top: number) {
  const { len, at, block } = edge(w, a, b)
  const bay = len / 5
  const facing = 0xe1d2c3
  const teal = 0x445861
  const start = 4.84
  w.wall(a, b, -0.31, start, stone, facing, 0.72)
  // Recessed doors, narrow pull handles and the darker delivery bay.
  for (let j = 0; j < 5; j++) {
    const x = j * bay
    const bottom = elevation(...at(x + bay / 2))
    const width = j === 4 ? 1.47 : 2.92
    const lo = x + (bay - width) * 0.5
    const half = width / 2
    const seal = 0x58514b
    block(lo, -0.28, width, 2.99 + bottom, 0, 0.012, seal)
    if (j === 2) {
      block(lo + 0.03, -0.27, width - 0.06, 2.92 + bottom, 0.012, 0.01, 0x232831)
      block(lo + 0.08, 0.76, 1.08, 0.45, 0.022, 0.014, 0x254359)
    }
    for (let k = 0; k < 2; k++) {
      if (j === 2 && k === 0) continue
      const u = lo + half * k
      block(u + 0.018, bottom + 0.016, half - 0.036, 2.65, 0.015, 0.032, 0xc3b5a4)
      block(u + (k ? 0.12 : half - 0.16), bottom + 0.86, 0.038, 0.4, 0.047, 0.055, seal)
    }
    for (const [x0, x1] of [
      [x, lo],
      [lo + width, x + bay],
    ]) {
      block(x0, -0.29, x1 - x0, 2.99 + bottom, 0, 0.136, facing)
      block(x0, -0.3, x1 - x0, 0.39 + bottom, 0.136, 0.01, 0x716a64)
    }
    block(x, bottom + 2.7, bay, 2.14 - bottom, 0, 0.136, facing)
    block(x, 2.97, 0.014, 1.86, 0.136, 0.01, 0xaaa09b)
    if (j < 4) {
      block(x + 0.14, 1.06 + bottom, 0.43, 0.67, 0.137, 0.016, 0xdce1da)
      for (let i = 0; i < 3; i++)
        block(
          x + 0.16,
          1.14 + bottom + i * 0.239,
          0.39,
          0.072,
          0.153,
          0.008,
          i === 1 ? 0x708691 : 0x487f6f,
        )
      block(x + 0.18, 2.52 + bottom, 0.32, 0.11, 0.136, 0.113, 0x63635e)
      block(x + 0.193, 2.49 + bottom, 0.293, 0.06, 0.136, 0.124, 0xe7e6df, lamp)
    }
  }
  for (const y of [3.41, 3.98, 4.62]) block(0, y, len, 0.023, 0.136, 0.019, 0xa79f96)
  block(0, 3.44, len, 0.097, 0.136, 0.062, 0xe6d7c0)
  block(0, 4.81, len, 0.093, 0.055, 0.114, 0xb9aea4)
  // Reuse lit glass from the district atlas. Only the first two rows
  // need deep sills and separate jambs from the street.
  const rise = (top - start) / 9
  for (let row = 0; row < 9; row++) {
    const y = start + row * rise
    for (let j = 0; j < 5; j++) {
      const edgeX = j * bay
      w.wall(at(edgeX), at(edgeX + bay), y, y + rise, greyTile, 0xffffff, 0.91)
      const x = edgeX + 0.54
      const sill = y + 0.27
      const uv: Region = [1047 + (j % 4) * 128, 17 + (row % 4) * 128, 80, 67]
      if (row < 2) {
        block(x - 0.055, sill - 0.092, 1.37, 2.25, 0, 0.048, teal)
        block(x - 0.083, sill - 0.11, 1.425, 0.091, 0, 0.139, 0x696f70)
        block(x + 0.61, sill, 0.047, 2.09, 0.048, 0.042, teal)
      }
      w.wall(at(x, 0.055), at(x + 1.26, 0.055), sill, sill + 2.07, uv)
    }
  }
}

function shelter(world: World, m: Walls, p: Pt[], h: number, id: string) {
  // Open sides. Only the posts obstruct walking or the camera.
  m.cap(p, h, 0x696966)
  m.cap(p, h - 0.18, 0x9c9e9d, true)
  let longest = 0
  for (let j = 0; j < p.length; j++) {
    const a = p[j],
      b = p[(j + 1) % p.length]
    m.wall(a, b, h - 0.18, h, stone, 0x686969)
    const { len, at, block } = edge(m, a, b)
    if (len > 4) m.wall(at(0.24, 0.012), at(len - 0.24, 0.012), h - 0.14, h - 0.06, lamp)
    if (len > longest) longest = len
  }
  const j = p.findIndex((a, j) => Math.abs(edge(m, a, p[(j + 1) % p.length]).len - longest) < 0.01)
  const { len, at, block } = edge(m, p[j], p[(j + 1) % p.length])
  for (const u of [0.4, len * 0.5, len - 0.4]) {
    const pt = at(u, -0.87)
    world.disc(...pt, 0.12)
    const { s, r } = block(u - 0.075, 0, 0.15, h - 0.17, -0.95, 0.16, 0x605e57)
    m.wall(r, s, 0, h - 0.17, stone, 0x605e57)
  }
  if (id !== '902e01a2') block(0.29, 1.85, 1.5, 0.5, -0.86, 0.09, 0xeff6f5, strip(3))
}

export const streetNames = [
  '喫茶　銀の椅子',
  'BOOKS   MOKU',
  '西  池  袋  薬  局',
  'コンビニ　WEST 24',
  '炭 火 酒 場　よりみち',
  'らーめん　小 町',
  '南口眼鏡店',
  'フラワーショップ　風',
] as const

// Optional geometry audit for npm run survey. No second set of street
// coordinates or mock plan for the old flat windows.
export type FrontageAudit = {
  model: (lot: string, group: T.Object3D) => void
  bay: (lot: string, index: number, left: Pt, right: Pt, style: number, level: number) => void
}
const rib = 0xb7bab8,
  edgeColor = 0x544f4e
const trim = [0x364047, 0x995d44, 0xd2c9bb, 0x9a9da2, 0xaaaeb4, 0xeee9d5, 0x676664, 0x373e44]
function building(
  world: World,
  out: Walls,
  item: Parcel,
  id: string,
  near: boolean,
  addStore: ReturnType<typeof storefronts>,
  facesRoad: ReturnType<typeof frontage>,
  units: Map<string, Walls>,
  extra: ReturnType<typeof addArcade>,
  row: ReturnType<typeof shopRow>,
  equipment: ReturnType<typeof utilities>,
  stats: { shops: number; utility: number; models: number },
  local: ReturnType<typeof streetside>,
  camera: T.Camera,
  reveals?: Reveals,
  audit?: FrontageAudit,
) {
  const h = northTop(id, item.h)
  const p = T.ShapeUtils.isClockWise(item.p.map(([x, z]) => new T.Vector2(x, z)))
    ? item.p
    : item.p.slice().reverse()
  if (p.length < 3) return
  if (id === '713c2da5') return arcadeStairs(world)
  if (id === 'a267374d') return westCanopy(world, p, h)
  if (h < 3.6 && near && p.every(([, z]) => z < -30)) return shelter(world, out, p, h, id)
  const games = id === nishiike
  if (id === annexId) return annex(world, out, p, h)
  if (id !== '33ee260d') world.polygon(games ? shopFootprint(p) : p)
  const plazaEdges = id === 'fb241b42' ? plazaSkyline(out, p, h) : undefined
  const seed = parseInt(id, 16) || 1
  if (games) firstNishiike(world)
  if (id === glassesCorner) stats.models++
  const rng = random(seed)
  const brick = id === '451041c9'
  const style = brick ? 1 : games || id === glassesCorner ? 7 : seed % 8
  const cornice = trim[style]
  const floors = Math.max(1, Math.round(h / 3.45))
  const base = near && h > 6 ? 3.82 : 0
  const tiers = base ? southTiers(id, p, h) : undefined
  if (tiers) southUpper(id, tiers, base, out, (a, b) => edge(out, a, b))
  else out.cap(p, h, 0x77797e)
  // Both PLATEAU volumes share one frontage. No random ground-floor
  // tenants, condensers or upper hoardings on the real shop windows.
  if (tiers && esola(world, id, p, base, out)) return
  const floorHeight = (h - base) / Math.max(1, floors - 1)
  const upper = floors - (base ? 1 : 0)
  // Only one public address per building. Reserve *all* returns of a modelled
  // shop for walls and utilities, including those that face another road.
  let primary = -1,
    best = 0
  if (base)
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length]
      const { len, at } = edge(out, a, b)
      if (len < 3.1) continue
      const bays = Math.max(1, Math.round(len / 6.9)),
        width = len / bays
      let score = 0
      for (let j = 0; j < bays; j++) {
        if (
          tenancy(id, a, b, j) >= 0 ||
          parcelShop(id, a[0], j) >= 0 ||
          shopPlan(id, a[0], j) >= 0 ||
          (id === '294e5da5' && a[0] === 81.86)
        ) {
          best = Infinity
          primary = -1
          break
        }
        if (facesRoad(at(j * width), at((j + 1) * width))) score += width
      }
      if (score > best) {
        best = score
        primary = i
      }
      if (best === Infinity) break
    }
  const tint = new T.Color(0.73 + rng() * 0.25, 0.77 + rng() * 0.23, 0.8 + rng() * 0.2).getHex()
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length]
    // The folded shop frontage supplies both its own walls and stock room.
    if (id === pharmacyId && drugstoreEdge(a, b)) continue
    if (id === glassesCorner && a[1] < -60 && b[1] < -55) {
      eyewear(world, a, b, h)
      continue
    }
    if (games && Math.abs(gameLocal(...a)[1]) < 0.06 && Math.abs(gameLocal(...b)[1]) < 0.06)
      continue
    const { len, at, block } = edge(out, a, b)
    if (len < 0.015) continue
    const north = base ? northRow(world, camera, id, a, b, h) : undefined
    if (north === 'shop' || north === 'office') {
      if (north === 'shop') stats.models++
      else stats.utility++
      continue
    }
    const corner = westCorner(world, id, a, b, h, base)
    const [x, z] = at(len / 2)
    const facing = (b[1] - a[1]) * x - (b[0] - a[0]) * z > 0
    const focal =
      near &&
      ((Math.hypot(x, z) < 103 && (facing || (x > 46 && z > -25 && z < 9))) ||
        (z < -90 && facing && x > -44 && z > -151))
    const curve = brick && z < 40
    const localStyle = curve && x < -15.7 ? 0 : style
    const windowArea = front(localStyle)
    let showSign = false
    if (base > 0) {
      if (len > 2.5 || curve) {
        const bays = Math.max(1, Math.round(len / 6.9))
        const w = len / bays
        const start = curve ? 4 : Math.floor(rng() * 8)
        if (brick && a[0] === -32.12 && b[0] === -40.67) {
          theatreLane(out, a, b, h)
          stats.utility += bays
          continue
        }
        for (let j = 0; j < bays; j++) {
          const n = (start + j) % 8,
            u = w * j
          const store = tenancy(id, a, b, j)
          if (store >= 0) {
            showSign = true
            stats.models++
            addStore(store, at(u), at(u + w))
            continue
          }
          const l = at(u),
            r = at(u + w)
          const market = parcelShop(id, a[0], j)
          if (market >= 0) {
            row(market, l, r)
            stats.models++
            showSign = true
            continue
          }
          const trial = id === '294e5da5' && a[0] === 81.86 && b[0] === 62.49
          const shopIndex = shopPlan(id, a[0], j)
          if (shopIndex >= 0) {
            local(shopIndex, l, r)
            stats.models++
            continue
          }
          const side = i !== primary || id === glassesCorner
          const service = trial
            ? undefined
            : (useBay(id, a[0], j) ??
              (side || w < 4.5
                ? (['wall', 'plant', 'wall', 'bins'][n % 4] as 'wall' | 'plant' | 'bins')
                : undefined))
          const street = facesRoad(l, r)
          const detailed = tiers && southReturn(id, i, j, edge(out, l, r))
          if (street && service) {
            stats.utility++
            out.wall(
              l,
              r,
              -0.27,
              base + 0.01,
              stone,
              [0x96938a, 0x95867a, 0x827e7a, 0xaaa9a6][n % 4],
              0.84,
            )
            if (focal && !detailed) {
              block(u, 0.012, w, 0.183, 0, 0.047, 0x534f4e)
              block(u, 0.18, 0.093, 3.61, 0.01, 0.09, 0x69675e)
              block(u, 3.32, w, 0.113, 0, 0.165, 0x716f68)
              for (let k = 1; k < Math.ceil(w / 1.1); k++)
                block(u + (k * w) / Math.ceil(w / 1.1), 0.18, 0.012, 3.15, 0, 0.016, 0x665f57)
            }
            equipment.add(service, l, r)
            continue
          }
          if (!street) {
            stats.utility++
            if (corner || detailed) continue // Recessed entrance on the bus-street return.
            out.wall(l, r, -0.08, base + 0.01, stone, cornice, 0.74)
            if (focal && w > 2.8) {
              // Service doors, rainwater leaders, recessed louvres.
              const left = u + w * 0.15
              block(left, 0, 1.04, 2.31, 0, 0.045, 0x42464b)
              block(left + 0.051, 0.035, 0.938, 2.21, 0.04, 0.028, 0x6c7272)
              block(left + 0.81, 0.951, 0.11, 0.036, 0.069, 0.047, 0xbbbab0)
              block(u + w * 0.87, 0.04, 0.09, 3.73, 0, 0.093, 0x626267)
              if (w > 4.1) {
                block(u + w * 0.59, 1.84, 0.79, 0.57, 0, 0.056, 0x343638)
                for (let k = 0; k < 7; k++)
                  block(u + w * 0.59, 1.86 + k * 0.075, 0.79, 0.032, 0.052, 0.046, 0x8d9193)
              }
            }
            continue
          }
          showSign = true
          const key = ['records', 'books', 'shop', 'mart', 'izakaya', 'ramen', 'shop', 'flowers'][n]
          if (trial) {
            extra(j, l, r)
            stats.models++
            continue
          }
          audit?.bay(id, j, l, r, n, 0)
          stats.shops++
          function surface(name: string) {
            if (!units.has(name)) units.set(name, new Walls())
            return units.get(name)!
          }
          const open = surface('open/' + key)
          const project = edge(open, a, b).block
          if (key !== 'mart') {
            const shut = surface('off/' + key)
            for (let k = 0; k < 6; k++)
              shut.wall(l, r, -0.08 + k * 0.5, 0.424 + k * 0.5, [604, 1990, 222, 50], cornice, 0.85)
            const rail = edge(shut, a, b).block
            rail(u, 2.92, w, 0.91, 0, 0.21, cornice)
            for (let k = 0; k <= 2; k++)
              rail(u + (w - 0.09) * k * 0.5, 0, 0.09, 2.95, 0, 0.087, 0x575855)
            rail(u, 2.9, w, 0.124, 0.01, 0.39, edgeColor)
          }
          const visible = Math.min(1, w / 5.6)
          const [sx, sy, sw, sh] = shop(n)
          open.wall(at(u), at(u + w), -0.08, 3.11, [sx, sy, sw * visible, sh], 0xffffff, 0.75)
          open.wall(at(u), at(u + w), 3.1, base + 0.01, stone, cornice)
          if (focal && w > 3.1) {
            // Projecting sign, metal piers, kickplate and the shadow of the canopy.
            project(u, 2.92, w, 0.78, 0, 0.19, 0xffffff, strip(n))
            project(u, 3.71, w, 0.095, 0, 0.49, edgeColor)
            project(u + 0.09, 3.64, w - 0.18, 0.055, 0.4, 0.065, 0xfffcee, lamp)
            project(u, 0.04, 0.17, 2.89, 0, 0.16, edgeColor)
            project(u + w - 0.17, 0.04, 0.17, 2.89, 0, 0.16, edgeColor)
            project(u, 0, w, 0.135, 0, 0.125, 0x5f5953)
            for (let k = 1; k < 6; k++)
              project(u + (k * w) / 6 - 0.019, 0.14, 0.038, 2.8, 0, 0.055, 0x393f43)
            for (const k of [-1, 1])
              project(u + w * 0.5 + k * 0.1, 0.92, 0.022, 0.56, 0.05, 0.045, 0xc8c5b8)
          }
        }
      } else out.wall(a, b, -0.08, base, stone, cornice, 0.45)
    }
    if (corner || tiers || north === 'upper' || plazaEdges?.has(a)) continue
    if (len < 1.35 && !curve) {
      out.wall(a, b, base || -0.08, h, stone, cornice, 0.68)
      if (focal && len > 0.6) block(0.12, 1, 0.09, h - 1, 0.02, 0.09, 0x67686b)
      continue
    }
    const bays = Math.max(1, Math.round(len / (near ? 14 : 19)))
    // The modelled ground floor wraps the two parcel edges at the
    // station's south corner. Crop only the base of the lowest texture
    // strip, keeping the windows above and the collision outline fixed.
    const department = id === 'fb241b42' &&
      ((b[0] === 97.77 && b[1] === -66.12) || (a[0] === 97.77 && a[1] === -66.12))
    const bw = len / bays
    const steps = near ? 4 : 6
    const spanX = Math.max(0.2, Math.min(1, Math.round(bw / 3.6) / 4))
    for (let j = 0; j < bays; j++) {
      const u = bw * j,
        l = at(u),
        r = at(u + bw)
      for (let floor = 0; floor < upper; floor += steps) {
        const count = Math.min(steps, upper - floor)
        const uv: Region = [...windowArea]
        uv[2] *= spanX
        uv[3] *= count / steps
        const bottom = base + ((h - base) * floor) / upper
        const top = base + ((h - base) * (floor + count)) / upper
        const lo = floor ? bottom : base || -0.08
        const bottomEdge = department && !floor ? 3.58 : lo
        if (bottomEdge > lo) uv[3] *= (top - bottomEdge) / (top - lo)
        out.wall(l, r, bottomEdge, top, uv, tint, floor ? 0.95 : 0.66)
      }
    }
    if (!focal) continue
    // Projected edges break up the silhouette. Near the park, carry the
    // horizontal seams continuously around the curved parade of shops.
    block(0, h - 0.27, len, 0.28, 0, 0.18, cornice)
    const stripBlock = edge(out, a, b, reveals).block
    if (upper > 1)
      for (let j = 1; j < upper; j++) {
        const y = base + ((h - base) * j) / upper
        if (y > 12 && j % 2 === 1 && !curve) continue
        stripBlock(0, y - 0.12, len, 0.17, 0, localStyle === 5 ? 0.82 : 0.12, cornice)
      }
    if (len > 3.1) {
      const n = Math.max(1, Math.round(len / 4.3))
      for (let j = 0; j <= n; j++) {
        const u = 0.08 + ((len - 0.16) * j) / n
        stripBlock(u - 0.07, base, 0.14, h - base, 0, 0.14, style === 1 ? 0x935139 : rib)
      }
    }
    if (games || i !== primary || !showSign || curve || len < 4.8 || upper < 2) continue
    if (rng() < 0.76) {
      const w = Math.min(9, len * 0.73)
      const y = h - 3.8
      block(
        (len - w) * 0.5,
        y,
        w,
        Math.min(3.2, w * 0.41),
        0,
        0.27,
        0xffffff,
        panel(Math.floor(rng() * 8)),
      )
    }
    if (len > 6) {
      const ht = Math.min(11, h - 6)
      const n = Math.floor(rng() * 8)
      block(0.35, 4.15, Math.min(1.64, ht * 0.22), ht, 0, 0.27, 0xffffff, fin(n))
      const step = Math.min(1.65, floorHeight * 0.62)
      for (let j = 0; j < Math.min(6, Math.floor((h - 4.6) / step)); j++) {
        const { p, q, r, s } = block(
          len - 0.48,
          4.45 + j * step,
          0.21,
          step - 0.075,
          0,
          1.27,
          0x46494b,
        )
        out.wall(q, r, 4.45 + j * step, 4.45 + (j + 1) * step - 0.075, panel((n + j + 1) % 8))
        out.wall(s, p, 4.45 + j * step, 4.45 + (j + 1) * step - 0.075, panel((n + j + 1) % 8))
      }
    }
  }
  if (brick) {
    // A row of backlit advertisements beyond the open-air stage. All
    // lettering is fictional, including the paired vertical shop signs.
    const corner = edge(out, [-7.6, 36.4], [-17, 35.6])
    for (let n = 0; n < 2; n++) {
      const u = n * 3.15 + 1.48
      corner.block(u, 9.2, 1.94, 16.1, 0.68, 0.22, 0x443939)
      corner.block(u + 0.09, 9.35, 1.76, 15.8, 0.9, 0.14, 0xffffff, fin(n ? 3 : 0))
      for (let i = 1; i < 5; i++)
        corner.block(u, 9.15 + 3.21 * i, 1.94, 0.115, 0.92, 0.105, 0x332d2b)
    }
    const curve = [
      [-17, 35.55],
      [-20, 36.54],
      [-23, 37.55],
      [-26, 37.9],
      [-29, 37.97],
      [-32, 37.91],
    ] as Pt[]
    for (let i = 0; i < curve.length - 1; i++) {
      const { len, block } = edge(out, curve[i], curve[i + 1])
      block(0, 21.7, len, 4.8, 0.01, 0.1, 0x302d30)
      block(0.02, 16.5, len - 0.04, 4.44, 0.01, 0.1, 0x37373b)
      for (let k = 0; k < 2; k++) {
        const uv = panel(k === 0 ? 0 : 2)
        uv[2] /= curve.length - 1
        uv[0] += uv[2] * i
        block(0, 22.09 - 5.3 * k, len, 4.01, 0.1, 0.15, 0xffffff, uv)
      }
    }
    for (let j = 0; j < 8; j++)
      corner.block(j * 1.17, 4.5, 1.15, 1.24, 0, 0.46, 0xffffff, panel((2 + j) % 8))
    // Rooftop tower and a line of mechanical plant.
    const roof = edge(out, [-12, 44], [-26, 45])
    roof.block(0, h - 0.2, 10.4, 4.6, -5, 5, 0x80848c)
    for (let j = 0; j < 3; j++)
      roof.block(10.9 + j * 1.13, h - 0.2, 1.07, 1.33, -1.4, 1.4, 0xa29f98)
  }
}

// LOD2 separates the roof, service towers and the covered road crossing.
function roofElements(out: Walls, id: string, p: Pt[]) {
  const solid = (points: Pt[], bottom: number, top: number, tint: number) => {
    const verts = T.ShapeUtils.isClockWise(points.map(([x, z]) => new T.Vector2(x, z)))
      ? points
      : points.slice().reverse()
    for (const [j, a] of verts.entries())
      out.wall(a, verts[(j + 1) % verts.length], bottom, top, stone, tint, 0.64)
    out.cap(verts, top, 0x96959a)
    if (id === walkway) out.cap(verts, bottom, 0x595e69, true)
  }
  if (id === walkway) {
    solid(p, 9.24, 9.93, 0xb6bac1)
    solid(p, 9.93, 17.89, 0x667589)
    for (const [a, b] of [
      [p[0], p[1]],
      [p[3], p[4]],
    ]) {
      const { block, len } = edge(out, a, b)
      for (let f = 0; f < 2; f++) {
        const y = 9.92 + f * 4
        block(0, y, len, 3.84, 0.01, 0.08, 0xffffff, front(7))
        block(0, y, len, 0.43, 0.03, 0.21, 0xb5b7b8)
      }
      for (let j = 0; j <= 12; j++)
        block((j * (len - 0.11)) / 12, 9.83, 0.11, 8.11, 0.06, 0.164, 0xb7bcc2)
    }
    solid(p, 17.85, 18.26, 0xd5d7d9)
    return
  }
  if (id === glassesCorner) {
    solid(
      [
        [44.66, -53.12],
        [44.66, -50.8],
        [50.85, -50.8],
        [50.85, -53.12],
      ],
      31.86,
      36.73,
      0x91969b,
    )
    solid(
      [
        [46, -53],
        [46, -51],
        [48, -51],
        [48, -53],
      ],
      36.71,
      38.41,
      0xb4b8b8,
    )
    return
  }
  solid(
    [
      [58.13, -41.05],
      [58.13, -32.76],
      [71.37, -32.76],
      [71.37, -41.05],
    ],
    31.23,
    49.31,
    0x999b9b,
  )
  solid(
    [
      [66.4, -41],
      [66.4, -38.8],
      [68.6, -38.8],
      [68.6, -41],
    ],
    49.28,
    49.63,
    0x98989b,
  )
  solid(
    [
      [73.32, -53.89],
      [70.47, -53.85],
      [70.64, -43.81],
      [72.61, -43.84],
      [72.63, -42.71],
      [73.51, -42.73],
    ],
    31.21,
    42.82,
    0x929798,
  )
  solid(
    [
      [54.01, -60.39],
      [54.01, -58.3],
      [56.18, -58.3],
      [56.18, -60.39],
    ],
    31.21,
    39.37,
    0x96979a,
  )
  for (const [x, z, width, top] of [
    [58.13, -41.05, 13.24, 49.31],
    [70.47, -53.85, 2.85, 42.82],
    [54.01, -60.39, 2.17, 39.37],
  ]) {
    const { block } = edge(out, [x + width, z], [x, z])
    for (let h = 31.9; h < top; h += 1.91) block(0, h, width, 0.07, 0.015, 0.08, 0x717881)
    for (let i = 0; i < width - 0.2; i += 1.1)
      block(i, 31.17, 0.044, top - 31.17, 0, 0.12, 0x777e86)
    block(-0.055, top - 0.18, width + 0.11, 0.16, 0, 0.15, 0xeeeeef)
  }
}
export function blocks(
  w: World,
  city: { buildings: Parcel[]; roads: { p: Pt[] }[] },
  camera: T.Camera,
  audit?: FrontageAudit,
) {
  const addStore = storefronts(w, camera),
    row = shopRow(w, camera),
    local = streetside(w, camera),
    equipment = utilities(w)
  const units = new Map<string, Walls>(),
    facesRoad = frontage(city),
    extra = addArcade(w, camera)
  const stats = { shops: 0, utility: 0, models: 0 }
  w.scene.userData.frontage = stats
  const [map, emissiveMap] = sheets(w.mobile)
  const material = new T.MeshPhongMaterial({
    map,
    emissiveMap,
    emissive: 0xffffff,
    emissiveIntensity: 0.07,
    vertexColors: true,
    specular: 0x151a1d,
    shininess: 14,
  })
  const offices = { value: 1 }
  material.onBeforeCompile = (s) => {
    s.uniforms.offices = offices
    // The top half of this atlas contains upper-storey windows. Signage
    // and street-level tenants have separate hours and never share this mask.
    s.fragmentShader =
      'uniform float offices;\n' +
      s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
       if (vEmissiveMapUv.y>.5) {
         vec2 bay=floor(vEmissiveMapUv*vec2(16.,16.));
         float late=fract(dot(bay,vec2(.618,.418)));
         totalEmissiveRadiance*=.06+.94*smoothstep(late-.12,late+.12,offices);
       }`,
      )
  }
  w.tick(() => {
    offices.value = w.offices
    material.emissiveIntensity = 0.07 + (0.59 + 0.06 * w.wetness) * w.illumination
    material.shininess = 14 + 17 * w.wetness
  })
  const reveals = w.detail ? new Reveals() : undefined
  const near = new Map<string, Walls>(),
    far = new Walls()
  // Retain these shells at all distances. Smaller spatial batches let the
  // camera cull whole rows behind it without ever hiding part of a parcel.
  function street(p: Pt[]) {
    const [x, z] = p[0]
    const key = districtAt(x / 3, z / 3)
    let row = near.get(key)
    if (!row) near.set(key, (row = new Walls()))
    return row
  }
  for (const parcel of city.buildings) {
    const id = parcel.id.slice(5, 13)
    // Model the theatre and its canopies together. A parcel extrusion would
    // turn the empty space under the western drop-off roof into a solid wall.
    if (
      ['c99df6f4', '98b7ddab', 'b81b6dfb', '9de1668d', '77aafc1c', 'b3a249ef', '95f29087'].includes(
        id,
      )
    )
      continue
    if (entrances.has(id)) continue
    if (id === walkway || id === nishiike || id === glassesCorner)
      roofElements(street(parcel.p), id, parcel.p)
    if (id === walkway) continue
    const terminal = id === 'fb241b42'
    const detailed =
      !terminal &&
      parcel.p.some(
        ([x, z]) => x * x + z * z < 109 ** 2 || (z < -63 && z > -159 && x < 108 && x > -105),
      )
    const first = w.scene.children.length
    building(
      w,
      detailed ? street(parcel.p) : far,
      terminal
        ? { ...parcel, h: 28.55, p: arcade(parcel.p) }
        : id === nishiike || id === glassesCorner
          ? { ...parcel, h: id === nishiike ? 31.25 : glassesParapet }
          : parcel,
      id,
      detailed,
      addStore,
      facesRoad,
      units,
      extra,
      row,
      equipment,
      stats,
      local,
      camera,
      reveals,
      audit,
    )
    if (audit) {
      for (let i = first; i < w.scene.children.length; ++i) {
        const obj = w.scene.children[i]
        if (obj.name.startsWith('shop/')) audit.model(id, obj)
      }
    }
  }
  equipment.finish()
  w.scene.userData.services = equipment.counts
  for (const [key, unit] of units) {
    const [type, tenant] = key.split('/')
    const layer = unit.mesh(material, false)
    layer.name = 'front/' + key
    layer.receiveShadow = true
    w.scene.add(layer)
    const mat = material.clone()
    layer.material = mat
    // Slide the roller face behind the fixed sign band of the distant bays.
    const height = { value: 0 }
    mat.onBeforeCompile = (s) => {
      s.uniforms.travel = height
      s.vertexShader =
        'uniform float travel; varying float localY;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n transformed.y+=travel;localY=transformed.y;',
        )
      s.fragmentShader =
        'uniform float travel; varying float localY;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n if(travel>0. && localY>3.82) discard;',
        )
    }
    w.tick(() => {
      const closed = w.business?.shutter(tenant) ?? Number(!trading(tenant, w.minute))
      const glow = w.business?.light(tenant) ?? 1 - closed
      height.value = type === 'off' ? 3.93 * (1 - closed) : 0
      mat.emissiveIntensity = material.emissiveIntensity * glow
      mat.shininess = material.shininess
      mat.color.setScalar(type === 'off' ? 1 : 0.32 + 0.68 * glow)
      layer.visible = type === 'off' ? closed > 0 : closed < 1
    })
  }
  for (const row of near.values()) if (row.indices.length) w.scene.add(row.mesh(material, true))
  w.scene.add(far.mesh(material, false))
  reveals?.mount(w, material)
}
