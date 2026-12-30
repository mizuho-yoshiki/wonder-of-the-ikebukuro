// The station predates Store. Use the same browser entry modules and their
// actual geometry. The shop survey writes the common Blender interchange.
import { build } from 'esbuild'
import { unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Vector3 } from 'three'
import { gateYaw, stationAnchor, counterPoint, hatchAngle, coffee } from '../../src/west.ts'

export async function stationReferences(w, keys, capture) {
  const bundle = join(import.meta.dirname, 'output', 'station-' + process.pid + '.mjs')
  await build({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
        export {travelOffice} from './src/travel.ts'
        export {stationCafe} from './src/stationCafe.ts'
        export {fitout} from './src/shops/fitout.ts'
      `,
    },
    // Only the static architecture goes to Blender. Nobody should be
    // instantiated before the first game tick, or anywhere in this survey.
    plugins: [
      {
        name: 'empty-platform',
        setup(b) {
          b.onResolve({ filter: /avatar\/people$/ }, () => ({ path: 'empty', namespace: 'bay' }))
          b.onLoad({ filter: /.*/, namespace: 'bay' }, () => ({
            contents: 'export function actor(){throw Error("Actor in station survey")}',
          }))
        },
      },
    ],
    platform: 'node',
    packages: 'external',
    format: 'esm',
    bundle: true,
    outfile: bundle,
  })
  try {
    const { travelOffice, stationCafe, fitout } = await import(pathToFileURL(bundle).href)
    for (const [key, build, names] of [
      ['railDesk', travelOffice, ['travel/office', null, 'travel/paperwork', 'travel/glazing']],
      [
        'stationBar',
        stationCafe,
        ['stationAt-coffee/store', null, 'stationAt-coffee/products', 'stationAt-coffee/windows'],
      ],
    ]) {
      if (!keys.delete(key)) continue
      delete fitout[key]
      build(w)
      const hatch = key === 'stationBar'
      const ref = {
        origin: new Vector3(stationAnchor[0], 0.19, stationAnchor[1]),
        yaw: gateYaw,
        width: hatch ? coffee.right - coffee.left : 9.56,
      }
      for (const [i, layer] of ['base', 'goods', 'small', 'panes'].entries()) {
        const obj = names[i] && w.scene.getObjectByName(names[i])
        if (names[i] && !obj) throw Error('Missing ' + names[i])
        const g = obj?.geometry.clone()
        ref[layer] = { indexCount: g?.index?.count || 0, geometry: () => g }
        if (!g?.index?.count) continue
        // Back to counter coordinates, including the glass and the queue.
        if (hatch) {
          const [x, z] = counterPoint(0, 0)
          g.translate(-x, 0, -z).rotateY(-hatchAngle)
        }
        g.computeVertexNormals()
      }
      capture.call(ref, key)
    }
  } finally {
    unlinkSync(bundle)
  }
}
