import {useEffect,useRef,useState} from 'react'
import {Activity,ArrowRight,BookOpen,Box,HeartPulse,Pause,Play,ShieldAlert,X} from 'lucide-react'
import InjuryDiagram from './InjuryDiagram'

export type Mechanism=1|2|3
export type GuidePage='mechanism'|'care'

const examples=[
  {id:1,title:'Инверсия',summary:'Подошва поворачивается внутрь.',stress:'Натягиваются наружные связки, в том числе передняя таранно-малоберцовая (ATFL).'},
  {id:2,title:'Эверсия',summary:'Подошва поворачивается наружу.',stress:'Может натянуться дельтовидная связка с внутренней стороны сустава.'},
  {id:3,title:'Наружная ротация',summary:'Стопа поворачивается наружу относительно голени.',stress:'Может увеличиться нагрузка на синдесмоз — связки между костями голени.'},
] as const
const frames=[
  ['Исходное положение',0],['Поворот стопы',.5],['Нагрузка на связки',1]
] as const

const sources={
  aaos:'https://www.orthoinfo.org/bodypart/foot-ankle/sprained-ankle/',
  nhs:'https://www.nhs.uk/conditions/sprains-and-strains/',
  jospt:'https://doi.org/10.2519/jospt.2021.0302',
  consortium:'https://bjsm.bmj.com/content/52/20/1304'
}
const recovery=[
  ['Защитить сустав','После травмы не пытайтесь ходить через выраженную боль. Холод через ткань и приподнятое положение ноги могут облегчить боль и отёк. Если есть тревожные признаки, не откладывайте осмотр.'],
  ['Вернуть движение и опору','Когда специалист исключит повреждения, при которых нужна другая тактика, движение и нагрузку обычно возвращают постепенно, по переносимости. Нужны ли ортез, тейп или ограничение нагрузки, зависит от травмы.'],
  ['Вернуть силу и равновесие','Реабилитация может включать упражнения на подвижность, силу и равновесие. Подходящий объём и возвращение к спорту определяют по функции сустава и рекомендациям специалиста, а не только по календарю.']
] as const

export default function Guide({initial,onDismiss,onScene}:{initial:GuidePage;onDismiss:()=>void;onScene:(mechanism:Mechanism,progress:number,healing:boolean)=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [page,setPage]=useState(initial)
  const [mechanism,select]=useState<Mechanism>(1)
  const [progress,setProgress]=useState(0)
  const [playing,setPlaying]=useState(false)
  const [answer,setAnswer]=useState<'yes'|'no'|null>(null)
  const current=useRef(0)
  useEffect(()=>{
    const node=dialog.current
    const trigger=document.activeElement
    if(!node)return
    node.showModal()
    return ()=>{
      node.close()
      if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus({preventScroll:true})
    }
  },[])
  useEffect(()=>{
    if(!playing)return
    const start=performance.now(),from=current.current
    let request=0
    const draw=(stamp:number)=>{
      const next=Math.min(1,Math.max(0,from+(stamp-start)/3200))
      current.current=next
      setProgress(next)
      if(next<1)request=requestAnimationFrame(draw)
      else setPlaying(false)
    }
    request=requestAnimationFrame(draw)
    return ()=>cancelAnimationFrame(request)
  },[playing])
  function move(value:number){
    setPlaying(false);current.current=value;setProgress(value)
  }
  function toggle(){
    if(playing){setPlaying(false);return}
    if(current.current>=1){current.current=0;setProgress(0)}
    setPlaying(true)
  }
  function jump(next:GuidePage){
    setPlaying(false);setPage(next)
  }
  const example=examples[mechanism-1]
  const frame=progress<.18?0:progress<.73?1:2
  return <dialog ref={dialog} className="guide-dialog" aria-label="Учебный гид" onCancel={e=>{e.preventDefault();onDismiss()}}>
    <div className="guide-shell">
      <div className="guide-head">
        <div><p className="guide-kicker"><BookOpen/> Анатомика · учебный гид</p>
          <h2>{page==='mechanism'?'Как могла произойти травма':'Как обычно восстанавливаются'}</h2></div>
        <button type="button" className="guide-close" aria-label="Закрыть гид" onClick={onDismiss}><X aria-hidden="true"/></button>
      </div>
      <div className="guide-switch" role="group" aria-label="Раздел гида">
        <button type="button" aria-pressed={page==='mechanism'} onClick={()=>jump('mechanism')}><Activity aria-hidden="true"/>Механизм</button>
        <button type="button" aria-pressed={page==='care'} onClick={()=>jump('care')}><HeartPulse aria-hidden="true"/>Восстановление</button>
      </div>
      {page==='mechanism'?<>
        <div className="guide-grid">
          <div className="guide-model">
            <InjuryDiagram mechanism={mechanism} progress={progress}/>
            <div className="guide-frames" role="group" aria-label="Кадры движения">
              {frames.map(([label,value],i)=><button type="button" key={label} aria-current={frame===i?'step':undefined} onClick={()=>move(value)}>
                <span>0{i+1}</span>{label}
              </button>)}
            </div>
            <div className="guide-player">
              <button type="button" className="guide-play" aria-label={playing?'Пауза':'Воспроизвести'} onClick={toggle}>
                {playing?<Pause aria-hidden="true"/>:<Play aria-hidden="true"/>}{playing?'Пауза':'Воспроизвести'}
              </button>
              <label>Фаза движения<input aria-label="Фаза движения" type="range" min="0" max="100" step="1" value={Math.round(progress*100)} onChange={e=>move(Number(e.target.value)/100)}/></label>
            </div>
          </div>
          <div className="guide-story">
            <label>Механизм травмы
              <select aria-label="Механизм травмы" value={mechanism} onChange={e=>{select(Number(e.target.value) as Mechanism);move(0);setAnswer(null)}}>
                {examples.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}
              </select>
            </label>
            <div className="guide-caption">
              <p className="guide-kicker">Кадр 0{frame+1} / 03</p>
              <h3>{frames[frame][0]}</h3>
              <p>{frame===0?'Стопа и голень показаны в условном нейтральном положении.':frame===1?example.summary:example.stress}</p>
            </div>
            <button type="button" className="guide-primary" onClick={()=>onScene(mechanism,progress,false)}><Box aria-hidden="true"/> Открыть в 3D <ArrowRight aria-hidden="true"/></button>
            <p className="guide-disclaimer">Это условная учебная схема. Она не устанавливает механизм, степень травмы или повреждённую связку. Не повторяйте движение травмированной ногой.</p>
          </div>
        </div>
        <div className="guide-quiz">
          <h3>Проверь себя</h3><p>Можно ли по синяку точно определить, какая связка повреждена?</p>
          <div role="group" aria-label="Ответ на вопрос">
            <button type="button" aria-pressed={answer==='yes'} onClick={()=>setAnswer('yes')}>Да</button>
            <button type="button" aria-pressed={answer==='no'} onClick={()=>setAnswer('no')}>Нет</button>
          </div>
          <p role="status">{answer===null?'':answer==='no'?'Верно. По цвету или месту синяка нельзя точно установить повреждённую связку.':'Не совсем. Синяк показывает кровоизлияние, но для определения травмы нужен осмотр.'}</p>
        </div>
      </>:<>
        <p className="guide-disclaimer guide-intro">Общая информация, не диагноз и не индивидуальный план лечения. При назначениях врача следуйте им.</p>
        <div className="guide-alert"><ShieldAlert aria-hidden="true"/><div><h3>Когда нужна медицинская помощь</h3>
          <p><strong>Неотложно:</strong> если стопа деформирована, онемела, стала холодной или синевато-серой.</p>
          <p><strong>Срочный осмотр:</strong> если не получается опереться или пройти несколько шагов, очень сильная боль, либо боль или отёк нарастают. Если улучшения нет, обратитесь на повторный осмотр.</p>
        </div></div>
        <ol className="guide-road">{recovery.map(([title,text],i)=><li key={title}><span>0{i+1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
        <button type="button" className="guide-primary" onClick={()=>onScene(mechanism,0,true)}><Box aria-hidden="true"/> Посмотреть заживление в 3D <ArrowRight aria-hidden="true"/></button>
        <p className="guide-disclaimer">Шкала в 3D показывает возможные изменения тканей, а не сроки именно вашего восстановления.</p>
      </>}
      <footer className="guide-sources" aria-label="Источники">
        <span>Источники</span>
        <a href={sources.aaos} target="_blank" rel="noreferrer">AAOS</a>
        {page==='mechanism'?<a href={sources.consortium} target="_blank" rel="noreferrer">Международный консенсус</a>:<><a href={sources.nhs} target="_blank" rel="noreferrer">NHS</a><a href={sources.jospt} target="_blank" rel="noreferrer">Рекомендации JOSPT</a></>}
      </footer>
    </div>
  </dialog>
}
