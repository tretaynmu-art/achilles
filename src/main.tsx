import {lazy,Suspense,useEffect,useMemo,useRef,useState,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import {Pause} from 'lucide-react'
import {Layers,Search,Eye,EyeOff,RotateCcw,ChevronRight,ChevronLeft,Box,ScanLine,Slice,Activity,FileText,Play,Plus,Minus,Maximize,Minimize,Camera,Tags,X,Info,Mouse,Move3d,Focus,Scan,PanelLeft,HelpCircle,ArrowRight,PersonStanding,ChevronDown,BookOpen,Check,Menu,Microscope as MicroscopeIcon} from 'lucide-react'
import '@fontsource-variable/manrope'
import {createScene} from './scene'
import type {RenderMode} from './quality'
import {guideMotionProgress,keys,layers,normal,preset,targets,tour,views,type Config,type Mode,type Layer,type Part} from './model'
import {describe} from './dictionary'
import {landmarks} from './landmarks'
import Lesson,{stages} from './Lesson'
import Fibers from './Fibers'
import './style.css'
import Guide,{type GuidePage,type Mechanism} from './Guide'
import './guide.css'
import './sections-nav.css'
import './theme.css'
import {GraduationCap,Axis3d,Link2,Bookmark,UnfoldHorizontal,CornerUpLeft,Settings2,MousePointer2,Moon,Sun,PanelLeftClose,Orbit} from 'lucide-react'
import type {QuizProps,QuizPosition} from './Quiz'
import {groups} from './bones'
import {matches,searchable,fromHash,structureHash,preference,savePreference,readBookmarks} from './catalog'
import FieldPractice from './FieldPractice'
import Help from './Help'
import {attempt,fieldTasks,type Practice} from './field'
import './workshop.css'
import './studio.css'
import './learning-ui.css'
import './tissue-ui.css'
import './transitions.css'
const atlasSections=['Атлас','Травма','О суставе','Снимки'] as const
const Studies=lazy(()=>import('./Studies'))
const Microscope=lazy(()=>import('./Microscope'))

const MotionLab=lazy(()=>import('./MotionLab'))
const Quiz=lazy(()=>import('./Quiz'))
const workshops={'Микроскоп':MicroscopeIcon,'Лаборатория движений':Axis3d,'Практикум':GraduationCap}
type Workshop=keyof typeof workshops
function WorkshopDialog({name,onDismiss,quiz,ankle}:{name:Workshop;onDismiss:()=>void;quiz:QuizProps;ankle:boolean}){
  const Symbol=workshops[name]
  const microscope=name==='Микроскоп'
  const dialog=useRef<HTMLDialogElement>(null)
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
  return <dialog ref={dialog} className={'guide-dialog '+(microscope?'atlas-microscope-dialog':'workshop')} aria-label={name} onCancel={e=>{e.preventDefault();onDismiss()}}>
    <div className="guide-shell">
      <div className="guide-head atlas-microscope-head">
        <p className="guide-kicker"><Symbol aria-hidden="true"/> Анатомика · {microscope?'атлас тканей':name}</p>
        <button type="button" className="guide-close" aria-label={'Закрыть '+(name==='Лаборатория движений'?'лабораторию движений':name.toLowerCase())} onClick={onDismiss}><X aria-hidden="true"/></button>
      </div>
      <Suspense fallback={<p role="status">Загрузка…</p>}>
        {microscope?<Microscope start={ankle?'ankle':'achilles'}/>:name==='Практикум'?<Quiz {...quiz}/>:<MotionLab/>}
      </Suspense>
    </div>
  </dialog>
}

const initial=():Config=>({mode:'atlas',levels:normal(),labels:preference('labels')!=='off',hidden:[],solo:false,spread:0,boneGroup:-1,
  axis:0,cut:35,brightness:125,contrast:105,motion:0,degree:1,progress:0,highlight:true,compare:false,split:30,dual:true,
  surfaceDemo:false,swelling:false,bruise:false,healing:-1})
const buttons=[['atlas','Анатомия',Box],['surface','Снаружи',PersonStanding],['xray','Рентген',ScanLine],['slice','Разрез',Slice],['exploded','Разбор',UnfoldHorizontal]] as const
function Icon({label,action,children,on=false}:{label:string;action:()=>void;children:ReactNode;on?:boolean}){
  return <button className={'icon '+(on?'on':'')} aria-label={label} title={label} onClick={action}>{children}</button>
}
function Slider({text,value,set,min=0,max=100}:{text:string;value:number;set:(v:number)=>void;min?:number;max?:number}){
  return <label className="slider"><span>{text}<b>{value}%</b></span><input type="range" min={min} max={max} value={value} onChange={e=>set(+e.target.value)}/></label>
}
const card=(part:Part)=>{
  const isCart=part.layer==='cartilage',isTen=part.layer==='tendon'&&!/tendon/i.test(part.title)
  const base=describe(part.title.replace(/ cartilage$/,''))
  if(isCart)return {...base,ru:`Хрящ · ${base.ru}`,latin:`Cartilago articularis · ${base.latin}`,description:'Покрывает суставную поверхность кости и помогает ей плавно скользить при движении. В атласе показан цветным слоем.'}
  if(isTen)return {...base,ru:`Сухожилие · ${base.ru}`,latin:`Tendo · ${base.latin}`,description:`Передаёт тягу мышцы к кости. ${base.description}`}
  if(part.layer==='capsule')return {ru:'Капсула сустава',latin:'Capsula articularis',description:'Окружает голеностопный сустав. Здесь показана приблизительная оболочка по форме соседних костей. Точные места прикрепления и синовиальная оболочка не воспроизведены.'}
  return base
}
function App(){
  const host=useRef<HTMLDivElement>(null),cube=useRef<HTMLDivElement>(null)
  const api=useRef<ReturnType<typeof createScene>|null>(null)
  const [dark,setDark]=useState(document.documentElement.dataset.theme==='dark')
  const [minimal,setMinimal]=useState(document.documentElement.dataset.motion==='reduce')
  const [natural,setNatural]=useState(()=>preference('atlas.tones')!=='study')
  const [spinning,spin]=useState(false)
  function switchTheme(){
    const next=dark?'light':'dark'
    const apply=()=>{
      document.documentElement.dataset.theme=next
      document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#eef4f5':'#141815')
      savePreference('atlas.theme',next)
      setDark(!dark)
      api.current?.redraw()
    }
    if(document.startViewTransition&&!minimal&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.startViewTransition(apply)
    else apply()
  }
  function reduce(on:boolean){
    setMinimal(on)
    if(on)spin(false)
    document.documentElement.dataset.motion=on?'reduce':'auto'
    savePreference('atlas.motion',on?'reduce':'auto')
  }
  const [graphics,setGraphics]=useState(()=>{
    let value=''
    try{value=localStorage.getItem('atlas.graphics')||''}catch{}
    return /^[0123][01]$/.test(value)?value:'31'
  })
  useEffect(()=>{
    api.current?.graphics(Number(graphics[0]) as RenderMode,graphics[1]==='1',natural)
    try{localStorage.setItem('atlas.graphics',graphics)}catch{}
    savePreference('atlas.tones',natural?'natural':'study')
  },[graphics,natural])
  const [s,set]=useState(initial),[parts,ready]=useState<Part[]>([]),[error,fail]=useState(false)
  const [loadPercent,setLoadPercent]=useState(0)
  const [tab,nav]=useState(0),[step,touring]=useState(-1),[expand,open]=useState<Layer>(),[query,search]=useState('')
  const [bookmarks,setBookmarks]=useState(readBookmarks)
  const [memoryOnly,setMemoryOnly]=useState(false)
  const [bookmarksOnly,filterBookmarks]=useState(false)
  const [quizPosition,setQuizPosition]=useState<QuizPosition>()
  const [practice,setPractice]=useState<Practice>()
  const catalog=useMemo(()=>parts.map(p=>{
    const d=card(p)
    return {part:p,index:searchable(p,d.ru,d.latin)}
  }),[parts])
  const saved=parts.filter(p=>bookmarks.includes(p.id))
  const searchResults=catalog.filter(({part,index})=>(!bookmarksOnly||bookmarks.includes(part.id))&&(!query.trim()||matches(index,query))).map(i=>i.part)
  const searchField=useRef<HTMLInputElement>(null)
  const [focusSearch,setFocusSearch]=useState(false)
  useEffect(()=>{
    if(focusSearch){searchField.current?.focus();searchField.current?.select();setFocusSearch(false)}
  },[focusSearch])
  function bookmark(id:string){
    const next=bookmarks.includes(id)?bookmarks.filter(i=>i!==id):[...bookmarks,id]
    setBookmarks(next)
    setMemoryOnly(!savePreference('atlas.bookmarks',JSON.stringify(next)))
  }
  const [menu,showMenu]=useState(false),[full,fs]=useState(false),[help,showHelp]=useState(false)
  const [mobile,drawer]=useState(false),[folded,fold]=useState(false)
  const [studies,study]=useState(false)
  const [sectionsOpen,setSectionsOpen]=useState(false)
  const atlasMenu=useRef<HTMLDivElement>(null),atlasTrigger=useRef<HTMLButtonElement>(null)
  const studiesReturn=useRef(false)
  useEffect(()=>{
    if(!sectionsOpen)return
    const outside=(e:PointerEvent)=>{
      if(e.target instanceof Node&&!atlasMenu.current?.contains(e.target))setSectionsOpen(false)
    }
    const escape=(e:KeyboardEvent)=>{
      if(e.key!=='Escape')return
      e.preventDefault();setSectionsOpen(false);atlasTrigger.current?.focus({preventScroll:true})
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
    return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
  },[sectionsOpen])
  useEffect(()=>{
    if(studies||!studiesReturn.current)return
    studiesReturn.current=false;atlasTrigger.current?.focus({preventScroll:true})
  },[studies])
  function fromSections(action:()=>void){
    atlasTrigger.current?.focus({preventScroll:true})
    setSectionsOpen(false)
    action()
  }

  const [guide,setGuide]=useState<GuidePage|null>(null)
  const [workshop,setWorkshop]=useState<Workshop|null>(null)
  const [ankle,setAnkle]=useState(false)
  const [copied,setCopied]=useState('')
  function launch(name:Workshop,lateral=false){
    play(false);setAnkle(lateral);setWorkshop(name)
  }
  const [micro,inspect]=useState(false)
  const [playing,play]=useState(false)
  const update=(patch:Partial<Config>)=>set(old=>({...old,...patch}))
  const select=(id?:string)=>{
    set(old=>({...old,selected:id??(old.solo?old.selected:undefined)}))
    if(id)setPractice(round=>round?attempt(round,id):round)
  }
  const panel=(on:boolean)=>{drawer(on);fold(!on)}
  function reset(){
    play(false);spin(false);filterBookmarks(false);setQuizPosition(undefined);setPractice(undefined)
    set(initial());nav(0);touring(-1);open(undefined);search('');showMenu(false);drawer(false);inspect(false);api.current?.view()
  }
  function startField(index=0,score=0){
    if(!parts.length)return
    reset()
    setWorkshop(null)
    setPractice({index,score})
    const task=fieldTasks[index]
    if(!task)return
    const target=parts.find(p=>p.id===task.target)!
    update({levels:preset('bone',target.layer),labels:false})
    api.current?.view(task.view,task.zoom)
    if(task.zoom>1.3){
      api.current?.focus()
      api.current?.zoom(task.zoom/2.12)
    }
  }
  useEffect(()=>{
    try{api.current=createScene(host.current!,cube.current!,select,ready,()=>fail(true),setLoadPercent,()=>spin(false))}
    catch(e){console.error(e);fail(true)}
    api.current?.graphics(Number(graphics[0]) as RenderMode,graphics[1]==='1',natural)
    const change=()=>fs(!!document.fullscreenElement)
    const keys=(e:KeyboardEvent)=>{
      if(document.querySelector('.studies,dialog[open],.atlas-nav:not([hidden])'))return
      if(document.querySelector('.modal'))return
      if(e.key==='Escape'&&document.querySelector('.in-field')){reset();return}
      if((e.key==='/'&&!['INPUT','SELECT'].includes((e.target as HTMLElement).tagName))||((e.ctrlKey||e.metaKey)&&e.code==='KeyK')){
        e.preventDefault();reset();panel(true);setFocusSearch(true);return
      }
      if(['INPUT','SELECT'].includes((e.target as HTMLElement).tagName))return
      if(e.key==='Escape'){showHelp(false);showMenu(false);drawer(false);update({selected:undefined,solo:false});touring(-1)}
      if(e.key==='+'||e.key==='=')api.current?.zoom(1.2)
      if(e.key==='-')api.current?.zoom(.83)
      if(e.key==='0')reset()
      if(/^[1-6]$/.test(e.key))api.current?.glide(+e.key)
    }
    document.addEventListener('fullscreenchange',change);document.addEventListener('keydown',keys)
    return ()=>{api.current?.destroy();document.removeEventListener('fullscreenchange',change);document.removeEventListener('keydown',keys)}
  },[])
  useEffect(()=>{api.current?.update(practice?{...s,practice:true,selected:practice.guess}:s)},[s,practice])
  useEffect(()=>{api.current?.rotate(spinning)},[spinning])
  useEffect(()=>{spin(false)},[workshop,help,guide,studies,s.mode,s.selected,tab,playing,practice])
  useEffect(()=>{
    const pause=()=>{if(document.hidden){spin(false);play(false)}}
    document.addEventListener('visibilitychange',pause)
    return ()=>document.removeEventListener('visibilitychange',pause)
  },[])
  useEffect(()=>{play(false)},[s.motion,s.surfaceDemo,s.healing>=0,studies])
  const chosen=practice?undefined:parts.find(p=>p.id===s.selected),data=chosen&&card(chosen)
  const lateral=chosen&&[targets[1],'Calcaneofibular ligament','Posterior talofibular ligament'].includes(chosen.title)
  function spotlight(part:Part){
    setWorkshop(null);reset()
    update({selected:part.id,levels:preset('bone',part.layer)})
    const view=part.title===targets[2]?4:part.title==='Calcaneal tendon'||part.title==='Posterior talofibular ligament'?3:part.title===targets[3]?1:0
    api.current?.view(view)
    api.current?.focus(part.id,false)
  }
  function showQuizAnswer(key:string,position:QuizPosition){
    const part=parts.find(p=>p.title===key)
    if(!part)return
    spotlight(part)
    setQuizPosition(position)
  }
  useEffect(()=>{
    function follow(){
      const part=fromHash(location.hash,parts)
      if(part)spotlight(part)
    }
    follow()
    window.addEventListener('hashchange',follow)
    return ()=>window.removeEventListener('hashchange',follow)
  },[parts])
  async function sharePart(part:Part){
    const url=location.origin+location.pathname+structureHash(part)
    try{
      await navigator.clipboard.writeText(url)
      setCopied(part.id)
      window.setTimeout(()=>setCopied(''),2200)
    }catch{window.prompt('Скопируй ссылку на структуру',url)}
  }
  const reference=chosen&&landmarks(chosen.title,chosen.layer)
  const toggleLabels=()=>{savePreference('labels',s.labels?'off':'on');update({labels:!s.labels})}
  function level(layer:Layer,value:number){
    update({levels:{...s.levels,[layer]:value},solo:false,hidden:s.hidden.filter(id=>!id.startsWith(layer+':')),selected:undefined})
  }
  function pick(p:Part){
    update({selected:p.id,solo:false,hidden:s.hidden.filter(id=>id!==p.id),levels:{...s.levels,[p.layer]:s.levels[p.layer]||100}})
    drawer(false)
  }
  function mode(m:Mode){
    set({...initial(),mode:m,spread:m==='exploded'?70:0,levels:m==='surface'?preset('skin','bone','ligament','cartilage'):m==='xray'||m==='exploded'?preset('bone'):normal()})
    filterBookmarks(false)
    search('');open(undefined);nav(0);touring(-1);drawer(false)
    if(m==='xray')api.current?.view(1)
    else if(m==='exploded'){api.current?.view();api.current?.frameBones(70)}
    else if(m==='slice'){api.current?.view(2);api.current?.focus()}
    else if(s.mode!=='xray')api.current?.view()
  }
  function separate(spread:number){
    update({spread,solo:false,selected:undefined})
    api.current?.frameBones(spread)
  }
  function chooseGroup(index:number){
    update({boneGroup:index,solo:false,selected:undefined,hidden:[]})
    api.current?.frameBones(s.spread)
    drawer(false)
  }
  function section(i:number){
    reset();nav(i);panel(true)
    if(i===1)api.current?.focus()
  }
  function visit(i:number){
    reset()
    if(i>4||i<0)return
    const steps:Partial<Config>[]=[
      {mode:'surface',levels:preset('skin','bone')},
      {levels:preset('bone','muscle','tendon'),labels:false},
      {levels:{...normal(),capsule:40},labels:false},
      {mode:'slice'},{}
    ]
    update(steps[i]);touring(i)
    if(i===3)api.current?.view(2)
    if(i===2||i===3)api.current?.focus()
  }
  function jumpGuideScene(motion:Mechanism,progress:number,healing:boolean){
    setPractice(undefined);setQuizPosition(undefined)
    setGuide(null);play(false);nav(1);touring(-1);showMenu(false);drawer(false);fold(false);inspect(healing)
    set({...initial(),motion,progress:healing?0:guideMotionProgress(progress),healing:healing?0:-1})
    api.current?.view(motion===2?4:motion===3?1:2);api.current?.focus()
  }
  const listing=(list:Part[])=><div className="list">{list.map(p=><button key={p.id} onClick={()=>pick(p)} className={p.id===s.selected?'selected':''}>{card(p).ru}<ChevronRight/></button>)}{!list.length&&<p>Ничего не найдено</p>}</div>
  const close=<Icon label="Закрыть" action={()=>panel(false)}><X/></Icon>
  const ordinary=tab===0&&(s.mode==='atlas'||s.mode==='surface')
  return <div className={'app '+(folded?'folded ':'')+(mobile?'drawer ':'')+(practice?'in-field':'')}>
    <header inert={studies}>
      <div className="logo"><img src="./mark.svg" alt="" width="38" height="38"/>Анатомика</div>
      <div className="atlas-menu" ref={atlasMenu} onBlur={e=>{if(e.relatedTarget instanceof Node&&!e.currentTarget.contains(e.relatedTarget))setSectionsOpen(false)}}>
        <button ref={atlasTrigger} type="button" className="atlas-menu-trigger" aria-label="Разделы" aria-expanded={sectionsOpen} aria-controls="atlas-sections" onClick={()=>setSectionsOpen(v=>!v)}>
          <Menu aria-hidden="true"/><span>Разделы</span><ChevronDown className="menu-caret" aria-hidden="true"/>
        </button>
        <span key={tab} className="atlas-current">{atlasSections[tab]}</span>
        <nav id="atlas-sections" className="atlas-nav" aria-label="Разделы атласа" hidden={!sectionsOpen}>
          <p className="atlas-nav-caption">Основные</p>
          {[Box,Activity,FileText,ScanLine].map((I,i)=><button type="button" key={i} aria-haspopup={i===3?'dialog':undefined} aria-current={tab===i?'page':undefined} onClick={()=>fromSections(()=>{if(i===3){studiesReturn.current=true;study(true)}else section(i)})}>
            <I aria-hidden="true"/>{atlasSections[i]}{tab===i&&<Check className="atlas-section-mark" aria-hidden="true"/>}
          </button>)}
          <p className="atlas-nav-caption atlas-nav-learn">Изучение</p>
          <button type="button" aria-haspopup="dialog" onClick={()=>fromSections(()=>setGuide('mechanism'))}><BookOpen aria-hidden="true"/>Как это произошло</button>
          <button type="button" aria-haspopup="dialog" onClick={()=>fromSections(()=>setGuide('care'))}><Info aria-hidden="true"/>Восстановление</button>
          {(Object.keys(workshops) as Workshop[]).map(name=>{
            const Item=workshops[name]
            return <button key={name} type="button" aria-haspopup="dialog" onClick={()=>fromSections(()=>launch(name))}><Item aria-hidden="true"/>{name}</button>
          })}
          <button type="button" disabled={!parts.length} onClick={()=>fromSections(()=>startField())}><MousePointer2 aria-hidden="true"/>Найди в 3D</button>
        </nav>
      </div>
      <div className="quick-study" aria-label="Быстрый доступ" role="group">
        <button onClick={()=>launch('Лаборатория движений')}><Axis3d/>Движения</button>
        <button onClick={()=>launch('Микроскоп')}><MicroscopeIcon/>Ткани</button>
        <button onClick={()=>launch('Практикум')}><GraduationCap/>{quizPosition?'К вопросу':'Пройти тест'}</button>
      </div>
      <div className="end"><button className="tour" aria-label="Экскурсия" onClick={()=>visit(0)}><Play size={15} fill="currentColor" aria-hidden="true"/><span>Экскурсия</span></button>
        <button className="theme-toggle icon" title={dark?'Светлая тема':'Тёмная тема'} aria-label={dark?'Светлая тема':'Тёмная тема'} onClick={switchTheme}>{dark?<Sun/>:<Moon/>}</button>
        <Icon label="Помощь и источники" action={()=>{play(false);showHelp(true)}}><HelpCircle/></Icon>
      </div>
    </header>
    <main inert={studies}>
      {mobile&&<div className="scrim" onClick={()=>drawer(false)}/>}
      <aside>
        <div className="heading"><span><Layers/>{tab===1?'Учебный пример':tab===2?'О суставе':s.mode==='xray'?'Проекции':s.mode==='slice'?'Разрез':s.mode==='exploded'?'Отделы скелета':'Слои модели'}{ordinary&&<b className="layers-count" title="Включено слоёв">{keys.filter(k=>s.levels[k]>0).length}/{keys.length}</b>}</span>
          <div className="phone">{close}</div><div className="desktop"><Icon label="Свернуть панель" action={()=>panel(false)}><PanelLeftClose/></Icon></div>
        </div>
        <div className="scroll">
        {tab===1?<Lesson motion={s.motion} degree={s.degree} progress={s.progress} compare={s.compare} highlight={s.highlight}
          playing={playing} setPlaying={play}
          healing={s.healing} setHealing={healing=>{update({healing,progress:0});if(healing>=0)inspect(true)}}
          surfaceDemo={s.surfaceDemo} swelling={s.swelling} bruise={s.bruise}
          setSurfaceDemo={surfaceDemo=>{update({surfaceDemo,levels:surfaceDemo?preset('skin'):normal(),solo:false,selected:undefined,hidden:[],progress:0});api.current?.focus();if(surfaceDemo)api.current?.zoom(.59)}}
          setSwelling={swelling=>update({swelling})} setBruise={bruise=>update({bruise})}
          setMotion={motion=>{update({motion,progress:0,selected:undefined,compare:false,levels:normal(),surfaceDemo:false,swelling:false,bruise:false,solo:false,hidden:[]});api.current?.view(motion===2?4:motion===3?1:2);api.current?.focus();if(motion)drawer(false)}}
          setDegree={degree=>update({degree})} setProgress={progress=>update({progress})} setCompare={compare=>update({compare})} setHighlight={highlight=>update({highlight})}/>:
        tab===2?<div className="copy"><small>Анатомический атлас</small><h3>Как устроен голеностоп</h3>
          <p>Большеберцовая и малоберцовая кости образуют вилку, которая охватывает таранную кость стопы.</p>
          <h4>Капсула и связки</h4><p>Капсула окружает сустав. Связки соединяют кости и ограничивают чрезмерное движение.</p>
          {['Показать капсулу','Показать связки'].map((name,i)=><button className="line" key={name} onClick={()=>{section(0);drawer(false);update({levels:i?preset('bone','ligament'):{...preset('bone'),capsule:62},selected:i?undefined:'capsule:Joint capsule'});api.current?.focus()}}>{name}<ArrowRight/></button>)}
          <p>На экране типовая модель. Установить по ней состояние собственной ноги нельзя.</p></div>:
        ordinary?<><div className="catalog-tools"><div className="search"><Search/><input ref={searchField} placeholder="Найти структуру" aria-label="Найти структуру" aria-keyshortcuts="Control+k /" value={query} onChange={e=>search(e.target.value)}
          onKeyDown={e=>{
            if(e.key==='Escape'){search('');filterBookmarks(false);searchField.current?.blur()}
            if(e.key==='Enter'&&query.trim()&&searchResults.length)pick(searchResults[0])
          }}/>
          {query?<button aria-label="Очистить поиск" onClick={()=>{search('');searchField.current?.focus()}}><X/></button>:<kbd>/</kbd>}</div>
          <button className="saved-toggle" aria-pressed={bookmarksOnly} aria-label={`Закладки: ${saved.length}`} title="Закладки" onClick={()=>{filterBookmarks(!bookmarksOnly);search('')}}><Bookmark fill={bookmarksOnly?'currentColor':'none'}/>{!!saved.length&&<b>{saved.length}</b>}</button></div>
          {bookmarksOnly&&<div className="saved-header"><b>Закладки</b><button onClick={()=>filterBookmarks(false)}>Все слои</button></div>}
          {query.trim()||bookmarksOnly?<>{bookmarksOnly&&!saved.length?<p className="saved-empty">Выберите структуру в атласе и нажмите на значок закладки в её карточке.</p>:listing(searchResults)}</>:
          [...keys].reverse().map(k=>{
            const [text]=layers[k],v=s.levels[k],active=expand===k
            return <div className={'layer '+(active?'expanded ':'')+(v?'is-visible':'')} key={k}>
              <div className="row"><button onClick={()=>open(active?undefined:k)} aria-expanded={active}>
              <img className="organ" src={`./layers/${k}.webp`} alt="" width="42" height="42" draggable={false}/>
              {text}{k==='capsule'&&<small className="layer-info">схема</small>}<ChevronRight/></button>
              <Icon label={(v?'Скрыть: ':'Показать: ')+text} action={()=>level(k,v?0:100)} on={v>0}>{v?<Eye/>:<EyeOff/>}</Icon></div>
              {active&&<div className="details"><Slider text="Непрозрачность" value={v} set={value=>level(k,value)}/>
              {k==='capsule'&&<p>Приближённая оболочка сустава</p>}{listing(parts.filter(p=>p.layer===k))}</div>}
            </div>
          })}
          {s.mode==='surface'&&<Slider text="Прозрачность кожи" value={100-s.levels.skin} set={v=>level('skin',100-v)}/>}
          {s.mode==='atlas'&&<button className="switch" onClick={toggleLabels} role="switch" aria-checked={s.labels}><Tags/>Подписи<span/></button>}
        </>:s.mode==='exploded'?<div className="copy bone-guide">
          <p>Раздвиньте кости и выберите отдел. Остальные части скелета останутся полупрозрачными.</p>
          <button className="line" aria-pressed={s.boneGroup===-1} onClick={()=>chooseGroup(-1)}>Все отделы<Layers/></button>
          {groups.map((group,i)=><button className="line" key={group.label} aria-pressed={s.boneGroup===i} onClick={()=>chooseGroup(i)}>
            <span style={{background:group.color}}/>{group.label}<ChevronRight/></button>)}
          <p>{s.boneGroup<0?'Цвет помогает различать отделы. Смещение костей условное и не отражает травму.':groups[s.boneGroup].description}</p>
          <a rel="noreferrer" target="_blank" href="https://pressbooks-dev.oer.hawaii.edu/anatomyandphysiology/chapter/bones-of-the-lower-limb/">Анатомия костей · OpenStax ↗</a>
        </div>:s.mode==='xray'?<div className="copy"><small>Схематическая проекция костей</small>
          {[1,2,7].map((n,i)=><button className="line" key={n} onClick={()=>api.current?.view(n)}>{['Прямая','Боковая','Голеностопная вилка'][i]}<ScanLine/></button>)}
          <Slider text="Яркость" value={s.brightness} set={brightness=>update({brightness})} min={30} max={220}/>
          <Slider text="Контраст" value={s.contrast} set={contrast=>update({contrast})} min={40} max={200}/>
          <p>Рентген хорошо показывает кости и их взаимное положение. Связки обычно не видны. По этой схеме нельзя определить степень растяжения.</p>
          <button className="line" onClick={()=>mode('atlas')}>Тот же ракурс в 3D <Box/></button></div>:
          <div className="copy"><small>Плоскость сечения</small>
          {['Сагиттальная','Аксиальная','Фронтальная'].map((label,axis)=><button className={'line '+(s.axis===axis?'selected':'')} key={axis} onClick={()=>{update({axis,cut:[35,34,23][axis]});api.current?.view([2,5,1][axis]);api.current?.focus()}}>{label}<Slice/></button>)}
          <Slider text="Положение" value={s.cut} set={cut=>update({cut})}/>
          <p>Контуры сечения построены по модели. Толщина плотного слоя кости и рисунок губчатого вещества условны. Мягкие ткани могут иметь открытые края. Нажмите на структуру, чтобы узнать её название.</p>
          <p>КТ подробно показывает кости, МРТ помогает рассмотреть мягкие ткани.</p><button className="line" onClick={()=>study(true)}>Открыть КТ / МРТ <ScanLine/></button></div>}
        <details className="graphics">
          <summary><Settings2/>Графика <ChevronDown/></summary>
          {s.mode!=='xray'&&s.mode!=='exploded'&&<div className="tissue-tones" role="group" aria-label="Цвета тканей">
            <span>Цвета тканей</span>
            <button type="button" aria-pressed={natural} onClick={()=>setNatural(true)}>Естественные</button>
            <button type="button" aria-pressed={!natural} onClick={()=>setNatural(false)}>Учебные</button>
          </div>}
          <label>Разрешение сцены<select value={graphics[0]} onChange={e=>setGraphics(e.target.value+graphics[1])}>
            <option value="3">Авто</option><option value="0">Экономное</option><option value="1">Обычное</option><option value="2">Высокое</option>
          </select></label>
          {graphics[0]==='3'&&<p className="graphics-note">При движении снижает разрешение, если сцена начинает тормозить. Геометрия модели не меняется.</p>}
          <label><input type="checkbox" checked={graphics[1]==='1'} onChange={e=>setGraphics(graphics[0]+Number(e.target.checked))}/>Свет следует за камерой</label>
          <label><input type="checkbox" checked={minimal} onChange={e=>reduce(e.currentTarget.checked)}/>Меньше анимаций</label>
        </details>
        </div>
        <div className="foot"><button onClick={()=>{reset();setGraphics('31');setNatural(true)}}><RotateCcw/>Сбросить всё</button></div>
      </aside>
      <section className={'stage '+s.mode}>
        <div className={'space '+(parts.length?'scene-ready':'')} ref={host}/>
        <div className="stageTitle"><div className="pull"><Icon label="Открыть панель" action={()=>panel(true)}><PanelLeft/></Icon></div>
          <div key={s.mode+tab}><h1>{s.mode==='exploded'?'Разбор скелета':'Голеностопный сустав'}</h1><div className="subtitle"><b>L</b> Левая нога <i/> {tab===1?'Учебный пример':s.mode==='xray'?'Схема костей':s.mode==='exploded'?'Условное смещение костей':'Анатомический атлас'}</div></div>
        </div>
        <div className="orient" onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))showMenu(false)}}><div ref={cube} className="cube">{['Спереди','Снаружи','Сзади','Изнутри','Сверху','Снизу'].map((v,i)=><button key={v} title={v} aria-label={'Вид: '+v} onClick={()=>api.current?.glide(i+1)}>{['П','Л','З','М','В','Н'][i]}</button>)}</div>
          <button className="views" aria-expanded={menu} onClick={()=>showMenu(!menu)}>Ракурс <ChevronDown/></button>
          {menu&&<div className="popover">{views.slice(0,7).map((v,i)=><button key={v} onClick={()=>{api.current?.glide(i);showMenu(false)}}>{v}</button>)}</div>}
        </div>
        <div className="toolbar">
          <Icon label="Увеличить (+)" action={()=>api.current?.zoom(1.22)}><Plus/></Icon>
          <Icon label="Уменьшить (−)" action={()=>api.current?.zoom(.82)}><Minus/></Icon>
          <Icon label="Центрировать на суставе" action={()=>api.current?.approach()}><Focus/></Icon>
          <Icon label="Исходный ракурс" action={()=>api.current?.glide(0)}><RotateCcw/></Icon>
          <button type="button" className="icon orbit-toggle" aria-pressed={spinning} aria-label={spinning?'Остановить вращение':'Автовращение'} title={spinning?'Остановить вращение':'Автовращение'} onClick={()=>{play(false);spin(!spinning)}}>{spinning?<Pause/>:<Orbit/>}</button>
          <hr/>
          <Icon label="Сохранить PNG" action={()=>api.current?.png()}><Camera/></Icon>
          <Icon label="Полный экран" action={()=>full?document.exitFullscreen():document.documentElement.requestFullscreen()}>{full?<Minimize/>:<Maximize/>}</Icon>
        </div>
        {!parts.length&&<div className="loading" role="status">{error?<><p>Модель недоступна. Проверьте поддержку WebGL 2 и соединение. Ткани и практикум можно изучать без 3D.</p><button onClick={()=>location.reload()}><RotateCcw/>Обновить</button></>:<><Layers/>{loadPercent===100?'Подготовка модели…':'Загрузка анатомии…'}<progress aria-label="Загрузка модели" max="100" value={loadPercent||undefined}/></>}</div>}
        {quizPosition&&<button className="quiz-resume" onClick={()=>launch('Практикум')}><CornerUpLeft/>К вопросу {quizPosition.index+1}</button>}
        {practice&&<FieldPractice round={practice} revise={setPractice} answer={select}
          label={id=>{const p=parts.find(item=>item.id===id);return p?card(p).ru:''}}
          next={()=>practice.index===fieldTasks.length?startField():startField(practice.index+1,practice.score)}
          exit={reset}/>}
        {s.mode==='exploded'&&!chosen&&<div className="explode-controls">
          <div className="bone-select"><select aria-label="Отдел скелета" value={s.boneGroup} onChange={e=>chooseGroup(+e.target.value)}>
            <option value={-1}>Все отделы</option>
            {groups.map((g,i)=><option key={i} value={i}>{g.label}</option>)}
          </select></div>
          <button aria-label="Собрать кости" title="Собрать кости" onClick={()=>separate(0)}><Box/></button>
          <input type="range" min="0" max="100" aria-label="Раздвинуть кости" aria-valuetext={`${s.spread}%`} value={s.spread} onChange={e=>separate(e.target.valueAsNumber)}/>
          <button aria-label="Раздвинуть полностью" title="Раздвинуть полностью" onClick={()=>separate(100)}><UnfoldHorizontal/></button>
          <b>{s.spread}%</b></div>}
        {s.compare&&s.motion>0&&<><div className="divider" style={{left:(s.dual?50:s.split)+'%'}}/><div className="split"><span>Атлас</span>
          {!s.dual&&<input type="range" aria-label="Граница сравнения" value={s.split} onChange={e=>update({split:+e.target.value})}/>}
          <button onClick={()=>update({dual:!s.dual})}>{s.dual?'Наложить':'Рядом'}</button><span>Пример</span></div></>}
        {step>=0?<div key={'step'+step} className="card guide">
          <Icon label="Завершить" action={reset}><X/></Icon><small>Экскурсия · {step+1} / 5</small>
          <h3>{tour[step][0]}</h3><p>{tour[step][1]}</p>
          <div className="actions">{step>0&&<button onClick={()=>visit(step-1)}><ChevronLeft/>Назад</button>}<button onClick={()=>visit(step+1)}>{step===4?'Готово':'Далее'}<ArrowRight/></button></div>
        </div>:data&&chosen&&<div className="card" key={chosen.id}>
          <div className="card-title"><small>{layers[chosen.layer][0]}</small>
            <button type="button" className="part-share icon" onClick={()=>sharePart(chosen)} title={copied===chosen.id?'Скопировано':'Ссылка на структуру'} aria-label={copied===chosen.id?'Скопировано':'Ссылка на структуру'}>{copied===chosen.id?<Check/>:<Link2/>}</button>
            <button className="part-bookmark" aria-label={bookmarks.includes(chosen.id)?'Убрать из закладок':'Добавить в закладки'} aria-pressed={bookmarks.includes(chosen.id)} title={bookmarks.includes(chosen.id)?'Убрать из закладок':'Добавить в закладки'} onClick={()=>bookmark(chosen.id)}><Bookmark fill={bookmarks.includes(chosen.id)?'currentColor':'none'}/></button>
            <Icon label="Закрыть карточку" action={()=>update({selected:undefined,solo:false})}><X/></Icon>
          </div>
          {memoryOnly&&<span role="status">Закладки доступны до перезагрузки страницы.</span>}
          <div className="copy-note" role="status">{copied===chosen.id?'Ссылка скопирована':''}</div>
          <h3>{data.ru}</h3><em>{data.latin}</em>
          {(lateral||chosen.title==='Calcaneal tendon')&&<div className="tissue-links"><button onClick={()=>launch('Микроскоп',!!lateral)}><MicroscopeIcon/>Ткань под микроскопом<ArrowRight/></button></div>}
          <p>{data.description}</p>
          {reference&&<details className="card-reference" key={chosen.id}><summary>Костные ориентиры и источник</summary>
            <p>{reference.text}</p><small>Описание анатомии, не проверка точности этой 3D-модели.</small>
            <a href={reference.source} target="_blank" rel="noreferrer">{reference.label} ↗</a></details>}
          <div className="actions"><button onClick={()=>api.current?.approach(s.selected)}><Scan/>Приблизить</button>
            <button onClick={()=>update({solo:!s.solo,hidden:[]})}>{s.solo?'Вернуть слои':'Изолировать'}</button>
            <Icon label="Скрыть структуру" action={()=>update({hidden:[...s.hidden,chosen.id],selected:undefined,solo:false})}><EyeOff/></Icon>
          </div></div>}
        {tab===1&&s.motion>0&&micro&&!s.selected&&!s.compare&&<Fibers degree={s.degree} stage={s.healing} progress={s.progress} close={()=>inspect(false)}/>}
        {tab===1?<div className="lessonOpen">
          <button onClick={()=>panel(true)}><Activity/>{s.motion===0?'Выбрать пример':s.healing>=0?stages[s.healing][0]:s.surfaceDemo?'Внешние признаки':'Движение'}</button>
          {s.motion>0&&<>
            {(s.healing>=0||!s.surfaceDemo)&&<>
              <button className="transport" aria-label={playing?'Пауза':'Воспроизвести'} onClick={()=>{
                if(s.healing===8)update({healing:0})
                if(s.progress>=1)update({progress:0})
                play(!playing)
              }}>{playing?<Pause/>:<Play/>}</button>
              <input aria-label={s.healing>=0?'Этап заживления':'Этап движения'} type="range" min="0" max={s.healing>=0?8:180} value={s.healing>=0?s.healing:Math.round(s.progress*180)} onChange={e=>{play(false);update(s.healing>=0?{healing:+e.target.value}:{progress:+e.target.value/180})}}/>
            </>}
            {!s.compare&&<button onClick={()=>{inspect(!micro);update({selected:undefined,solo:false})}} aria-pressed={micro}><Focus/>Волокна</button>}
          </>}
        </div>:!practice&&
        <div className="dock" role="group" aria-label="Режимы модели"><div className="dock-highlight" aria-hidden="true" style={{transform:`translateX(${buttons.findIndex(([m])=>m===s.mode)*100}%)`}}/>{buttons.map(([m,label,I])=><button key={m} aria-pressed={m===s.mode} className={m===s.mode?'active':''} onClick={()=>{mode(m);fold(false)}}><I/>{label}</button>)}</div>}
        <div className="status"><span><Info/>Образовательная симуляция</span><span><Mouse/> Вращение <i/><Move3d/> Сдвиг: ПКМ</span></div>
      </section>
    </main>
    {studies&&<Suspense fallback={<div className="modal">Загрузка просмотрщика…</div>}><Studies close={()=>study(false)}/></Suspense>}
    {workshop&&<WorkshopDialog name={workshop} ankle={ankle} quiz={{onShow:showQuizAnswer,position:quizPosition,ready:!!parts.length,onFind:()=>startField()}} onDismiss={()=>{if(workshop==='Практикум')setQuizPosition(undefined);setWorkshop(null)}}/>}
    {guide&&<Guide initial={guide} onDismiss={()=>setGuide(null)} onScene={jumpGuideScene}/>}
    {help&&<Help close={()=>showHelp(false)}/>}
  </div>
}
const root=createRoot(document.getElementById('root')!)
root.render(<App/>)
if(import.meta.hot)import.meta.hot.dispose(()=>root.unmount())
