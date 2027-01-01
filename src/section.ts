import * as T from 'three'

// Contours follow the intersection of the actual indexed triangles and the
// selected plane. The thickness of the cortical rim is illustrative.
export function contourEdges(geometry:T.BufferGeometry,axis:number,cut:number){
  const index=geometry.index,positions=geometry.getAttribute('position')
  const result:number[]=[]
  if(!index||!positions)return result
  const p=positions.array as Float32Array
  const u=axis===0?2:0,v=axis===1?2:1
  function edge(a:number,b:number){
    const t=(cut-p[a+axis])/(p[b+axis]-p[a+axis])
    result.push(p[a+u]+t*(p[b+u]-p[a+u]),p[a+v]+t*(p[b+v]-p[a+v]))
  }
  const idx=index.array
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
    const sa=p[a+axis]<cut,sb=p[b+axis]<cut,sc=p[c+axis]<cut
    if(sa===sb&&sb===sc)continue
    if(sa!==sb)edge(a,b)
    if(sb!==sc)edge(b,c)
    if(sc!==sa)edge(c,a)
  }
  return result
}

export function cortexMap(){
  const surface=document.createElement('canvas')
  const texture=new T.CanvasTexture(surface)
  texture.flipY=false
  const axisUniform={value:0}
  let prev=''
  function update(shapes:T.BufferGeometry[],axis:number,cut:number){
    const key=`${axis}:${cut}:`+shapes.map(g=>g.id).join(',')
    if(key===prev)return
    axisUniform.value=axis
    if(surface.width!==1024)surface.width=surface.height=1024
    const ctx=surface.getContext('2d')!
    // Same mapping as sectionSurface: the whole atlas lies in [-1, 2].
    const scale=surface.width/3
    ctx.setTransform(scale,0,0,scale,scale,scale)
    ctx.fillStyle='black'
    ctx.fillRect(-1,-1,3,3)
    ctx.lineCap='round'
    ctx.beginPath()
    for(const shape of shapes){
      const points=contourEdges(shape,axis,cut)
      for(let j=0;j<points.length;j+=4){
        ctx.moveTo(points[j],points[j+1])
        ctx.lineTo(points[j+2],points[j+3])
      }
    }
    ctx.lineWidth=.039;ctx.strokeStyle='#555';ctx.stroke()
    ctx.lineWidth=.023;ctx.strokeStyle='white';ctx.stroke()
    prev=key
    texture.needsUpdate=true
  }
  return {texture,axisUniform,update}
}
