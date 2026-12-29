import * as T from 'three'
import type { Batch } from './shops/mesh.ts'
import type { Label } from './shops/signs.ts'

// Original lettering. The sign layouts differ between the ironwork of
// Echika and the separate lift at C9. No photography is used as a texture.
const decals: Record<string, Label> = {
  C6: [1828, 4, 192, 192],
  C7: [1828, 204, 192, 192],
  C8: [1828, 404, 192, 192],
  '2a': [1828, 604, 192, 192],
}
export function exitDecal(code: string) {
  return decals[code]
}
export const districts: Label = [1828, 806, 214, 213]
export const boarding: Label = [0, 0, 1728, 320]
export const elevator: Label = [0, 338, 1160, 260]
export const avenueTile: Label = [1200, 337, 620, 620]
export const nameboard: Label = [0, 626, 1160, 255]
export const liftNotice: Label = [641, 907, 355, 105]
export const callPanel: Label = [1008, 903, 145, 108]
export const stepLamp: Label = [0, 909, 620, 110]
export function unprinted(b: Batch) {
  // Neutral texel in this atlas for the plates' metal backing.
  for (let i = 0; i < b.surface.length; i++)
    if (b.surface[i] === 0) {
      b.uv[2 * i] = 1778 / 2048
      b.uv[2 * i + 1] = 1 - 160 / 1024
    }
}
export function junctionArt() {
  const sheet = document.createElement('canvas')
  sheet.width = 2048
  sheet.height = 1024
  const c = sheet.getContext('2d')!
  const ink = '#262521',
    opal = '#fffbee'
  function fill(x: number, y: number, w: number, h: number, tone: string) {
    c.fillStyle = tone
    c.fillRect(x, y, w, h)
  }
  const text = (
    label: string,
    x: number,
    y: number,
    size: number,
    width: number,
    colour = ink,
    face = 'sans-serif',
    weight = 700,
  ) => {
    c.fillStyle = colour
    c.font = `${weight} ${size}px ${face}`
    c.textAlign = 'center'
    c.fillText(label, x, y, width)
  }
  function frame(x: number, y: number, w: number, h: number, colour: string, line: number) {
    c.strokeStyle = colour
    c.lineWidth = line
    c.strokeRect(x, y, w, h)
  }
  function metro(x: number, y: number, scale: number) {
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    fill(0, 0, 194, 156, '#079bc1')
    c.strokeStyle = opal
    c.lineWidth = 13
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(46, 110)
    c.bezierCurveTo(7, 21, 96, 17, 117, 118)
    c.moveTo(77, 118)
    c.bezierCurveTo(98, 17, 187, 21, 148, 110)
    c.stroke()
    fill(194, 0, 194, 156, '#1e3449')
    text('東京メトロ', 291, 80, 33, 166, opal)
    text('Tokyo Metro', 291, 114, 23, 157, opal)
    c.restore()
  }
  for (const [id, [x, y]] of Object.entries(decals)) {
    c.beginPath()
    c.fillStyle = '#2058a3'
    c.arc(x + 96, y + 96, 93, 0, Math.PI * 2)
    c.fill()
    text(id, x + 96, y + 124, 84, 153, '#f7fbff')
  }
  fill(...boarding, opal)
  metro(64, 82, 1)
  text('池 袋 駅', 797, 166, 113, 484)
  text('Ikebukuro Sta.', 797, 238, 58, 474, ink, 'sans-serif', 500)
  text('Echika', 1393, 193, 144, 445, '#292729', 'Georgia, serif', 500)
  text('エチカ 池袋', 1393, 247, 42, 398)
  fill(...elevator, '#f6f6f1')
  metro(25, 385, 1)
  text('池袋駅', 572, 470, 74, 223)
  text('Ikebukuro Sta.', 572, 521, 35, 235, ink, 'sans-serif', 500)
  text('C9', 813, 508, 130, 230)
  fill(974, 383, 151, 167, '#316799')
  // Framed lift pictogram, distinct from a line number.
  text('↑↓', 1049, 447, 55, 105, 'white')
  frame(1001, 452, 95, 77, '#f8fafc', 4)
  for (let j = 0; j < 3; j++) {
    const x = 1020 + j * 29
    c.beginPath()
    c.fillStyle = 'white'
    c.arc(x, 467, 6, 0, Math.PI * 2)
    c.fill()
    fill(x - 7, 478, 14, 23, '#fff')
    for (const i of [-5, 5]) fill(x + i - 3, 500, 6, 19, '#fff')
  }
  fill(...callPanel, '#f5fbf5')
  frame(1012, 907, 136, 100, '#2d836b', 6)
  text('↑↓', 1081, 960, 48, 101, '#237355')
  text('エレベーター', 1081, 995, 18, 114, '#237355')
  fill(...liftNotice, '#ebeae3')
  text('エレベーター', 819, 951, 32, 281)
  text('池袋駅・地下通路', 819, 989, 26, 281)
  fill(...avenueTile, '#766950')
  frame(1225, 362, 570, 570, '#d2bea0', 17)
  frame(1254, 391, 512, 512, '#a28f74', 6)
  c.save()
  c.translate(1510, 647)
  c.rotate(-Math.PI / 4)
  text('16', 0, -58, 136, 227, '#e2cdad', 'Georgia,serif')
  text('みずき通り', 0, 57, 99, 506, '#ecd8b9', 'serif')
  text('MIZUKI-DORI AVE.', 0, 121, 45, 407, '#dec9a9')
  c.restore()
  fill(...nameboard, '#f6f8f7')
  frame(11, 637, 1138, 233, '#244788', 11)
  text('池袋西口五差路', 580, 768, 126, 1050, '#245193')
  text('Ikebukuro-nishiguchi Gosaro', 580, 839, 52, 1050, '#245193')
  fill(...stepLamp, opal)
  text('池袋駅　　Ikebukuro Sta.', 310, 987, 53, 578)
  fill(1737, 5, 80, 310, 'white')
  // Public wayfinding behind 2a, on the theatre side of the junction.
  c.save()
  c.translate(districts[0], districts[1])
  fill(0, 0, 214, 213, '#2a221d')
  fill(0, 0, 214, 84, '#f3f0dd')
  fill(0, 41, 214, 2, '#736959')
  fill(0, 84, 214, 13, '#bc4224')
  const blue = '#264579'
  text('IKE･Biz としま産業振興プラザ', 83, 20, 17, 161, blue)
  text('Toshima Industry Promotion Plaza', 83, 35, 11, 158, blue)
  text('池 袋 警 察 署', 80, 62, 18, 142, blue)
  text('Ikebukuro Police Sta.', 79, 77, 12, 133, blue)
  for (const y of [30, 71]) text('→', 188, y, 32, 40, blue)
  text('ⓘ', 26, 130, 32, 40, opal)
  text('豊島区 西池袋 1丁目', 80, 154, 14, 138, opal)
  text('Nishi-Ikebukuro, Toshima City', 87, 168, 10, 150, opal)
  text('劇 場 通 り', 60, 189, 12, 100, opal)
  c.restore()
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
