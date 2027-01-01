import parser from 'dicom-parser'

export type Frame = {
  id:string; modality:string; nx:number; ny:number; dx:number; dy:number; orientation:number[]; origin:number[]
  index:number; pixels:Float32Array; inverse:boolean; lo:number; hi:number; center:number; width:number
}
export type Volume = {
  frames:Frame[]; dims:number[]; steps:number[]; axes:number[]; signs:number[]
  regular:boolean; lo:number; hi:number; center:number; width:number
}
const dot=(a:number[],b:number[])=>a.reduce((sum,n,i)=>sum+n*b[i],0)
const cross=([x,y,z]:number[],[a,b,c]:number[])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const invalid=()=>new Error('Файл не поддерживается')

// Only scalar, uncompressed Part 10 CT/MR frames. Never retain patient tags.
export function decode(bytes:Uint8Array):Frame{
  const uid=parser.readPart10Header(bytes).string('x00020010')
  if(!['1.2.840.10008.1.2','1.2.840.10008.1.2.1','1.2.840.10008.1.2.2'].includes(uid||''))throw invalid()
  const d=parser.parseDicom(bytes)
  const modality=d.string('x00080060')||'',photo=d.string('x00280004')
  const nx=d.uint16('x00280011')||0,ny=d.uint16('x00280010')||0
  const bits=d.uint16('x00280100')||0,stored=d.uint16('x00280101')||bits
  const elem=d.elements.x7fe00010,count=nx*ny
  if(!['MR','CT'].includes(modality)||!['MONOCHROME1','MONOCHROME2'].includes(photo||'')||
    d.uint16('x00280002')!==1||(d.intString('x00280008')??1)!==1||
    !elem||elem.encapsulatedPixelData||![8,16].includes(bits)||stored<1||stored>bits||
    (d.uint16('x00280102')??stored-1)!==stored-1||count<1||count>4194304||
    elem.length<count*bits/8||elem.dataOffset+elem.length>bytes.length)throw invalid()
  const scale=d.floatString('x00281053')??1,bias=d.floatString('x00281052')??0
  if(!Number.isFinite(scale)||!Number.isFinite(bias)||!scale)throw invalid()
  const raw=new DataView(bytes.buffer,bytes.byteOffset+elem.dataOffset,elem.length)
  const le=uid!=='1.2.840.10008.1.2.2',mask=(1<<stored)-1,sign=d.uint16('x00280103')?1<<(stored-1):0
  let lo=Infinity,hi=-Infinity
  const pixels=new Float32Array(count)
  for(let i=0;i<count;i++){
    const n=(bits===8?raw.getUint8(i):raw.getUint16(i*2,le))&mask
    pixels[i]=((n^sign)-sign)*scale+bias
    lo=Math.min(lo,pixels[i]);hi=Math.max(hi,pixels[i])
  }
  if(!Number.isFinite(lo+hi))throw invalid()
  const vector=(tag:string)=>d.string(tag)?.split('\\').map(Number)??[]
  const [dy,dx]=vector('x00280030')
  return {id:d.string('x0020000e')||'',modality,nx,ny,dx,dy,pixels,lo,hi,
    origin:vector('x00200032'),orientation:vector('x00200037'),index:d.intString('x00200013')||0,
    inverse:photo==='MONOCHROME1',center:d.floatString('x00281050')??NaN,width:d.floatString('x00281051')??0}
}

export function stack(frames:Frame[]):Volume{
  const f=frames[0],x=f.orientation.slice(0,3),y=f.orientation.slice(3),z=cross(x,y)
  const aligned=frames.every(a=>a.origin.length===3&&a.orientation.length===6&&
    a.origin.every(Number.isFinite)&&a.orientation.every((v,i)=>Math.abs(v-f.orientation[i])<.001))
  const dist=(a:Frame)=>dot(z,a.origin)
  frames.sort((a,b)=>aligned?dist(a)-dist(b):a.index-b.index)
  const start=frames[0],dz=frames.length>1?dist(frames[1])-dist(start):0
  const spacing=f.dx>0&&f.dy>0&&Number.isFinite(f.dx+f.dy)
  const directions=[x,y,z]
  const axes=[0,1,2].map(i=>directions.findIndex(dir=>Math.abs(dir[i])>.999))
  const regular=aligned&&spacing&&frames.length>=3&&dz>0&&axes.every(n=>n>=0)&&new Set(axes).size===3&&
    frames.every((a,i)=>Math.abs(a.dx-f.dx)<.001&&Math.abs(a.dy-f.dy)<.001&&
      a.origin.every((v,j)=>Math.abs(v-start.origin[j]-i*dz*z[j])<Math.min(.15,dz*.15)))
  const lo=Math.min(...frames.map(a=>a.lo)),hi=Math.max(...frames.map(a=>a.hi))
  const preset=f.width>=1&&Number.isFinite(f.center+f.width)
  return {frames,dims:[f.nx,f.ny,frames.length],steps:[spacing?f.dx:1,spacing?f.dy:1,regular?dz:1],
    axes,signs:axes.map((a,i)=>Math.sign(directions[a]?.[i]??0)),regular,lo,hi,
    center:preset?f.center:(lo+hi)/2,width:preset?f.width:Math.max(1,hi-lo)}
}

export async function readStudies(files:File[],cancelled:()=>boolean){
  if(files.length>1200||files.reduce((n,f)=>n+f.size,0)>160*1024**2)throw Error('Выберите одну серию до 160 МБ и 1200 файлов.')
  const groups=new Map<string,Frame[]>()
  let skipped=0,total=0
  for(const [i,file] of files.entries()){
    if(cancelled())return
    let f:Frame
    try{f=decode(new Uint8Array(await file.arrayBuffer()))}
    catch{skipped++;continue}
    total+=f.pixels.byteLength
    if(total>220*1024**2)throw Error('Серия слишком велика для просмотра. Выберите меньше срезов.')
    const key=JSON.stringify([f.id||`single-${i}`,f.modality,f.nx,f.ny,f.inverse])
    if(!groups.has(key))groups.set(key,[])
    groups.get(key)!.push(f)
  }
  if(!groups.size)throw Error('Подходящих КТ или МРТ не найдено. Выберите несжатые файлы DICOM, по одному срезу в файле.')
  return {volumes:Array.from(groups.values(),stack).sort((a,b)=>b.frames.length-a.frames.length),skipped}
}

// Source plane, then axial, sagittal and coronal reformats in patient LPS coordinates.
export function plane(v:Volume,mode:number){
  const order=[[0,1,2],[0,1,2],[1,2,0],[0,2,1]][mode]
  if(mode&&!v.regular)throw invalid()
  const [u,w,k]=mode?order.map(i=>v.axes[i]):order
  const direction=order.map((i,j)=>mode?v.signs[i]*(j===1&&i===2?-1:1):1)
  const nx=v.dims[u],ny=v.dims[w],count=v.dims[k]
  const strides=[1,v.dims[0],v.dims[0]*v.dims[1]]
  const offset=(axis:number,i:number)=>strides[axis]*(direction[i]>0?0:v.dims[axis]-1)
  const origin=offset(u,0)+offset(w,1)+offset(k,2)
  const du=strides[u]*direction[0],dw=strides[w]*direction[1],dk=strides[k]*direction[2]
  function draw(data:Uint8ClampedArray,slice:number,center:number,width:number){
    let out=0
    const invert=v.frames[0].inverse
    for(let row=0;row<ny;row++){
      let index=origin+slice*dk+row*dw
      for(let col=0;col<nx;col++,index+=du){
        const n=v.frames[Math.floor(index/strides[2])].pixels[index%strides[2]]
        const g=width<=1?(n>center-.5?255:0):((n-center+.5)/(width-1)+.5)*255
        data[out++]=data[out++]=data[out++]=invert?255-g:g
        data[out++]=255
      }
    }
  }
  return {nx,ny,count,dx:v.steps[u],dy:v.steps[w],draw}
}
