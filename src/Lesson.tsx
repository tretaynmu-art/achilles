import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Activity, BookOpen, Info, Microscope, Pause, Play, RotateCcw, StepBack, StepForward } from 'lucide-react'
import './lesson.css'

type Props = {
  motion: number
  setMotion: (v: number) => void
  degree: number
  setDegree: (v: number) => void
  progress: number
  setProgress: (v: number) => void
  highlight: boolean
  setHighlight: (v: boolean) => void
  compare: boolean
  setCompare: (v: boolean) => void
  surfaceDemo:boolean; swelling:boolean; bruise:boolean
  healing:number;setHealing:(v:number)=>void
  playing:boolean;setPlaying:(v:boolean)=>void
  setSurfaceDemo:(v:boolean)=>void; setSwelling:(v:boolean)=>void; setBruise:(v:boolean)=>void
}

const scenarios = [
  ['Инверсия', 'Подошва поворачивается внутрь', 'Могут натянуться наружные связки, в том числе передняя таранно-малоберцовая (ATFL).'],
  ['Эверсия', 'Подошва поворачивается наружу', 'Может натянуться дельтовидная связка с внутренней стороны сустава.'],
  ['Наружная ротация', 'Стопа вращается наружу относительно голени', 'Возможна нагрузка на синдесмоз — связки между костями голени.'],
]

const grades = [
  { numeral: 'I', label: 'Небольшое повреждение волокон', color: '#f5d16b' },
  { numeral: 'II', label: 'Частичный разрыв', color: '#ffac64' },
  { numeral: 'III', label: 'Полный разрыв', color: '#ff777d' },
]

export const stages = [
  ['Травма', 'В момент травмы часть волокон может потерять целостность. Начинается воспалительная реакция.'],
  ['24 часа', 'К месту повреждения поступают клетки воспаления. В тканях может накапливаться жидкость.'],
  ['3 дня', 'Воспаление ещё продолжается. Клетки могут начать формировать новую ткань.'],
  ['7 дней', 'В зоне повреждения могут появляться тонкие, беспорядочно расположенные волокна коллагена.'],
  ['14 дней', 'Образование новой ткани и перестройка уже сформированных волокон могут идти одновременно.'],
  ['21 день', 'Часть волокон постепенно меняет направление. Новая ткань ещё отличается от исходной.'],
  ['30 дней', 'Волокна могут становиться более упорядоченными, но структура связки может оставаться неоднородной.'],
  ['6 недель', 'Перестройка коллагена может продолжаться. Между пучками могут сохраняться промежутки.'],
  ['12 недель', 'Перестройка может занимать месяцы. Даже на поздних этапах полное срастание не гарантировано.'],
]

const phases = [
  { label: 'Воспаление', start: 0, end: 3, color: '#ffac83' },
  { label: 'Образование новой ткани', start: 2, end: 6, color: '#7abafa' },
  { label: 'Перестройка коллагена', start: 4, end: 8, color: '#42e1d3' },
]

const duration = 6
const frames = 180

function Switch({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: (value: boolean) => void
}) {
  return (
    <button type="button" className="ls-switch" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      {label}<span aria-hidden="true" />
    </button>
  )
}

// Each line is a schematic bundle. New tissue remains distinct from intact fibers.
function Fibers({ degree, stage = 0, swelling = false }: {
  degree: number; stage?: number; swelling?: boolean
}) {
  const color = grades[degree - 1]?.color
  const edema = [0, 0.9, 1, 0.7, 0.45, 0.3, 0.22, 0.12, 0.08][stage]
  return (
    <svg className="ls-fibers" viewBox="0 0 124 48" aria-hidden="true">
      {swelling && <ellipse cx="62" cy="24" rx={20 + edema * 18} ry={13 + edema * 10}
        fill="#62caff" fillOpacity=".22" stroke="#77cfff" strokeDasharray="3 2" opacity={edema} />}
      <g fill="none" strokeLinecap="round" strokeWidth="2.1">
        {Array.from({ length: 7 }, (_, i) => {
          const y = 10.5 + i * 4.5
          const torn = degree === 3 || (degree === 2 && i < 4) || (degree === 1 && i === 3)
          const gap = 3 + degree * 3 + (i * 5 % 7)
          const left = 62 - gap
          const right = 62 + gap
          const dy = (i % 2 ? 1 : -1) * (degree + 1)
          const waviness = 12 - stage
          const bridge = stage >= 2 && (degree !== 3 || i % 3 !== 0)
          return (
            <g key={i} transform={`translate(0 ${y})`}>
              <path stroke={i % 2 ? '#cfb99f' : '#f7e5cd'} d={torn
                ? `M4 0 Q24 -2 ${left - 7} 0 l7 ${dy} M${right} ${-dy} l7 ${dy} Q100 2 120 0`
                : 'M4 0 C25 -2 39 2 62 0 S99 2 120 0'} />
              {torn && <>
                <path stroke={color} d={`M${left - 7} 0 l7 ${dy} M${right} ${-dy} l7 ${dy}`} />
                {bridge && <path stroke="#59e5d9" strokeWidth={0.6 + stage * 0.13}
                  opacity={stage < 4 ? 0.55 : 0.9}
                  d={`M${left} ${dy} Q55 ${waviness * Math.sign(dy)} 62 0 T${right} ${-dy}`} />}
              </>}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

const GradeSelector = memo(function GradeSelector({ degree, setDegree }: Pick<Props, 'degree' | 'setDegree'>) {
  return (
    <div role="group" aria-label="Степень повреждения связки">
      <h3>Степень повреждения связки</h3>
      <div className="ls-grid">
        {grades.map(({ numeral, label }, i) => (
          <button type="button" className="ls-grade" key={numeral} aria-pressed={degree === i + 1}
            aria-label={`${numeral} — ${label}`} title={label} onClick={() => setDegree(i + 1)}>
            <Fibers degree={i + 1} />
            {numeral}
          </button>
        ))}
      </div>
      <p className="ls-grade-label" style={{ color: grades[degree - 1].color }}>
        {grades[degree - 1].label}
      </p>
    </div>
  )
})

function Player({ progress, setProgress, playing, setPlaying }: Pick<Props, 'progress' | 'setProgress' | 'playing' | 'setPlaying'>) {
  const [speed, setSpeed] = useState(1)
  const current = useRef({ progress, setProgress })
  useLayoutEffect(() => {
    current.current = { progress, setProgress }
  }, [progress, setProgress])

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let request: number
    function tick(now: number) {
      const elapsed = Math.max(0, Math.min(now - last, 100))
      last = now
      const state = current.current
      state.progress = Math.min(1, state.progress + elapsed * speed / (duration * 1000))
      state.setProgress(state.progress)
      if (state.progress === 1) setPlaying(false)
      else request = requestAnimationFrame(tick)
    }
    request = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(request)
  }, [playing, speed])

  function seek(value: number, resume = false) {
    setPlaying(resume)
    current.current.progress = Math.max(0, Math.min(1, value))
    setProgress(current.current.progress)
  }

  const frame = Math.round(progress * frames)
  const offset = Math.min(frame, frames - frame)
  const phase = frame === 0 ? 'Нейтральное положение'
    : frame === frames ? 'Стопа вернулась в исходное положение'
    : Math.abs(frame - frames / 2) <= 3 ? 'Условный момент повреждения'
    : progress < 0.5 ? 'Натяжение волокон' : 'Возврат стопы'
  const playLabel = playing ? 'Пауза' : progress >= 1 ? 'Повторить' : 'Запустить'
  return (
    <div className="ls-player">
      <h3>Условная механика движения</h3>
      <div className="ls-row">
        <button type="button" className="ls-icon" aria-label="Предыдущий кадр" title="Предыдущий кадр"
          disabled={frame === 0} onClick={() => seek((frame - 1) / frames)}><StepBack /></button>
        <button type="button" className="ls-icon ls-play" aria-label={playLabel} title={playLabel}
          onClick={() => progress >= 1 ? seek(0, true) : setPlaying(!playing)}>
          {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
        <button type="button" className="ls-icon" aria-label="Следующий кадр" title="Следующий кадр"
          disabled={frame === frames} onClick={() => seek((frame + 1) / frames)}><StepForward /></button>
        <button type="button" className="ls-icon" aria-label="Повторить с начала" title="Повторить с начала"
          onClick={() => seek(0, true)}>
          <RotateCcw />
        </button>
        <select aria-label="Скорость воспроизведения" value={speed} onChange={e => setSpeed(Number(e.target.value))}>
          {[0.1, 0.25, 0.5, 1].map(s => <option key={s} value={s}>{s.toLocaleString('ru-RU')}×</option>)}
        </select>
      </div>
      <div className="ls-scrub">
        <input aria-label="Перемотка анимации" type="range" min="0" max={frames} value={frame}
          aria-valuetext={`Кадр ${frame}: ${phase}`} onChange={e => seek(Number(e.target.value) / frames)} />
      </div>
      <div className="ls-caption"><span>{phase}</span><span>{(progress * duration).toFixed(1).replace('.', ',')} / {duration} с</span></div>
      <label className="ls-position">
        Положение стопы
        <input type="range" min="0" max={frames / 2} value={offset}
          aria-valuetext={offset === 0 ? 'Нейтральное' : offset === frames / 2 ? 'Максимальное отклонение' : `Отклонение, шаг ${offset}`}
          onChange={e => {
            const value = Number(e.target.value) / frames
            seek(progress > 0.5 && progress < 1 ? 1 - value : value)
          }} />
      </label>
      <div className="ls-caption"><span>Нейтральное</span><span>Макс. отклонение</span></div>
    </div>
  )
}

function Healing({ degree, setDegree,healing:stage,setHealing:setStage,swelling,setSwelling,surfaceDemo,setSurfaceDemo,bruise,setBruise,compare,setCompare,playing:running,setPlaying:setRunning }:Props) {
  useEffect(() => {
    if (!running) return
    if (stage === stages.length - 1) {
      setRunning(false)
      return
    }
    const timer = window.setTimeout(() => setStage(stage + 1), 1500)
    return () => window.clearTimeout(timer)
  }, [running, stage])

  return (
    <>
      <div className="ls-block">
        <Switch label="Посмотреть снаружи" checked={surfaceDemo} onChange={setSurfaceDemo}/>
        {surfaceDemo&&<>
          <Switch label="Припухлость" checked={swelling} onChange={setSwelling}/>
          <Switch label="Синяк" checked={bruise} onChange={setBruise}/>
          <p>Один из возможных вариантов. По цвету синяка нельзя определить давность травмы.</p>
        </>}
        <Switch label="Сравнить с атласом" checked={compare} onChange={setCompare}/>
        <h3>Время после травмы</h3>
        <div className="ls-grid" role="group" aria-label="Срок после травмы">
          {stages.map(([label], i) => (
            <button type="button" key={label} aria-pressed={stage === i}
              onClick={() => { setRunning(false); setStage(i) }}>{label}</button>
          ))}
        </div>
        <div className="ls-phases">
          {phases.map(({ label, start, end, color }) => (
            <div key={label} style={{ color: stage >= start && stage <= end ? color : undefined }}>
              {label}
              <div className="ls-track">
                <span style={{ left: `${start / 9 * 100}%`, width: `${(end - start + 1) / 9 * 100}%`, background: color }} />
                <i style={{ left: `${(stage + 0.5) / 9 * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p>Фазы перекрываются. Интервалы на шкале условны и различаются по длительности.</p>
      </div>
      <div className="ls-block">
        <GradeSelector degree={degree} setDegree={setDegree} />
        <h3 className="ls-zoom"><Microscope size={16} />Волокна под увеличением</h3>
        <div className="ls-samples">
          <div><Fibers degree={0} />Здоровые</div>
          <div><Fibers degree={degree} />Повреждённые</div>
          <div><Fibers degree={degree} stage={stage} swelling={swelling} />{stages[stage][0]}</div>
        </div>
        <p>Бирюзовым показана возможная новая ткань.</p>
        <p>{stages[stage][1]}</p>
        {!surfaceDemo&&<Switch label="Возможный отёк" checked={swelling} onChange={setSwelling} />}
        {swelling && <p>Голубой контур — один из вариантов изменения отёка на схеме.</p>}
        <button type="button" className="ls-fast" onClick={() => {
          if (stage === stages.length - 1) setStage(0)
          setRunning(!running)
        }}>{running ? <Pause size={15} /> : <Play size={15} />}{running ? 'Пауза' : 'Ускоренный показ'}</button>
        <p>1,5 секунды на отметку: от момента травмы до 12 недель.</p>
      </div>
      <p className="ls-note"><Info />Сроки индивидуальны. Уменьшение отёка само по себе не доказывает восстановление прочности связки. Это не прогноз.</p>
    </>
  )
}

export default function Lesson(props:Props) {
  const { motion, setMotion, degree, setDegree, progress, setProgress,
  highlight, setHighlight, compare, setCompare, surfaceDemo, setSurfaceDemo,
  swelling, setSwelling, bruise, setBruise,setHealing }=props
  const healing=props.healing>=0
  const scenario = scenarios[motion - 1]

  return (
    <div className="ankle-lesson">
      <div className="ls-title"><BookOpen size={17} />Учебный пример</div>
      <div className="ls-tabs" role="group" aria-label="Раздел учебного примера">
        <button type="button" aria-pressed={!healing} onClick={() => setHealing(-1)}><Activity size={15} />Движение</button>
        <button type="button" aria-pressed={healing} onClick={() => setHealing(0)}><Microscope size={15} />Заживление</button>
      </div>
      {healing&&scenario ? <>
        <div className="ls-heading"><h3>{scenario[0]}</h3><button onClick={()=>setMotion(0)}>Сменить пример</button></div>
        <Healing {...props}/>
      </> : <>
        <div className="ls-block">
          <div className="ls-heading">
            <h3>{healing?'Выберите пример для шкалы заживления':'Механизм травмы'}</h3>
            {scenario && <button type="button" className="ls-reset" onClick={() => {
              setMotion(0)
              setProgress(0)
              setCompare(false)
            }}>Сбросить</button>}
          </div>
          <div className="ls-scenarios" role="group" aria-label="Механизм травмы">
            {scenarios.map(([name, description], i) => (
              <button type="button" key={name} aria-pressed={motion === i + 1}
                onClick={() => {
                  if (motion === i + 1) return
                  setMotion(i + 1)
                  setProgress(0)
                }}>
                <span>{name}<small>{description}</small></span>
              </button>
            ))}
          </div>
          {scenario && <p>{scenario[2]}</p>}
        </div>
        {scenario && <>
          <div className="ls-block">
            <Switch label="Посмотреть снаружи" checked={surfaceDemo} onChange={setSurfaceDemo}/>
            {surfaceDemo&&<>
              <Switch label="Припухлость" checked={swelling} onChange={setSwelling}/>
              <Switch label="Синяк" checked={bruise} onChange={setBruise}/>
              <p>Пример в покое. Цвет и положение условны. По внешнему виду нельзя установить степень травмы.</p>
            </>}
          </div>
          {!surfaceDemo&&<div className="ls-block">
            <Player key={motion} progress={progress} setProgress={setProgress} playing={props.playing} setPlaying={props.setPlaying}/>
          </div>}
          <div className="ls-block">
            {!surfaceDemo&&<><GradeSelector degree={degree} setDegree={setDegree} />
            <Switch label="Подсветка в 3D" checked={highlight} onChange={setHighlight} /></>}
            <Switch label="Сравнить со здоровым суставом" checked={compare} onChange={setCompare} />
            {!surfaceDemo&&<><p>Жёлтый — натяжение, оранжевый — частичный разрыв, красный — полный. Цвет не измеряет нагрузку.</p>
            <p>Степень относится к связке. Разрыв капсулы не предполагается.</p></>}
          </div>
        </>}
        <p className="ls-note"><Info />{scenario ? '' : 'Выберите движение для просмотра анимации. '}Все механизмы и степени повреждения показаны только для обучения.</p>
      </>}
    </div>
  )
}
