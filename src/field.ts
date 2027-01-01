// IDs must match the "layer:title" pairs in the packaged GLB.
export const fieldTasks=[
  {
    question:'Какая кость образует наружную лодыжку?',
    target:'bone:Fibula', view:0, zoom:1,
    choices:['bone:Talus','bone:Fibula','bone:Calcaneus','bone:Tibia'],
    hint:'Посмотрите на более тонкую из двух длинных костей голени.',
    fact:'Нижний конец малоберцовой кости образует наружную лодыжку.',
  },
  {
    question:'Найдите самую крупную кость стопы.',
    target:'bone:Calcaneus', view:2, zoom:1.04,
    choices:['bone:Talus','bone:Navicular bone','bone:Cuboid bone','bone:Calcaneus'],
    hint:'На неё приходится опора задней части стопы.',
    fact:'Пяточная кость находится под таранной. Сзади к ней прикрепляется ахиллово сухожилие.',
  },
  {
    question:'Какая кость находится между голенью и пяточной костью?',
    target:'bone:Talus', view:0, zoom:1.52,
    choices:['bone:Talus','bone:Calcaneus','bone:Fibula','bone:Navicular bone'],
    hint:'Её верхняя часть напоминает округлый блок внутри вилки голеностопа.',
    fact:'Таранная кость участвует сразу в двух суставах: голеностопном и подтаранном.',
  },
  {
    question:'Найдите длинную кость плюсны, ведущую к мизинцу.',
    target:'bone:Fifth metatarsal bone', view:5, zoom:1,
    choices:['bone:First metatarsal bone','bone:Cuboid bone','bone:Fifth metatarsal bone','bone:Third metatarsal bone'],
    hint:'Счёт плюсневых костей начинают со стороны большого пальца.',
    fact:'Пятая плюсневая кость проходит вдоль наружного края стопы.',
  },
  {
    question:'Какое сухожилие передаёт усилие икроножной мышцы к пятке?',
    target:'tendon:Calcaneal tendon', view:3, zoom:1,
    choices:['tendon:Calcaneal tendon','tendon:Fibularis brevis muscle','tendon:Tibialis posterior muscle','tendon:Flexor hallucis longus'],
    hint:'Ищите широкую светлую ленту позади голени.',
    fact:'Ахиллово сухожилие соединяет трёхглавую мышцу голени с пяточной костью.',
  },
  {
    question:'Какая связка идёт от наружной лодыжки вперёд к таранной кости?',
    target:'ligament:Anterior talofibular ligament', view:2, zoom:2.1,
    choices:['ligament:Calcaneofibular ligament','ligament:Anterior talofibular ligament','ligament:Anterior tibiofibular ligament','ligament:Posterior talofibular ligament'],
    hint:'Рассмотрите короткий пучок перед нижним концом малоберцовой кости, ближе к пальцам.',
    fact:'Это передняя таранно-малоберцовая связка (ATFL). Она входит в наружный связочный комплекс.',
  },
]

export type Practice={index:number;score:number;guess?:string;hint?:boolean;revealed?:boolean}
export function attempt(round:Practice,id:string):Practice{
  const task=fieldTasks[round.index]
  if(!task||round.guess===task.target)return round
  const earnsPoint=id===task.target&&!round.guess&&!round.hint
  return {...round,guess:id,score:round.score+Number(earnsPoint)}
}
