import * as T from 'three'
import type {Layer} from './model'

// A small, deterministic, mipmapped volume. Sampling it in model coordinates
// keeps pores on the surface, even where planar UVs would stretch or meet.
export function grainMap(){
  const size=64
  const data=new Uint8Array(size**3*4)
  let seed=381
  for(let i=0;i<data.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    data[i]=seed>>>24
  }
  const tex=new T.Data3DTexture(data,size,size,size)
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
  tex.generateMipmaps=true
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
const common=`
  uniform highp sampler3D flecks;
  varying vec3 tissuePos;
  vec3 grain(vec3 p){
    return texture(flecks,p/64.).rgb*2.-1.;
  }
  // Fine detail fades before it becomes narrower than one display pixel.
  vec3 closeGrain(vec3 coord){
    vec3 ax=dFdx(coord),ay=dFdy(coord);
    float visible=1.-smoothstep(.75,2.4,max(length(ax),length(ay)));
    if(visible<=0.)return vec3(0.);
    return (textureGrad(flecks,coord/64.,ax/64.,ay/64.).rgb*2.-1.)*visible;
  }
`
const tissue:Record<Layer|'nail',string>={
  bone:`vec3 clouds=grain(tissuePos*13.);
    vec3 micro=closeGrain(tissuePos*514.+clouds);
    float pore=smoothstep(.35,.76,rough.r+.12*clouds.y+.16*fine.g);
    float tone=.085*clouds.x+.065*fine.b-.26*pore+.05*micro.b;
    diffuseColor.rgb*=1.+tone*vec3(.68,1.,1.42);
    bump=.00031*fine.r+.00017*rough.z-.0004*pore+.00007*micro.x;
    glossShift=.09*clouds.g+.07*fine.b+.12*pore;
    // Visible ends of the two truncated shafts. The medullary pattern is illustrative.
    if(tissuePos.y>1.4598){
      vec2 center=tissuePos.z>.075?vec2(.042,.206):vec2(.295,-.027);
      vec2 extent=tissuePos.z>.075?vec2(.067,.080):vec2(.034,.042);
      float radius=length((tissuePos.xz-center)/extent)+.135*fine.y;
      float marrow=1.-smoothstep(.75,1.08,radius);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.68,.42,.225)+.15*rough.z,marrow);
      bump+=.0006*marrow*fine.g;
    }`,
  skin:`vec3 blush=grain(tissuePos*8.5);
    vec3 pores=closeGrain(tissuePos*455.+.6*fine);
    float sole=1.-smoothstep(-.70,-.54,tissuePos.y+.008*blush.r);
    float toes=smoothstep(1.18,1.72,tissuePos.z+.32*tissuePos.x);
    float heel=1.-smoothstep(-.53,-.19,tissuePos.z);
    float ankle=exp(-dot(tissuePos.yz,tissuePos.yz)*10.)*smoothstep(.19,.35,abs(tissuePos.x));
    float warm=.54*toes+.36*heel+.29*ankle+.19*blush.r;
    diffuseColor.rgb*=1.+warm*vec3(.09,-.22,-.18)+sole*vec3(.055,.14,.12);
    diffuseColor.rgb*=1.+vec3(.045,.093,.13)*(blush.z+.48*fine.g)+.047*rough.z;
    float crease=sin(166.*tissuePos.y+68.*tissuePos.z+1.3*blush.r);
    float fold=smoothstep(.73,.99,crease)*exp(-pow(abs(tissuePos.y+.02)*8.,2.))*smoothstep(.18,.36,tissuePos.z);
    float pore=smoothstep(.28,.78,pores.y+.3*rough.g);
    diffuseColor.rgb*=1.-.067*fold-.118*pore;
    bump=.00015*rough.y+.00014*fine.x-.00022*pore-.00038*fold;
    glossShift=.08*blush.g+.06*rough.z+.05*sole;
    scatter=vec3(.083,.027,.014);`,
  nail:`vec3 ridges=grain(tissuePos*vec3(410.,15.,12.));
    diffuseColor.rgb*=1.+.052*ridges.b+.04*fine.x;
    bump=ridges.b*.00006;
    glossShift=ridges.g*.05;
    scatter=vec3(.085,.062,.047);`,
  cartilage:`vec3 frost=grain(tissuePos*24.);
    diffuseColor.rgb*=1.+.068*frost.x+.028*fine.z;
    bump=.00009*fine.g+.000053*rough.x;
    glossShift=.052*frost.y;
    scatter=vec3(.049,.084,.093);`,
  muscle:`vec3 bundles=grain(thread*vec3(37.,5.,37.));
    vec3 fiber=grain(thread*vec3(144.,7.,144.)+bundles*.46);
    vec3 micro=closeGrain(thread*vec3(425.,12.,425.)+fiber*.28);
    float fascia=smoothstep(.36,.79,bundles.g+.13*fiber.x);
    diffuseColor.rgb*=1.+.32*fiber.x+.18*bundles.r+.13*fine.y+.12*micro.y;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.57,.46),.18*fascia);
    bump=fiber.x*.00059+bundles.g*.0012+micro.g*.00016;
    glossShift=.06*fiber.g-.08*fascia;
    scatter=vec3(.056,.013,.009);`,
  tendon:`vec3 strands=grain(thread*vec3(62.,4.,62.));
    vec3 fiber=grain(thread*vec3(235.,7.,235.)+strands*.72);
    vec3 micro=closeGrain(thread*vec3(560.,9.,560.)+fiber*.26);
    diffuseColor.rgb*=1.+.26*fiber.z+.14*strands.x+.09*micro.z;
    bump=strands.x*.00056+fiber.z*.00036+micro.z*.00012;
    glossShift=.074*strands.g-.09*fiber.z;
    scatter=vec3(.067,.052,.04);`,
  ligament:`vec3 bundles=grain(thread*vec3(87.,8.,87.));
    vec3 fiber=grain(thread*vec3(345.,10.,345.)+bundles*.56);
    vec3 micro=closeGrain(thread*vec3(620.,10.,620.)+bundles*.36);
    diffuseColor.rgb*=1.+.24*fiber.z+.25*bundles.r+.062*fine.x+.10*micro.y;
    bump=bundles.r*.00083+fiber.z*.00028+micro.g*.00011;
    glossShift=.076*bundles.g-.08*fiber.z;
    scatter=vec3(.068,.056,.04);`,
  capsule:`vec3 weave=grain(thread*vec3(112.,17.,112.))+
    grain(thread*vec3(14.,106.,97.));
    diffuseColor.rgb*=1.+.09*weave.r+.06*fine.r;
    bump=.00034*weave.r;glossShift=.04*weave.g;`,
  vessel:`diffuseColor.rgb*=1.+.11*fine.y+.042*rough.z;
    bump=.00014*fine.x;glossShift=.056*fine.g;
    scatter=vec3(.039,.015,.013);`,
  nerve:`vec3 strand=grain(thread*vec3(198.,8.,198.));
    diffuseColor.rgb*=1.+.12*strand.r+.05*fine.g;
    bump=.00021*strand.r;glossShift=.043*strand.b;`
}
// Approximate the long axis in the undeformed mesh. This is a texture frame only.
function fiberFrame(geo:T.BufferGeometry){
  const pos=geo.getAttribute('position'), center=new T.Vector3(),v=new T.Vector3()
  for(let i=0;i<pos.count;i++)center.add(v.fromBufferAttribute(pos,i))
  center.divideScalar(pos.count)
  let xx=0,xy=0,xz=0,yy=0,yz=0,zz=0
  for(let i=0;i<pos.count;i++){
    const {x,y,z}=v.fromBufferAttribute(pos,i).sub(center)
    xx+=x*x;xy+=x*y;xz+=x*z;yy+=y*y;yz+=y*z;zz+=z*z
  }
  const covariance=new T.Matrix3().set(xx,xy,xz,xy,yy,yz,xz,yz,zz)
  v.set(0,0,0).setComponent([xx,yy,zz].indexOf(Math.max(xx,yy,zz)),1)
  for(let i=0;i<10;i++)v.applyMatrix3(covariance).normalize()
  const rotation=new T.Quaternion().setFromUnitVectors(v,new T.Vector3(0,1,0))
  return new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(rotation))
}
export function detail(mat:T.MeshStandardMaterial,layer:Layer|'nail',map:T.Data3DTexture,geo:T.BufferGeometry){
  const prev=mat.onBeforeCompile
  const key=mat.customProgramCacheKey()
  const frame=['ligament','tendon','muscle','nerve'].includes(layer)?fiberFrame(geo):new T.Matrix3()
  mat.customProgramCacheKey=()=>`${key}/${layer}`
  mat.onBeforeCompile=(shader,renderer)=>{
    prev.call(mat,shader,renderer)
    shader.uniforms.flecks={value:map}
    shader.uniforms.fiberFrame={value:frame}
    shader.vertexShader='varying vec3 tissuePos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      tissuePos=position;`)
    shader.fragmentShader='uniform mat3 fiberFrame;\n'+common+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 fine=grain(tissuePos*78.);
      vec3 rough=grain(tissuePos*248.+fine*.42);
      vec3 thread=fiberFrame*tissuePos;
      float bump=0.,glossShift=0.;
      vec3 scatter=vec3(0.);
      { ${tissue[layer]} }`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+glossShift,.2,.9);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        // Surface gradient from the actual height field, not screen-space jitter.
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 u=cross(dy,normal),v=cross(normal,dx);
        float det=dot(dx,u);
        vec3 slope=sign(det)*(dFdx(bump)*u+dFdy(bump)*v)/max(abs(det),1.e-10);
        normal=normalize(normal-slope*min(1.,.28/max(length(slope),.001)));`)
      .replace('#include <opaque_fragment>',`
        // Gentle edge fill approximates light returning through translucent tissue.
        float rim=1.-clamp(normal.z,0.,1.);
        outgoingLight+=scatter*diffuseColor.rgb*(.18+rim*rim);
        #include <opaque_fragment>`)
  }
}

export function sectionSurface(map:T.Data3DTexture,cortex:T.CanvasTexture,axis:{value:number}){
  return new T.ShaderMaterial({
    side:T.DoubleSide,stencilWrite:true,stencilRef:0,stencilFunc:T.NotEqualStencilFunc,
    uniforms:{flecks:{value:map},cortex:{value:cortex},axis},
    vertexShader:`varying vec3 tissuePos;void main(){
      tissuePos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:common+`uniform sampler2D cortex;uniform int axis;
    void main(){
      vec2 uv=axis==0?tissuePos.zy:axis==1?tissuePos.xz:tissuePos.xy;
      float rim=texture2D(cortex,(uv+1.)/3.).r;
      vec3 patchColor=grain(tissuePos*17.);
      vec3 fine=grain(tissuePos*244.+patchColor);
      float field=grain(tissuePos*115.+patchColor*.55).x+.31*fine.r;
      float alias=clamp(fwidth(field)*.33,.012,.16);
      float struts=1.-smoothstep(.035,.112+alias,abs(field));
      float cavity=smoothstep(.22,.62,tissuePos.y+.066*patchColor.g);
      vec3 marrow=mix(vec3(.48,.255,.128),vec3(.73,.48,.235),cavity);
      vec3 porous=marrow+patchColor.y*.052+fine.g*.076;
      vec3 solid=vec3(.89,.772,.59)+fine.y*.031;
      vec3 color=mix(porous,solid,struts*(1.-cavity*.82));
      color=mix(color,solid,clamp(rim*(1.16+.1*fine.x),0.,1.));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`
  })
}
