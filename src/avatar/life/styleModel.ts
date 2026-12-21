import * as T from 'three'
import { ball, box, part, rod, round, tube } from '../model'
import { tint, type Style } from './styleData'

// Add all fittings before the corresponding joint is baked. No per-frame
// updates or separate render passes are needed for alternate styles.
export function frames(p: T.Group, style: Style) {
  if (style.glasses) {
    const gold = style.glasses === 2,
      visor = style.glasses === 3
    const c = tint(style, 'glasses')
    if (visor) {
      round([p, '#153751', 0, 0.694, -0.126, 0.153, 0.041, 0.013])
      box([p, '!' + c, 0, 0.691, -0.133, 0.139, 0.003, 0.002])
    } else {
      rod(p, c, [-0.01, 0.694, -0.124], [0.01, 0.694, -0.124], 0.004)
    }
    for (const s of [-1, 1]) {
      if (!visor) {
        const lens = new T.TorusGeometry(0.03, gold ? 0.0017 : 0.003, 6, 32)
        part(p, lens, c, s * 0.038, 0.691, -0.122, 1, gold ? 0.92 : 0.73, 1).rotation.y = -s * 0.08
      }
      rod(p, c, [s * 0.067, 0.695, -0.12], [s * 0.093, 0.695, -0.084], 0.005)
      rod(p, c, [s * 0.093, 0.695, -0.084], [s * 0.097, 0.681, 0.006], 0.005)
      ball([p, '#e5bc71', s * 0.078, 0.695, -0.104, 0.007, 0.007, 0.007])
    }
  }
  if (style.accessory) {
    const c = tint(style, 'accessory')
    for (const s of [-1, 1]) {
      const x = s * 0.103
      ball([p, '#cca762', x, 0.641, -0.013, 0.009, 0.009, 0.009])
      if (style.accessory === 2)
        part(p, new T.TorusGeometry(0.014, 0.002, 6, 24), c, x, 0.626, -0.013).rotation.y = s * 0.61
      else {
        const star = style.accessory === 3,
          y = star ? 0.603 : 0.63
        rod(p, '#efc074', [x, 0.64, -0.013], [x, y, -0.013], 0.0028)
        if (star) part(p, new T.OctahedronGeometry(0.012), '!' + c, x, y, -0.013, 1, 1.4, 1)
        else ball([p, c, x, y, -0.013, 0.014, 0.014, 0.014])
      }
    }
  }
}

export function sleeveTrim(p: T.Group, side: number, coat: number) {
  if (coat === 1) {
    // The white diamonds sit on the outer face of a pair of woven bands.
    tube([p, '#212236', 0, -0.141, 0, 0.191, 0.113, 0.204])
    for (const y of [-0.189, -0.091]) tube([p, '#e4c891', 0, y, 0, 0.194, 0.009, 0.208])
    for (const z of [-0.052, 0, 0.052]) {
      const x = side * (z ? 0.078 : 0.093)
      const patch = box([p, '#f6e1bc', x, -0.141, z, 0.009, 0.037, 0.037])
      patch.rotation.set(Math.PI / 4, -side * z * 10, 0, 'YXZ')
    }
  } else {
    round([p, '#141b2b', side * 0.073, -0.084, 0, 0.077, 0.193, 0.143])
    round([p, '#99aebe', side * 0.095, -0.066, 0, 0.045, 0.14, 0.115])
    for (const y of [-0.109, -0.085, -0.061])
      box([p, '!#63f9fa', side * 0.119, y, 0, 0.005, 0.009, 0.064]).rotation.x = 0.28
  }
}
