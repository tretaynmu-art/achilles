import {useId} from 'react'

type Props={mechanism:1|2|3;progress:number}

export default function InjuryDiagram({mechanism,progress}:Props){
  const uid=useId(), title=uid+'-title', desc=uid+'-desc'
  const p=Number.isFinite(progress)?Math.min(1,Math.max(0,progress)):0
  const load=p*p*(3-2*p), top=mechanism===3
  const angle=(mechanism===1?25:mechanism===2?-24:-28)*load
  const rad=angle*Math.PI/180
  const pivot=top?[220,116]:[220,119]
  const attachment=top?[242,110]:mechanism===1?[254,134]:[186,134]
  const anchor=top?[258,82]:mechanism===1?[257,89]:[182,84]
  const dx=attachment[0]-pivot[0], dy=attachment[1]-pivot[1]
  const x=pivot[0]+dx*Math.cos(rad)-dy*Math.sin(rad), y=pivot[1]+dx*Math.sin(rad)+dy*Math.cos(rad)
  const region=mechanism===1?'Наружные связки':mechanism===2?'Внутренние связки':'Межберцовые связки'
  const name=mechanism===1?'Инверсия':mechanism===2?'Эверсия':'Наружная ротация'
  const accent=load>.60?'#ffbf90':'#79e5d6'
  const fibers=top
    ? Array.from({length:5},(_,i)=><path key={i} d={`M${206+i*4} ${60+i} Q${228+i} ${71+i} 249 ${78+i*3}`}/>)
    : Array.from({length:3},(_,i)=><path key={i} d={`M${anchor[0]+(i-1)*4} ${anchor[1]+i*2} Q${(anchor[0]+x)/2+(i-1)*3} ${(anchor[1]+y)/2} ${x+(i-1)*4} ${y+i*1.5}`}/>)
  return <svg viewBox="0 0 440 250" width="100%" role="img" aria-labelledby={title} aria-describedby={desc}
    style={{display:'block',maxHeight:'25rem',borderRadius:18,background:'#0a1724'}}>
    <title id={title}>{name} · учебная схема</title>
    <desc id={desc}>{top?'Условный вид сверху. Стопа поворачивается относительно голени; выделена область между костями голени.':'Условный вид спереди. Стопа наклоняется относительно голени; выделена сторона, на которой связки могут натягиваться.'} Схема не показывает разрыв и не измеряет углы или натяжение.</desc>
    <defs>
      <linearGradient id={uid+'-bone'} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f4e8d2"/><stop offset="1" stopColor="#8aa7b0"/></linearGradient>
      <linearGradient id={uid+'-skin'} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#69ddca" stopOpacity=".25"/><stop offset="1" stopColor="#4684ac" stopOpacity=".07"/></linearGradient>
      <pattern id={uid+'-grid'} width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#90b2c7" strokeOpacity=".12"/></pattern>
    </defs>
    <rect width="440" height="250" rx="18" fill={`url(#${uid}-grid)`}/>
    <path d="M220 33v166M113 119h214" stroke="#97b8c5" strokeOpacity=".35" strokeDasharray="3 7"/>
    <circle cx={pivot[0]} cy={pivot[1]} r="67" fill="none" stroke="#8ab6ce" strokeOpacity=".24" strokeDasharray="3 8"/>
    {top?<g fill={`url(#${uid}-bone)`} stroke="#e0e5d4" strokeWidth="1.3">
      <path d="M174 63q12-19 33-10l11 15-13 18-21-2z"/>
      <path d="M240 70q12-12 25-2l4 15-13 8-14-6z"/>
    </g>:<g fill={`url(#${uid}-bone)`} stroke="#e0e5d4" strokeWidth="1.3">
      <path d="M185 40h36l-6 28 8 24-5 15-21 2-17-12 3-17 1-19z"/>
      <path d="M249 42h13l-4 30 9 23-5 14-13-3-7-13 5-23z"/>
      <path d="M200 86q8 8 17 2M251 91l8 3" fill="none" stroke="#b18669" strokeOpacity=".42"/>
    </g>}
    <g transform={`rotate(${angle} ${pivot.join(' ')})`}>
      {top?<><path d="M211 93c-25-3-40 22-38 39s-8 39-2 53c7 18 42 21 70 11 31-11 38-41 19-64l-12-27q-11-18-37-12z"
        fill={`url(#${uid}-skin)`} stroke="#6bc8c4" strokeWidth="2"/>
      <path d="M212 106q12-7 25 6l12 29-8 12-24-5-17-16zM203 147l-13 34m28-27-6 35m21-33 3 26m10-30 9 18"
        stroke="#e5d5ba" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".8"/></>
        :<><path d="M185 115c-24 13-38 32-37 47 1 11 13 19 35 21l74-1c23-1 35-8 35-20 1-17-14-33-36-47-10-6-18-5-33-4-13-1-24-3-38 4z"
        fill={`url(#${uid}-skin)`} stroke="#6bc8c4" strokeWidth="2"/>
      <path d="M193 118q27-13 53 0l6 17-11 10h-39l-15-11zM174 157q48-23 95 0l-14 11h-64z"
        fill={`url(#${uid}-bone)`} stroke="#e0e5d4" strokeWidth="1.3"/></>}
    </g>
    <g fill="none" stroke={accent} strokeLinecap="round" strokeWidth={2+load} opacity={.75+load*.25}>{fibers}</g>
    {!top&&<circle cx={x} cy={y} r={4+load*2} fill="#0a1724" stroke={accent} strokeWidth="2"/>}
    <circle cx={pivot[0]} cy={pivot[1]} r="3" fill="#cbdbe2" opacity=".8"/>
    <g fontFamily="system-ui,sans-serif">
      <text x="21" y="31" fontSize="13" fill="#a0bed1">{top?'Вид сверху':'Вид спереди'}</text>
      <text x="419" y="31" textAnchor="end" fontSize="12" fill="#a0bed1">Учебная схема</text>
      <circle cx="25" cy="224" r="4" fill={accent}/>
      <text x="37" y="229" fontSize="13" fill="#dcecf4">{region}</text>
      <text x="419" y="229" textAnchor="end" fontSize="12" fill="#a0bed1">{p===0?'Исходное положение':'Фаза движения'}</text>
    </g>
  </svg>
}

