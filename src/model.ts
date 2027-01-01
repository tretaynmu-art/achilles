export const layers={
  skin:['Кожа','#dfab90'],
  muscle:['Мышцы','#a84542'],
  tendon:['Сухожилия','#f3e9d4'],
  vessel:['Сосуды','#ec555e'],
  nerve:['Нервы','#ffd160'],
  capsule:['Капсула','#9db9dd'],
  ligament:['Связки','#ebd2a7'],
  cartilage:['Хрящи','#a2d0db'],
  bone:['Кости','#f0e2ca']
} as const
export type Layer=keyof typeof layers
// The blue and yellow accents help distinguish tissues during lessons.
// The default view keeps nearby surfaces closer to their natural tones.
export const naturalColors:Record<Layer,string>={
  skin:'#e2ad90',muscle:'#a43f3d',tendon:'#f0e9dd',vessel:'#be4144',nerve:'#eccc8b',
  capsule:'#c2c6c6',ligament:'#e8d6b8',cartilage:'#c4dbe2',bone:'#efdebf'
}
export const keys=Object.keys(layers) as Layer[]
export type Part={title:string;layer:Layer;id:string}
export type Levels=Record<Layer,number>
export const preset=(...active:Layer[])=>Object.fromEntries(keys.map(k=>[k,active.includes(k)?100:0])) as Levels
export const normal=()=>preset('bone','ligament','cartilage')
export const views=['Обзор','Спереди','Снаружи','Сзади','Изнутри','Сверху','Подошва','Вилка']
// Match the guide’s neutral-to-peak sequence to the rising half of the 3D cycle.
export function guideMotionProgress(progress:number){
  const t=Number.isFinite(progress)?Math.min(1,Math.max(0,progress)):0
  return Math.asin(Math.sqrt(t*t*(3-2*t)))/Math.PI
}
export const targets=['','Anterior talofibular ligament','Tibiocalcaneal ligament','Anterior tibiofibular ligament']
export const tour=[
  ['Снаружи','Наружную лодыжку образует нижний конец малоберцовой кости, внутреннюю — большеберцовой. Поверните модель и сравните выступы.'],
  ['Под кожей','Сухожилие передаёт усилие мышцы к кости. Ахиллово сухожилие идёт по задней поверхности голени к бугру пяточной кости. Связки соединяют кости между собой.'],
  ['Вокруг сустава','Капсула охватывает сустав. По бокам его укрепляют связки. Оболочка капсулы показана схематично. Ниже, между таранной и пяточной костями, находится подтаранный сустав.'],
  ['Внутри','Голубым выделены участки суставного хряща. Между поверхностями находится узкая суставная полость. Перемещайте плоскость, чтобы изучить взаимное расположение костей.'],
  ['Что могло произойти','При подворачивании стопы связки могут сильно натянуться. Откройте «Травма», чтобы выбрать механизм, или посмотрите, какие структуры видны в рентгеновской проекции.']
]
export type Mode='atlas'|'surface'|'xray'|'slice'|'exploded'
export type Config={
  levels:Levels;mode:Mode;selected?:string;hidden:string[];solo:boolean;labels:boolean;
  axis:number;cut:number; brightness:number; contrast:number;
  motion:number;degree:number;progress:number;highlight:boolean;compare:boolean;split:number;dual:boolean
  surfaceDemo:boolean;swelling:boolean;bruise:boolean
  healing:number; spread:number; boneGroup:number; practice?:boolean
}
