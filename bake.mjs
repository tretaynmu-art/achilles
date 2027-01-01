// Bake diffuse sky visibility on the skeleton using orthographic depth maps.
import fs from 'node:fs'
const file='public/ankle.glb'
const src=fs.readFileSync(file)
const len=src.readUInt32LE(12)
const json=JSON.parse(src.subarray(20,20+len))
const bin=src.subarray(28+len)
const data=i=>{
  const a=json.accessors[i],b=json.bufferViews[a.bufferView]
  return new ({5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType])(bin.buffer,bin.byteOffset+(b.byteOffset||0)+(a.byteOffset||0),a.count*(a.type=='VEC3'?3:1))
}
const meshes=json.nodes.filter(n=>n.extras?.layer==='bone').map(n=>{
  const prim=json.meshes[n.mesh].primitives[0],p=data(prim.attributes.POSITION)
  return {prim,p,index:data(prim.indices),n:data(prim.attributes.NORMAL),screen:new Float32Array(p.length),hits:new Float32Array(p.length/3)}
})
const size=768,depth=new Float32Array(size*size),samples=42
for(let k=0;k<samples;k++){
  const t=k*2.399963,cy=Math.cos(t),sy=Math.sin(t),s=2*(k+.5)/samples-1,c=Math.sqrt(1-s*s)
  depth.fill(-1e3)
  for(const {p,index,screen:a} of meshes){
    for(let i=0;i<p.length;i+=3){
      const x=p[i]-.16,y=p[i+1]-.3,z=p[i+2]-.63,u=x*sy+z*cy
      a[i]=(x*cy-z*sy)*195+384;a[i+1]=(y*c-u*s)*195+384;a[i+2]=y*s+u*c
    }
    for(let i=0;i<index.length;i+=3){
      const ia=index[i]*3,ib=index[i+1]*3,ic=index[i+2]*3
      const x=a[ia],y=a[ia+1],z=a[ia+2],dx=a[ib]-x,dy=a[ib+1]-y,ex=a[ic]-x,ey=a[ic+1]-y
      const det=dx*ey-dy*ex
      if(Math.abs(det)<.001)continue
      const X=x+Math.max(0,dx,ex),Y=y+Math.max(0,dy,ey)
      for(let j=Math.ceil(y+Math.min(0,dy,ey));j<=Y;j++)for(let l=Math.ceil(x+Math.min(0,dx,ex));l<=X;l++){
        const u=((l-x)*ey-(j-y)*ex)/det,v=((j-y)*dx-(l-x)*dy)/det
        if(u>=0&&v>=0&&u+v<=1) depth[j*size+l]=Math.max(depth[j*size+l],z+u*(a[ib+2]-z)+v*(a[ic+2]-z))
      }
    }
  }
  for(const {screen:a,hits,n} of meshes)for(let i=0;i<a.length;i+=3){
    const w=n[i]*sy*c+n[i+1]*s+n[i+2]*cy*c
    if(w>0 && depth[Math.round(a[i+1])*size+Math.round(a[i])]>a[i+2]+.006/w)hits[i/3]+=w*4/samples
  }
}
let offset=bin.length
const chunks=[bin]
for(const {hits,prim} of meshes){
  const color=Buffer.alloc(hits.length*4,255)
  for(let i=0;i<hits.length;i++){
    const g=Math.max(.24,1-hits[i]*1.12)
    color[i*4]=Math.round(255*g);color[i*4+1]=Math.round(255*g**1.18);color[i*4+2]=Math.round(255*g**1.35)
  }
  const bufferView=json.bufferViews.push({buffer:0,byteOffset:offset,byteLength:color.length,target:34962})-1
  prim.attributes.COLOR_0=json.accessors.push({bufferView,componentType:5121,count:hits.length,type:'VEC4',normalized:true})-1
  offset+=color.length;chunks.push(color)
}
json.buffers[0].byteLength=offset
json.asset.copyright='Z-Anatomy / BodyParts3D - The Database Center for Life Science. Adapted under CC BY-SA 4.0'
const text=Buffer.from(JSON.stringify(json))
const head=Buffer.alloc(28+Math.ceil(text.length/4)*4,32)
src.copy(head,0,0,20);head.writeUInt32LE(head.length+offset,8);head.writeUInt32LE(head.length-28,12)
text.copy(head,20);head.writeUInt32LE(offset,head.length-8);head.write('BIN\0',head.length-4)
fs.writeFileSync(file,Buffer.concat([head,...chunks]))
console.log(meshes.length,'bones shaded')
