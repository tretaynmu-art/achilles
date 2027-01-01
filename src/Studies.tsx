import {useEffect,useMemo,useRef,useState} from 'react'
import {ChevronLeft, ChevronRight,FileImage, FolderOpen, LockKeyhole, X, ScanLine, ArrowUpRight} from 'lucide-react'
import {plane,readStudies,type Volume} from './dicom'
import VolumeView from './VolumeView'
import './studies.css'

const he='https://doi.org/10.3389/fspor.2024.1488082'
const examples=[
  ['МРТ','Три плоскости','planes-mr.jpg','Сверху слева — фронтальный срез, справа — аксиальный. Снизу слева — сагиттальный срез, справа — положение плоскостей в объёме. Цветные линии добавлены исследователями.','He и соавт. · Рис. 4 · CC BY 4.0',he],
  ['3D','Связка ATFL','atfl-mr.jpg','Синим выделена передняя таранно-малоберцовая связка. На реконструкциях по МРТ: a — целая связка, b — частичный отрыв, c — полный отрыв. На d и e красным отмечены оторвавшиеся костные фрагменты. Это разные случаи, а не этапы одной травмы.','He и соавт. · Рис. 3 · CC BY 4.0',he],
  ['КТ','Перелом и синдесмоз','ankle-ct.jpg','Пример перелома с отрывом фрагментов в области межберцовых связок. A — срез КТ, B — схема, C–F — реконструкция. G–J — рентгенограммы после операции и удаления фиксаторов. Этот пример не описывает обычное растяжение.','Yao и соавт. · Рис. 3 · CC BY 4.0','https://doi.org/10.1186/s13018-024-05156-2'],
  ['Фото','Отёк у лодыжки','sprain.jpg','Сравните контуры наружных лодыжек. На левой стороне фотографии припухлость сглаживает костные ориентиры. По внешнему виду определить повреждённую связку или степень разрыва нельзя.','OdraciRRicardo · Wikimedia Commons · Public domain','https://commons.wikimedia.org/wiki/File:Sprained_ankle_30min.jpg']
]
function Viewer({v}:{v:Volume}){
  const [axis,orient]=useState(0),[slice,seek]=useState(Math.floor(v.frames.length/2))
  const [center,level]=useState(v.center),[width,windowWidth]=useState(v.width)
  const canvas=useRef<HTMLCanvasElement>(null)
  const cut=useMemo(()=>plane(v,axis===4?0:axis),[v,axis])
  useEffect(()=>{
    if(!canvas.current)return
    const ctx=canvas.current.getContext('2d')!
    const img=ctx.createImageData(cut.nx,cut.ny)
    cut.draw(img.data,slice,center,width)
    ctx.putImageData(img,0,0)
  },[cut,slice,center,width])
  const ct=v.frames[0].modality==='CT'
  const move=(n:number)=>seek(val=>Math.min(cut.count-1,Math.max(0,val+n)))
  return <div className="viewer">
    <div className="planes">{['Исходный','Аксиальный','Сагиттальный','Фронтальный','3D КТ'].map((name,i)=>
      (i===0||v.regular&&(i!==4||ct))&&<button key={i} aria-pressed={i===axis} onClick={()=>{orient(i);seek(Math.floor(plane(v,i===4?0:i).count/2))}}>{name}</button>)}</div>
    {axis===4?<VolumeView v={v}/>:<>
      <div className="scanImage" onWheel={e=>move(Math.sign(e.deltaY))}>
        <canvas width={cut.nx} height={cut.ny} ref={canvas} style={{aspectRatio:`${cut.nx*cut.dx}/${cut.ny*cut.dy}`,width:`min(100%, ${cut.nx*cut.dx/(cut.ny*cut.dy)*100}cqh)`,height:'auto'}}/>
      </div>
      <div className="scrubber"><button onClick={()=>move(-1)} aria-label="Предыдущий срез"><ChevronLeft/></button>
        <input aria-label="Срез" type="range" min={0} max={cut.count-1} value={slice} onChange={e=>seek(+e.target.value)}/>
        <button onClick={()=>move(1)} aria-label="Следующий срез"><ChevronRight/></button>{slice+1} / {cut.count}</div>
      <div className="windowControls">
        <label>Ширина окна · {Math.round(width)}<input type="range" min={1} max={Math.max(2,v.width,v.hi-v.lo)} value={width} onChange={e=>windowWidth(+e.target.value)}/></label>
        <label>Уровень · {Math.round(center)}<input type="range" min={Math.min(v.lo,v.center)} max={Math.max(v.hi,v.center)} value={center} onChange={e=>level(+e.target.value)}/></label>
        <button onClick={()=>{windowWidth(v.width);level(v.center)}}>Сброс</button>
      </div>
      <p>{v.regular?'Дополнительные плоскости рассчитаны из исходных срезов.':'Доступны исходные срезы. Для других плоскостей нужна равномерная серия с известной ориентацией.'} Только для обучения.</p>
    </>}
  </div>
}
export default function Studies({close}:{close:()=>void}){
  const [example,show]=useState(0),[volumes,load]=useState<Volume[]>([]),[index,pick]=useState(0)
  const [message,note]=useState(''),[busy,wait]=useState(false)
  const token=useRef(0)
  const dismiss=useRef<HTMLButtonElement>(null)
  const [big,magnify]=useState(false)
  const [kind,title,src,text,credit,link]=examples[example]||[]
  useEffect(()=>{
    dismiss.current?.focus({preventScroll:true})
    const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')close()}
    document.addEventListener('keydown',esc)
    return ()=>{token.current++;document.removeEventListener('keydown',esc)}
  },[])
  function clear(){token.current++;load([]);pick(0);note('');wait(false)}
  async function open(files:File[]){
    clear();show(-1);wait(true)
    const key=token.current
    try{
      const result=await readStudies(files,()=>key!==token.current)
      if(result&&key===token.current){
        load(result.volumes)
        if(result.skipped)note(`Пропущено файлов: ${result.skipped}. Серии могут быть неполными.`)
      }
    }catch(e){if(key===token.current)note(e instanceof Error?e.message:'Ошибка чтения данных')}
    finally{if(key===token.current)wait(false)}
  }
  return <div className="studies" role="dialog" aria-modal aria-label="Снимки и исследования">
    <div className="studyBar"><ScanLine/> Снимки и исследования <button ref={dismiss} onClick={close} aria-label="Закрыть исследования"><X/></button></div>
    <div className="studyGrid">
      <div className="studySide">
        <small>Учебная коллекция</small>
        <div className="examples">{examples.map(([k,t],i)=><button key={k} aria-pressed={example===i} onClick={()=>{show(i);magnify(false)}}><b>{k}</b>{t}</button>)}</div>
        <button className="local" onClick={()=>show(-1)} aria-pressed={example===-1}><FolderOpen/>Мои DICOM</button>
        <p><LockKeyhole/>Файлы обрабатываются в памяти браузера. Приложение не загружает их на сервер.</p>
      </div>
      {example>=0?<div className="studyBody">
        <small>{kind} · Учебные данные другого человека</small>
        <div className="photoTitle"><h2>{title}</h2><button onClick={()=>magnify(!big)}>{big?'Целиком':'Увеличить'}</button></div>
        <div className={'studyPhoto'+(big?' big':'')} key={src}><img src={'./'+src} alt={title}/></div>
        <p>{text}</p>
        <a href={link} target="_blank" rel="noreferrer">{credit} <ArrowUpRight size={14}/></a>
      </div>:<div className="studyBody">
        <div className="studyActions">
          <label className="pickFiles"><FileImage size={18}/>Выбрать файлы<input aria-label="Выбрать DICOM" multiple type="file" onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value='';if(files.length)void open(files)}}/></label>
          {!!volumes.length&&<select aria-label="Серия" value={index} onChange={e=>pick(+e.target.value)}>{volumes.map((v,i)=><option key={i} value={i}>{v.frames[0].modality==='CT'?'КТ':'МРТ'} · Серия {i+1} · {v.frames.length} срез.</option>)}</select>}
          {(busy||!!volumes.length)&&<button onClick={clear}>{busy?'Отменить':'Очистить'}</button>}
        </div>
        {message&&<p role="alert">{message}</p>}
        {busy?<p>Чтение серии…</p>:volumes[index]?<Viewer key={index} v={volumes[index]}/>:<div className="emptyScan">
          <FolderOpen size={42}/><h2>Открыть КТ или МРТ</h2>
          <p>Выберите один или несколько несжатых монохромных DICOM-файлов (8 или 16 бит, один срез на файл). До 160 МБ. Архив предварительно распакуйте.</p>
          <p>Для серии с равномерным шагом доступны дополнительные плоскости. Для КТ — также пороговая 3D-реконструкция. Снимки не совмещаются с типовой моделью.</p>
          <p>Имена пациентов не выводятся из метаданных. На самом изображении могут быть надписи. Не показывайте личные снимки посторонним. Для диагностики используйте медицинскую систему просмотра.</p>
        </div>}
      </div>}
    </div>
  </div>
}
