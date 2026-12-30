// [operation, left, shallow, low, right, deep, high] in metres.
// Interior volumes are checked even when the player stays outside.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { layout, unpack, visitFace } from './fronts.check.mjs'

const cases = {
  azalea: [
    ['au入口マットから丸い展示台', 7.822, 0.493, 0.151, 9.374, 3.14, 2.011],
    ['試用台の左側', 5.759, 1.291, 0.175, 7.443, 7.876, 1.943],
    ['試用台の右側', 10.144, 1.326, 0.223, 11.828, 6.413, 1.943],
    ['相談席の手前', 7.725, 5.609, 0.223, 11.471, 6.389, 1.941],
    ['カウンターの奥', 8.416, 7.694, 0.158, 12.119, 8.584, 2.014],
  ],
  stone: [
    ['入口から待合卓の横へ', 3.893, 0.574, 0.181, 4.762, 7.638, 1.947],
    ['相談室入口', 4.062, 0.773, 0.151, 7.434, 1.843, 1.921],
    ['パンフレットの前', 0.732, 6.559, 0.151, 4.712, 7.864, 1.953],
  ],
  strix: [
    ['ホテルの入口とマット', 1.261, 1.138, 0.167, 2.534, 3.453, 1.973],
    ['ソファとフロントの間', 1.079, 3.462, 0.122, 1.933, 7.299, 1.946],
    ['フロントの内側', 2.647, 3.578, 0.135, 3.485, 7.254, 1.971],
  ],
  sumitomo: [
    ['ATM前の横移動', 0.351, 0.443, 0.143, 3.584, 1.317, 1.973],
    ['中央の操作位置', 1.467, 1.198, 0.141, 2.443, 2.102, 1.947],
    ['窓際と相談席', 5.313, 0.731, 0.182, 10.923, 1.692, 1.932],
    ['相談席の後ろ', 4.837, 4.121, 0.142, 11.341, 5.052, 1.952],
    ['相談席脇の通路', 10.22, 1.15, 0.138, 11.151, 4.627, 1.972],
    ['事務所の玄関前', 14.019, -0.429, 0.128, 15.707, 0.674, 2.069],
    ['事務所のマットと昇降機', 14.344, 0.974, 0.126, 15.673, 4.712, 1.967],
  ],
  'sumitomo:6': [
    ['曲面沿いの自動扉から内扉へ', -0.24, 1.097, 0.17, 1.504, 3.334, 1.992],
  ],
  wics: [
    ['セイムスの中央入口', 10.626, 0.115, 0.133, 11.59, 2.872, 1.993],
    ['箱横の入口', 7.418, 0.207, 0.125, 8.257, 2.319, 1.932],
    ['ワゴンの裏を横断', 6.854, 1.282, 0.168, 16.318, 2.264, 1.958],
    ['2つのレジ内側', 5.219, 1.681, 0.132, 5.986, 6.677, 1.962],
    ['会計待ち', 6.887, 2.29, 0.168, 7.713, 6.53, 1.919],
    ['中央の棚の間', 10.71, 2.007, 0.192, 11.759, 6.536, 1.964],
    ['右端の棚の間', 15.132, 2.586, 0.141, 15.89, 6.494, 1.927],
    ['奥の横通路', 6.619, 6.136, 0.143, 16.76, 7.333, 1.901],
    ['てけてけの上段へ', 3.317, 0.03, 0.115, 4.188, 1.563, 1.938],
  ],
  sugiyama: [
    ['カフェのレジ後方から受取口', 7.411, 1.873, 0.14, 8.206, 6.483, 1.914],
    ['カフェの机と注文列', 5.763, 1.967, 0.168, 6.584, 6.54, 1.823],
    ['入口から注文台へ', 3.838, 1.663, 0.14, 6.556, 2.569, 1.952],
    ['柱の横から奥の席へ', 1.893, 1.718, 0.198, 2.646, 4.489, 1.947],
    ['新時代の卓とカウンター', 13.037, 0.826, 0.161, 13.857, 6.954, 1.974],
    ['厨房の配膳', 14.706, 1.938, 0.167, 15.498, 6.465, 1.863],
  ],
  'sugiyama:1': [
    ['センタービーフの入口から会計前へ', 5.552, 0.517, 0.211, 6.181, 1.662, 1.923],
    ['客席の後ろ', 4.502, 0.451, 0.164, 8.531, 1.162, 1.928],
    ['保温鍋の取手と空の器の間', 9.02, 3.56, 0.963, 9.287, 4.068, 1.38],
    ['調理台と客席の間', 4.041, 2.559, 0.223, 9.554, 3.287, 1.887],
  ],
  bic: [
    ['売り場中央の通路', 13.53, 0.4, 0.14, 14.35, 6.321, 1.946],
    ['入口から右の試用台', 16.751, 1.34, 0.14, 17.984, 6.476, 1.956],
    ['通り抜け', 11.082, 3.812, 0.18, 20.47, 4.605, 1.916],
    ['総合窓口の内側', 12.014, 7.535, 0.18, 16.342, 8.523, 1.91],
    ['紳士服の試着動線', 6.278, 0.665, 0.21, 8.135, 5.211, 1.908],
  ],
  westpark: [
    ['靴・バックパック間', 4.728, 4.853, 0.156, 7.052, 6.14, 1.899],
    ['入口からの通路', 4.748, 4.669, 0.158, 6.328, 9.76, 1.871],
    ['靴とウェアの間', 2.19, 5.965, 0.133, 3.976, 6.819, 1.911],
  ],
  civic: [
    ['椅子と足元灯の間', 7.978, 0.218, 0.189, 8.666, 1.57, 1.739],
    ['車寄せの奥へ', 7.183, 1.288, 0.19, 8.294, 2.885, 1.867],
  ],
  center: [
    ['革靴とベンチの間', 10.956, 1.364, 0.196, 12.794, 4.896, 1.84],
    ['こやし屋の置き看板から引き戸',17.015,.024,.103,17.982,.65,1.633],
    ['戸の内側から丸椅子まで',16.876,1.003,.163,17.914,1.752,1.878],
    ['鑑定机脇の通路', 18.98, 1.012, 0.151, 20.46, 3.71, 1.863],
    ['しゃぶ葉の下り口', 3.183, 0.913, 0.182, 4.231, 1.857, 1.984],
  ],
  tower: [
    ['パンの受け取り', 1.144, 7.421, 0.18, 8.812, 8.659, 1.849],
    ['カフェ席と戸の間', 1.144, 3.342, 0.117, 9.148, 4.541, 1.917],
    ['惣菜売場の通路', 19.468, 5.239, 0.158, 28.029, 7.414, 2.108],
    ['惣菜売場の奥へ', 21.562, 7.365, 0.158, 22.35, 10.124, 1.875],
  ],
}
test('五差路と大通りの接客面・商品棚の間・作業用通路が、出力後の立体設備で塞がらない', async () => {
  const failures = []
  for (const [id, regions] of Object.entries(cases)) {
    const [key, edge = 0] = id.split(':')
    const site = layout.sites.find((s) => s.name === key)
    const { scene, dispose } = await unpack(site)
    const areas = regions.map(([name, x, d, y, r, b, h]) => ({
      name,
      volume: new Box3(new Vector3(x, y, -b), new Vector3(r, h, -d)),
      hit: null,
    }))
    try {
      scene.updateMatrixWorld(true)
      let count = 0
      visitFace(scene, site, +edge, (triangle, mat) => {
        count++
        for (const a of areas) {
          if (a.hit || !a.volume.intersectsTriangle(triangle)) continue
          const mid = triangle
            .getMidpoint(new Vector3())
            .toArray()
            .map((x) => +x.toFixed(3))
          a.hit = { mat, mid }
        }
      })
      assert.ok(count > 500, key)
      for (const { name, hit, volume } of areas) {
        assert.ok(!volume.isEmpty(), name)
        if (hit) failures.push([key, name, hit.mat, ...hit.mid])
      }
    } finally {
      dispose()
    }
  }
  assert.equal(failures.length, 0, JSON.stringify(failures))
})

test('展示用トルソーを照明から離し、ビックの吊り札6本の両端を支える', async()=>{
 const site=layout.sites.find(s=>s.name==='bic')
 const {scene,dispose}=await unpack(site)
 const headers=[11.843,15.377,18.911]
 const hangers=headers.flatMap((x,i)=>[-1,1].map(dir=>x+dir*(i===2?.63:.46)))
 const rods=hangers.map(()=>({low:Infinity,high:-Infinity,socket:false}))
 const fixtures=[]
 try{
   scene.updateMatrixWorld(true)
   visitFace(scene,site,0,(t,mat)=>{
     if(Math.max(t.a.y,t.b.y,t.c.y)<2.547)return
     for(const p of [t.a,t.b,t.c]){
       if(mat==='Oak' && p.z>-.85 && p.z<-.47 && p.x>11.68 && p.x<12.84 && p.y>2.81 && p.y<2.955)
         fixtures.push(p.clone())
       if(mat!=='Iron' || Math.abs(p.z+3.293)>.033)continue
       const i=hangers.findIndex(h=>Math.abs(h-p.x)<.035)
       if(i<0)continue
       if(Math.abs(hangers[i]-p.x)<.013 && p.y>2.547 && p.y<2.976){
         rods[i].low=Math.min(rods[i].low,p.y)
         rods[i].high=Math.max(rods[i].high,p.y)
       }else if(Math.abs(p.y-2.955)<.009) rods[i].socket=true
     }
   })
   for(const [i,r] of rods.entries())assert.ok(r.socket && r.low<2.565 && r.high>2.949,i+' '+JSON.stringify(r))
   for(const x of [11.822,12.585]) assert.ok(fixtures.some(p=>Math.abs(p.x-x)<.07))
   for(const p of fixtures)for(const x of [11.191,11.997,12.803])
     assert.ok(Math.abs(p.x-x)>.091,p.toArray().join())
 }finally{dispose()}
})
