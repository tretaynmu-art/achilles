import {useId} from 'react'

type Kind = 'skin'|'fat'|'bone'|'cartilage'|'fascia'
type Level=0|1|2
const levels=['40×','100×','400×']
const tissue={
  skin:{name:'Кожа',colors:['#ffd4c5','#f790a8','#a85a9e','#251127']},
  fat:{name:'Жировая ткань',colors:['#fff1c5','#e9a874','#ac586e','#2a182d']},
  bone:{name:'Компактная кость',colors:['#ffe5cf','#e8a487','#984f65','#26192c']},
  cartilage:{name:'Хрящ',colors:['#c7e9f4','#85bdd9','#626aa4','#181b38']},
  fascia:{name:'Фасция',colors:['#f3d9ee','#da99bb','#845a89','#241b36']}
} as const
const many=(n:number)=>Array.from({length:n},(_,i)=>i)
function rand(seed:number){const v=Math.sin(seed*39.13+26.43)*24328.73;return v-Math.floor(v)}
function wave(y:number,a:number,f:number,p=0){
  return many(64).map(i=>{const x=i*10-10;return (i?'L':'M')+x+' '+(y+Math.sin(x/f+p)*a+Math.sin(x/(f*.36)+p)*a*.18).toFixed(2)}).join(' ')
}
function border(y:number,a:number,f:number,p=0){
  return wave(y,a,f,p)+' L620 360H-10Z'
}

export default function FootPlates({kind,level}:{kind:Kind;level:Level}){
  const u=useId(), {name,colors}=tissue[kind], [light,mid,dark,base]=colors
  const dose=levels[level]
  const angle=(s:number)=>rand(s)*50-25
  const drawSkin=()=>{
    const amp=[12,19,24][level], freq=[48,66,103][level], top=[89,88,84][level], depth=[37,53,68][level]
    return <>
      <path d={border(top-14,amp*.7,freq)} fill={light} opacity=".92"/>
      <path d={border(top+5,amp*.8,freq)} fill={mid}/>
      <path d={border(top+depth,amp,freq*.82,.2)} fill={dark}/>
      <path d={wave(top+depth,amp,freq*.82,.2)} fill="none" stroke={light} strokeWidth={level===2?3:2} opacity=".63"/>
      {many(level===0?37:level===1?52:44).map(i=>{
        const x=42+rand(i+5)*520, phase=Math.sin(x/freq)*amp*.7, y=top+14+phase+rand(i+67)*Math.max(3,depth-22)
        return <ellipse key={i} cx={x} cy={y} rx={level===2?7:4} ry={level===2?3.5:2} fill={base}
          opacity=".65" transform={'rotate('+angle(i)+' '+x+' '+y+')'}/>
      })}
      <g fill="none" stroke={light} opacity=".38">{many(13).map(i=><path key={i}
        d={wave(top+depth+20+i*(level===0?10:14),9+i*.47,34+i*2,i*.7)} strokeWidth={level===2?2.3:1.55}/>)}</g>
      {level===2&&<path d="M37 73Q158 51 228 80T425 71T578 76" fill="none" stroke={mid} opacity=".65" strokeWidth="3" strokeDasharray="10 9"/>}
    </>
  }
  const drawFat=()=>{
    const r=[22,37,63][level], spacing=r*1.83
    const columns=Math.ceil(580/spacing)+1, rows=Math.ceil(315/(r*1.59))+2
    return <g>{many(rows*columns).map(i=>{
      const row=Math.floor(i/columns), col=i%columns
      const x=11+col*spacing+(row%2)*spacing*.5+(rand(i+1)-.5)*9
      const y=8+row*r*1.59+(rand(i+11)-.5)*8, radius=r*(.83+rand(i+13)*.29)
      const horizontal=radius*(.86+rand(i+16)*.25)
      return <g key={i}>
        <ellipse cx={x} cy={y} rx={horizontal} ry={radius} fill={light} fillOpacity={.56+rand(i+24)*.30} stroke={mid} strokeWidth={level===0?2:3}/>
        <ellipse cx={x+horizontal*.63} cy={y+radius*.51} rx={radius*.19} ry={radius*.075} transform={'rotate(-36 '+(x+horizontal*.63)+' '+(y+radius*.51)+')'} fill={dark}/>
      </g>
    })}</g>
  }
  const drawBone=()=>{
    const r=[48,98,161][level], spacing=r*1.73
    const columns=Math.ceil(560/spacing)+1, rows=Math.ceil(260/(r*1.64))+1
    const cells=level===2?[[300,168],[35,70],[575,285]]:many(columns*rows).map(i=>[52+(i%columns)*spacing+Math.floor(i/columns)%2*r,44+Math.floor(i/columns)*r*1.64])
    return <>
      <rect x="36" y="12" width="528" height="316" fill={dark} opacity=".74"/>
      {cells.map(([x,y],i)=><g key={i}>
        {many([5,7,9][level]).map(j=>{
          const radius=r*(.16+j*.092)
          return <ellipse key={j} cx={x} cy={y} rx={radius} ry={radius*(.86+rand(i+8)*.13)}
            fill="none" stroke={j%2?mid:light} opacity={.35+(j%3)*.10} strokeWidth={level===0?2.7:4.7}/>
        })}
        <ellipse cx={x} cy={y} rx={r*.07} ry={r*.052} fill={base} stroke={mid} strokeWidth="1.6"/>
        {level>0&&many(level===1?10:20).map(j=>{
          const a=j*2.39, distance=r*(.2+rand(i*30+j+15)*.59)
          return <ellipse key={j} cx={x+Math.cos(a)*distance} cy={y+Math.sin(a)*distance*.91} rx={level===2?4:2.5} ry="1.5" fill={base}/>
        })}
      </g>)}
    </>
  }
  const drawCartilage=()=>{
    const count=[35,20,10][level], radius=[7,12,24][level]
    return <>
      <path d={border(45,5,39)} fill={dark} opacity=".36"/>
      <g fill={light} opacity=".18">{many(97).map(i=><circle key={i} cx={26+rand(i+94)*550} cy={28+rand(i+382)*288} r={1+rand(i+81)*2}/>)}</g>
      {many(count).map(i=>{
        const x=49+(i%[9,6,4][level])*[59,85,141][level]+rand(i+5)*30
        const y=69+Math.floor(i/[9,6,4][level])*[73,70,95][level]+rand(i+32)*28
        const intact=rand(i+77)>.55
        return <g key={i} transform={'translate('+x+' '+y+') rotate('+angle(i)+')'}>
          <ellipse rx={radius*1.22} ry={radius*.79} fill={base} fillOpacity=".81" stroke={mid} strokeWidth={level>0?2:1.5}/>
          <ellipse rx={radius*.53} ry={radius*.34} fill={light} opacity=".87"/>
          {intact&&level>0&&<ellipse cx={radius*.41} cy={radius*.18} rx={radius*.31} ry={radius*.21} fill={mid}/>}
        </g>
      })}
    </>
  }
  const drawFascia=()=>{
    const n=[25,39,19][level], step=[14,8,18][level]
    return <>
      {many(n).map(i=><g key={i}>
        <path d={wave(12+i*step,6+(i%4)*1.6,[57,38,53][level],i*.18)} fill="none"
          stroke={i%4===0?dark:mid} strokeWidth={level===2?8:4} opacity=".58"/>
        <path d={wave(10+i*step,6+(i%4)*1.6,[57,38,53][level],i*.18)} fill="none"
          stroke={light} strokeWidth={level===2?3:1.45} opacity=".68"/>
      </g>)}
      {level>0&&many(level===1?13:18).map(i=>{
        const x=36+rand(i+53)*530, y=25+rand(i+115)*275
        return <ellipse key={i} cx={x} cy={y} rx={level===2?9:5} ry={level===2?2.7:1.6}
          transform={'rotate('+angle(i)+' '+x+' '+y+')'} fill={base} opacity=".88"/>
      })}
    </>
  }
  return <svg className="anatomica-micro-plate" viewBox="0 0 600 340" role="img"
    aria-label={'Учебная схема: '+name+', '+dose} data-tissue={kind} data-level={level}>
    <title>{name} · {dose}</title>
    <desc>Авторская схема строения ткани. Не фотография и не диагностический препарат. Увеличение условно.</desc>
    <defs>
      <radialGradient id={u+'-dish'}><stop stopColor={dark}/><stop offset="1" stopColor={base}/></radialGradient>
      <radialGradient id={u+'-edge'}><stop offset=".62" stopColor={base} stopOpacity="0"/><stop offset="1" stopColor={base} stopOpacity=".72"/></radialGradient>
      <clipPath id={u+'-lens'}><ellipse cx="300" cy="170" rx="253" ry="147"/></clipPath>
    </defs>
    <rect width="600" height="340" rx="22" fill="#0a1120"/>
    <ellipse cx="300" cy="170" rx="264" ry="157" fill="none" stroke={light} strokeOpacity=".28" strokeDasharray="2 7"/>
    <ellipse cx="300" cy="170" rx="253" ry="147" fill={'url(#'+u+'-dish)'}/>
    <g clipPath={'url(#'+u+'-lens)'}>
      {kind==='skin'?drawSkin():kind==='fat'?drawFat():kind==='bone'?drawBone():kind==='cartilage'?drawCartilage():drawFascia()}
      <ellipse cx="300" cy="170" rx="256" ry="150" fill={'url(#'+u+'-edge)'}/>
    </g>
    <ellipse cx="300" cy="170" rx="253" ry="147" fill="none" stroke={light} strokeOpacity=".51"/>
    <path d="M28 52V29h24m496 0h24v23M28 288v23h24m496 0h24v-23" stroke={light} strokeOpacity=".48" fill="none"/>
  </svg>
}

