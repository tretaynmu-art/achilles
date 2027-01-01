import * as T from 'three'

// Skin and the two superficial veins come from the same GLB, in the same
// coordinate system. Work only on shading data; do not move surface points.
export function shadeSkin(geo:T.BufferGeometry,veins:T.BufferGeometry[]){
  const pos=geo.getAttribute('position'),normal=geo.getAttribute('normal')
  const same=new Map<string,number>()
  const radius=.076
  const cells=new Map<number,number[]>(),vessels=new Map<number,number[]>()
  const key=(x:number,y:number,z:number)=>
    (Math.floor(x/radius)*128+Math.floor(y/radius))*128+Math.floor(z/radius)
  function add(map:Map<number,number[]>,x:number,y:number,z:number){
    const k=key(x,y,z),list=map.get(k)
    if(list)list.push(x,y,z)
    else map.set(k,[x,y,z])
  }
  // The toe seams contain duplicate positions with different normals.
  // Retain the deliberately sharp horizontal edge at the top of the shin.
  const a=new T.Vector3(),b=new T.Vector3()
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    if(y>=1.459)continue
    const name=`${x},${y},${z}`,other=same.get(name)
    if(other===undefined){
      same.set(name,i)
      if(y<.3)add(cells,x,y,z)
    }else{
      a.fromBufferAttribute(normal,i);b.fromBufferAttribute(normal,other)
      if(a.dot(b)>.08){
        a.add(b).normalize()
        normal.setXYZ(i,a.x,a.y,a.z)
        normal.setXYZ(other,a.x,a.y,a.z)
      }
    }
  }
  normal.needsUpdate=true
  for(const vein of veins){
    const p=vein.getAttribute('position')
    for(let i=0;i<p.count;i++)add(vessels,p.getX(i),p.getY(i),p.getZ(i))
  }
  const neighbors:number[]=[]
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)neighbors.push((x*128+y)*128+z)
  const colors=new Float32Array(pos.count*3).fill(1)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    if(y>=1.459)continue
    const k=key(x,y,z),nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i)
    let distance=radius*radius,cavity=0
    for(const delta of neighbors){
      const points=y<.22?cells.get(k+delta):undefined
      if(points)for(let j=0;j<points.length;j+=3){
        const dx=points[j]-x,dy=points[j+1]-y,dz=points[j+2]-z
        const dot=dx*nx+dy*ny+dz*nz
        if(dot<=0)continue
        const d2=dx*dx+dy*dy+dz*dz
        if(d2<radius*radius&&d2>.000001)cavity=Math.max(cavity,dot/Math.sqrt(d2)*(1-d2/(radius*radius)))
      }
      const samples=vessels.get(k+delta)
      if(samples)for(let j=0;j<samples.length;j+=3){
        const dx=samples[j]-x,dy=samples[j+1]-y,dz=samples[j+2]-z
        distance=Math.min(distance,dx*dx+dy*dy+dz*dz)
      }
    }
    const vein=(1-distance/(radius*radius))**2
    colors[3*i]=1-.29*cavity-.18*vein
    colors[3*i+1]=1-.42*cavity-.044*vein
    colors[3*i+2]=1-.46*cavity+.046*vein
  }
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
}
