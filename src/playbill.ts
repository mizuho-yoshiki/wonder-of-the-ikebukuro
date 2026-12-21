import * as T from 'three'
import { playbill, shows } from './playtimes'
import { formatMinute } from './timetable'
import type { World } from './world'

// One illuminated playbill shared by both entrances. The printed half stays
// fixed and the schedule changes only on a new performance or status.
export function playbillTexture(w: World) {
  const canvas = document.createElement('canvas')
  canvas.width = w.mobile ? 864 : 1152
  canvas.height = canvas.width / 3
  const c = canvas.getContext('2d')!
  c.scale(canvas.width / 1152, canvas.height / 384)
  c.textBaseline = 'middle'
  const ink = '#142e43'
  const paper = '#fff4dd'
  const gold = '#f4c684'
  const gothic = '"Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", sans-serif'
  const blue = c.createLinearGradient(0, 0, 620, 384)
  blue.addColorStop(0, '#102038')
  blue.addColorStop(1, '#175e69')
  c.fillStyle = blue
  c.fillRect(0, 0, 660, 384)
  c.fillStyle = gold
  c.font = 'bold 44px ' + gothic
  c.fillText('室内楽', 43, 56)
  c.fillRect(202, 55, 70, 3)
  c.font = 'bold 27px Georgia, serif'
  c.fillText('C H A M B E R   M U S I C', 298, 58, 318)
  c.fillStyle = paper
  c.font = 'bold 98px "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif'
  c.fillText('西池のワルツ', 35, 159, 592)

  // Three beats on a staff that ripples across the reflected sun.
  c.beginPath()
  c.arc(518, 303, 83, 0, Math.PI * 2)
  c.fillStyle = '#db6242'
  c.fill()
  const wave = (x: number) => 268 - 39 * Math.sin((x * Math.PI) / 330 - 0.14)
  c.strokeStyle = gold
  c.lineWidth = 2.5
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    for (let x = 0; x <= 660; x += 4) c.lineTo(x, wave(x) + i * 17)
    c.stroke()
  }
  c.fillStyle = paper
  for (const [x, step] of [
    [92, 4],
    [188, 3],
    [284, 2],
  ]) {
    const y = wave(x) + step * 17
    c.beginPath()
    c.ellipse(x, y, 17, 11, -0.4, 0, 2 * Math.PI)
    c.fill()
    c.fillRect(x + 12, y - 63, 4, 60)
  }

  const texture = new T.CanvasTexture(canvas)
  texture.name = '西池のワルツ'
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = w.mobile ? 2 : 4
  let lastMinute = -1
  let lastStart = -1
  let lastLabel = ''
  function update() {
    const minute = Math.floor(w.minute)
    if (lastMinute === minute) return
    lastMinute = minute
    const { start: showStart, label } = playbill(minute)
    const start = label === '閉館中' ? -1 : showStart
    if (lastStart === start && lastLabel === label) return
    lastStart = start
    lastLabel = label

    const session = start === shows[0].start ? '昼' : '夜'
    const heading =
      label === '本日の公演' || label === '閉館中' ? label : session + 'の部　' + label
    c.fillStyle = '#f6ebd7'
    c.fillRect(660, 0, 492, 384)
    c.textAlign = 'center'
    c.fillStyle = ink
    c.font = 'bold ' + Math.min(62, Math.floor(452 / heading.length)) + 'px ' + gothic
    c.fillText(heading, 906, 60, 452)
    shows.forEach((show, i) => {
      const selected = show.start === start
      const y = 178 + 128 * i
      c.fillStyle = selected ? '#943928' : '#e6dac5'
      c.fillRect(676, y - 59, 460, 118)
      c.fillStyle = selected ? paper : ink
      c.font = 'bold 53px ' + gothic
      c.fillText(i === 0 ? '昼' : '夜', 725, y)
      c.font = 'bold 62px Arial, sans-serif'
      c.fillText(formatMinute(show.start) + '–' + formatMinute(show.end), 943, y + 1, 355)
    })
    texture.needsUpdate = true
  }
  update()
  w.tick(update)
  return texture
}
