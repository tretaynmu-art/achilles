import * as T from 'three'
import {refine} from './refine'
import {AUTO_QUALITY,createAdaptiveQuality,type RenderMode,type RenderQuality} from './quality'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {keys,layers,naturalColors,targets,type Config,type Levels,type Part} from './model'
import {detail,grainMap,sectionSurface} from './tissue'
import {contactShadow} from './contact'
import {cortexMap} from './section'
import {shadeSkin} from './skin'
import {boneGroup,groups,offsetFor} from './bones'

const V=T.Vector3
const reduced=()=>document.documentElement.dataset.motion==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches
const lightMode=()=>document.documentElement.dataset.theme==='light'
const angles=[[1.75,.7,.86],[0,0,1],[1,0,0],[0,0,-1],[-1,0,0],[0,1,.001],[0,-1,.001],[.3,0,1]]
const marks:[string,string,number[],number,number][]=[
  ['Tibia','Большеберцовая кость',[0,.89,.06],-1,-31],
  ['Fibula','Малоберцовая кость',[.255,.57,0],1,-32],
  ['Anterior talofibular ligament','Передняя связка · ATFL',[.21,-.062,.087],1,-40],
  ['Talus','Таранная кость',[0,-.045,.255],-1,-49],
  ['Calcaneus','Пяточная кость',[.09,-.39,-.23],1,36],
  ['Fifth metatarsal bone','V плюсневая кость',[.435,-.49,.72],1,47],
  ['Tibiocalcaneal ligament','Дельтовидная связка',[-.20,-.06,.1],-1,-42],
  ['Anterior tibiofibular ligament','Передняя межберцовая',[.265,.14,.12],1,-49]
]
const getProjection=()=>new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,
  vertexShader:`varying vec3 N;void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 N; void main(){float z=abs(normalize(N).z);
    float cortex=.06/(z+.13)+.29*pow(1.-z,2.);
    float grain=fract(sin(dot(gl_FragCoord.xy,vec2(47.7,96.1)))*43758.5)-.5;
    gl_FragColor=vec4(.82,.92,1.,.052+cortex+.025*grain);}`
})
type Item=Part & {mesh:T.Mesh;mat:T.MeshStandardMaterial;center:T.Vector3;original?:T.BufferAttribute;tear:{value:number};group:number;offset:T.Vector3;deformed:boolean}
export function createScene(host:HTMLDivElement,cube:HTMLDivElement,onPick:(id?:string)=>void,onReady:(p:Part[])=>void,fail:()=>void,progress?:(percent:number)=>void,onStopOrbit?:()=>void){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true})
  const canvas=renderer.domElement, overlay=document.createElement('canvas'),ctx=overlay.getContext('2d')!
  overlay.className='labels'
  host.append(canvas,overlay)
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.01,50)
  camera.position.set(0,0,7)
  const control=new OrbitControls(camera,canvas)
  control.autoRotateSpeed=1.55
  canvas.setAttribute('aria-label','Интерактивная 3D-модель левой стопы. Для выбора с клавиатуры используйте список слоёв.')
  overlay.setAttribute('aria-hidden','true')
  control.minZoom=.42;control.maxZoom=14;control.zoomSpeed=1.35
  const sky=new T.HemisphereLight(0xfffbf3,0xcacdd3,.81)
  const rig=new T.Group()
  const ground=contactShadow()
  scene.add(rig,ground.plane)
  scene.add(sky)
  // Warm key, cool bounce, and a narrow rim. Only the key draws a depth map.
  const keyLight=new T.DirectionalLight(0xfff3e9,2.58)
  keyLight.position.set(-3.3,5.6,6.6)
  keyLight.castShadow=true
  keyLight.shadow.mapSize.set(1536,1536)
  Object.assign(keyLight.shadow.camera,{left:-2.15,right:2.15,top:2.15,bottom:-2.15,near:4,far:14})
  keyLight.shadow.camera.updateProjectionMatrix()
  keyLight.shadow.normalBias=.0032
  keyLight.shadow.bias=-.00014
  keyLight.shadow.radius=2.65
  keyLight.shadow.intensity=.78
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  rig.add(keyLight)
  for(const [x,y,z,p,color] of [[5,2,2,.72,0xd4e7fb],[2,4,-4,2.46,0xfff6e8],[-3,0,-4,1.08,0xbadcf4]]){
    const light=new T.DirectionalLight(color,p)
    light.position.set(x,y,z);rig.add(light)
  }
  const xray=getProjection(),items:Item[]=[],clip=new T.Plane()
  const map=grainMap(),spot={value:new V()},puff={value:0},bruise={value:0},age={value:0},repair={value:0}
  // Stencil winding count: cap only the pixels inside a cut bone.
  const mask=new T.Scene(),capScene=new T.Scene()
  const sides=[T.BackSide,T.FrontSide].map((side,i)=>new T.MeshBasicMaterial({
    side,depthTest:false,depthWrite:false,colorWrite:false,stencilWrite:true,
    stencilFunc:T.AlwaysStencilFunc,stencilZPass:i?T.DecrementWrapStencilOp:T.IncrementWrapStencilOp
  }))
  const cortex=cortexMap()
  const cap=new T.Mesh(new T.PlaneGeometry(8,8),sectionSurface(map,cortex.texture,cortex.axisUniform))
  capScene.add(cap)
  function capBones(){
    mask.clear()
    const cutShapes:T.BufferGeometry[]=[]
    for(const a of items){
      if(a.layer!=='bone'||!a.mesh.visible||!clip.intersectsBox(a.mesh.geometry.boundingBox!))continue
      cutShapes.push(a.mesh.geometry)
      for(const m of sides)mask.add(new T.Mesh(a.mesh.geometry,m))
    }
    if(!mask.children.length)return
    cortex.update(cutShapes,s.axis,clip.constant)
    renderer.autoClear=false
    renderer.render(mask,camera)
    renderer.clippingPlanes=[]
    clip.coplanarPoint(cap.position);cap.lookAt(cap.position.clone().add(clip.normal))
    renderer.render(capScene,camera)
    renderer.autoClear=true
  }
  let w=1,h=1,s:Config,disposed=false,raf=0,viewId=0
  let lastSpin=0
  let shift:{from:Levels;spread:number;start:number;duration:number}|undefined
  let framing:{from:number;to:number;start:number}|undefined
  let cardSpace=0
  let visible:Levels,spread=0
  function rotate(on:boolean){
    if(on)stopFlight()
    control.autoRotate=on
    lastSpin=performance.now()
    draw()
  }
  function interrupt(){
    stopFlight()
    if(control.autoRotate){rotate(false);onStopOrbit?.()}
  }
  function transition(next:Config){
    const now=performance.now()
    const sameRange=s&&s.mode===next.mode&&s.spread===next.spread&&s.levels===next.levels
    if(sameRange)return
    const stable=s&&s.mode==='atlas'&&!s.motion&&next.mode==='atlas'&&!next.motion||
      s&&s.mode==='surface'&&next.mode==='surface'
    const separate=next.mode==='exploded'&&(!s||s.mode!=='exploded'||Math.abs(s.spread-next.spread)>15)
    const fade=stable&&keys.some(k=>Math.abs(s.levels[k]-next.levels[k])>20)
    if(s&&items.length&&!reduced()&&!next.practice&&(separate||fade)){
      shift={from:{...visible},spread,start:now,duration:separate?590:290}
    }else{
      shift=undefined;visible=next.levels;spread=next.spread
    }
    if(s&&s.mode!==next.mode&&items.length&&!reduced()){
      host.getAnimations().forEach(a=>a.cancel())
      host.animate([{opacity:.64,scale:'.985'},{opacity:1,scale:'1'}],{duration:350,easing:'cubic-bezier(.18,.79,.22,1)'})
    }
  }
  function frameTransition(now:number){
    if(framing){
      const t=reduced()?1:T.MathUtils.clamp((now-framing.start)/330,0,1)
      cardSpace=T.MathUtils.lerp(framing.from,framing.to,1-(1-t)**3)
      if(t===1)framing=undefined
      else draw()
      fit()
    }
    if(!shift)return
    const t=T.MathUtils.clamp((now-shift.start)/shift.duration,0,1)
    if(t>=1||reduced()){
      shift=undefined;visible=s.levels;spread=s.spread
      return
    }
    const mix=1-(1-t)**3
    visible={...s.levels}
    for(const k of keys)visible[k]=T.MathUtils.lerp(shift.from[k],s.levels[k],mix)
    spread=T.MathUtils.lerp(shift.spread,s.spread,mix)
    draw()
  }
  let links:{left:number;top:number;width:number;id:string}[]=[]
  const fit=()=>{
    // Keep the full canvas for interaction and export. Shift the projection
    // into the part of the screen left free by the information card.
    const stacked=window.innerWidth<=660&&(window.innerHeight>590||window.innerWidth<=450)
    const right=stacked?0:cardSpace*Math.min(w*.44,window.innerWidth<=1050?310:370)
    const bottom=cardSpace*(stacked?Math.min(h*.41,360)+108:78)
    const top=cardSpace*(stacked?82:38)
    const boxW=w-right,boxH=Math.max(100,h-bottom-top)
    const pad=boxW<600?1.44:1.37
    const scale=Math.max(1.11*pad/boxH,(boxW<520?1.32:1.48)/boxW)
    camera.top=h*scale
    camera.bottom=-camera.top
    camera.right=w*scale
    camera.left=-camera.right
    if(cardSpace)camera.setViewOffset(w,h,right/2,(bottom-top)/2,w,h)
    else camera.clearViewOffset()
  }
  let flight=0
  function stopFlight(){cancelAnimationFrame(flight);flight=0}
  control.addEventListener('start',interrupt)
  const view=(index=0,zoom=1)=>{
    interrupt()
    viewId=index
    control.target.set(.19,.21,index===0?.53:.64)
    camera.position.set(...angles[index] as [number,number,number]).normalize().multiplyScalar(7).add(control.target)
    camera.zoom=zoom;camera.updateProjectionMatrix();control.update();draw()
  }
  // Follow the shorter camera arc. The first pointer gesture interrupts immediately.
  function glide(index:number){
    if(reduced()){
      view(index,s.mode==='exploded'?.72:1)
      if(s.mode==='exploded')frameBones(s.spread)
      return
    }
    interrupt()
    viewId=index
    const fromTarget=control.target.clone()
    const from=camera.position.clone().sub(fromTarget).normalize()
    const end=new V(...angles[index]).normalize()
    const turn=new T.Quaternion().setFromUnitVectors(from,end)
    const toTarget=s.mode==='exploded'?boneCenter(s.spread):new V(.19,.21,index===0?.53:.64)
    const start=performance.now(),fromZoom=camera.zoom,toZoom=s.mode==='exploded'?boneZoom(s.spread):1
    function advance(now:number){
      if(disposed)return
      const progress=T.MathUtils.clamp((now-start)/440,0,1),t=progress*progress*(3-2*progress)
      control.target.lerpVectors(fromTarget,toTarget,t)
      camera.position.copy(from).applyQuaternion(new T.Quaternion().slerp(turn,t)).multiplyScalar(7).add(control.target)
      camera.zoom=T.MathUtils.lerp(fromZoom,toZoom,t)
      camera.updateProjectionMatrix();control.update();draw()
      flight=progress<1?requestAnimationFrame(advance):0
    }
    flight=requestAnimationFrame(advance)
  }
  const boneCenter=(spread:number)=>new V(.19,.21+.0006*spread,.57+.0036*spread)
  const boneZoom=(spread:number)=>1/(1+spread*.0051)
  function frameBones(spread:number){
    stopFlight()
    camera.position.sub(control.target)
    control.target.copy(boneCenter(spread))
    camera.position.add(control.target)
    camera.zoom=boneZoom(spread)
    camera.updateProjectionMatrix();control.update();draw()
  }
  const focus=(id?:string,useOffset=true)=>{
    stopFlight()
    const item=items.find(a=>a.id===id)
    const center=item?item.center.clone():new V(0,-.11,0)
    if(item&&useOffset)center.add(item.mesh.position)
    camera.position.sub(control.target).add(center);control.target.copy(center)
    camera.zoom=item?Math.min(4.5,1.16/Math.max(.15,item.mesh.geometry.boundingSphere!.radius)):2.12
    camera.updateProjectionMatrix();control.update();draw()
  }
  function approach(id?:string){
    interrupt()
    if(reduced()){focus(id);return}
    const item=items.find(a=>a.id===id)
    const target=item?item.center.clone().add(item.mesh.position):new V(0,-.11,0)
    const scale=item?Math.min(4.5,1.16/Math.max(.15,item.mesh.geometry.boundingSphere!.radius)):2.12
    const from=control.target.clone(),offset=camera.position.clone().sub(from)
    const start=performance.now(),initialZoom=camera.zoom
    function advance(now:number){
      if(disposed)return
      const progress=T.MathUtils.clamp((now-start)/480,0,1),t=1-(1-progress)**3
      control.target.lerpVectors(from,target,t)
      camera.position.copy(control.target).add(offset)
      camera.zoom=T.MathUtils.lerp(initialZoom,scale,t)
      camera.updateProjectionMatrix();control.update();draw()
      flight=progress<1?requestAnimationFrame(advance):0
    }
    flight=requestAnimationFrame(advance)
  }
  const zoom=(factor:number)=>{
    stopFlight()
    camera.zoom=T.MathUtils.clamp(camera.zoom*factor,.42,14)
    camera.updateProjectionMatrix();draw()
  }
  const adaptive=createAdaptiveQuality()
  let graphicsMode:RenderMode=1,quality:RenderQuality=1,studio=true,natural=true
  let shadowState=''
  const sizeCanvas=(schedule=true)=>{
    w=host.clientWidth||1;h=host.clientHeight||1
    const ratio=Math.min([.8,1.8,2][quality],Math.max(quality===2?1.5:1,window.devicePixelRatio),Math.sqrt([850000,2300000,4000000][quality]/(w*h)))
    renderer.setPixelRatio(ratio);renderer.setSize(w,h)
    canvas.dataset.renderQuality=String(quality)
    overlay.width=w*ratio;overlay.height=h*ratio
    ctx.setTransform(ratio,0,0,ratio,0,0)
    fit();if(schedule)draw()
  }
  const resize=new ResizeObserver(()=>{
    if(disposed)return
    sizeCanvas(false)
    cancelAnimationFrame(raf)
    render()
  })
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  loader.load('./ankle.glb',data=>{
    if(disposed)return
    data.scene.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return
      const {title,layer:raw}=obj.userData
      if(!raw)return
      const layer=raw==='nail'?'skin':raw as Part['layer']
      const id=`${layer}:${title}`
      refine(obj,layer)
      const geo=obj.geometry
      geo.computeBoundingSphere();geo.computeBoundingBox()
      const mat=new T.MeshStandardMaterial({
        roughness:raw==='nail'?.32:({cartilage:.29,bone:.64,ligament:.46,capsule:.38,skin:.56,tendon:.42,muscle:.49,vessel:.4,nerve:.47})[layer],
        side:T.DoubleSide,vertexColors:!!geo.attributes.color
      })
      const tear={value:0}
      if(title==='Skin'){
        // The GLB is cut at a common height. Give the opaque outer surface
        // priority over the coplanar caps of the bones and muscles below it.
        mat.polygonOffset=true
        mat.polygonOffsetFactor=-1
        mat.polygonOffsetUnits=-4
        mat.onBeforeCompile=shader=>{
          Object.assign(shader.uniforms,{spot,puff,bruise,age})
          shader.vertexShader='uniform vec3 spot; uniform float puff; varying vec3 delta;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
            delta=position-spot;
            transformed+=normal*puff*0.10*exp(-dot(delta,delta)*9.0);`)
          shader.fragmentShader='uniform float bruise,age,puff; varying vec3 delta;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
            vec3 q=delta+vec3(0.,.14+age*.12,0.);
            q.y+=q.z*.19;
            q+=grain(tissuePos*16.)*.04;
            q*=vec3(1.,1.8,.58);
            float stain=exp(-dot(q,q)*23.)*(.91+.3*grain(tissuePos*38.).x);
            vec3 tint=mix(vec3(.13,.038,.112),vec3(.46,.29,.066),age);
            diffuseColor.rgb*=1.-vec3(.02,.24,.25)*puff*exp(-dot(delta,delta)*10.);
            diffuseColor.rgb=mix(diffuseColor.rgb,tint,min(.94,bruise*stain*1.6));`)
        }
      }
      if(targets.includes(title)){
        const bounds=geo.boundingBox!,size=bounds.getSize(new V())
        const local=new Float32Array(geo.attributes.position.count*3)
        const pos=geo.attributes.position
        for(let i=0;i<pos.count;i++){
          const v=new V().fromBufferAttribute(pos,i).sub(bounds.min).divide(size)
          local.set([title===targets[1]?v.z:v.y,title===targets[1]?v.y:v.z,v.x],i*3)
        }
        geo.setAttribute('bundle',new T.BufferAttribute(local,3))
        mat.onBeforeCompile=shader=>{
          shader.uniforms.uTear=tear;shader.uniforms.repair=repair
          shader.vertexShader='attribute vec3 bundle; varying vec3 vBundle;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBundle=bundle;')
          shader.fragmentShader='uniform float uTear,repair; varying vec3 vBundle;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
            float fiber=sin(vBundle.y*135.+2.*sin(vBundle.x*4.));
            float band=abs(vBundle.x-.51+.026*fiber+.017*sin(58.*vBundle.z));
            float gap=uTear>2.5?.119:uTear>1.5?.083:.03;
            if(uTear>.5 && (uTear>2.5||vBundle.y<(uTear>1.5?.56:.13)) && band<gap){
              if(band<gap*(1.-repair)&&fiber<1.-2.*repair)discard;
              diffuseColor.rgb=mix(vec3(.43,.11,.08),vec3(.35,.76,.62),repair);
            }
            diffuseColor.rgb *= 0.99 + 0.031 * fiber;`)
        }
      }
      detail(mat,raw==='nail'?'nail':layer,map,geo)
      obj.material=mat
      const center=geo.boundingBox!.getCenter(new V())
      items.push({mesh:obj,title,layer,id,mat,tear,center,group:boneGroup(title),offset:new V(...offsetFor(title,center.x)),deformed:false,
        original:layer==='ligament'?geo.attributes.position.clone():undefined})
    })
    if(!items.length){fail();return}
    const skin=items.find(a=>a.title==='Skin')
    if(skin){
      shadeSkin(skin.mesh.geometry,items.filter(a=>a.layer==='vessel'&&a.title.endsWith(' vein')).map(a=>a.mesh.geometry))
      skin.mat.vertexColors=true
    }
    scene.add(data.scene)
    onReady(items.map(({id,title,layer})=>({id,title,layer})))
    draw()
  },e=>{if(!disposed&&e.lengthComputable&&e.total)progress?.(Math.min(100,Math.round(e.loaded*100/e.total)))},()=>{if(!disposed)fail()})
  function style(example:boolean){
    const xr=s.mode==='xray',slice=s.mode==='slice',separate=s.mode==='exploded'
    const shadows=quality!==0&&!xr&&!slice
    keyLight.castShadow=shadows
    const footprint:T.BufferGeometry[]=[]
    const surface=visible.skin>80&&!s.hidden.includes('skin:Skin')
    const showFloor=!xr&&!slice&&!separate&&!s.solo&&!s.motion&&!s.practice&&!s.compare
    let casters=''
    const ranges=[[-.42,.8],[-.71,1.47],[-.56,1.9]]
    const [min,max]=ranges[s.axis]
    clip.normal.set(0,0,0).setComponent(s.axis,-1);clip.constant=min+(max-min)*s.cut/100
    renderer.clippingPlanes=slice?[clip]:[]
    const stage=s.healing
    const amount=example&&s.motion&&stage<0?Math.sin(s.progress*Math.PI)**2:0
    spot.value.set(...(s.motion===1?[.37,-.06,.08]:s.motion===2?[-.286,.035,.075]:[.25,.18,.21]) as [number,number,number])
    puff.value=example&&s.surfaceDemo&&s.swelling?([.12,.84,1,.65,.42,.24,.17,.1,.05][stage]??1):0
    bruise.value=example&&s.surfaceDemo&&s.bruise?([0,.42,1,.82,.39,.11,.03,0,0][stage]??1):0
    age.value=T.MathUtils.clamp((stage-2)/2,0,1)
    repair.value=example?([0,0,.03,.18,.36,.53,.66,.8,.93][stage]??0)*(s.degree===3?.64:1):0
    const rot=new T.Euler(s.motion===1?amount*.16:0,s.motion===3?amount*.31:0,s.motion===1?-amount*.34:s.motion===2?amount*.27:0)
    const talusRot=new T.Euler(rot.x,rot.y*.8,rot.z*.35)
    for(const a of items){
      const {mesh,layer,mat,title,id}=a
      const hit=s.selected===id
      const level=separate&&s.boneGroup>=0&&s.boneGroup!==a.group&&!hit?12:visible[layer]
      mesh.visible=(xr||separate?layer==='bone':level>0)&&(!s.solo||hit)&&!s.hidden.includes(id)
      if(!mesh.visible)continue
      if(separate)mesh.position.copy(a.offset).multiplyScalar(spread/100)
      else mesh.position.set(0,0,0)
      mesh.material=xr?xray:mat
      if(showFloor&&(surface?title==='Skin':layer==='bone'))footprint.push(mesh.geometry)
      mesh.castShadow=shadows&&level>=98&&!(example&&title===targets[s.motion])
      if(mesh.castShadow)casters+=mesh.id+','
      mesh.receiveShadow=shadows&&level>=80
      mat.opacity=level/100
      if(mat.transparent!==(level<100)){
        mat.transparent=level<100;mat.depthWrite=!mat.transparent;mat.needsUpdate=true
      }
      mesh.renderOrder=layer==='skin'?4:layer==='capsule'?3:1
      const target=example&&title===targets[s.motion]
      a.tear.value=target&&(stage>=0||s.progress>=.48)?s.degree:0
      const color=separate?groups[a.group].color:title==='Nail plate (foot)'?'#ecc4b6':
        layer==='vessel'&&title.includes('vein')?(natural?'#666d99':'#538edb'):
        natural?naturalColors[layer]:layers[layer][1]
      mat.color.set(target&&s.highlight?['','#ffcf38','#ff7a28','#fa3348'][s.degree]:hit?'#55e4d7':color)
      if(target&&s.highlight)mat.color.lerp(new T.Color(color),stage>=0?repair.value:Math.max(0,1-s.progress*2.2)*.82)
      mat.emissive.set(hit||target&&s.highlight?mat.color:0).multiplyScalar(.16)
      const fixed=/^(Tibia|Fibula)( |$)/.test(title)&&!title.startsWith('Tibial')
      if(layer==='ligament'){
        if(!a.deformed&&!amount)continue
        a.deformed=!!amount
        const pos=mesh.geometry.attributes.position
        const bounds=mesh.geometry.boundingBox!
        const p=new V(),q=new V()
        for(let i=0;i<pos.count;i++){
          p.fromBufferAttribute(a.original!,i)
          const t=T.MathUtils.clamp((bounds.max.y-p.y)/(bounds.max.y-bounds.min.y||1),0,1)
          if(title.includes('tibiofibular')) p.x+=t*amount*.035
          else if(title.includes('talocalcaneal'))p.applyEuler(talusRot).lerp(q.fromBufferAttribute(a.original!,i).applyEuler(rot),t)
          else p.lerp(q.copy(p).applyEuler(/talofibular|tibiotalar/i.test(title)?talusRot:rot),/tibio|fibular/i.test(title)?t:1)
          pos.setXYZ(i,p.x,p.y,p.z)
        }
        pos.needsUpdate=true
      }else if(!fixed&&layer!=='capsule')mesh.rotation.copy(title.startsWith('Talus')?talusRot:rot)
      if(!separate&&(title==='Fibula'||title==='Fibula cartilage'))mesh.position.x=s.motion===3?amount*.035:0
    }
    // Panning, zooming and changing an annotation do not change the shadow map.
    const key=shadows?[rig.quaternion.toArray(),casters,separate?spread:0,amount,s.motion,puff.value].join('|'):''
    renderer.shadowMap.needsUpdate=shadows&&key!==shadowState
    shadowState=key
    const elevation=(camera.position.y-control.target.y)/7
    const strength=T.MathUtils.smoothstep(elevation,.035,.28)*(1-T.MathUtils.smoothstep(elevation,.55,.98))
    ground.update(footprint,surface,strength*(surface?visible.skin:visible.bone)*.0039)
  }
  function annotate(){
    ctx.clearRect(0,0,w,h);links=[]
    if(!s.labels||s.mode!=='atlas'||s.compare||s.levels.skin>40||s.solo||s.selected)return
    for(const [name,text,point,side,offset] of marks){
      const item=items.find(a=>a.title===name)
      if(!item?.mesh.visible||s.motion&&name!==targets[s.motion]||!s.motion&&targets.slice(2).includes(name))continue
      const p=new V(...point)
      if(item.layer==='ligament'){
        new T.Box3().setFromBufferAttribute(item.mesh.geometry.attributes.position as T.BufferAttribute).getCenter(p)
      }
      p.applyMatrix4(item.mesh.matrixWorld).project(camera)
      const x=(p.x+1)*w/2,y=(1-p.y)*h/2
      const light=lightMode()
      const size=w<780?11:12
      ctx.font=`700 ${size}px "Manrope Variable","Segoe UI",sans-serif`
      const compact=s.motion>0&&w<610
      const label=compact?['','ATFL','Дельтовидная','Синдесмоз'][s.motion]:text
      const dir=compact?(x<w*.45?1:-1):side
      const width=ctx.measureText(label).width+22
      const end=T.MathUtils.clamp(x+dir*Math.min(w*.15,165),dir<0?width+12:10,w-(dir>0?width+(topNearTools(y,h)?w<660?52:80:18):15))
      const top=y+offset
      const left=end-(dir<0?width:0)
      if((end-x)*dir<35||top<85||top>h-118||x<0||x>w||links.some(t=>Math.abs(t.top-top)<34&&left<t.left+t.width+5&&left+width+5>t.left))continue
      ctx.lineWidth=1.15;ctx.strokeStyle=light?'#548887a8':'#d2e7c596'
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dir*35,top);ctx.lineTo(end,top);ctx.stroke()
      ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fillStyle=light?'#00695d2b':'#182a1e88';ctx.fill()
      ctx.beginPath();ctx.arc(x,y,5.5,0,Math.PI*2);ctx.fillStyle=light?'white':'#182a1ece';ctx.fill()
      ctx.beginPath();ctx.arc(x,y,3.7,0,Math.PI*2);ctx.fillStyle=light?'#007669':'#d4f6b6';ctx.fill()
      ctx.save()
      ctx.fillStyle=light?'#fffffff5':'#202720f5';ctx.strokeStyle=light?'#c9dddf':'#63715e'
      ctx.shadowColor=light?'#1e404e19':'#0002';ctx.shadowBlur=10;ctx.shadowOffsetY=3
      ctx.beginPath();ctx.roundRect(left,top-16,width,32,11);ctx.fill()
      ctx.shadowColor='transparent';ctx.stroke();ctx.restore()
      ctx.fillStyle=light?'#233b44':'#f8f6e8';ctx.fillText(label,left+11,top+4)
      links.push({left,top,width,id:item.id})
    }
  }
  function topNearTools(y:number,height:number){return Math.abs(y-height*.48)<195}
  function render(time?:number){
    raf=0
    if(!s||disposed)return
    const now=time??performance.now()
    if(control.autoRotate){
      control.update(T.MathUtils.clamp((now-lastSpin)/1000,0,.08))
      lastSpin=now
      draw()
    }
    frameTransition(now)
    if(studio)rig.quaternion.copy(camera.quaternion)
    else rig.quaternion.identity()
    if(graphicsMode===AUTO_QUALITY&&time!==undefined){
      const next=adaptive.sample(time)
      if(next!==quality){quality=next;sizeCanvas(false)}
    }
    const compare=s.compare&&s.motion>0
    if(compare){
      const split=Math.round(w*(s.dual?.5:s.split/100))
      renderer.setScissorTest(true)
      for(const right of [false,true]){
        renderer.setScissor(right?split:0,0,right?w-split:split,h)
        if(s.dual)renderer.setViewport(right?split:0,-h/4,w/2,h*1.5)
        style(right);renderer.render(scene,s.dual?comparisonCamera():camera)
      }
      renderer.setScissorTest(false)
      renderer.setViewport(0,0,w,h)
    }else{style(true);renderer.render(scene,camera);if(s.mode==='slice')capBones()}
    const m=new T.Matrix4().extractRotation(camera.matrixWorldInverse)
    const flip=new T.Matrix4().makeScale(1,-1,1)
    cube.style.transform=`matrix3d(${m.premultiply(flip).multiply(flip).elements.join(',')})`
    canvas.style.filter=s.mode==='xray'?`brightness(${s.brightness}%) contrast(${s.contrast}%)`:''
    annotate()
  }
  function comparisonCamera(){
    const cam=camera.clone()
    cam.left/=3;cam.right/=3;cam.zoom*=.68;cam.updateProjectionMatrix()
    return cam
  }
  function draw(){if(!raf)raf=requestAnimationFrame(render)}
  const ray=new T.Raycaster()
  let down=[0,0]
  canvas.onpointerdown=e=>{down=[e.clientX,e.clientY]}
  canvas.onclick=e=>{
    if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
    const x=e.offsetX,y=e.offsetY
    const link=links.find(b=>x>b.left&&x<b.left+b.width&&Math.abs(y-b.top)<15)
    if(link){onPick(link.id);return}
    const dual=s.compare&&s.dual
    if(s.compare&&x<w*(dual?.5:s.split/100)){style(false);scene.updateMatrixWorld()}
    ray.setFromCamera(new T.Vector2(dual?(x%(w/2))/w*4-1:x/w*2-1,(1-y/h*2)/(dual?1.5:1)),dual?comparisonCamera():camera)
    const intersect=ray.intersectObjects(items.filter(a=>a.mesh.visible&&(s.mode!=='exploded'||s.boneGroup<0||s.boneGroup===a.group)).map(a=>a.mesh))
      .find(i=>s.mode!=='slice'||clip.distanceToPoint(i.point)>=0)
    onPick(items.find(a=>a.mesh===intersect?.object)?.id);draw()
  }
  const png=()=>{
    shift=undefined;visible=s.levels;spread=s.spread
    render()
    const save=document.createElement('canvas'),c=save.getContext('2d')!
    save.width=Math.max(canvas.width,890);save.height=canvas.height+120
    const light=lightMode()&&s.mode!=='xray'
    c.fillStyle=s.mode==='xray'?'#03060a':light?'#edf3f4':'#161b17';c.fillRect(0,0,save.width,save.height)
    const left=(save.width-canvas.width)/2
    c.filter=canvas.style.filter||'none';c.drawImage(canvas,left,0);c.filter='none';c.drawImage(overlay,left,0)
    c.fillStyle=light?'#172b34':'white';c.font='16px sans-serif'
    if(s.compare){
      c.fillRect(left+canvas.width*(s.dual?.5:s.split/100),0,1,canvas.height)
    }
    if(s.mode==='exploded')c.fillText('Учебная разборка · Положение и цвет костей изменены для наглядности',18,save.height-95)
    else if(s.healing>=0)c.fillText('Учебный пример заживления · '+['Момент травмы','24 часа','3 дня','7 дней','14 дней','21 день','30 дней','6 недель','12 недель'][s.healing]+' · Сроки и изменения тканей условны',18,save.height-95)
    else if(s.surfaceDemo)c.fillText('Учебный пример · Возможные внешние признаки, условная локализация',18,save.height-95)
    else if(s.motion)c.fillText(`Учебный пример · ${['','Инверсия','Эверсия','Наружная ротация'][s.motion]} · ${['','I: небольшое повреждение','II: частичный разрыв','III: полный разрыв'][s.degree]} · Условная механика движения`,18,save.height-95)
    else if(s.levels.capsule)c.fillText('Оболочка капсулы показана схематично',18,save.height-95)
    c.fillText('L · Левая нога   /   Образовательная симуляция'+(s.compare?'   /   Слева — атлас, справа — пример':''),18,save.height-70)
    c.fillText(s.mode==='xray'?'Схематическая проекция костей':Object.entries(layers).filter(([k])=>s.levels[k as Part['layer']]).map(([,v])=>v[0]).join(' · '),18,save.height-43)
    c.fillText('Z-Anatomy · BodyParts3D / DBCLS · Адаптация · CC BY-SA 4.0 · creativecommons.org/licenses/by-sa/4.0/',18,save.height-15)
    const a=document.createElement('a');a.href=save.toDataURL();a.download='atlas-L.png';a.click()
  }
  control.addEventListener('change',draw);resize.observe(host);view()
  return {view,focus,zoom,png,glide,frameBones,approach,rotate,redraw:draw,graphics(mode:RenderMode,follow:boolean,naturalTones=true){
    studio=follow
    natural=naturalTones
    sky.intensity=studio?.81:1.02
    if(mode!==graphicsMode){
      graphicsMode=mode;adaptive.reset()
      const next=mode===AUTO_QUALITY?1:mode
      if(next!==quality){quality=next;sizeCanvas();return}
    }
    draw()
  },update(next:Config){
    transition(next)
    const desired=Number(!!next.selected&&!next.compare&&!next.motion&&!next.practice)
    if(desired!==(framing?.to??cardSpace)){
      if(!s||next.compare||next.motion||next.practice||reduced()){
        framing=undefined;cardSpace=desired;fit()
      }else framing={from:cardSpace,to:desired,start:performance.now()}
    }
    s=next
    draw()
  },currentView:()=>viewId,
    destroy(){
      disposed=true;resize.disconnect();stopFlight();cancelAnimationFrame(raf);control.dispose()
      items.forEach(a=>{a.mesh.geometry.dispose();a.mat.dispose()})
      cortex.texture.dispose();ground.dispose();cap.material.dispose();cap.geometry.dispose();sides.forEach(m=>m.dispose())
      keyLight.shadow.dispose();map.dispose();xray.dispose();renderer.dispose();canvas.remove();overlay.remove()
    }}
}
