import { streetSheet } from './mobilePrints.ts'
import { localEye, toEye } from './westFinish.ts'
import { paintDirectory } from './plazaDirectory.ts'
import * as T from 'three'
import type { Label } from './shops/signs'
import type { World } from './world'
import type { stairs } from './square.ts'

export const placard = (i: number): Label => [(i % 2) * 1024, Math.floor(i / 2) * 124, 1024, 124]
// Both roadside staircases share these two panels, with a gutter for mipmaps.
function roadsideSign(row: 'rail' | 'hope'): Label {
  const [x, y] = placard(7)
  return [x + (row === 'rail' ? 4 : 516), y + 2, 504, 120]
}
const twoTier = { rail: roadsideSign('rail'), hope: roadsideSign('hope') }
export function stairBoard(destination: (typeof stairs)[number]['destination']) {
  return destination === 'parking' || destination === 'station' ? twoTier : undefined
}
export const plaque = (i: number): Label => [(i % 3) * 294, 500 + Math.floor(i / 3) * 203, 290, 201]
export const panelSign = (i: number): Label => [1030 + i * 250, 508, 240, 440]
export function squareArt() {
  return streetSheet(paintSheet)
}

function paintSheet() {
  const page = document.createElement('canvas')
  page.width = 2048
  page.height = 1024
  const c = page.getContext('2d')!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, page.width, page.height)
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function label(
    text: string,
    x: number,
    y: number,
    size: number,
    width: number,
    color = '#fff',
    weight = 600,
  ) {
    c.fillStyle = color
    c.textAlign = 'center'
    c.font = weight + ' ' + size + 'px sans-serif'
    c.fillText(text, x, y, width)
  }
  const red = '#ab321f',
    navy = '#153144'
  const titles = [
    ['東武ホープセンター', 'TOBU  HOPE  CENTER', red],
    ['池 袋 西 口', '地下駐車場', '#e8e5d9'],
    ['エレベーター', 'ELEVATOR     1F  ⇄  B1', navy],
    ['東武ホープセンター', 'TOBU  HOPE  CENTER', navy],
    ['池袋駅', 'Ikebukuro Sta.', '#edeae1'],
    null, // Keep slot 5 vacant so the other atlas coordinates stay fixed.
    ['西口広場・バスのりば', 'WEST EXIT   /   BUS', navy],
    ['TOBU', 'HOPE CENTER', '#bf5326'],
  ]
  for (const [i, title] of titles.entries()) {
    if (!title) continue
    const [jp, en, bg] = title
    const [x, y] = placard(i)
    rect(x, y, 1024, 124, bg)
    if (i === 1 || i === 4) {
      // Two separate double-line signs in the same atlas. The small exit
      // numbers aren't legible in the supplied views.
      c.save()
      c.translate(x, y)
      c.scale(2, 1)
      const ink = '#202428'
      if (i === 1) {
        c.fillStyle = '#b94736'
        c.beginPath()
        c.arc(70, 62, 40, 0, 2 * Math.PI)
        c.fill()
        label('P', 70, 86, 63, 58)
        label(jp, 267, 53, 42, 287, ink)
        label(en, 267, 104, 44, 292, ink)
        rect(458, 14, 35, 36, '#39725c')
      } else {
        rect(62, 15, 92, 94, ink)
        rect(81, 29, 54, 54, '#f9f8ea')
        rect(86, 38, 44, 20, ink)
        for (const u of [93, 123]) {
          rect(u - 4, 68, 8, 8, ink)
          rect(u - 4, 83, 8, 11, '#f9f8ea')
        }
        rect(84, 91, 48, 3, '#f9f8ea')
        c.textAlign = 'left'
        c.fillStyle = ink
        c.font = 'bold 56px sans-serif'
        c.fillText(jp, 172, 65, 268)
        c.font = 'bold 36px sans-serif'
        c.fillText(en, 172, 105, 309)
      }
      c.restore()
    } else if (i === 7) {
      // August 2020 reference at a different entrance. The six captions are
      // illustrative. No exit number or direction is confirmed for either stair.
      rect(x, y, 512, 124, '#f5f3ec')
      rect(x + 12, y + 61, 488, 2, '#d0cec6')
      const lines = [
        ['JR線', 'JR Lines', 'JR', '#328453'],
        ['東武東上線', 'Tobu Tojo Line', 'TJ', '#23568e'],
        ['西武池袋線', 'Seibu Ikebukuro Line', 'SI', '#176ca2'],
        ['丸ノ内線', 'Marunouchi Line', 'M', '#c53236'],
        ['有楽町線', 'Yurakucho Line', 'Y', '#b39851'],
        ['副都心線', 'Fukutoshin Line', 'F', '#885135'],
      ]
      for (const [j, [name, english, symbol, color]] of lines.entries()) {
        const u = x + 35 + (j % 3) * 162
        const v = y + (j < 3 ? 34 : 90)
        if (j < 3) {
          rect(u - 17, v - 17, 34, 34, color)
          label(symbol, u, v + 7, 21, 31)
        } else {
          c.beginPath()
          c.arc(u, v, 15, 0, Math.PI * 2)
          c.lineWidth = 6
          c.strokeStyle = color
          c.stroke()
          label(symbol, u, v + 6, 19, 20, '#292829')
        }
        label(name, u + 82, v + 1, 21, 119, '#24262a', 700)
        label(english, u + 82, v + 17, 13, 119, '#41464a', 500)
      }
      c.save()
      c.translate(x + 512, y)
      label(jp, 256, 39, 30, 151, '#fff3d5', 500)
      c.font = '54px serif'
      c.fillStyle = '#fff3d5'
      c.textAlign = 'center'
      c.fillText(en, 256, 99, 451)
      c.restore()
    } else if (i === 0) {
      label('TOBU', x + 516, y + 36, 31, 208, '#f6d5af')
      label('Hope Center', x + 512, y + 103, 74, 715, '#fff8e8')
    } else {
      label(jp, x + 512, y + 68, 64, 876)
      label(en, x + 512, y + 106, 30, 859, '#d5e3e1')
    }
  }
  for (let i = 0; i < 6; i++) {
    const [x, y] = plaque(i)
    rect(x, y, 290, 201, '#e4dfd2')
    label(
      ['池袋の緑', 'ふくろう親子', 'モザイカルチャー', '花とみどり', '季節の手入れ', '西口の広場'][
        i
      ],
      x + 145,
      y + 35,
      24,
      243,
      '#3e4337',
    )
    for (let k = 0; k < 8; k++)
      rect(x + 18, y + 56 + k * 12, 105 + ((k * 13 + i * 5) % 28), 4, '#685e51')
    rect(x + 164, y + 55, 110, 96, ['#92a877', '#8d9071', '#96a467'][i % 3])
    for (let j = 0; j < 18; j++) {
      c.beginPath()
      c.arc(x + 175 + ((j * 7) % 90), y + 73 + ((j * j * 31) % 68), 3 + (j % 6), 0, 2 * Math.PI)
      c.fillStyle = ['#3d5b2c', '#efd472', '#b65b3a', '#60763a'][(j + i) % 4]
      c.fill()
    }
    label('T O S H I M A    •    I K E B U K U R O', x + 145, y + 184, 12, 244, '#44362e')
  }
  for (let i = 0; i < 3; i++) {
    const [x, y] = panelSign(i)
    rect(x, y, 240, 440, i < 2 ? '#243234' : '#1a455c')
    if (i < 2) {
      label(i ? 'B1' : '1F', x + 120, y + 167, 108, 182, '#ffe4a2')
      label(i ? '地下街' : '西口広場', x + 120, y + 274, 40, 212)
      label(i ? 'HOPE CENTER' : 'WEST EXIT', x + 120, y + 325, 22, 202)
    } else {
      label('↑ ↓', x + 120, y + 86, 71, 196)
      c.lineWidth = 7
      c.strokeStyle = '#fff'
      c.strokeRect(x + 32, y + 114, 176, 156)
      for (let j = 0; j < 3; j++) {
        const xx = x + 72 + j * 48
        c.beginPath()
        c.arc(xx, y + 153, 13, 0, 2 * Math.PI)
        c.fillStyle = '#fff'
        c.fill()
        rect(xx - 15, y + 172, 30, 44, '#fff')
        for (const s of [-11, 3]) rect(xx + s, y + 213, 9, 34, '#fff')
      }
      label('エレベーター', x + 120, y + 337, 29, 214)
      label('ELEVATOR', x + 120, y + 383, 25, 201)
    }
  }
  paintDirectory(c)
  return page
}
export const brick = 11,
  foliage = 12,
  paving = 13,
  brushed = 14,
  inside = 15,
  petals = 16,
  enamel = 17,
  sandstone = 18
export function squareMaterial(w: World) {
  const mat = new T.MeshBasicMaterial({ vertexColors: true, map: squareArt() })
  const night = { value: 0 },
    season = { value: 0 },
    wet = { value: 0 }
  w.tick(() => {
    night.value = w.illumination
    season.value = ['spring', 'summer', 'autumn', 'winter'].indexOf(w.season)
    wet.value = w.wetness
  })
  mat.onBeforeCompile = (p) => {
    Object.assign(p.uniforms, { night, season, wet })
    p.vertexShader =
      toEye +
      'attribute float surface; varying vec4 place;\n' +
      p.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n place=vec4(position,surface);' + localEye,
      )
    p.fragmentShader =
      toEye +
      'varying vec4 place;uniform float night,season,wet;\n' +
      p.fragmentShader.replace(
        '#include <color_fragment>',
        `
  #include <color_fragment>
  vec3 v=place.xyz;
  float k=place.w;
  vec2 st=vec2(v.x+v.z,v.y);
  float grain=fract(dot(fract(floor(v*162.)*vec3(.129,.523,.372)),vec3(3.128,12.39,54.365)));
  vec3 lights=mix(vec3(1.07,1.05,1.01),vec3(.31,.333,.439),night);
  float shade=.79+.20*smoothstep(-.06,.51,v.y)+.063*grain;
  vec3 footprint=fwidth(v);
  float buried=1.-smoothstep(-1.,.12,v.y);
  if(abs(k-15.)<.1||buried>.0){
      lights=mix(lights,vec3(1.06,1.01,.91),k==15.?1.:buried);
      shade=.84+.13*cos(v.x*3.46)*cos(v.z*3.)+.1*grain;
  }
  if(abs(k-11.)<.1 || abs(k-4.)<.1 || abs(k-7.)<.1){
     vec2 uv=st*(k>10.?vec2(5.2,10.8):vec2(3.,5.));
     uv.x+=.5*mod(floor(uv.y),2.);
     vec2 fw=max(fwidth(uv),vec2(.001));
     vec2 dist=abs(fract(uv)-.5);
     vec2 gap=smoothstep(.46-fw*.4,.46+fw*.45,dist);
     shade*=.87+.128*sin(dot(floor(uv),vec2(114.,6.723)))+.14*grain;
     shade*=1.-.45*max(gap.x,gap.y)*(1.-smoothstep(.22,.8,max(fw.x,fw.y)));
  }
  // Smooth panels with narrow joints below the roof, and rough horizontal
  // stone courses on all four sides of the station planters.
  if(abs(k-17.)<.1 || abs(k-18.)<.1){
     bool stone=k>17.5;
     vec2 cell=stone?st*vec2(1.21,12.):st*vec2(1.67,1.);
     if(stone)cell.x+=.35*floor(cell.y);
     vec2 fw=max(fwidth(cell),vec2(.0005));
     vec2 gap=1.-smoothstep(vec2(0.),vec2(.009,.065)+fw*.65,abs(fract(cell+.5)-.5));
     gap*=1.-smoothstep(vec2(.06),vec2(.42),fw);
     if(stone){
        float layer=sin(dot(floor(cell),vec2(9.17,34.)));
        float stria=sin(287.*v.y+3.*grain)*(.5-.5*smoothstep(.003,.028,fwidth(v.y)));
        shade*=.79+.33*grain+.14*layer+.17*stria-.44*gap.y-.25*gap.x;
     }else{
        shade*=.91+.055*grain+.04*cos(floor(cell.x)*13.89)-.49*gap.x;
        shade*=1.-.22*smoothstep(.62,.765,v.y);
     }
  }
  if(abs(k-13.)<.1){
     vec2 coord=v.xz*2.1;
     vec2 grout=1.-smoothstep(vec2(.0),.013+fwidth(coord),abs(fract(coord)-.5));
     shade*=1.-.28*max(grout.x,grout.y);
  }
  if(abs(k-1.)<.1){
     float rings=(v.z+v.y)*292.+sin(4.*v.x);
     shade*=.94+.13*grain+.11*sin(rings)*(1.-smoothstep(.6,3.,fwidth(rings)));
  }
  if(abs(k-12.)<.1||abs(k-16.)<.1){
    // The conical evergreens and the clipped border stay green through
    // winter. Vary the tips and the light inside a spray independently.
    float close=1.-smoothstep(.009,.063,length(footprint));
    if(k<13.){
       vec2 q=vec2(v.x-.64*v.z, v.y+.41*v.z+.28*v.x)*vec2(23.,34.);
       q+=.32*sin(vec2(1.4,.95)*q.yx + sin(q*.68));
       q.x+=.5*mod(floor(q.y),2.);
       vec2 p=fract(q)-.5;
       float seed=fract(dot(fract(floor(q)*vec2(.387,.627)),vec2(41.6,18.1)));
       vec2 bias=vec2(seed-.5,fract(seed*17.63)-.5);
       p+=bias*.31;
       p.y+=p.x*bias.x*1.74;
       p.x*=1.15+.54*bias.y;
       float blade=1.-smoothstep(.046,.24,dot(p,p)+.15*abs(p.y));
       float tip=blade*(.63+.54*seed-.42*p.y);
       float light=.5+.5*sin(5.8*v.y+2.7*v.z+v.x+sin(v.x*9.));
       shade*=.55+.29*light+.23*grain+close*(tip-.41)*.36;
       shade*=.73+.27*smoothstep(.37,1.16,v.y);
       diffuseColor.rgb*=season<.5?vec3(1.15,1.18,.97):season<1.5?vec3(.67,.94,.85):season<2.5?vec3(.85,.95,.9):vec3(.64,.78,.79);
       diffuseColor.rgb+=vec3(.012,.025,.018)*tip*close;
       shade+=wet*.18*blade*seed*close;
    }else{
       shade*=.9+.17*grain;
       if(season>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.32,.15),.48);
    }
    shade*=1.-wet*.11;
  }
  if(abs(k-14.)<.1||abs(k-2.)<.1){
    // Soft vertical reflections in the doors and directional brushing at arm's length.
    vec3 eye=normalize(toEye);
    float facing=eye.x+.49*eye.z;
    float band=.5+.5*sin(st.x*3.42-v.y*.87+5.4*facing);
    float brush=sin(641.*v.y+sin(st.x*21.))*(1.-smoothstep(.001,.009,footprint.y));
    shade*=.74+.34*band+.064*brush+.049*grain;
    float rim=pow(band,9.);
    diffuseColor.rgb+=vec3(.118,.14,.15)*rim*(.69+.31*wet);
  }
  if(k>11.9&&k<12.1&&v.z>14.){
    vec3 n=fract(floor(v*vec3(87.,113.,108.))*.417);
    shade*=.73+.51*fract(dot(n,vec3(9.84,1.79,3.52)));
    shade*=.85+.23*smoothstep(.61,1.2,v.y);
  }
  if(v.x<0. && v.z>16. && v.y>.6){
     float glow=exp(-abs(v.x+10.1)*2.16-abs(v.y-1.34)*1.34)+exp(-abs(v.x+8.18)*2.24-abs(v.y-.94)*1.8);
     lights+=vec3(3.83,2.62,.95)*night*glow;
     if(k<12.1 && k>11.9){
        vec3 leaf=floor(v*vec3(67.,45.,81.));
        float n=fract(dot(fract(leaf*vec3(.417,.823,.161)),vec3(49.3,43.615,31.741)));
        shade*=.69+1.05*n*n;
     }
  }
  if(v.z>14.)lights+=vec3(1.83,1.26,.494)*night*max(.0,1.-abs(v.y-1.32)*.69)*(.61+.35*cos(v.x*3.38));
  if(v.z<9.7 && v.y<3.2)lights+=night*vec3(.48,.43,.341)*smoothstep(.1,2.3,v.y);
  if(v.x>22.08&&v.x<25.&&v.y<2.41&&v.z>5.52&&v.z<8.59)lights=mix(lights,vec3(1.09,1.03,.92),.69);
  if(abs(k-5.)<.01 || abs(k-3.)<.01){shade=1.;lights=vec3(1.17,1.127,1.09);}
  diffuseColor.rgb*=lights*shade;
  `,
      )
  }
  mat.customProgramCacheKey = () => 'west/square'
  return mat
}
