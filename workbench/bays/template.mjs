// A template is an exact unit mesh; do not silently discard a vertex edit.
// Compare indexed triangles as well as bounds (for example, a moved corner
// need not change the bounding box). Blender may split normals or reorder faces.
import assert from 'node:assert/strict'
export function unitTemplate(geometry,shape,object){
  const plane=shape==='label'||shape==='shadow'
  if(!plane && shape!=='box')return
  const {position:p}=geometry.attributes
  const message=object+' changed the '+shape+' template. Use a dedicated bench mesh or edit only the object transform.'
  assert.equal(geometry.index?.count,plane?6:36,message)
  const faces=new Map()
  for(let i=0;i<geometry.index.count;i+=3){
    const rows=[0,1,2].map(j=>{
      const id=geometry.index.getX(i+j)
      return [p.getX(id),p.getY(id),p.getZ(id)].map((v,k)=>{
        const target=plane&&k===2?0:.5
        assert.ok(Math.abs(Math.abs(v)-target)<1e-6,message)
        return target?Math.sign(v):0
      })
    })
    const [a,b,c]=rows
    const axis=[0,1,2].filter(k=>a[k]===b[k]&&b[k]===c[k])
    assert.equal(axis.length,1,message)
    const d=axis[0],u=(d+1)%3,v=(d+2)%3,sign=a[d]
    const area=(b[u]-a[u])*(c[v]-a[v])-(c[u]-a[u])*(b[v]-a[v])
    assert.equal(area,4*(plane?1:sign),message)
    const diagonal=rows.map((r,j)=>[r,rows[(j+1)%3]]).find(([x,y])=>x[u]!==y[u]&&x[v]!==y[v])
    assert.ok(diagonal,message)
    const key=d+'|'+sign, from=diagonal[0][u]+','+diagonal[0][v], to=diagonal[1][u]+','+diagonal[1][v]
    if(faces.has(key)){
      assert.equal(faces.get(key),to+'>'+from,message)
      faces.set(key,'closed')
    }else faces.set(key,from+'>'+to)
  }
  assert.equal(faces.size,plane?1:6,message)
  for(const state of faces.values())assert.equal(state,'closed',message)
}
