import type {Part} from './model'

const aliases:Record<string,string>={
  'Anterior talofibular ligament':'ATFL ПТМС передняя наружная связка',
  'Calcaneofibular ligament':'CFL ПМС наружная связка',
  'Posterior talofibular ligament':'PTFL ЗТМС задняя наружная связка',
  'Anterior tibiofibular ligament':'AITFL синдесмоз',
  'Posterior tibiofibular ligament':'PITFL синдесмоз',
  'Tibiocalcaneal ligament':'дельтовидная связка внутренняя',
  'Calcaneal tendon':'ахилл ахиллес Achilles',
  'Fibula':'наружная лодыжка внешняя косточка',
  'Tibia':'внутренняя лодыжка косточка',
  'Calcaneus':'пятка',
  'Talus':'блок таранной кости',
}
const clean=(text:string)=>text.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim()
export function searchable(part:Part,ru:string,latin:string){
  return clean([ru,latin,part.title,aliases[part.title]??''].join(' '))
}
export function matches(index:string,query:string){
  const terms=clean(query)
  return !!terms&&terms.split(' ').every(term=>index.includes(term))
}
export function structureHash(part:Part){
  return '#'+new URLSearchParams({structure:part.id}).toString()
}
export function fromHash(hash:string,catalog:Part[]){
  const value=new URLSearchParams(hash.replace(/^#/,'')).get('structure')
  if(!value)return
  return catalog.find(p=>p.id===value)
}
export function preference(key:string,fallback=''){
  try{return localStorage.getItem(key)??fallback}catch{return fallback}
}
export function savePreference(key:string,value:string){
  try{localStorage.setItem(key,value);return true}catch{return false}
}
export function readBookmarks():string[]{
  try{
    const parsed:unknown=JSON.parse(preference('atlas.bookmarks','[]'))
    return Array.isArray(parsed)?parsed.filter(id=>typeof id==='string'):[]
  }catch{return []}
}
