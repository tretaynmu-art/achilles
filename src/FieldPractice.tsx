import {useEffect,useRef} from 'react'
import {ArrowRight,Check,Lightbulb,MousePointer2,RotateCcw,X,Eye} from 'lucide-react'
import {fieldTasks,type Practice} from './field'
import './field.css'

type Props={
  round:Practice
  label:(id:string)=>string
  answer:(id:string)=>void
  revise:(next:Practice)=>void
  next:()=>void
  exit:()=>void
}

export default function FieldPractice({round,label,answer,revise,next,exit}:Props){
  const task=fieldTasks[round.index]
  const solved=!!task&&round.guess===task.target
  const heading=useRef<HTMLHeadingElement>(null)
  useEffect(()=>heading.current?.focus({preventScroll:true}),[round.index])
  return <>
    <div className="field-intro">
      <small><MousePointer2/>Найди в 3D · {task?`${round.index+1} / ${fieldTasks.length}`:'Итоги'}</small>
      <h1 tabIndex={-1} ref={heading}>{task?.question??`Без подсказок с первой попытки: ${round.score} из ${fieldTasks.length}`}</h1>
      <button onClick={exit} aria-label="Завершить поиск в 3D" title="Завершить поиск в 3D"><X/></button>
    </div>
    <div className="field-pad">
      <div role="status" aria-live="polite">
        {!task?<b>Вы изучили все шесть структур.</b>:solved?<><b><Check/>{round.revealed?'Ответ': 'Верно'} · {label(task.target)}</b>{task.fact}</>:
          <>{round.guess?<b>Выбрано: {label(round.guess)}. Попробуйте ещё.</b>:null}
            {round.hint?task.hint:'Нажмите на структуру в модели или выберите ответ из списка.'}</>}
      </div>
      <div className="field-options">
        {!task?<><button onClick={next}><RotateCcw/>Ещё раз</button><button className="field-primary" onClick={exit}>К атласу<ArrowRight/></button></>:
          solved?<button className="field-primary" onClick={next}>{round.index===fieldTasks.length-1?'Итоги':'Далее'}<ArrowRight/></button>:
          <>
            <select aria-label="Ответ списком" value="" onChange={e=>answer(e.target.value)}>
              <option value="" disabled>Ответ списком</option>
              {task.choices.map(id=><option key={id} value={id}>{label(id)}</option>)}
            </select>
            {round.hint?<button onClick={()=>revise({...round,guess:task.target,revealed:true})}><Eye/>Ответ</button>:
              <button onClick={()=>revise({...round,hint:true})}><Lightbulb/>Подсказка</button>}
          </>}
      </div>
    </div>
  </>
}
