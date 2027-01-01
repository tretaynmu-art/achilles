type Landmark = {text:string;source:string;label:string}
const lateralSource={
  source:'https://pubmed.ncbi.nlm.nih.gov/24951749/',
  label:'Исследование мест прикрепления наружных связок'
}
const lateral:Readonly<Record<string,Landmark>>={
  'Anterior talofibular ligament':{
    ...lateralSource,text:'Передний край наружной лодыжки → наружная сторона таранной кости у переднего края её суставной площадки.'
  },
  'Calcaneofibular ligament':{
    ...lateralSource,text:'Нижняя часть переднего края наружной лодыжки → наружная поверхность пяточной кости.'
  },
  'Posterior talofibular ligament':{
    ...lateralSource,text:'Ямка на внутренней стороне наружной лодыжки → задненаружная часть таранной кости.'
  }
}
const capsule:Landmark={
  text:'Переднее прикрепление капсулы идёт по нижнему отделу большеберцовой кости и передней части таранной. В атласе показана только условная оболочка без точного контура прикреплений.',
  source:'https://pubmed.ncbi.nlm.nih.gov/30260053/',
  label:'Анатомическое исследование капсулы голеностопа'
}
export function landmarks(title:string,layer:string):Landmark|undefined{
  if(layer==='capsule')return capsule
  if(layer==='ligament'&&Object.hasOwn(lateral,title))return lateral[title]
}
