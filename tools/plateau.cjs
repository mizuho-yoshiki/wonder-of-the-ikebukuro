// Run 'node tools/plateau.cjs [tile-cache-directory]' after npm ci.
// Only the processed geometry is deployed. The fixed upstream revision makes
// this extraction independent of the current catalog and its spatial splits.
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { createHash } = require('node:crypto')
const tiles = [
  [
    'bldg-lod1-texture-data31.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/0a/f58fff-4c1a-429e-a626-efb32d7423ed/13116_toshima-ku_pref_2025_citygml_1_op_bldg_3dtiles_13116_toshima-ku_lod1/data/data31.b3dm',
    '0f406babf60cb4e8a97f164edeea7d72a0af657179df17533beb1a1d74974f2a',
  ],
  [
    'bldg-lod1-texture-data32.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/0a/f58fff-4c1a-429e-a626-efb32d7423ed/13116_toshima-ku_pref_2025_citygml_1_op_bldg_3dtiles_13116_toshima-ku_lod1/data/data32.b3dm',
    '769c455490a1c0d1107154affbd8c177cbfc6fa8d17d20c25f5e7ac4dbc06660',
  ],
  [
    'bldg-lod1-texture-data51.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/0a/f58fff-4c1a-429e-a626-efb32d7423ed/13116_toshima-ku_pref_2025_citygml_1_op_bldg_3dtiles_13116_toshima-ku_lod1/data/data51.b3dm',
    'a9e7ab173a40fa5d1d5ab1d3fa563f51c49cbdaf494ed44dd6e8998ca3df01d7',
  ],
  [
    'bldg-lod1-texture-data52.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/0a/f58fff-4c1a-429e-a626-efb32d7423ed/13116_toshima-ku_pref_2025_citygml_1_op_bldg_3dtiles_13116_toshima-ku_lod1/data/data52.b3dm',
    'd2792dd9f01190df860ec0ae47e2ef9cb37c93448fb3b007fd0a008beffa7ff7',
  ],
  [
    'bldg-lod1-texture-data29.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/0a/f58fff-4c1a-429e-a626-efb32d7423ed/13116_toshima-ku_pref_2025_citygml_1_op_bldg_3dtiles_13116_toshima-ku_lod1/data/data29.b3dm',
    'c15a4d651ce42c45c9f4866d509befb1e4aff2b528a5797a5c5ab066d95a8b42',
  ],
  [
    'bldg-lod2-texture-data412.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/a6/85dfbe-994a-4da4-90fc-ec7f4661d469/13116_toshima-ku_pref_2025_citygml_1_op_bldg_3dtiles_13116_toshima-ku_lod2/data/data412.b3dm',
    '3ffc7475b6fba508f94226e6f9ee80438751c33c876535e33c460b7cba055364',
  ],
  [
    'bldg-lod2-texture-data414.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/a6/85dfbe-994a-4da4-90fc-ec7f4661d469/13116_toshima-ku_pref_2025_citygml_1_op_bldg_3dtiles_13116_toshima-ku_lod2/data/data414.b3dm',
    'bada0f50ae1154a46320df608a57edbab682c8e223267965ec1ea8e10fc334b3',
  ],
  [
    'bldg-lod2-texture-data415.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/a6/85dfbe-994a-4da4-90fc-ec7f4661d469/13116_toshima-ku_pref_2025_citygml_1_op_bldg_3dtiles_13116_toshima-ku_lod2/data/data415.b3dm',
    '422de9b02979d154af52b48f5c5c581b00b261a6c7649d18daf5731f78cc6807',
  ],
  [
    'tran-lod3-data17.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/38/08ee01-30ae-44a2-a31e-b56b47527b02/13116_toshima-ku_pref_2025_citygml_1_op_tran_3dtiles_lod3/data/data17.b3dm',
    'd803d129fe2c2c94060efb7fc33e3c6ce3f954d3acbda831ad0db9493642af0c',
  ],
  [
    'tran-lod3-data44.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/38/08ee01-30ae-44a2-a31e-b56b47527b02/13116_toshima-ku_pref_2025_citygml_1_op_tran_3dtiles_lod3/data/data44.b3dm',
    '1919df31b4fa55ddd29bdb4824e9f840e7fd32406bd56d86a49be895193baac5',
  ],
  [
    'tran-lod3-data16.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/38/08ee01-30ae-44a2-a31e-b56b47527b02/13116_toshima-ku_pref_2025_citygml_1_op_tran_3dtiles_lod3/data/data16.b3dm',
    '2b8ed332ed414a219a6fa30286ecdbc015fed2a04c45540cd8d9feb7f5972daf',
  ],
  [
    'tran-lod3-data15.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/38/08ee01-30ae-44a2-a31e-b56b47527b02/13116_toshima-ku_pref_2025_citygml_1_op_tran_3dtiles_lod3/data/data15.b3dm',
    'b4bf08dd52ee2786de00aeb8206d4a98dfe3a7f1d3371111b524ffccb8a07a15',
  ],
  [
    'tran-lod3-data18.b3dm',
    'https://assets.cms.plateau.reearth.io/assets/38/08ee01-30ae-44a2-a31e-b56b47527b02/13116_toshima-ku_pref_2025_citygml_1_op_tran_3dtiles_lod3/data/data18.b3dm',
    '66c7a1bcd749bfd2ca6018e67fce9ea73142dde9a6fe55a1021dae9d1428896f',
  ],
]
const fs = require('fs')
const tileCache = path.resolve(process.argv[2] || path.join(__dirname, '../.city-cache'))
const destination = path.resolve(__dirname, '../public/city.json')
fs.mkdirSync(tileCache, { recursive: true })
for (const [file, url, hash] of tiles) {
  const dst = path.join(tileCache, file)
  if (!fs.existsSync(dst)) execFileSync('curl', ['-fsSL', '--retry', '2', url, '-o', dst])
  if (createHash('sha256').update(fs.readFileSync(dst)).digest('hex') !== hash)
    throw Error('Unexpected PLATEAU tile: ' + file)
}
// Three supplies the reference Draco decoder as a CommonJS-compatible
// script inside an ESM package. Give that locally installed script its own module.
const dPath = require.resolve('three/examples/jsm/libs/draco/draco_decoder.js')
const mod = { exports: {} }
new Function('module', 'exports', 'require', '__dirname', fs.readFileSync(dPath, 'utf8'))(
  mod,
  mod.exports,
  require,
  require('path').dirname(dPath),
)

const lat = (35.730371 * Math.PI) / 180,
  lon = (139.708961 * Math.PI) / 180
const { cos, sin, hypot } = Math
const n = 6378137 / Math.sqrt(1 - 0.00669437999014 * sin(lat) ** 2)
const o = [n * cos(lat) * cos(lon), n * cos(lat) * sin(lon), n * (1 - 0.00669437999014) * sin(lat)]
// Local tangent plane, horizontal metres measured from the park. ECEF
// is in the global WGS84 frame. Preserve the ENU orientation and offset
// to the fountain; the area is small enough that projection error is < 1 cm.
const centre = { x: 0.97, z: 31.1 }
const rd = (x) => Math.round(x * 100) / 100
function point(a, b, c) {
  a -= o[0]
  b -= o[1]
  c -= o[2]
  const r = a * cos(lon) + b * sin(lon),
    e = b * cos(lon) - a * sin(lon),
    s = r * sin(lat) - c * cos(lat),
    y = r * cos(lat) + c * sin(lat)
  return [rd(e - centre.x), rd(s - centre.z), rd(y)]
}

function decode(file, d) {
  const b = fs.readFileSync(path.join(tileCache, file))
  const len = [12, 16, 20, 24].map((i) => b.readUInt32LE(i))
  const n = 28 + len.reduce((s, i) => s + i, 0)
  const gltf = JSON.parse(b.subarray(n + 20, n + 20 + b.readUInt32LE(n + 12)))
  const batch = JSON.parse(b.subarray(28 + len[0] + len[1], n - len[3]))
  const [a, c, e] = gltf.extensions.CESIUM_RTC.center,
    st = n + 28 + b.readUInt32LE(n + 12)
  const groups = new Map()
  for (const p of gltf.meshes[0].primitives) {
    const { bufferView, attributes } = p.extensions.KHR_draco_mesh_compression
    const { byteOffset = 0, byteLength } = gltf.bufferViews[bufferView]
    const dr = b.subarray(st + byteOffset, st + byteOffset + byteLength)
    const dec = new d.Decoder(),
      mesh = new d.Mesh(),
      buf = new d.DecoderBuffer(),
      ar = new d.DracoInt32Array()
    buf.Init(dr, dr.length)
    const status = dec.DecodeBufferToMesh(buf, mesh)
    if (!status.ok()) throw Error(status.error_msg())
    function attrs(id) {
      const v = new d.DracoFloat32Array()
      dec.GetAttributeFloatForAllPoints(mesh, dec.GetAttributeByUniqueId(mesh, id), v)
      const out = Float32Array.from({ length: v.size() }, (_, i) => v.GetValue(i))
      d.destroy(v)
      return out
    }
    const pos = attrs(attributes.POSITION),
      ids = attrs(attributes._BATCHID)
    const pts = Array.from({ length: mesh.num_points() }, (_, i) =>
      point(a + pos[3 * i], c - pos[3 * i + 2], e + pos[3 * i + 1]),
    )
    for (let i = 0; i < mesh.num_faces(); i++) {
      dec.GetFaceFromMesh(mesh, i, ar)
      const j = ids[ar.GetValue(0)],
        id = batch.gml_id[j]
      if (!groups.has(id)) groups.set(id, { id, type: batch['tran:function']?.[j], tris: [] })
      groups.get(id).tris.push([pts[ar.GetValue(0)], pts[ar.GetValue(1)], pts[ar.GetValue(2)]])
    }
    for (const obj of [ar, buf, mesh, dec]) d.destroy(obj)
  }
  return groups
}
// The five arms are one PLATEAU feature. Three duplicate seam pairs in
// its triangle soup round to different centimetres. Weld only their tips,
// preserving the actual kerbs and every other parcel in the source.
const westSeams = new Map([
  ['-75.27,-172.41', '-75.28,-172.41'],
  ['-41.06,-131.84', '-41.05,-131.84'],
  ['-40.89,-131.75', '-40.91,-131.76'],
])
function boundary(tris, id) {
  const weld = id === 'traf_6422d7b7-e28f-420d-ac8d-6a0327d60b64'
  const edges = new Map()
  for (const tri of tris) {
    const key = tri.map((p) => {
      const at = p[0] + ',' + p[1]
      return weld ? (westSeams.get(at) ?? at) : at
    })
    for (let i = 0; i < 3; i++) {
      const a = key[i],
        b = key[(i + 1) % 3]
      if (a === b) continue
      if (!edges.delete(b + ';' + a)) edges.set(a + ';' + b, [a, b])
    }
  }
  const lines = Array.from(edges.values()),
    out = []
  while (lines.length) {
    let [a, b] = lines.pop(),
      shape = [a]
    while (a !== b) {
      shape.push(b)
      const i = lines.findIndex((t) => t[0] === b)
      if (i < 0) break
      b = lines.splice(i, 1)[0][1]
    }
    const p = shape.map((s) => s.split(',').map(Number))
    if (p.length >= 3 && a === b) out.push(p)
  }
  return out
}

function height(points) {
  let lo = Infinity,
    hi = -Infinity
  for (const p of points) {
    lo = Math.min(lo, p[2])
    hi = Math.max(hi, p[2])
  }
  return [lo, hi]
}
function area(p) {
  return (
    p.reduce((s, [x, z], i) => {
      const [a, b] = p[(i + 1) % p.length]
      return s + x * b - z * a
    }, 0) / 2
  )
}
mod
  .exports({})
  .then((d) => {
    const buildings = [],
      roads = [],
      detail = new Map()
    for (const [file] of tiles.filter(([name]) => name.includes('lod2'))) {
      for (const g of decode(file, d).values()) {
        const [lo, hi] = height(g.tris.flat())
        detail.set(g.id, rd(hi - lo))
      }
    }
    for (const [file] of tiles.filter(([name]) => !name.includes('lod2'))) {
      const groups = decode(file, d)
      for (const g of groups.values()) {
        const points = g.tris.flat()
        if (
          !points.some(([x, z]) =>
            g.type
              ? hypot(x, z) < 125 || (x > -135 && x < 175 && z > -185 && z < 95) || (x > -170 && x < 135 && z > -260 && z < -134) ||
                // Keep the asphalt under the two retreating views from Kaname-dori
                // and Gekijo-dori to the far edge of the terrain.
                (z < -230 && z > -302 && Math.abs(x + 52 + (z + 167) * .446) < 38) ||
                (x < -166 && x > -305 && Math.abs(z + 163 - (x + 78) * .244) < 40) ||
                // From the fork the Rikkyo-dori carriageway recedes to the
                // southwest, outside both the station and Kaname-dori cuts.
                (x < -218 && x > -300 && Math.abs(z + 166 + (x + 187) * .402) < 11) ||
                // Narrow sight line along the side street by Hotel Strix.
                (z < -245 && z > -305 && Math.abs(x + 131.6 + (z + 190.78) * .088) < 8)
              : hypot(x, z) < 296 ||
                // Continue the three open views from the crossing to the
                // distant fog. Use the source footprints, not a repeated block.
                (z < -230 && z > -496 && Math.abs(x + 52 + (z + 167) * .446) < 64) ||
                (x < -166 && x > -424 && Math.abs(z + 163 - (x + 78) * .244) < 62) ||
                (x > 171 && x < 321 && Math.abs(z + 166) < 39) ||
                (x < -220 && x > -474 && Math.abs(z + 166 + (x + 187) * .402) < 36) ||
                (z < -240 && z > -356 && Math.abs(x + 131.6 + (z + 190.78) * .088) < 16),
          )
        )
          continue
        const [lo, hi] = height(points)
        // LOD1 roofs supply closed outlines, LOD2 supplies peak heights in the foreground.
        const tri = g.type ? g.tris : g.tris.filter((tri) => tri.every((p) => hi - p[2] < 0.2))
        const loops = boundary(tri, g.id)
          .filter((p) => Math.abs(area(p)) > 0.01)
          .sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))
        if (!loops.length) continue
        for (const p of loops) {
          if (area(p) * area(loops[0]) < 0) continue
          const feature = { id: g.id, p }
          if (g.type) roads.push({ ...feature, type: g.type, lo, hi })
          else if (hi - lo > 2)
            buildings.push({
              ...feature,
              h: detail.get(g.id) ?? rd(hi - lo),
              lod: detail.has(g.id) ? 2 : 1,
            })
        }
      }
    }
    const geo = {
      latitude: 35.730371,
      longitude: 139.708961,
      offset: centre,
      upOrigin: 69.85,
      source: 'PLATEAU 13116 / 2025',
    }
    console.log(
      'buildings',
      buildings.length,
      'detailed heights',
      buildings.filter((x) => x.lod === 2).length,
      'roads',
      roads.length,
    )
    fs.writeFileSync(destination, JSON.stringify({ geo, buildings, roads }))
  })
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
