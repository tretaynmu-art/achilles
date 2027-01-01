import { useState } from 'react'
import { ArrowRight, Box, Check, RotateCcw, Trophy, X,MousePointer2 } from 'lucide-react'
import { targets } from './model'
import './quiz.css'

const questions = [
  {
    topic: 'Кости', text: 'Какая кость образует наружную лодыжку?',
    options: ['Большеберцовая', 'Малоберцовая', 'Таранная'], answer: 1, target: 'Fibula',
    why: 'Наружная лодыжка — нижний конец малоберцовой кости. Внутреннюю лодыжку образует большеберцовая кость.',
  },
  {
    topic: 'Связки', text: 'К какой кости идёт передняя таранно-малоберцовая связка от наружной лодыжки?',
    options: ['К таранной', 'К пяточной', 'К ладьевидной'], answer: 0, target: targets[1],
    why: 'Связка идёт вперёд от переднего края наружной лодыжки к таранной кости. Она укрепляет сустав снаружи.',
  },
  {
    topic: 'Сухожилия', text: 'Куда прикрепляется ахиллово сухожилие?',
    options: ['К шейке таранной кости', 'К внутренней лодыжке', 'К бугру пяточной кости'], answer: 2, target: 'Calcaneal tendon',
    why: 'Через ахиллово сухожилие икроножная и камбаловидная мышцы тянут пятку вверх, когда мы встаём на носки.',
  },
  {
    topic: 'Связки', text: 'В состав какой связки входит большеберцово-пяточная часть?',
    options: ['Дельтовидной', 'Пяточно-малоберцовой', 'Передней межберцовой'], answer: 0, target: targets[2],
    why: 'Это пучок дельтовидной связки на внутренней стороне сустава. Он проходит от внутренней лодыжки к опоре таранной кости — выступу пяточной кости.',
  },
  {
    topic: 'Суставы', text: 'Какие кости образуют подтаранный сустав?',
    options: ['Таранная и ладьевидная', 'Таранная и пяточная', 'Пяточная и кубовидная'], answer: 1, target: 'Talus',
    why: 'Подтаранный сустав лежит под таранной костью, там, где её нижняя поверхность соприкасается с задней суставной поверхностью пяточной кости.',
  },
  {
    topic: 'Связки', text: 'Что соединяет передняя нижняя межберцовая связка?',
    options: ['Пяточную и малоберцовую кости', 'Таранную и большеберцовую кости', 'Нижние концы обеих костей голени'], answer: 2, target: targets[3],
    why: 'Связка проходит спереди между большеберцовой и малоберцовой костями. Она помогает удерживать вилку голеностопного сустава вокруг блока таранной кости.',
  },
]

const recordKey = 'anatomica.ankle.quiz.v1'
function readBest() {
  try {
    const n = Number(localStorage.getItem(recordKey))
    if (Number.isInteger(n) && n >= 0 && n <= questions.length) return n
  } catch { /* Хранилище недоступно */ }
  return 0
}

export type QuizPosition = {round:typeof questions;answers:number[];index:number}
export type QuizProps = {onShow:(key:string,position:QuizPosition)=>void;position?:QuizPosition;ready:boolean;onFind:()=>void}
export default function Quiz({onShow,position,ready,onFind}:QuizProps) {
  const [best, setBest] = useState(readBest)
  const [round, setRound] = useState(position?.round??questions)
  const [answers, setAnswers] = useState<number[]>(position?.answers??[])
  const [index, setIndex] = useState(position?.index??0)
  const q = round[index]
  const choice = answers[index]
  const mistakes = round.filter((item, i) => i < answers.length && answers[i] !== item.answer)
  const score = answers.length - mistakes.length
  const review = round !== questions

  function choose(i: number) {
    if (choice !== undefined) return
    setAnswers([...answers, i])
    if (!review && index === round.length - 1) {
      const next = Math.max(best, readBest(), score + Number(i === q.answer))
      setBest(next)
      try { localStorage.setItem(recordKey, String(next)) } catch { /* Рекорд остаётся в памяти */ }
    }
  }

  function restart(items: typeof questions) {
    setRound(items)
    setIndex(0)
    setAnswers([])
  }

  return <div className="ankleQuiz">
    <div className="aqMeta">
      <span>{review ? 'Повтор ошибок' : 'Тест по анатомии'}</span>
      <span title="Лучший результат за полный тест"><Trophy/>Рекорд {best}/{questions.length}</span>
    </div>
    <div className="aqTrack" aria-hidden="true">
      {round.map((item, i) => <i key={item.text} className={i < answers.length
        ? answers[i] === item.answer ? 'aqRight' : 'aqWrong'
        : i === index ? 'aqCurrent' : ''}/>)}
    </div>
    <div aria-live="polite" key={'heading'+index}>
      {q ? <>
        <div className="aqLabel">{index + 1} из {round.length} · {q.topic}</div>
        <div className="aqTitle">{q.text}</div>
      </> : <>
        <div className="aqLabel">Верных ответов: {score} из {round.length}</div>
        <div className="aqTitle">{mistakes.length ? 'Практикум завершён' : 'Все ответы верны!'}</div>
      </>}
    </div>
    {q ? <>
      <div className="aqOptions" key={'answers'+index}>
        {q.options.map((option, i) => {
          const right = choice !== undefined && i === q.answer
          const wrong = choice === i && !right
          return <button key={option} type="button" disabled={choice !== undefined}
            className={right ? 'aqRight' : wrong ? 'aqWrong' : ''} onClick={() => choose(i)}>
            <span>{right ? <Check/> : wrong ? <X/> : 'АБВ'[i]}</span>{option}
          </button>
        })}
      </div>
      <div role="status">
        {choice !== undefined && <div className="aqNote">
          <strong>{choice === q.answer ? 'Верно!' : `Верный ответ: ${q.options[q.answer]}`}</strong>
          {q.why}
        </div>}
      </div>
      {choice !== undefined && <div className="aqActions">
        {ready && <button type="button" onClick={() => onShow(q.target,{round,answers,index})}><Box/>Показать на 3D</button>}
        <button type="button" className="aqPrimary" onClick={() => setIndex(index + 1)}>
          {index + 1 === round.length ? 'Итоги' : 'Далее'}<ArrowRight/>
        </button>
      </div>}
    </> : <div className="aqActions">
      <button type="button" onClick={() => restart(questions)}><RotateCcw/>Пройти заново</button>
      {!!mistakes.length && <button type="button" className="aqPrimary" onClick={() => restart(mistakes)}>
        Повторить ошибки ({mistakes.length})<ArrowRight/>
      </button>}
    </div>}
    {ready&&(!answers.length||!q)&&<button type="button" className="aq-field" onClick={onFind}><MousePointer2/>Найди в 3D · на модели<ArrowRight/></button>}
  </div>
}
