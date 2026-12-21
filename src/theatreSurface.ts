import * as T from 'three'

// Original prints and stone, drawn at load time. No source photographs
// are carried into the texture atlas, the assets or the build.
export function theatreSurface(mobile: boolean) {
  let seed = 5109
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function texture(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    draw(canvas.getContext('2d')!)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = mobile ? 2 : 4
    return map
  }
  const stone = texture(768, 512, (c) => {
    c.fillStyle = '#757971'
    c.fillRect(0, 0, 768, 512)
    for (let i = 0; i < 57000; i++) {
      const x = random() * 768,
        y = random() * 512
      const vein =
        Math.sin(x * 0.08 + Math.sin(y * 0.04) * 0.8 + y * 0.034) +
        Math.sin(y * 0.062 - x * 0.023 + 1.2 * Math.sin(0.03 * x))
      c.fillStyle = random() + vein * 0.17 > 0.52 ? '#d4cfb95c' : '#20333383'
      c.fillRect(x, y, 1 + random() ** 3 * 6, 1 + random() ** 4 * 5)
    }
    for (let i = 0; i <= 6; i++) {
      c.fillStyle = '#272425bb'
      c.fillRect(i * 128, 0, 1, 512)
      if (i % 2 === 0) c.fillRect(0, i * 85.3, 768, 1)
    }
    const g = c.createLinearGradient(0, 0, 0, 512)
    g.addColorStop(0, '#261c15a4')
    g.addColorStop(0.18, '#261c1500')
    g.addColorStop(0.86, '#17171800')
    g.addColorStop(1, '#17171880')
    c.fillStyle = g
    c.fillRect(0, 0, 768, 512)
  })
  const lattice = texture(192, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512)
    g.addColorStop(0, '#39271b')
    g.addColorStop(0.2, '#987644')
    g.addColorStop(0.87, '#e4b967')
    g.addColorStop(1, '#56402e')
    c.fillStyle = g
    c.fillRect(0, 0, 192, 512)
    c.lineWidth = 1.5
    c.strokeStyle = '#402710bb'
    c.beginPath()
    for (let i = -20; i < 28; i++) {
      c.moveTo(0, i * 28)
      c.lineTo(192, (i + 12) * 28)
      c.moveTo(192, i * 28)
      c.lineTo(0, (i + 12) * 28)
    }
    c.stroke()
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#fff3d41f'
      c.fillRect(i * 48, 0, 2, 512)
    }
  })
  const posters = texture(1024, 384, (c) => {
    const names = ['響きの森', '風の手紙', '夜の水面', '四つの弦']
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate(i * 256, 0)
      c.beginPath()
      c.rect(0, 0, 256, 384)
      c.clip()
      c.fillStyle = ['#751738', '#ffe3b7', '#12293d', '#e3f1ed'][i]
      c.fillRect(0, 0, 256, 384)
      c.strokeStyle = ['#ff8584', '#c83e28', '#8abab5', '#ed6429'][i]
      c.lineWidth = i === 1 ? 7 : 3
      for (let j = 0; j < 16; j++) {
        c.beginPath()
        c.ellipse(130, 156, 18 + 5 * j, 94 - j * 1.6, (i + 0.4) * j * 0.063, 0, Math.PI * 2)
        c.stroke()
      }
      c.textAlign = 'center'
      c.fillStyle = i % 2 ? '#251c2b' : '#fff6db'
      c.font = 'bold 15px Georgia,serif'
      c.fillText('THEATRE   /   0' + (i + 1), 128, 31)
      c.font = 'bold 44px serif'
      c.fillText(names[i], 128, 303)
      c.font = '15px sans-serif'
      c.fillText('東 京 芸 術 劇 場', 128, 353)
      c.restore()
    }
  })
  return {
    marble: new T.MeshStandardMaterial({ map: stone, roughness: 0.37, metalness: 0.23 }),
    screen: new T.MeshStandardMaterial({
      map: lattice,
      emissive: 0xffcd78,
      emissiveMap: lattice,
      roughness: 0.41,
    }),
    paper: new T.MeshBasicMaterial({ map: posters }),
  }
}
