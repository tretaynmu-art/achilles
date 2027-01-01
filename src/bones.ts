// Groups are for teaching. Offsets are deliberately exaggerated, in atlas units.
export const groups=[
  {label:'Голень',color:'#b2d8ca',description:'Большеберцовая и малоберцовая кости образуют суставную вилку. В неё входит блок таранной кости.'},
  {label:'Задний отдел',color:'#f5d399',description:'Таранная кость принимает нагрузку от голени. Под ней находится пяточная кость, самая крупная кость стопы.'},
  {label:'Средний отдел',color:'#b8cbf9',description:'Ладьевидная, кубовидная и три клиновидные кости соединяют задний отдел с плюсной и участвуют в образовании сводов.'},
  {label:'Плюсна',color:'#ebb6a6',description:'Пять длинных костей идут от предплюсны к пальцам. Под головкой первой плюсневой кости находятся сесамовидные кости. В модели они объединены в один объект.'},
  {label:'Фаланги',color:'#d2bde6',description:'У большого пальца две фаланги, у остальных обычно по три. В модели можно рассмотреть все четырнадцать.'},
] as const

export function boneGroup(name:string){
  if(name==='Tibia'||name==='Fibula')return 0
  if(name==='Calcaneus'||name==='Talus')return 1
  if(name.includes('metatarsal')||name.includes('Sesamoid'))return 3
  if(name.includes('phalanx'))return 4
  return 2
}

export function offsetFor(name:string,x:number):[number,number,number]{
  switch(boneGroup(name)){
    case 0:return [name==='Tibia'?-.16:.25,.41,-.09]
    case 1:return name==='Talus'?[0,.04,-.03]:[0,-.17,-.28]
    case 2:return [(x-.15)*.58,-.06,name.includes('cuneiform')?.28:.12]
    case 3:return [(x-.15)*.65,-.08,.54]
    default:return [(x-.15)*.7,-.09,name.startsWith('Distal')?1:name.startsWith('Middle')?.9:.81]
  }
}
