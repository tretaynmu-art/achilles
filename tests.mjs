import {test} from 'node:test'
import {refine} from './src/refine.ts'
import {footprint} from './src/contact.ts'
import {contourEdges} from './src/section.ts'
import {grainMap} from './src/tissue.ts'
import {createAdaptiveQuality} from './src/quality.ts'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {describe} from './src/dictionary.ts'
import {landmarks} from './src/landmarks.ts'
import {guideMotionProgress,keys,normal,targets,tour} from './src/model.ts'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {stack,plane,decode} from './src/dicom.ts'
import {boneGroup,groups,offsetFor} from './src/bones.ts'
import {fieldTasks,attempt} from './src/field.ts'
import {fromHash,structureHash,searchable,matches} from './src/catalog.ts'

const file=readFileSync('public/ankle.glb')
const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
const parts=scene.children
const find=title=>parts.find(p=>p.userData.title===title)
const catalog=parts.map(({userData:{title,layer}})=>{
  const type=layer==='nail'?'skin':layer
  return {id:type+':'+title,title,layer:type}
})
test('Контуры трёх срезов остаются внутри соответствующей кости',()=>{
  for(const name of ['Tibia','Fibula','Talus','Calcaneus']){
    const geo=find(name).geometry
    geo.computeBoundingBox()
    const min=geo.boundingBox.min.toArray(),max=geo.boundingBox.max.toArray()
    for(let axis=0;axis<3;axis++){
      const points=contourEdges(geo,axis,(min[axis]+max[axis])/2)
      assert.ok(points.length>12)
      assert.equal(points.length%4,0)
      const u=axis===0?2:0,v=axis===1?2:1
      for(let j=0;j<points.length;j++){
        const k=j%2?v:u
        assert.ok(points[j]>=min[k]&&points[j]<=max[k])
      }
      assert.deepEqual(contourEdges(geo,axis,max[axis]+.05),[])
    }
  }
})
test('Контактная тень зависит от видимой геометрии и высоты над опорой',()=>{
  const shadow=geo=>footprint([geo],-.64).filter((_,i)=>i%4===3)
  const heel=find('Calcaneus').geometry
  const alpha=shadow(heel)
  assert.ok(alpha.some(a=>a>50))
  assert.ok(alpha.some(a=>a===0))
  assert.deepEqual(alpha,shadow(heel))
  assert.ok(!shadow(heel.clone().translate(0,1,0)).some(Boolean))
  assert.notDeepEqual(alpha,shadow(find('Fifth metatarsal bone').geometry))
})
test('Фактура тканей воспроизводится без внешних изображений',()=>{
  const a=grainMap(),b=grainMap()
  assert.ok(a.isData3DTexture&&a.generateMipmaps)
  assert.equal(a.image.data.length,a.image.width*a.image.height*a.image.depth*4)
  assert.deepEqual(a.image.data,b.image.data)
  assert.ok(a.image.data.some(x=>x<32)&&a.image.data.some(x=>x>200))
  a.dispose();b.dispose()
})
test('Ссылки различают 130 объектов, включая одноимённые мышцы и сухожилия',()=>{
  assert.equal(new Set(catalog.map(structureHash)).size,130)
  for(const part of catalog)assert.equal(fromHash(structureHash(part),catalog),part)
  for(const hash of ['','#','#__proto__','#structure=undefined','#structure=bone%3AFake','#structure=constructor']){
    assert.equal(fromHash(hash,catalog),undefined)
  }
})
test('Поиск: сокращения, синонимы, пробелы, ё и порядок слов',()=>{
  const search=(name,term)=>{
    const part=catalog.find(p=>p.title===name)
    const {ru,latin}=describe(name)
    return matches(searchable(part,ru,latin),term)
  }
  assert.ok(search('Calcaneal tendon','  Ахилл '))
  assert.ok(search('Fibula','лодыжка Наружная'))
  assert.ok(search('Anterior talofibular ligament','atfl'))
  assert.ok(search('Anterior talofibular ligament','связка таранно'))
  assert.ok(search('Anterior tibiofibular ligament','синдесмоз'))
  assert.ok(matches('трехглавая мышца','трёхглавая'))
  assert.equal(search('Talus','ATFL'),false)
  assert.equal(matches('abc','...'),false)
})
test('Разбор: 29 объектов скелета распределены по пяти отделам',()=>{
  const counts=groups.map(()=>0)
  for(const p of catalog.filter(p=>p.layer==='bone')){
    counts[boneGroup(p.title)]++
    const x=find(p.title).geometry.boundingSphere.center.x
    const offset=offsetFor(p.title,x)
    assert.ok(offset.every(Number.isFinite))
    assert.ok(offset.some(n=>n!==0))
  }
  assert.deepEqual(counts,[2,2,5,6,14])
})
test('Задания на модели: все ответы существуют, балл только с первой попытки',()=>{
  const ids=new Set(catalog.map(p=>p.id))
  for(const [index,task] of fieldTasks.entries()){
    assert.ok(task.choices.every(id=>ids.has(id)))
    assert.equal(task.choices.filter(id=>id===task.target).length,1)
    const state={score:0,index}
    const correct=attempt(state,task.target)
    assert.equal(correct.score,1)
    assert.equal(attempt(correct,task.target),correct)
    const wrong=attempt(state,task.choices.find(id=>id!==task.target))
    assert.equal(attempt(wrong,task.target).score,0)
    assert.equal(attempt({...state,hint:true},task.target).score,0)
  }
})
test('Сглаживание сохраняет исходные вершины и границы 17 структур',()=>{
  const targets=parts.filter(p=>['ligament','capsule'].includes(p.userData.layer))
  assert.equal(targets.length,17)
  for(const p of targets){
    const geometry=p.geometry.clone()
    geometry.computeBoundingBox()
    const bounds=geometry.boundingBox.clone()
    const before=geometry.attributes.position.array
    refine({geometry},p.userData.layer)
    assert.equal(geometry.index.count,p.geometry.index.count*4)
    assert.deepEqual(geometry.attributes.position.array.slice(0,before.length),before)
    assert.ok(geometry.boundingBox.equals(bounds))
    assert.ok(geometry.attributes.normal.array.every(Number.isFinite))
  }
})
test('Авторазрешение: медленные кадры снижают качество, быстрые восстанавливают',()=>{
  const q=createAdaptiveQuality()
  let t=0
  assert.equal(q.sample(t),1)
  for(let i=0;i<11;i++)assert.equal(q.sample(t+=34),1)
  assert.equal(q.sample(t+=34),0)
  for(let i=0;i<59;i++)assert.equal(q.sample(t+=16),0)
  assert.equal(q.sample(t+=16),1)
  for(let i=0;i<71;i++)assert.equal(q.sample(t+=16),1)
  assert.equal(q.sample(t+=16),2)
  q.reset()
  assert.equal(q.sample(t),1)
})
test('Авторазрешение: простой и одиночные кадры не считаются просадкой',()=>{
  const q=createAdaptiveQuality()
  let t=0
  for(let i=0;i<30;i++){
    assert.equal(q.sample(t+=1200),1)
    assert.equal(q.sample(t+=42),1)
  }
})
test('Фаза из учебного гида переносится в 3D без перехода к фазе возврата',()=>{
  assert.equal(guideMotionProgress(0),0)
  assert.equal(guideMotionProgress(1),.5)
  assert.equal(guideMotionProgress(Infinity),0)
  for(const t of [.1,.25,.5,.75,.9]){
    const strain=Math.sin(guideMotionProgress(t)*Math.PI)**2
    assert.ok(Math.abs(strain-t*t*(3-2*t))<1e-12)
  }
})
test('GLB: уникальные объекты, геометрия и слои',()=>{
  assert.equal(parts.length,130)
  assert.equal(new Set(parts.map(p=>p.userData.layer+':'+p.userData.title)).size,130)
  for(const p of parts){
    assert.ok(p.isMesh&&p.geometry.index.count>0)
    assert.ok(keys.includes(p.userData.layer)||p.userData.layer==='nail')
    assert.ok(p.geometry.attributes.position.array.every(Number.isFinite))
  }
})
test('Все карточки имеют русское и латинское названия и описание',()=>{
  for(const p of parts){
    const name=p.userData.title.replace(/ cartilage$/,'')
    const d=describe(name)
    assert.ok(/[А-Яа-я]/.test(d.ru)&&d.latin&&d.description,name)
  }
})
test('Ориентиры привязаны к реальным именам объектов и типам слоя',()=>{
  for(const name of ['Anterior talofibular ligament','Calcaneofibular ligament','Posterior talofibular ligament','Joint capsule']){
    const mesh=find(name)
    assert.ok(mesh,name)
    const note=landmarks(mesh.userData.title,mesh.userData.layer)
    assert.ok(note?.text)
    assert.match(note.source,/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/[0-9]+\/$/)
  }
  assert.equal(landmarks('Anterior talofibular ligament','bone'),undefined)
  assert.equal(landmarks('constructor','ligament'),undefined)
  assert.match(landmarks('Joint capsule','capsule').text,/условная оболочка/)
})
test('Левая сторона: малоберцовая кость и мизинец латеральнее',()=>{
  const x=name=>find(name).geometry.boundingSphere.center.x
  assert.ok(x('Fibula')>x('Tibia'))
  assert.ok(x('Fifth metatarsal bone')>x('First metatarsal bone'))
  assert.match(describe('Fibula').description,/наружную лодыжку/)
})
test('Начальные слои атласа, экскурсия и связки трёх примеров',()=>{
  assert.deepEqual(Object.keys(normal()).filter(k=>normal()[k]>0).sort(),['bone','cartilage','ligament'])
  assert.equal(tour.length,5)
  assert.equal(targets[0],'')
  for(const target of targets.slice(1))assert.equal(find(target).userData.layer,'ligament')
})
const series=(z,orientation=[1,0,0,0,1,0])=>({
  nx:2,ny:2,dx:.5,dy:.5,origin:[0,0,z],orientation,index:z,
  lo:0,hi:255,pixels:Float32Array.from([1,2,3,4],n=>n+4*z)
})
function values(v,mode,k){
  const p=plane(v,mode),bytes=new Uint8ClampedArray(p.nx*p.ny*4)
  p.draw(bytes,k,128,256)
  return [...bytes.filter((_,i)=>i%4===0)]
}
test('Сортировка серии и три плоскости LPS',()=>{
  const v=stack([series(2),series(0),series(1)])
  assert.equal(v.regular,true)
  assert.deepEqual(values(v,1,1),[5,6,7,8])
  assert.deepEqual(values(v,2,0),[9,11,5,7,1,3])
  assert.deepEqual(values(v,3,1),[11,12,7,8,3,4])
  assert.equal(plane(v,2).dy,1)
})
test('Переворот осей пациента при реконструкции',()=>{
  const v=stack([0,1,2].map(z=>series(z,[-1,0,0,0,-1,0])))
  assert.deepEqual(values(v,1,0),[4,3,2,1])
})
test('Неполная или неоднородная серия не допускает 3D',()=>{
  for(const z of [[0],[1,2],[0,1,4],[0,1,1]]){
    const v=stack(z.map(a=>series(a)))
    assert.equal(v.regular,false)
    assert.throws(()=>plane(v,1))
  }
  assert.throws(()=>decode(new Uint8Array(512)))
})
