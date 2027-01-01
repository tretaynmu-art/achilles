import {useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import type {Volume} from './dicom'

// Bound GPU memory independently of input matrix size. Orient world axes as L,S,-P.
export default function VolumeView({v}:{v:Volume}){
  const host=useRef<HTMLDivElement>(null)
  const [cut,set]=useState(Math.min(350,Math.round((v.hi+v.lo)/2)))
  const [error,failed]=useState(false)
  const paint=useRef<(n:number)=>void>(()=>{})
  useEffect(()=>{
    const node=host.current!
    let renderer:T.WebGLRenderer
    try{renderer=new T.WebGLRenderer({alpha:true})}catch{failed(true);return}
    const dims=v.dims.map(d=>Math.min(224,d))
    const [nx,ny,nz]=dims
    const range=Math.max(1,v.hi-v.lo)
    const bytes=new Uint8Array(nx*ny*nz)
    const sample=(n:number,i:number)=>Math.round(n*(v.dims[i]-1)/(dims[i]-1||1))
    const columns=Array.from({length:nx},(_,i)=>sample(i,0))
    let p=0
    for(let z=0;z<nz;z++){
      const pixels=v.frames[sample(z,2)].pixels
      for(let y=0;y<ny;y++){
        const row=sample(y,1)*v.dims[0]
        for(let x=0;x<nx;x++)bytes[p++]=Math.round(255*(pixels[row+columns[x]]-v.lo)/range)
      }
    }
    const texture=new T.Data3DTexture(bytes,nx,ny,nz)
    texture.format=T.RedFormat;texture.minFilter=texture.magFilter=T.LinearFilter;texture.needsUpdate=true
    const extent=v.dims.map((d,i)=>d*v.steps[i]),max=Math.max(...extent)
    const size=new T.Vector3(...extent.map(e=>e/max))
    const camera=new T.PerspectiveCamera(36,1,.05,12)
    const scene=new T.Scene()
    const basis=v.axes.map((a,i)=>new T.Vector3().setComponent(a,v.signs[i]))
    const rot=new T.Matrix4().makeBasis(basis[0],basis[2],basis[1].clone().negate()).transpose()
    const material=new T.ShaderMaterial({
      glslVersion:T.GLSL3,side:T.BackSide,
      uniforms:{vox:{value:texture},size:{value:size},delta:{value:new T.Vector3(1/nx,1/ny,1/nz)},iso:{value:0},eye:{value:new T.Vector3()}},
      vertexShader:`out vec3 local;void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`precision highp sampler3D;
      uniform sampler3D vox;uniform vec3 size,delta,eye;uniform float iso;uniform mat3 normalMatrix;
      in vec3 local;out vec4 result;
      float sampleAt(vec3 p){return texture(vox,p).r;}
      void main(){
        vec3 ray=normalize(local-eye);
        vec3 t0=(-size*.5-eye)/ray,t1=(size*.5-eye)/ray,entry=min(t0,t1);
        float start=max(0.,max(entry.x,max(entry.y,entry.z)));
        float lengthRay=length(local-eye)-start;
        if(lengthRay<=0.)discard;
        vec3 p=(eye+start*ray)/size+.5;
        vec3 stepDir=ray/size*lengthRay/300.;
        for(int i=0;i<300;i++){
          if(sampleAt(p)>iso){
            for(int j=0;j<4;j++){stepDir*=.5;p+=sampleAt(p)>iso?-stepDir:stepDir;}
            vec3 grad=vec3(sampleAt(p-vec3(delta.x,0,0))-sampleAt(p+vec3(delta.x,0,0)),
              sampleAt(p-vec3(0,delta.y,0))-sampleAt(p+vec3(0,delta.y,0)),
              sampleAt(p-vec3(0,0,delta.z))-sampleAt(p+vec3(0,0,delta.z)));
            vec3 n=normalize(normalMatrix*(grad/(delta*size)) + vec3(0,0,.001));
            float l=.30+.65*max(dot(n,normalize(vec3(-.4,.7,.8))),0.)+.12*abs(n.z);
            result=vec4(vec3(1.,.91,.78)*l,1.);return;
          }
          p+=stepDir;
        }discard;
      }`
    })
    const box=new T.Mesh(new T.BoxGeometry(size.x,size.y,size.z),material)
    box.applyMatrix4(rot);scene.add(box)
    camera.position.set(1.3,.75,1.65)
    const controls=new OrbitControls(camera,renderer.domElement)
    controls.minDistance=.96;controls.maxDistance=7;controls.enablePan=false
    const draw=()=>{
      material.uniforms.eye.value.copy(camera.position).applyMatrix4(rot.clone().invert())
      renderer.render(scene,camera)
    }
    paint.current=n=>{material.uniforms.iso.value=(n-v.lo)/range;draw()}
    controls.addEventListener('change',draw)
    node.append(renderer.domElement)
    const resize=new ResizeObserver(()=>{
      if(!node.clientWidth||!node.clientHeight)return
      camera.aspect=node.clientWidth/node.clientHeight
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(1,900/Math.max(node.clientWidth,node.clientHeight)))
      renderer.setSize(node.clientWidth,node.clientHeight);draw()
    })
    resize.observe(node)
    return ()=>{resize.disconnect();controls.dispose();renderer.domElement.remove();texture.dispose();material.dispose();box.geometry.dispose();renderer.dispose()}
  },[v])
  useEffect(()=>paint.current(cut),[cut])
  return <><div className="volume" ref={host}>{error&&'Для 3D необходим WebGL 2'}</div>
    <label>Порог плотности · {cut}<input type="range" min={v.lo} max={v.hi} value={cut} onChange={e=>set(+e.target.value)}/></label>
    <p>Пороговая поверхность КТ. Поверните модель пальцем или мышью. Мелкие структуры и края могут искажаться.</p></>
}
