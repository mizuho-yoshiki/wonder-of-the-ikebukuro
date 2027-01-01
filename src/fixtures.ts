import { streetSheet } from './mobilePrints.ts'
import * as T from 'three'
import { akariMark } from './shops/diningArt.ts'
import { Batch, streetLens } from './shops/mesh.ts'
import type { Label } from './shops/signs'
import type { World } from './world'
import type { Point } from './bounds'

export const plaque = (id: number): Label =>
  id === 21 ? [512, 480, 444, 96] : [(id % 4) * 512, Math.floor(id / 4) * 96, 512, 96]
export const bill = (id: number): Label => [id * 246, 628, 246, 378]
export const lantern = (id: number): Label => [1050 + id * 124, 496, 124, 123]
const boards = [
  ['東京芸術劇場', 'TOKYO METROPOLITAN THEATRE'],
  ['総合案内　 i', 'INFORMATION'],
  ['↑ コンサートホール', '5F    CONCERT HALL'],
  ['公園側　｜　出口', 'EXIT    WEST GATE PARK'],
  ['チケット売場', 'BOX OFFICE  /  1F'],
  ['↓ 地下通路　B1F', 'SUBWAY  /  THEATRES'],
  ['芸術劇場 郵便局', 'POST OFFICE'],
  ['喫茶　アトリエ', 'CAFÉ  ATELIER'],
  ['たち呑み　千鳥', '西 池 袋　　炭 火 焼 鳥'],
  ['珈 琲　栞', 'COFFEE   &   RECORDS'],
  ['らーめん   灯', '中 華 そ ば　〇　つ け 麺'],
  ['西口公園前', 'IKEBUKURO  WEST  PARK'],
  ['池 袋 駅 西 口', 'IKEBUKURO  STATION'],
  ['西 口　０１　池袋駅', 'NISHI   01    IKEBUKURO'],
  ['入口　乗 車 口', 'ENTRANCE'],
  ['都内循環', 'CITY   LOOP'],
  ['新 刊　書 籍', 'THEATRE   BOOKS'],
  ['← 1F　 アトリウム', 'ATRIUM  /  1F'],
  ['営業中　OPEN', 'いらっしゃいませ'],
  ['ご案内　BUS STOP', 'の り ば　　１'],
  ['出口　降 車 口', 'EXIT'],
  ['↑ 2F　プレイハウス', 'PLAYHOUSE   /   2F'],
]
const paper = new WeakMap<World, T.CanvasTexture>()
export function printed(world: World) {
  const stored = paper.get(world)
  if (stored) return stored
  const tex = streetSheet(paintSheet)
  paper.set(world, tex)
  return tex
}

function paintSheet() {
  const sheet = document.createElement('canvas')
  sheet.width = 2048
  sheet.height = 1024
  const c = sheet.getContext('2d')!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 2048, 1024)
  function text(
    t: string,
    x: number,
    y: number,
    size: number,
    color: string,
    width: number,
    serif = false,
  ) {
    c.font = '700 ' + size + 'px ' + (serif ? '"Noto Serif CJK JP",serif' : '"Noto Sans CJK JP",sans-serif')
    c.fillStyle = color
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(t, x, y, width)
  }
  function area(rect: Label, bg: string) {
    const [x, y, w, h] = rect
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
  }
  boards.forEach(([jp, en], i) => {
    const bg = [
      '#372b28',
      '#303537',
      '#57493b',
      '#245044',
      '#702c2d',
      '#1c414d',
      '#b52e17',
      '#233e38',
      '#811b0f',
      '#1e3734',
      '#f4d89e',
      '#275576',
      '#196d51',
      '#151f28',
      '#28593a',
      '#1b2938',
      '#3f2723',
      '#483d3c',
      '#ba291a',
      '#1d614e',
      '#9d382d',
      '#303436',
    ][i]
    const ink = i === 10 ? '#202124' : i === 13 ? '#ffc454' : '#fff2dc'
    area(plaque(i), bg)
    c.scale(plaque(i)[2] / 512, 96 / 122)
    if (i === 10) {
      c.fillStyle = '#27364a'
      c.fillRect(0, 0, 512, 6)
      c.fillRect(0, 116, 512, 6)
      c.fillStyle = '#b8452e'
      c.beginPath()
      c.arc(349, 41, 27, 0, Math.PI * 2)
      c.fill()
      akariMark(c, 349, 41, 45, '#fff2d7')
      for (const [j, ch] of [...'らーめん'].entries())
        text(ch, 123 + 51 * j, 43 - j, 48, ink, 55, true)
      text('中 華 そ ば   ・   つ け 麺', 185, 91, 18, ink, 193, true)
      c.restore()
      return
    }
    c.lineWidth = 2
    c.strokeStyle = ink
    c.strokeRect(8, 8, 496, 106)
    text(jp, 256, 47, i === 8 ? 59 : 54, ink, 463, [7, 8, 9, 10, 16].includes(i))
    text(en, 256, 91, 20, ink, 476)
    if (i === 13) {
      c.fillStyle = '#0e181b66'
      for (let n = 0; n < 128; n++) c.fillRect(n * 4, 0, 1, 122)
    }
    c.restore()
  })
  for (let i = 0; i < 8; i++) {
    const dark = ['#112f4a', '#b43124', '#443962', '#166655', '#171f26', '#b86434', '#30555b', '#7a2943'][i]
    const pale = ['#f4d697', '#ffedd5', '#e7b6d0', '#eeeecf', '#b0d4de', '#ffedc6', '#ebd8a2', '#fadcb3'][i]
    area(bill(i), dark)
    c.save()
    c.translate(102, 168)
    c.rotate(-0.63 + i * 0.47)
    for (let j = 0; j < 16; j++) {
      c.beginPath()
      c.ellipse(0, 0, 22 + j * 6, 96 + j * 3, j * 0.089, 0, 6.29)
      c.lineWidth = 2 + j * 0.094
      c.strokeStyle = pale
      c.stroke()
    }
    c.restore()
    c.fillStyle = dark
    c.fillRect(0, 270, 246, 108)
    text(
      ['水の組曲', '夏の舞台', '月の音', '響きの森', '夜想曲', '炭火串焼', '本日の珈琲', '煮干しそば'][i],
      123,
      297,
      38,
      pale,
      226,
      true,
    )
    text(
      [
        'ORCHESTRA',
        'THEATRE',
        'PIANO RECITAL',
        'ENSEMBLE',
        'NOCTURNE',
        '二本　380円',
        '一杯　550円',
        '醤油　950円',
      ][i],
      123,
      338,
      21,
      pale,
      217,
    )
    text(i < 5 ? 'GEIGEKI   /   SEASON' : '西 池 袋', 123, 22, 16, pale, 200)
    c.restore()
  }
  for (let i = 0; i < 6; i++) {
    area(lantern(i), i === 1 ? '#f1e2b0' : '#da3915')
    c.scale(1, 123 / 222)
    const t = ['焼鳥', '地酒', '千鳥', '生麦酒', '中華', '珈琲'][i]
    ;[...t].forEach((k, j) =>
      text(
        k,
        62,
        ((j + 0.5) * 220) / t.length,
        t.length === 2 ? 78 : 55,
        i === 1 ? '#211d15' : '#fff5de',
        109,
        true,
      ),
    )
    c.restore()
  }
  c.fillStyle = '#fff'
  c.fillRect(968, 512, 48, 48)
  return sheet
}
// Atlas-backed fixtures share by texture. Unprinted street furniture has
// no UV dependency and can share one vertex-colour material per world.
// The same printed atlas is also used by fixtures in the park. Keep
// the two shader variants separate, independent of district load order.
const indoorSet = new WeakMap<T.Texture | World, T.MeshBasicMaterial>()
const outdoorSet = new WeakMap<T.Texture | World, T.MeshBasicMaterial>()
export function finish(
  w: World,
  b: Batch,
  name: string,
  at: Point = [0, 0],
  yaw = 0,
  y = 0,
  tex: T.Texture | null = printed(w),
) {
  const outdoor = name.startsWith('Service wall/')
  const set = outdoor ? outdoorSet : indoorSet
  let m = set.get(tex ?? w)
  if (!m) {
    m = new T.MeshBasicMaterial({ map: tex, vertexColors: true })
    const night = { value: 0 }
    w.tick(() => (night.value = w.illumination))
    m.customProgramCacheKey = () => (outdoor ? 'service-exterior' : 'west-gate')
    m.onBeforeCompile = (shader) => {
      shader.uniforms.night = night
      shader.vertexShader =
        'attribute float surface;varying vec4 part;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\npart=vec4(position,surface);',
        )
      shader.fragmentShader =
        'uniform float night;varying vec4 part;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
 #include <color_fragment>
 vec3 p=part.xyz;
 float interior=${outdoor ? '0.' : 'step(0.,p.z)*step(0.,p.x)*step(8.,p.x+p.z)'};
 float soft=0.89+.11*cos(p.y*2.39)+.125*pow(.5+.5*cos(p.x*1.59+p.z*.31),3.);
 float foot=.5+.5*smoothstep(.0,.54,p.y);
 vec3 ambient=mix(vec3(1.08,1.07,1.1),vec3(.37,.32,.325),night);
 vec3 illum=mix(ambient,vec3(1.3,1.12,.91)*(1.-night*.24),interior);
 if(abs(part.w-1.)<.2) soft*=.92+.06*cos(p.y*153.+sin(p.x*8.)*3.+p.z*4.)+.043*sin(43.*p.y+p.x*4.);
 if(abs(part.w-2.)<.2)soft*=1.08+.14*sin(p.y*11.+p.z);
 if(abs(part.w-4.)<.2)soft*=1.-.22*step(.966,fract(p.y*4.));
 if(abs(part.w-5.)<.2||abs(part.w-3.)<.2)illum=vec3(1.2,1.12,1.)/(foot*soft);
 // Unlit opal glass still catches the sky. Turn the street lamps on at dusk.
 if(abs(part.w-${streetLens}.)<.2)illum=mix(
    vec3(.56,.614,.729)*soft,vec3(.979,1.02,.999),smoothstep(.147,.51,night))/(foot*soft);
 diffuseColor.rgb*=illum*soft*foot;`,
        )
    }
    set.set(tex ?? w, m)
  }
  const obj = b.mesh(m)
  obj.name = name
  obj.position.set(at[0], y, at[1])
  obj.rotation.y = yaw
  w.scene.add(obj)
  return obj
}
