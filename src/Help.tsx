import {useEffect,useRef,useState} from 'react'
import {BookOpen,Check,Download,Trash2,X} from 'lucide-react'

const script=new URL('./atlas-offline.js',location.href)
const scope=new URL('./',location.href)
const prefix=`anatomica-offline:${scope.pathname}:`
const supported=import.meta.env.PROD&&'serviceWorker' in navigator&&'caches' in window
type Status='checking'|'off'|'saving'|'saved'|'removing'|'unavailable'
async function registration(){
  const found=await navigator.serviceWorker.getRegistration(scope.href)
  if(!found||found.scope!==scope.href)return
  for(const worker of [found.active,found.waiting,found.installing]){
    if(worker&&worker.scriptURL!==script.href)throw new Error('Other service worker')
  }
  return found
}
async function storedNames(){
  return (await caches.keys()).filter(key=>key.startsWith(prefix))
}
function Offline(){
  const [status,setStatus]=useState<Status>(supported?'checking':'unavailable')
  const [notice,setNotice]=useState('')
  useEffect(()=>{
    if(!supported)return
    async function check(){
      const current=await registration()
      if(current?.active){
        const names=await storedNames()
        for(const name of names){
          const cache=await caches.open(name)
          if(await cache.match(new URL('index.html',scope)))return setStatus('saved')
        }
      }
      setStatus('off')
    }
    check().catch(()=>setStatus('unavailable'))
  },[])
  async function save(){
    setNotice('');setStatus('saving')
    try{
      const previous=await registration()
      // Reinstall if the browser evicted the data while keeping the registration.
      if(previous?.active&&!(await storedNames()).length)await previous.unregister()
      const result=await navigator.serviceWorker.register(script.href,{scope:scope.href,updateViaCache:'none'})
      const worker=result.installing||result.waiting||result.active
      if(!worker)throw new Error('No worker')
      await new Promise<void>((resolve,reject)=>{
        const change=()=>{
          if(worker.state==='activated'||worker.state==='redundant'){
            worker.removeEventListener('statechange',change)
            if(worker.state==='activated')resolve()
            else reject(new Error('Install failed'))
          }
        }
        worker.addEventListener('statechange',change);change()
      })
      if(!(await storedNames()).length)throw new Error('Missing cache')
      setStatus('saved')
      setNotice('Готово. Откройте эту же ссылку в этом браузере без интернета.')
    }catch{
      setStatus('off')
      setNotice('Сохранить атлас не удалось. Проверьте подключение и свободное место в браузере.')
    }
  }
  async function remove(){
    setStatus('removing');setNotice('')
    try{
      const current=await registration()
      if(current)await current.unregister()
      await Promise.all((await storedNames()).map(name=>caches.delete(name)))
      setStatus('off');setNotice('Офлайн-копия удалена. Закладки и рекорд сохранены.')
    }catch{
      setStatus('saved');setNotice('Не удалось удалить копию. Проверьте настройки хранения данных в браузере.')
    }
  }
  return <section className="offline-box" aria-label="Офлайн-доступ">
    <h3>{status==='saved'?<><Check/>Атлас сохранён офлайн</>:'Атлас без интернета'}</h3>
    <p>Около 13 МБ: 3D-модель, учебные разделы и примеры снимков. Файлы DICOM не сохраняются. Для внешних ссылок и скачивания кода нужен интернет.</p>
    {status==='unavailable'?<p>Офлайн-доступ требует готовой сборки и браузера с поддержкой Service Worker на HTTPS или localhost.</p>:
      <button onClick={status==='saved'?remove:save} disabled={!['off','saved'].includes(status)}>
        {status==='saved'?<><Trash2/>Удалить офлайн-копию</>:status==='off'?<><Download/>Сохранить атлас офлайн</>:status==='saving'?'Сохранение…':status==='removing'?'Удаление…':'Проверка…'}
      </button>}
    <div role="status">{notice}</div>
  </section>
}

export default function Help({close}:{close:()=>void}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const node=ref.current!
    node.showModal()
    return ()=>node.close()
  },[])
  return <dialog className="guide-dialog atlas-manual" ref={ref} aria-label="Помощь" onCancel={e=>{e.preventDefault();close()}}
    onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div className="guide-shell">
      <div className="guide-head"><div><small><BookOpen/>Анатомика · 6.0</small><h2>Как изучать модель</h2></div>
        <button className="guide-close" aria-label="Закрыть помощь" onClick={close}><X/></button>
      </div>
      <p>Вращайте левой кнопкой мыши или одним пальцем. Переносите правой кнопкой или двумя пальцами. Масштабируйте колёсиком, щипком или клавишами + и −. Ракурсы: 1–6. Сброс: 0.</p>
      <p>Нажмите глаз, чтобы скрыть слой. Раскройте его название или нажмите / для поиска. Карточка позволяет сохранить объект в закладки, изолировать его или скопировать ссылку.</p>
      <p>В «Графике» выберите естественные оттенки или контрастные учебные цвета. В экономном режиме отключаются динамические тени. Кнопка с орбитой вращает модель, касание останавливает вращение.</p>
      <p>В «Разборе» можно раздвинуть кости. Через «Разделы» открываются лаборатория движений, микроскоп и практикум. В «Найди в 3D» ответ выбирают прямо на модели. Закладки и рекорд хранятся в вашем браузере.</p>
      <Offline/>
      <p>Это типовая учебная модель. Капсула, рентгеновская проекция, движение и заживление схематичны. Модель не прошла клиническую проверку.</p>
      <p>Адаптация <a href="https://github.com/Z-Anatomy/Models-of-human-anatomy" target="_blank" rel="noreferrer">Z-Anatomy</a> · Gauthier Kervyn и BodyParts3D · The Database Center for Life Science · Kousaku Okubo. <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.</p>
      <p><a href="./SOURCES.md" target="_blank" rel="noreferrer">Источники и лицензии</a>{import.meta.env.PROD&&<> · <a href="./source.zip" download>Код атласа</a></>}</p>
    </div>
  </dialog>
}
