import { useEffect, useId, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import './motion-lab.css'

const views = [
  {
    name: 'Сгибание', projection: 'Сбоку', plane: 'Сагиттальная плоскость',
    min: -20, max: 35, x: 130, y: 145,
    labels: ['Тыльное сгибание', 'Подошвенное сгибание'],
    notes: ['Носок поднимается к передней поверхности голени.', 'Носок опускается, стопа вытягивается в продолжение голени.'],
    outline: 'M100 121 Q127 105 154 129 C168 157 201 165 235 175 Q251 181 281 181 C307 181 311 204 287 207 L240 209 C200 211 187 198 162 203 C123 212 79 218 83 178 Q84 162 100 121Z',
  },
  {
    name: 'Инверсия и эверсия', projection: 'Спереди', plane: 'Фронтальная плоскость',
    min: -25, max: 15, x: 190, y: 165,
    labels: ['Инверсия', 'Эверсия'],
    notes: ['Внутренний край стопы поднимается. Подошва поворачивается к средней линии тела.', 'Наружный край стопы поднимается. Подошва поворачивается от средней линии тела.'],
    outline: 'M153 129 Q188 110 226 129 C229 167 265 173 269 207 Q276 238 249 241 Q193 248 128 239 C98 235 109 197 127 183 Q147 165 153 129Z',
  },
]

function Diagram({ mode, angle }: { mode: number; angle: number }) {
  const id = useId()
  const { x, y, outline, projection } = views[mode]
  const bone = `url(#${id}-bone)`
  return (
    <svg className="ml-diagram" viewBox="0 0 380 310" role="img"
      aria-label={`Левая стопа. ${projection}. ${angle < 0 ? views[mode].labels[0] : angle > 0 ? views[mode].labels[1] : 'Нейтральное положение'}`}>
      <defs>
        <linearGradient id={`${id}-bone`}>
          <stop stopColor="#a69775"/><stop offset=".38" stopColor="#f9edce"/><stop offset="1" stopColor="#c1b494"/>
        </linearGradient>
        <pattern id={`${id}-grid`} width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M22 0H0V22" fill="none" stroke="#bfd8a7" opacity=".1"/>
        </pattern>
      </defs>
      <rect width="380" height="310" fill={`url(#${id}-grid)`}/>
      <g transform={mode ? 'translate(380 0) scale(-1 1)' : undefined}>
      <g transform={`translate(${x} ${y})`} stroke="#a9c49b" strokeLinejoin="round">
        <path d="M-46 -170 Q-28 -73 -40 -15 Q-47 21 0 24 Q50 21 36 -20 L43 -170" fill="#415342"/>
        <g fill={bone} stroke="#655e49">
          <path d="M-15 -170 Q-8 -50 -19 -28 Q-24 -11 -14 -10 L13 -9 Q28 6 29 -6 Q29 -17 22 -32 L28 -170"/>
          <path d="M-36 -170 L-29 -31 Q-39 -2 -25 6 Q-16 7 -20 -10 L-26 -170"/>
        </g>
      </g>
      <g transform={`rotate(${angle} ${x} ${y})`} strokeLinejoin="round">
        <path d={outline} fill="#506d54" fillOpacity=".87" stroke="#c2dea7" strokeWidth="1.6"/>
        <g fill={bone} stroke="#655e49" strokeWidth="1.3">
          {mode === 0 ? <>
            <path d="M94 181 Q99 164 119 165 L154 169 Q176 169 165 187 L114 201 Q87 206 94 181Z"/>
            <path d="M109 157 Q110 135 134 136 Q145 136 151 149 L167 154 Q180 165 162 170 L132 161 Q109 167 109 157Z"/>
            <path d="M176 161 L194 168 L187 189 L168 185Z"/>
            {[0,1,2].map(i => <g key={i} transform={`translate(193 ${170+i*8}) rotate(${13-i*3}) scale(${1-i*.09} .8)`}>
              <path d="M0 0 Q2 -7 10 -3 Q35 1 54 -5 C68 -8 68 10 54 7 Q28 3 9 8 Q-2 10 0 0Z"/>
              <path d="M67 0 Q70 -6 76 -3 L82 -4 Q88 2 83 6 L72 7Z"/>
              <rect x="88" y="-4" width="9" height="10" rx="3"/>
              <rect x="99" y="-3" width="8" height="9" rx="3"/>
            </g>)}
          </> : <>
            <path d="M159 164 Q163 145 189 146 Q217 145 221 165 L209 181 H170Z"/>
            {[127,153,181,211,247].map((cx,i) => <g key={cx}>
              <path d={`M${164+i*13} 171 Q${cx} 191 ${cx} ${i===0?213:220}`} stroke="#e0d2b2" strokeWidth={i===4?17:11} strokeLinecap="round"/>
              <ellipse cx={cx} cy={i===0?221:225} rx={i===4?16:10+i} ry={i===4?14:10} />
              <ellipse cx={cx} cy={i===0?218:222} rx={i===4?10:6} ry="5" fill="#fff3d4"/>
            </g>)}
          </>}
        </g>
        <path d={mode ? 'M120 239 Q190 249 262 239' : 'M92 205 Q113 212 161 202 T237 209 L290 207'} fill="none" stroke="#d3efa9" strokeWidth="4" strokeLinecap="round"/>
      </g>
      <path d={outline} fill="none" stroke="#f6f0e2" opacity=".7" strokeDasharray="5 5"/>
      <circle cx={x} cy={y} r="9" stroke="#392c1b" fill="#f3cd8c"/>
      <circle cx={x} cy={y} r="4" fill="#392c1b"/>
      </g>
      <g fill="#e1e6d6" fontSize="14" fontWeight="600">
        <path d={`M${x+24} 67h45`} stroke="currentColor"/>
        <text x={x+76} y="72">Голень</text>
        {mode ? <>
          <text x="12" y="157">Внутренний</text><text x="12" y="175">край</text>
          <text x="368" y="157" textAnchor="end">Наружный</text><text x="368" y="175" textAnchor="end">край</text>
        </> : <text x="12" y="228">Пятка</text>}
      </g>
    </svg>
  )
}

export default function MotionLab() {
  const [mode, setMode] = useState(0)
  const [angle, setAngle] = useState(0)
  const [playing, setPlaying] = useState(false)
  const view = views[mode]
  const { min, max, labels } = view
  const phase = useRef(Math.asin((max + min) / (max - min)))
  const rounded = Math.round(angle)
  const direction = rounded < 0 ? 0 : 1
  const title = rounded ? labels[direction] : 'Нейтральное положение'

  function seek(value: number, next = view) {
    setPlaying(false)
    phase.current = Math.asin((next.max + next.min - 2 * value) / (next.max - next.min))
    setAngle(value)
  }

  useEffect(() => {
    if (!playing) return
    let frame: number
    let last = performance.now()
    function tick(now: number) {
      phase.current += Math.min(64, Math.max(0, now - last)) * Math.PI / 4000
      last = now
      setAngle((max + min - (max - min) * Math.sin(phase.current)) / 2)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, min, max])

  return <section className="motion-lab" aria-label="Движения левой стопы">
    <div className="ml-switch" role="group" aria-label="Вид движения">
      {views.map((v,i) => <button key={v.name} type="button" aria-pressed={mode===i}
        onClick={() => { setMode(i); seek(0,v) }}>{v.name}</button>)}
    </div>
    <div className="ml-layout">
      <div className="ml-stage">
        <div className="ml-view">Левая стопа · {view.projection}</div>
        <Diagram mode={mode} angle={angle}/>
        <div className="ml-key"><span>Условная ось</span><span>Нейтраль</span></div>
      </div>
      <div className="ml-controls">
        <small>{view.plane}</small>
        <div className="ml-reading"><strong>{title}</strong><b>{Math.abs(rounded)}°</b></div>
        <p>{rounded ? view.notes[direction] : 'Стопа в исходном положении. Переместите ползунок или запустите движение.'}</p>
        <input aria-label="Положение стопы" type="range" min={min} max={max} step="1" value={rounded}
          aria-valuetext={`${title}, ${Math.abs(rounded)}°`} onPointerDown={() => setPlaying(false)}
          onChange={e => seek(e.currentTarget.valueAsNumber)}/>
        <div className="ml-ends">{labels.map((label,i) => <button key={label} type="button"
          onClick={() => seek(i ? max : min)}>{label}</button>)}</div>
        <div className="ml-actions">
          <button type="button" onClick={() => setPlaying(p => !p)}>
            {playing ? <Pause aria-hidden/> : <Play aria-hidden/>}{playing ? 'Пауза' : 'Запустить'}
          </button>
          <button type="button" onClick={() => seek(0)}><RotateCcw aria-hidden/>Сброс</button>
        </div>
      </div>
    </div>
    <p className="ml-caption">{mode ? 'Инверсия и эверсия происходят преимущественно в подтаранном и поперечном суставе предплюсны.' : 'Тыльное и подошвенное сгибание происходят главным образом в голеностопном суставе.'} Схема упрощена. Реальные движения сочетают несколько плоскостей. Углы показаны для иллюстрации и не задают норму. <a href="https://pressbooks-dev.oer.hawaii.edu/anatomyandphysiology/chapter/types-of-body-movements/" target="_blank" rel="noreferrer">OpenStax ↗</a></p>
  </section>
}
