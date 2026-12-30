// [operation, left, shallow, low, right, deep, high] in metres.
// Interior volumes are checked even when the player stays outside.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { layout, unpack, visitFace } from './fronts.check.mjs'

const cases = {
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
test('五差路と南歩道5棟の接客面・商品棚の間・作業用通路が、出力後の立体設備で塞がらない', async () => {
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
