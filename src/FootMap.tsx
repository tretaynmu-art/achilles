import {useId,type CSSProperties,type ReactNode} from 'react'
import './foot-map.css'

export type FootRegion='toes'|'forefoot'|'arch'|'heel'|'achilles'|'ankle'

export const footRegionLabels:Record<FootRegion,string>={
  toes:'Пальцы',
  forefoot:'Передний отдел',
  arch:'Свод стопы',
  heel:'Пятка',
  achilles:'Ахиллово сухожилие',
  ankle:'Наружный голеностоп',
}
const spots={
  toes:{n:1,x:87,y:37},
  forefoot:{n:2,x:71,y:52},
  arch:{n:3,x:47,y:58},
  heel:{n:4,x:19,y:57},
  achilles:{n:5,x:19,y:30},
  ankle:{n:6,x:37,y:45},
} satisfies Record<FootRegion,{n:number;x:number;y:number}>

const plantar:FootRegion[]=['toes','forefoot','arch','heel']
const lateral:FootRegion[]=['achilles','ankle']

function Plantar({id}:{id:string}){
  return <svg viewBox="0 0 320 144" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={id} x1="0" x2="1" y1="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#284756"/><stop offset="1" stopColor="#133043"/>
      </linearGradient>
    </defs>
    <g strokeLinejoin="round">
      <path d="M37 69C44 55 58 49 76 52C97 56 113 58 130 54C156 48 174 32 199 29C222 26 236 33 246 43C255 42 264 35 269 28C276 18 287 18 293 25C299 33 292 45 283 50C278 53 273 54 268 56C277 55 289 51 295 57C301 65 291 74 280 76C288 76 294 75 295 82C295 89 286 94 277 95C282 96 283 101 279 105C275 108 268 109 260 107C266 110 263 116 257 118C247 121 242 118 235 116C216 124 201 120 184 114C155 103 129 107 108 112C83 118 63 119 48 108C36 99 30 85 37 69Z" fill={'url(#'+id+')'} stroke="#6babb2" strokeWidth="1.7"/>
      <path d="M43 81C44 64 59 59 79 63C107 69 114 72 140 65C165 60 181 40 205 39C227 37 243 48 247 66C251 80 248 101 231 111C218 119 197 109 182 105C156 97 131 96 108 105C86 113 57 112 46 99" fill="none" stroke="#88c9c4" strokeOpacity=".35" strokeWidth="1.1"/>
      <path d="M123 84C151 83 165 80 184 72M185 51C200 46 220 54 230 62M183 91C199 98 220 98 234 88" fill="none" stroke="#87c5c6" strokeOpacity=".5" strokeWidth="1.2" strokeDasharray="3 4"/>
    </g>
  </svg>
}

function Lateral({id}:{id:string}){
  return <svg viewBox="0 0 320 144" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={id} x1="0" x2="1" y1="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#284756"/><stop offset="1" stopColor="#133043"/>
      </linearGradient>
    </defs>
    <path d="M48 13H102C106 28 110 39 122 47C133 56 143 66 155 79C176 97 209 101 236 103C254 105 273 107 280 113C289 120 282 127 269 129C257 132 245 126 221 127C191 128 175 123 161 118C137 111 122 115 108 120C91 125 73 130 56 126C38 122 35 109 39 95C42 82 48 77 48 58C49 40 44 31 48 13Z" fill={'url(#'+id+')'} stroke="#6babb2" strokeWidth="1.7"/>
    <path d="M54 18C52 35 57 48 55 61C55 77 46 91 47 104M82 18C87 40 88 58 103 72C124 87 143 94 157 105M110 75C120 75 132 83 138 88M161 112C183 118 215 117 239 122" fill="none" stroke="#87c5c6" strokeOpacity=".55" strokeWidth="1.4"/>
    <path d="M59 106C64 92 77 88 89 91C99 93 105 98 114 99" fill="none" stroke="#87c5c6" strokeOpacity=".35" strokeWidth="1.2" strokeDasharray="3 4"/>
  </svg>
}

export default function FootMap({region,onSelect}:{region:FootRegion;onSelect:(region:FootRegion)=>void}){
  const id=useId()
  const renderPanel=(title:string,view:ReactNode,keys:FootRegion[])=><div className="foot-map-view">
    <div className="foot-map-view-label">{title}</div>
    <div className="foot-map-diagram">
      {view}
      {keys.map(key=>{
        const {n,x,y}=spots[key]
        return <button type="button" className="foot-map-pin" key={key} style={{'--pin-x':x+'%','--pin-y':y+'%'} as CSSProperties}
          id={id+'-pin-'+key} aria-label={`${n}. ${footRegionLabels[key]}`} aria-pressed={key===region} title={footRegionLabels[key]} onClick={()=>onSelect(key)}>
          <span aria-hidden="true">{n}</span>
        </button>
      })}
    </div>
    <ol className="foot-map-legend" aria-hidden="true">
      {keys.map(key=><li key={key} className={key===region?'foot-map-legend-current':undefined}><label htmlFor={id+'-pin-'+key}><b>{spots[key].n}</b>{footRegionLabels[key]}</label></li>)}
    </ol>
  </div>
  return <div className="foot-map" role="group" aria-label="Карта стопы">
    {renderPanel('Вид с подошвы',<Plantar id={id+'-plantar'}/>,plantar)}
    {renderPanel('Вид снаружи',<Lateral id={id+'-lateral'}/>,lateral)}
  </div>
}
