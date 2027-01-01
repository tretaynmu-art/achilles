import {useId,useRef,useState} from 'react'
import FootMap,{type FootRegion} from './FootMap'
import FootPlates from './FootPlates'
import './microscope.css'

const tissues=[
  {name:'Ахиллово сухожилие',order:'Длинные пучки ориентированы преимущественно вдоль сухожилия.',colors:['#ffd3c2','#ce7586','#7f345d','#281a30']},
  {name:'Связка',order:'На схеме заметны волнистые пучки коллагена и их основное направление.',colors:['#b8e3dd','#79aeb9','#426e8c','#172d42']},
  {name:'Перестройка ткани',order:'Здесь волокна ориентированы менее равномерно. Это один условный пример, а не стадия по календарю.',colors:['#f4cd9d','#ca8f73','#834e74','#35223b']}
] as const
const zooms=[
  {name:'40×',title:'Пучки',desc:'Общая организация: видны крупные пучки и прослойки между ними.'},
  {name:'100×',title:'Волокна',desc:'Внутри пучка различимы волнистые линии, обозначающие отдельные волокна.'},
  {name:'400×',title:'Клетки и матрикс',desc:'Тёмные вытянутые ядра условно обозначают клетки между волокнами. Их форму и число нельзя измерить по этой схеме.'}
] as const
type PlateProps={t:0|1;z:0|1|2;altered?:boolean}
const rowIndices=[0,1,2] as const
function MicroPlate({t,z,altered=false}:PlateProps){
  const u=useId(), {colors,name}=tissues[t], zoom=zooms[z]
  const [light,mid,dark,base]=colors
  const hash=(i:number)=>{const v=Math.sin(i*67.9+39.71)*14468.91;return v-Math.floor(v)}
  const wave=(x:number,y:number,n:number)=>{
    const baseW=[4,5,8][z]*Math.sin(x/(z===0?37:z===1?25:47)+y*.024)
    const irregular=altered?11*Math.sin(x/61+n*.27)+7*Math.cos(x/27+n*.41):t===1?4.5*Math.sin(x/59+y*.058):0
    return y+baseW+irregular
  }
  const track=(y:number,n:number,shift=0)=>{
    let d=''
    for(let x=-15;x<=625;x+=8)d+=(x===-15?'M':'L')+x+' '+(wave(x,y,n)+shift).toFixed(2)+' '
    return d
  }
  const fibers=Array.from({length:[22,47,16][z]},(_,i)=>{
    const y=7+i*[15,7,23][z]+hash(i+37)*5
    return <g key={i}>
      <path d={track(y,i)} fill="none" stroke={mid} opacity={z===0?.37:.55}
        strokeWidth={z===0?3:z===1?2.45:9} strokeLinecap="round"/>
      <path d={track(y,i,-1.7)} fill="none" stroke={light} opacity={.28+hash(i+93)*.47}
        strokeWidth={z===2?2.2:z===1?1.05:1.55} strokeLinecap="round"/>
    </g>
  })
  const bundles=z===0?Array.from({length:6},(_,i)=><g key={i}>
    <path d={track(19+i*67,i*2)} fill="none" stroke={dark} strokeOpacity=".67" strokeWidth="52"/>
    <path d={track(46+i*67,i*2)} fill="none" stroke={light} strokeOpacity=".52" strokeWidth="5"/>
  </g>):null
  const cells=z>0?Array.from({length:z===1?19:12},(_,i)=>{
    const x=13+hash(i+16)*606, y=12+hash(i+84)*301
    const ay=wave(x,y,i), angle=Math.atan2(wave(x+1,y,i)-ay,1)*180/Math.PI
    return <g key={i} transform={'translate('+x+' '+ay+') rotate('+angle+')'}>
      <ellipse rx={z===2?12:5} ry={z===2?5:1.5} fill={dark} opacity=".92"/>
      {z===2&&<path d="M-21 0Q-10-7 0-5Q11-4 23 0Q11 4 0 5Q-11 5-21 0Z" fill={light} opacity=".32"/>}
    </g>
  }):null
  return <svg className="anatomica-micro-plate" viewBox="0 0 600 340" role="img"
    aria-label={'Учебная схема: '+name+', '+zoom.name+(altered?' — перестройка после повреждения':'')}>
    <defs>
      <radialGradient id={u+'-dish'}><stop stopColor={dark}/><stop offset="1" stopColor={base}/></radialGradient>
      <radialGradient id={u+'-shade'}><stop offset=".58" stopColor={base} stopOpacity="0"/><stop offset="1" stopColor={base} stopOpacity=".78"/></radialGradient>
      <clipPath id={u+'-clip'}><ellipse cx="300" cy="170" rx="253" ry="147"/></clipPath>
    </defs>
    <rect width="600" height="340" fill="#0a1120" rx="22"/>
    <ellipse cx="300" cy="170" rx="264" ry="157" fill="none" stroke={light} strokeOpacity=".28" strokeDasharray="2 7"/>
    <ellipse cx="300" cy="170" rx="253" ry="147" fill={'url(#'+u+'-dish)'}/>
    <g clipPath={'url(#'+u+'-clip)'}>{bundles}{fibers}{cells}
      <ellipse cx="300" cy="170" rx="256" ry="150" fill={'url(#'+u+'-shade)'}/>
    </g>
    <ellipse cx="300" cy="170" rx="253" ry="147" fill="none" stroke={light} strokeOpacity=".51"/>
    <path d="M28 52V29h24m496 0h24v23M28 288v23h24m496 0h24v-23" stroke={light} strokeOpacity=".48" fill="none"/>
  </svg>
}


const regionOrder=['toes','forefoot','arch','heel','achilles','ankle'] as const
const specimens={
  skin:{name:'Кожа подошвы',levels:['Эпидермис и дерма образуют хорошо заметные слои.','На границе эпидермиса и дермы видны складки.', 'У поверхности уплощённые клетки образуют роговой слой.'],source:'https://histologyslides.med.umich.edu/Histology/Basic%20Tissues/Epithelium%20and%20CT/106_HISTO_40X.htm',label:'Препарат кожи подошвы · University of Michigan'},
  fat:{name:'Жировая подушка',levels:['Соединительнотканные перегородки разделяют жировую ткань на участки.','Внутри участков различимы группы жировых клеток.','В обычном окрашенном срезе центры жировых клеток часто выглядят светлыми.'],source:'https://pubmed.ncbi.nlm.nih.gov/7633580/',label:'Исследование жировой подушки пятки у людей'},
  bone:{name:'Компактная кость',levels:['Компактная кость образует плотный наружный слой кости.','В поперечном срезе различимы кольцевые структуры — остеоны.','В центре остеона проходит канал; вокруг него расположены костные пластинки.'],source:'https://histology.oit.duke.edu/MoleculesCells/CartilageBone/CartilageBone.html',label:'Препараты компактной кости · Duke University'},
  cartilage:{name:'Суставной хрящ',levels:['Хрящ покрывает суставные поверхности.','Хрящевые клетки лежат в небольших полостях матрикса.','На схеме видно, как клетки и окружающий матрикс отличаются по виду.'],source:'https://histologyguide.com/slideview/MH-046-bone-development/05-slide-1.html',label:'Препарат гиалинового хряща · другой сустав, не стопа'},
  fascia:{name:'Подошвенная фасция',levels:['Плотные пучки волокон идут вдоль подошвы.','Внутри пучков различимы волнистые волокна.','Между волокнами находятся вытянутые клетки соединительной ткани.'],source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6170959/',label:'Микроскопия подошвенной фасции человека · рис. 1'},
  tendon:{name:'Ахиллово сухожилие',levels:['Обрати внимание на общее направление пучков.','Сравни, насколько ровно идут волокна.','Тёмные вытянутые ядра условно обозначают клетки между волокнами.'],source:'https://histologyguide.com/slideview/MH-029a-tendon/03-slide-1.html',label:'Настоящий срез сухожилия подошвы кролика · Histology Guide'},
  ligament:{name:'Наружная связка',levels:['На схеме различимо основное направление пучков.','Внутри пучков проходят волнистые коллагеновые волокна.','Тёмные овалы условно обозначают ядра клеток между волокнами.'],source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6454883/',label:'Обзор строения связок и сухожилий'}
} as const
type Specimen=keyof typeof specimens
const zones={
  toes:{name:'Пальцы',kinds:['skin','cartilage'],desc:'Кожа снизу и хрящ на суставных поверхностях пальцев.'},
  forefoot:{name:'Передний отдел',kinds:['bone','cartilage','fat'],desc:'Зона головок плюсневых костей: рядом кость, хрящ и мягкая подушка.'},
  arch:{name:'Свод стопы',kinds:['fascia','bone'],desc:'Подошвенная фасция проходит под сводом. Сравни её с плотной костной тканью.'},
  heel:{name:'Пятка',kinds:['fat','skin','bone'],desc:'Мягкая жировая подушка между кожей и пяточной костью.'},
  achilles:{name:'Ахиллово сухожилие',kinds:['tendon'],desc:'Сухожилие на задней стороне голеностопа, над пяткой.'},
  ankle:{name:'Наружный голеностоп',kinds:['ligament','cartilage','bone'],desc:'Наружные связки, суставной хрящ и кость представлены раздельными учебными срезами.'}
} as const satisfies Record<FootRegion,{name:string;kinds:readonly Specimen[];desc:string}>
const zoomNames=['Общий вид','Мелкие структуры','Клетки и детали'] as const
const comparisonRefs={
  tendon:{href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4245375/',label:'Микроснимки перестройки ахиллова сухожилия у мышей · рис. 1'},
  ligament:{href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC2879239/',label:'Исследования заживления связок · обзор'}
} as const

export default function Microscope({start='achilles'}:{start?:FootRegion}){
  const [region,setRegion]=useState<FootRegion>(start)
  const [specimen,chooseSpecimen]=useState<Specimen>(zones[start].kinds[0])
  const [z,setZ]=useState<0|1|2>(0)
  const [compare,setCompare]=useState(false)
  const heading=useId(), resultId=useId(), resultHeading=useRef<HTMLHeadingElement>(null)
  const zone=zones[region], item=specimens[specimen], zoom=zooms[z]
  const compareKind=specimen==='tendon'||specimen==='ligament'?specimen:null
  const comparing=compare&&compareKind!==null
  const stepIndex=regionOrder.indexOf(region)
  const chooseRegion=(next:FootRegion)=>{
    if(next===region)return
    setRegion(next);chooseSpecimen(zones[next].kinds[0]);setCompare(false)
  }
  const renderPlate=(altered=false)=>{
    if(specimen==='tendon'||specimen==='ligament'){
      return <MicroPlate key={specimen+'-'+z+'-'+altered} t={specimen==='tendon'?0:1} z={z} altered={altered}/>
    }
    return <FootPlates key={specimen+'-'+z} kind={specimen} level={z}/>
  }
  return <section className="anatomica-micro foot-lab" aria-labelledby={heading}>
    <div className="foot-lab-title">
      <h2 id={heading}>Виртуальный микроскоп стопы</h2>
      <p>Выбери точку от пальцев до голеностопа, затем ткань и увеличение.</p>
    </div>
    <div className="foot-lab-grid">
      <section className="foot-lab-map" aria-label="Выбор участка">
        <h3>1. Где смотреть</h3>
        <FootMap region={region} onSelect={chooseRegion}/>
        <div className="foot-map-actions">
          <button type="button" onClick={()=>chooseRegion(regionOrder[(stepIndex+1)%regionOrder.length])}>Следующая зона <span aria-hidden="true">→</span></button>
          <button type="button" className="foot-jump" onClick={()=>{resultHeading.current?.scrollIntoView({block:'start'});resultHeading.current?.focus({preventScroll:true})}}>К образцу <span aria-hidden="true">↓</span></button>
        </div>
      </section>
      <section className="foot-lab-result" aria-labelledby={resultId}>
        <div className="foot-lab-context" aria-live="polite">
          <p>Участок {stepIndex+1} из {regionOrder.length}</p>
          <h3 id={resultId} ref={resultHeading} tabIndex={-1}>{zone.name}</h3>
          <p>{zone.desc}</p>
        </div>
        <div className="foot-lab-options">
          <h4>2. Ткань</h4>
          {(zone.kinds as readonly Specimen[]).length>1 ? <div role="group" aria-label="Ткань">
            {(zone.kinds as readonly Specimen[]).map(k=><button type="button" key={k} aria-pressed={specimen===k} onClick={()=>{chooseSpecimen(k);setCompare(false)}}>{specimens[k].name}</button>)}
          </div>:<p className="foot-single-tissue">{item.name}</p>}
          <h4>3. Увеличение</h4>
          <div role="group" aria-label="Условное увеличение">
            {rowIndices.map(i=><button type="button" key={i} aria-pressed={z===i} onClick={()=>setZ(i)}>{zooms[i].name}</button>)}
          </div>
          {compareKind&&<button type="button" className="foot-compare" aria-pressed={compare} onClick={()=>setCompare(v=>!v)}>Сравнить с нормой</button>}
        </div>
        <div className={comparing?'foot-plates foot-plates--compare':'foot-plates'}>
          <figure>{comparing&&<h4>Здоровая ткань</h4>}{renderPlate()}</figure>
          {comparing&&<figure><h4>Пример после повреждения</h4>{renderPlate(true)}</figure>}
        </div>
        <div className="foot-lab-detail" aria-live="polite">
          <strong>{zoom.name} · {zoomNames[z]}</strong>
          <p>{item.levels[z]}</p>
          {comparing&&<p>На правой схеме направление волокон менее равномерно. Это пример перестройки, не снимок конкретной травмы и не способ определить её стадию.</p>}
        </div>
        <div className="foot-lab-sources">
          <a href={item.source} target="_blank" rel="noreferrer">{item.label} ↗</a>
          {comparing&&compareKind&&<a href={comparisonRefs[compareKind].href} target="_blank" rel="noreferrer">{comparisonRefs[compareKind].label} ↗</a>}
        </div>
      </section>
    </div>
    <p className="anatomica-micro-note">Это атлас выбранных тканей в шести областях, а не микроснимок всей стопы. Схемы, цвета и увеличения условны, масштаб не калиброван. Не для диагностики.</p>
  </section>
}
