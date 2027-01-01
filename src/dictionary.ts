type Card = { ru: string; latin: string; description: string }

const cards = new Map<string, Card>()

// Сохраняем номер пальца или кости, убираем сторону и номера копий Blender.
function key(name: string): string {
  return name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^(?:(?:left|right|l|r) )+/, '')
    .replace(/(?: (?:left|right|[lr]\d*|\d{3,}|mesh|copy|surface|lod\d+)(?: \d+)*)+$/, '')
    .replace(/\bof the /g, 'of ')
    .replace(/\b([1-5])(?:st|nd|rd|th)\b/g, '$1')
    .replace(/\bperone(us|al)\b/g, (_, ending: string) => ending === 'us' ? 'fibularis' : 'fibular')
    .replace(/\b(talo|calcaneo|tibio|fibulo|tarso|metatarso|cuneo|naviculo) (?=[a-z])/g, '$1')
    .replace(/\bnaviculocuneiform\b/g, 'cuneonavicular')
}

function add(names: string, ru: string, latin: string, description: string) {
  const card = { ru, latin, description }
  for (const alias of names.split('|')) cards.set(key(alias), card)
}

// Кости голени и предплюсны
add('Tibia|Tibial bone|Distal tibia|Distal end of tibia', 'Большеберцовая кость', 'Tibia',
  'Более крупная кость голени. Её нижняя поверхность опирается на таранную кость, а выступ с внутренней стороны образует внутреннюю лодыжку.')
add('Fibula|Fibular bone|Distal fibula|Distal end of fibula', 'Малоберцовая кость', 'Fibula',
  'Тонкая кость с наружной стороны голени. Её нижний конец образует наружную лодыжку и вместе с большеберцовой костью удерживает таранную кость.')
add('Medial malleolus|Medial malleolus of tibia', 'Внутренняя лодыжка', 'Malleolus medialis',
  'Выступ большеберцовой кости со стороны большого пальца. От него вниз расходятся пучки дельтовидной связки.')
add('Lateral malleolus|Lateral malleolus of fibula', 'Наружная лодыжка', 'Malleolus lateralis',
  'Нижний конец малоберцовой кости со стороны мизинца. К нему прикрепляются три наружные связки голеностопного сустава.')
add('Talus|Talar bone|Astragalus', 'Таранная кость', 'Talus',
  'Расположена между лодыжками, над пяточной костью. Передаёт вес тела с голени на стопу. Её округлая верхняя часть движется в вилке голеностопного сустава.')
add('Trochlea of talus|Talar dome|Trochlea tali', 'Блок таранной кости', 'Trochlea tali',
  'Верхняя часть таранной кости между лодыжками. По её покрытой хрящом поверхности скользит нижний конец большеберцовой кости.')
add('Calcaneus|Calcaneum|Heel bone', 'Пяточная кость', 'Calcaneus',
  'Самая крупная кость предплюсны. Образует опору пятки под таранной костью. К её заднему выступу прикрепляется ахиллово сухожилие.')
add('Navicular|Navicular bone|Navicular bone of foot|Tarsal navicular', 'Ладьевидная кость', 'Os naviculare',
  'Лежит у внутреннего края стопы между головкой таранной кости и тремя клиновидными костями. К её бугристости прикрепляется сухожилие задней большеберцовой мышцы.')
add('Cuboid|Cuboid bone', 'Кубовидная кость', 'Os cuboideum',
  'Лежит у наружного края стопы между пяточной и IV–V плюсневыми костями. В борозде на её подошвенной поверхности проходит сухожилие длинной малоберцовой мышцы.')
add('Medial cuneiform|Medial cuneiform bone|First cuneiform|First cuneiform bone|1st cuneiform bone|Cuneiform I|Cuneiform bone I|Cuneiform bone 1', 'Медиальная клиновидная кость', 'Os cuneiforme mediale',
  'Находится между ладьевидной и I плюсневой костями, со стороны большого пальца. Помогает поддерживать внутренний продольный свод стопы.')
add('Intermediate cuneiform|Intermediate cuneiform bone|Middle cuneiform|Middle cuneiform bone|Second cuneiform|Second cuneiform bone|2nd cuneiform bone|Cuneiform II|Cuneiform bone II|Cuneiform bone 2', 'Промежуточная клиновидная кость', 'Os cuneiforme intermedium',
  'Наименьшая из трёх клиновидных костей. Лежит между двумя другими, позади основания II плюсневой кости.')
add('Lateral cuneiform|Lateral cuneiform bone|Third cuneiform|Third cuneiform bone|3rd cuneiform bone|Cuneiform III|Cuneiform bone III|Cuneiform bone 3', 'Латеральная клиновидная кость', 'Os cuneiforme laterale',
  'Лежит рядом с кубовидной костью, позади III плюсневой. Вместе с соседними костями поддерживает поперечный свод стопы.')
add('Tarsus|Tarsal bones', 'Кости предплюсны', 'Ossa tarsi',
  'Семь костей заднего и среднего отделов стопы: таранная, пяточная, ладьевидная, кубовидная и три клиновидные.')
add('Metatarsus|Metatarsal bones|Metatarsals', 'Плюсневые кости', 'Ossa metatarsi',
  'Пять костей между предплюсной и пальцами. Нумерация идёт от большого пальца к мизинцу. Их головки служат опорой при отталкивании.')
add('Phalanges of foot|Phalanges of toes|Toe phalanges', 'Фаланги пальцев стопы', 'Phalanges digitorum pedis',
  'Кости пальцев стопы. У большого пальца две фаланги, у остальных обычно по три. Пальцы помогают сохранять равновесие и отталкиваться при ходьбе.')
add('Sesamoid bones of foot|Sesamoid bones of hallux|Sesamoid bones', 'Сесамовидные кости большого пальца', 'Ossa sesamoidea',
  'Две небольшие кости в сухожилиях под головкой I плюсневой кости. При опоре на носок они распределяют давление и помогают сгибать большой палец.')
add('Medial sesamoid bone|Medial sesamoid bone of hallux|Tibial sesamoid', 'Медиальная сесамовидная кость', 'Os sesamoideum mediale',
  'Находится под головкой I плюсневой кости ближе к внутреннему краю стопы. Служит опорой для сухожилия короткого сгибателя большого пальца.')
add('Lateral sesamoid bone|Lateral sesamoid bone of hallux|Fibular sesamoid', 'Латеральная сесамовидная кость', 'Os sesamoideum laterale',
  'Находится под головкой I плюсневой кости со стороны второго пальца. Между двумя сесамовидными костями проходит сухожилие длинного сгибателя большого пальца.')

const rays = [
  ['I', 'first', 'hallux|great toe|big toe', 'Самая массивная плюсневая кость. Под её головкой лежат две сесамовидные кости. На неё приходится значительная нагрузка при отталкивании.'],
  ['II', 'second', '', 'Её основание входит в углубление между клиновидными костями. Здесь прикрепляется связка Лисфранка, укрепляющая средний отдел стопы.'],
  ['III', 'third', '', 'Соединяет латеральную клиновидную кость с третьим пальцем. Её головка участвует в опоре на передний отдел стопы.'],
  ['IV', 'fourth', '', 'Идёт от кубовидной кости к четвёртому пальцу. Вместе с V плюсневой костью образует наружную часть плюсны.'],
  ['V', 'fifth', 'little toe|small toe', 'Лежит вдоль наружного края стопы. К выступу у её основания прикрепляется сухожилие короткой малоберцовой мышцы.'],
] as const

const phalanges = [
  ['Proximal', 'Проксимальная', 'proximalis', 'Ближайшая к плюсне кость пальца. Образует сустав с головкой плюсневой кости и участвует в перекате стопы.'],
  ['Middle', 'Средняя', 'media', 'Находится между проксимальной и дистальной фалангами. К ней прикрепляется сухожилие короткого сгибателя пальцев.'],
  ['Distal', 'Дистальная', 'distalis', 'Концевая кость пальца. Поддерживает ноготь и подушечку пальца, которая соприкасается с опорой.'],
] as const

rays.forEach(([roman, ordinal, otherNames, detail], i) => {
  const numbers = [roman, ordinal, String(i + 1)]
  const metatarsal = numbers.flatMap(n => [
    `${n} metatarsal`, `${n} metatarsal bone`, `metatarsal ${n}`, `metatarsal bone ${n}`, `metatarsal bone of foot ${n}`,
  ])
  add(metatarsal.join('|'), `${roman} плюсневая кость`, `Os metatarsale ${roman}`, detail)

  const toes = numbers.flatMap(n => [
    `${n} toe`, `toe ${n}`, `${n} digit`, `digit ${n}`, `${n} digit of foot`, `digit ${n} of foot`, `digit of foot ${n}`, `foot ${n}`, n,
  ])
  toes.push(`${ordinal} finger of foot`)
  if (otherNames) toes.push(...otherNames.split('|'))
  for (const [position, ru, latin, description] of phalanges) {
    if (i === 0 && position === 'Middle') continue
    const aliases = toes.flatMap(toe => [
      `${position} phalanx of ${toe}`, `${position} phalanx ${toe}`, `${toe} ${position} phalanx`,
      `${position} phalanx of ${toe} of foot`, `${position} phalanx of foot ${toe}`,
    ])
    const digit = i === 0 ? 'большого пальца' : `${roman} пальца`
    add(aliases.join('|'), `${ru} фаланга ${digit} стопы`,
      `Phalanx ${latin} ${i === 0 ? 'hallucis' : `digiti ${roman} pedis`}`, description)
  }
})

// Суставы и их оболочки
add('Ankle|Ankle joint|Talocrural joint|Tibiotalar joint|Talocrural articulation', 'Голеностопный сустав', 'Articulatio talocruralis',
  'Большеберцовая и малоберцовая кости образуют вилку вокруг таранной кости. Здесь стопа движется вверх к голени и вниз, как при подъёме на носки.')
add('Subtalar joint|Talocalcaneal joint|Posterior talocalcaneal joint', 'Подтаранный сустав', 'Articulatio subtalaris',
  'Находится под таранной костью, между ней и пяточной костью. Вместе с соседними суставами позволяет поворачивать подошву внутрь и наружу.')
add('Talocalcaneonavicular joint', 'Таранно-пяточно-ладьевидный сустав', 'Articulatio talocalcaneonavicularis',
  'Головка таранной кости опирается на ладьевидную и пяточную кости и подошвенную связку. Здесь стопа приспосабливается к наклону поверхности.')
add('Calcaneocuboid joint', 'Пяточно-кубовидный сустав', 'Articulatio calcaneocuboidea',
  'Соединяет пяточную кость с кубовидной у наружного края стопы. Участвует в движениях среднего отдела стопы.')
add('Capsule|Ankle capsule|Ankle joint capsule|Joint capsule|Articular capsule|Capsule of ankle joint|Articular capsule of ankle joint|Joint capsule of ankle joint|Capsule of talocrural joint|Talocrural joint capsule',
  'Капсула голеностопного сустава', 'Capsula articularis articulationis talocruralis',
  'Окружает сустав и замыкает его полость. Снаружи находится прочный фиброзный слой, изнутри — синовиальная оболочка. По бокам капсулу укрепляют связки, соединяющие кости и ограничивающие чрезмерные движения.')
add('Fibrous capsule|Fibrous membrane|Fibrous layer|Fibrous capsule of ankle joint|Fibrous joint capsule|Ankle fibrous capsule',
  'Фиброзная оболочка капсулы', 'Membrana fibrosa',
  'Прочный наружный слой капсулы прикрепляется к костям у краёв суставных поверхностей. Спереди и сзади он образует складки, позволяющие стопе двигаться вверх и вниз.')
add('Synovium|Synovial membrane|Synovial layer|Synovial membrane of ankle joint|Ankle synovium',
  'Синовиальная оболочка', 'Membrana synovialis',
  'Выстилает капсулу изнутри, оставляя открытыми покрытые хрящом поверхности костей. Вырабатывает жидкость, которая питает хрящ и облегчает скольжение.')
add('Cartilage|Articular cartilage|Hyaline cartilage|Ankle cartilage|Articular cartilage of ankle joint|Talar cartilage|Articular cartilage of talus',
  'Суставной хрящ', 'Cartilago articularis',
  'Гладкий упругий слой на соприкасающихся поверхностях костей. В голеностопном суставе он распределяет давление и уменьшает трение при движении.')
add('Joint cavity|Articular cavity|Synovial cavity|Ankle joint cavity', 'Полость сустава', 'Cavitas articularis',
  'Узкое пространство внутри капсулы между суставными поверхностями. В норме здесь находится небольшое количество синовиальной жидкости.')
add('Synovial fluid|Synovia', 'Синовиальная жидкость', 'Synovia',
  'Тонкая плёнка жидкости внутри сустава помогает суставным поверхностям скользить и доставляет питательные вещества к хрящу.')

// Наружные и внутренние связки голеностопного сустава
add('Lateral ligament of ankle joint|Lateral collateral ligament of ankle joint|Lateral ankle ligaments|Lateral collateral ligament|Lateral ligament complex',
  'Наружные связки голеностопного сустава', 'Ligamentum collaterale laterale',
  'От наружной лодыжки к таранной и пяточной костям идут три связки: передняя и задняя таранно-малоберцовые и пяточно-малоберцовая. Они удерживают наружную сторону сустава.')
add('Anterior talofibular ligament|Anterior talofibular ligament ATFL|Anterior fibulotalar ligament|ATFL',
  'Передняя таранно-малоберцовая связка (ATFL)', 'Ligamentum talofibulare anterius',
  'Идёт от переднего края наружной лодыжки к таранной кости. Ограничивает её смещение вперёд. Может пострадать при подворачивании стопы внутрь, особенно когда носок направлен вниз. Учебная модель не определяет, какая связка повреждена у конкретного человека.')
add('Calcaneofibular ligament|Calcaneofibular ligament CFL|Fibulocalcaneal ligament|CFL',
  'Пяточно-малоберцовая связка (CFL)', 'Ligamentum calcaneofibulare',
  'От наружной лодыжки идёт вниз и назад к пяточной кости. Ограничивает поворот подошвы внутрь и стабилизирует сразу два сустава — голеностопный и подтаранный.')
add('Posterior talofibular ligament|Posterior talofibular ligament PTFL|Posterior fibulotalar ligament|PTFL',
  'Задняя таранно-малоберцовая связка (PTFL)', 'Ligamentum talofibulare posterius',
  'Соединяет углубление на внутренней поверхности наружной лодыжки с задней частью таранной кости. Ограничивает смещение таранной кости назад.')
add('Deltoid ligament|Medial ligament|Medial collateral ligament|Medial ligament of ankle joint|Medial collateral ligament of ankle joint|Deltoid ligament of ankle joint|Medial ligament deltoid ligament',
  'Дельтовидная связка', 'Ligamentum deltoideum',
  'Веером расходится от внутренней лодыжки к таранной, пяточной и ладьевидной костям. Её поверхностные и глубокие пучки сдерживают поворот подошвы наружу и избыточное вращение таранной кости.')
add('Superficial deltoid ligament|Superficial part of deltoid ligament|Superficial layer of deltoid ligament|Superficial deltoid',
  'Поверхностные пучки дельтовидной связки', 'Pars superficialis ligamenti deltoidei',
  'Идут от внутренней лодыжки к костям и связкам внутреннего края стопы. Ограничивают чрезмерный поворот подошвы наружу.')
add('Deep deltoid ligament|Deep part of deltoid ligament|Deep layer of deltoid ligament|Deep deltoid',
  'Глубокие пучки дельтовидной связки', 'Pars profunda ligamenti deltoidei',
  'Короткие волокна между внутренней лодыжкой и таранной костью. Удерживают таранную кость в вилке голеностопного сустава и ограничивают её поворот наружу.')

function deltoid(part: string, ru: string, latin: string, detail: string) {
  add(`${part} ligament|${part} part|${part} part of deltoid ligament|${part} part of medial ligament|${part} part of medial collateral ligament|Deltoid ligament ${part} part|Medial ligament ${part} part|${part} component of deltoid ligament`,
    `${ru} часть дельтовидной связки`, `Pars ${latin} ligamenti deltoidei`, detail)
}
deltoid('Tibionavicular', 'Большеберцово-ладьевидная', 'tibionavicularis',
  'Передние поверхностные волокна идут от внутренней лодыжки вперёд к ладьевидной кости. Укрепляют внутренний край стопы.')
deltoid('Tibiocalcaneal', 'Большеберцово-пяточная', 'tibiocalcanea',
  'Идёт почти вертикально от внутренней лодыжки к опоре таранной кости — выступу на пяточной кости. Сдерживает отклонение пятки наружу.')
deltoid('Anterior tibiotalar', 'Передняя большеберцово-таранная', 'tibiotalaris anterior',
  'Проходит от внутренней лодыжки к переднему отделу внутренней поверхности таранной кости. Помогает контролировать её вращение.')
deltoid('Posterior tibiotalar', 'Задняя большеберцово-таранная', 'tibiotalaris posterior',
  'Идёт от внутренней лодыжки назад к таранной кости. Удерживает её в суставной вилке при опоре на стопу.')

// Дистальный межберцовый синдесмоз
add('Syndesmosis|Tibiofibular syndesmosis|Distal tibiofibular syndesmosis|Distal tibiofibular joint|Inferior tibiofibular joint',
  'Дистальный межберцовый синдесмоз', 'Syndesmosis tibiofibularis',
  'Связки удерживают нижние концы костей голени вместе, допуская небольшое движение между ними. При повороте стопы наружу относительно голени нагрузка на них может возрастать.')
add('Anterior tibiofibular ligament|Anterior inferior tibiofibular ligament|Inferior anterior tibiofibular ligament|Anterior distal tibiofibular ligament|Anterior ligament of tibiofibular syndesmosis|AITFL',
  'Передняя нижняя межберцовая связка (AITFL)', 'Ligamentum tibiofibulare anterius',
  'Проходит косо по передней стороне нижних концов костей голени от большеберцовой к малоберцовой. Сдерживает их расхождение при наружном вращении стопы.')
add('Posterior tibiofibular ligament|Posterior inferior tibiofibular ligament|Inferior posterior tibiofibular ligament|Posterior distal tibiofibular ligament|Posterior ligament of tibiofibular syndesmosis|PITFL',
  'Задняя нижняя межберцовая связка (PITFL)', 'Ligamentum tibiofibulare posterius',
  'Соединяет кости голени сзади над таранной костью. Укрепляет заднюю стенку голеностопной вилки и ограничивает расхождение костей.')
add('Transverse tibiofibular ligament|Inferior transverse tibiofibular ligament|Transverse inferior tibiofibular ligament|Inferior transverse ligament',
  'Поперечная межберцовая связка', 'Ligamentum tibiofibulare transversum',
  'Глубокие поперечные волокна сзади между костями голени. Образуют дополнительную опору у заднего края суставной поверхности большеберцовой кости.')
add('Interosseous tibiofibular ligament|Tibiofibular interosseous ligament|Interosseous ligament of tibiofibular syndesmosis|Interosseous ligament|IOL',
  'Межкостная межберцовая связка', 'Ligamentum tibiofibulare interosseum',
  'Короткие прочные волокна между нижними концами костей голени. Продолжают межкостную перепонку и удерживают лодыжки от чрезмерного расхождения.')
add('Interosseous membrane|Interosseous membrane of leg|Interosseous membrane of lower leg|Crural interosseous membrane|Tibiofibular interosseous membrane',
  'Межкостная перепонка голени', 'Membrana interossea cruris',
  'Плотная пластинка между большеберцовой и малоберцовой костями. Соединяет их по длине голени, распределяет нагрузку и служит местом начала мышц.')

// Связки предплюсны и переднего отдела стопы
add('Interosseous talocalcaneal ligament|Talocalcaneal interosseous ligament|ITCL', 'Межкостная таранно-пяточная связка', 'Ligamentum talocalcaneum interosseum',
  'Лежит глубоко в канале между таранной и пяточной костями. Удерживает их вместе и ограничивает избыточные движения в подтаранном суставе.')
add('Cervical ligament|Cervical ligament of foot|Cervical talocalcaneal ligament', 'Шейная связка стопы', 'Ligamentum cervicale',
  'Идёт от пяточной кости к шейке таранной кости в пазухе предплюсны. Сдерживает чрезмерный поворот подошвы внутрь.')
add('Lateral talocalcaneal ligament', 'Латеральная таранно-пяточная связка', 'Ligamentum talocalcaneum laterale',
  'Короткая связка между наружными поверхностями таранной и пяточной костей. Укрепляет подтаранный сустав снаружи.')
add('Medial talocalcaneal ligament', 'Медиальная таранно-пяточная связка', 'Ligamentum talocalcaneum mediale',
  'Соединяет заднюю часть таранной кости с выступом на внутренней стороне пяточной кости. Укрепляет подтаранный сустав изнутри.')
add('Anterior talocalcaneal ligament', 'Передняя таранно-пяточная связка', 'Ligamentum talocalcaneum anterius',
  'Соединяет таранную и пяточную кости у переднего края подтаранного сустава. Помогает удерживать кости вместе при поворотах подошвы внутрь и наружу.')
add('Posterior talocalcaneal ligament', 'Задняя таранно-пяточная связка', 'Ligamentum talocalcaneum posterius',
  'Соединяет задний отросток таранной кости с верхней поверхностью пяточной. Укрепляет подтаранный сустав сзади.')
add('Talonavicular ligament|Dorsal talonavicular ligament', 'Таранно-ладьевидная связка', 'Ligamentum talonaviculare',
  'Соединяет шейку таранной кости с ладьевидной костью на тыле стопы. Укрепляет сустав над головкой таранной кости.')
add('Plantar calcaneonavicular ligament|Spring ligament|Plantar calcaneonavicular ligament spring ligament|Spring ligament complex',
  'Подошвенная пяточно-ладьевидная связка', 'Ligamentum calcaneonaviculare plantare',
  'Протянута от пяточной кости к ладьевидной. Поддерживает снизу головку таранной кости и помогает сохранять внутренний продольный свод стопы.')
add('Bifurcate ligament|Bifurcated ligament|Y ligament of foot', 'Раздвоенная связка', 'Ligamentum bifurcatum',
  'Начинается на пяточной кости и разделяется на две ветви к ладьевидной и кубовидной костям. Укрепляет поперечный сустав предплюсны.')
add('Calcaneonavicular ligament|Calcaneonavicular part of bifurcate ligament|Calcaneonavicular part', 'Пяточно-ладьевидная часть раздвоенной связки', 'Ligamentum calcaneonaviculare',
  'Внутренняя ветвь раздвоенной связки. Проходит от переднего конца пяточной кости к наружной стороне ладьевидной кости.')
add('Calcaneocuboid ligament|Calcaneocuboid part of bifurcate ligament|Calcaneocuboid part', 'Пяточно-кубовидная часть раздвоенной связки', 'Ligamentum calcaneocuboideum',
  'Наружная ветвь раздвоенной связки. Соединяет передний конец пяточной кости с кубовидной костью.')
add('Dorsal calcaneocuboid ligament', 'Тыльная пяточно-кубовидная связка', 'Ligamentum calcaneocuboideum dorsale',
  'Проходит по верхней стороне пяточно-кубовидного сустава и укрепляет наружный край стопы.')
add('Plantar calcaneocuboid ligament|Short plantar ligament', 'Подошвенная пяточно-кубовидная связка', 'Ligamentum calcaneocuboideum plantare',
  'Короткая подошвенная связка соединяет пяточную и кубовидную кости под длинной подошвенной связкой. Поддерживает наружный свод стопы.')
add('Long plantar ligament', 'Длинная подошвенная связка', 'Ligamentum plantare longum',
  'Идёт от пяточной кости к кубовидной кости и основаниям плюсневых костей. Поддерживает продольный свод и образует канал для сухожилия длинной малоберцовой мышцы.')
add('Lisfranc ligament|Lisfranc ligament proper|Interosseous ligament between medial cuneiform and second metatarsal', 'Связка Лисфранка', 'Ligamentum cuneometatarsale interosseum mediale',
  'Соединяет медиальную клиновидную кость с основанием II плюсневой. Не даёт внутренней и средней частям плюсны расходиться под нагрузкой.')
add('Deep transverse metatarsal ligament|Deep transverse metatarsal ligaments', 'Глубокая поперечная плюсневая связка', 'Ligamentum metatarsale transversum profundum',
  'Связывает подошвенные пластинки соседних плюснефаланговых суставов. Помогает удерживать головки плюсневых костей рядом при опоре на носок.')
add('Collateral ligaments of metatarsophalangeal joints|Metatarsophalangeal collateral ligaments|Collateral ligament of metatarsophalangeal joint',
  'Боковые связки плюснефаланговых суставов', 'Ligamenta collateralia articulationum metatarsophalangearum',
  'Идут по бокам от головок плюсневых костей к основаниям проксимальных фаланг. Ограничивают отклонение пальцев в стороны.')
add('Collateral ligaments of interphalangeal joints of foot|Collateral ligaments of interphalangeal joints of toes|Collateral ligaments of interphalangeal joints|Interphalangeal collateral ligaments',
  'Боковые связки межфаланговых суставов стопы', 'Ligamenta collateralia articulationum interphalangearum pedis',
  'Соединяют соседние фаланги по бокам сустава. Помогают пальцам сгибаться и разгибаться без лишнего бокового смещения.')
add('Plantar plates|Plantar plate|Plantar ligaments of metatarsophalangeal joints|Plantar ligament of metatarsophalangeal joint',
  'Подошвенные пластинки плюснефаланговых суставов', 'Ligamenta plantaria articulationum metatarsophalangearum',
  'Плотные пластинки под головками плюсневых костей укрепляют суставы со стороны подошвы. Ограничивают чрезмерное разгибание пальцев при отталкивании.')
add('Plantar ligaments of interphalangeal joints of foot|Plantar ligaments of interphalangeal joints|Plantar ligaments of interphalangeal joints of toes',
  'Подошвенные связки межфаланговых суставов стопы', 'Ligamenta plantaria articulationum interphalangearum pedis',
  'Укрепляют капсулы суставов между фалангами со стороны подошвы. Ограничивают чрезмерное разгибание пальцев.')

const ligamentGroups = [
  ['Cuneonavicular', 'клиновидно-ладьевидные', 'cuneonavicularia', 'ладьевидную кость с клиновидными'],
  ['Cubonavicular', 'кубовидно-ладьевидные', 'cuboideonavicularia', 'кубовидную и ладьевидную кости'],
  ['Cuboideonavicular', 'кубовидно-ладьевидные', 'cuboideonavicularia', 'кубовидную и ладьевидную кости'],
  ['Intercuneiform', 'межклиновидные', 'intercuneiformia', 'соседние клиновидные кости'],
  ['Cuneocuboid', 'клиновидно-кубовидные', 'cuneocuboidea', 'латеральную клиновидную и кубовидную кости'],
  ['Tarsometatarsal', 'предплюсне-плюсневые', 'tarsometatarsalia', 'кости предплюсны с основаниями плюсневых костей'],
  ['Cuneometatarsal', 'клиновидно-плюсневые', 'cuneometatarsalia', 'клиновидные кости с основаниями плюсневых костей'],
  ['Metatarsal', 'плюсневые', 'metatarsalia', 'основания соседних плюсневых костей'],
  ['Intermetatarsal', 'межплюсневые', 'metatarsalia', 'основания соседних плюсневых костей'],
] as const

for (const [side, ru, latin, location] of [
  ['Dorsal', 'Тыльные', 'dorsalia', 'на тыле стопы'],
  ['Plantar', 'Подошвенные', 'plantaria', 'со стороны подошвы'],
  ['Interosseous', 'Межкостные', 'interossea', 'глубоко между костями стопы'],
] as const) {
  for (const [group, adjective, term, bones] of ligamentGroups) {
    add(`${side} ${group} ligament|${side} ${group} ligaments|${group} ${side} ligaments`,
      `${ru} ${adjective} связки`, `Ligamenta ${term} ${latin}`,
      `Расположены ${location}. Соединяют ${bones} и ограничивают их смещение при ходьбе.`)
  }
}

// У мышцы и её сухожилия разные карточки: начало движения и путь передачи усилия.
function muscle(names: string, ru: string, latin: string, action: string,
  tendon?: [ru: string, latin: string, path: string]) {
  const stems = names.split('|')
  const muscles = stems.flatMap(n => [n, `${n} muscle`, `muscle ${n}`])
  add(muscles.join('|'), ru, `Musculus ${latin}`, action)
  if (!tendon) return
  const tendons = muscles.flatMap(n => [
    `tendon of ${n}`, `tendons of ${n}`, `${n} tendon`, `${n} tendons`, `tendon ${n}`,
  ])
  add(tendons.join('|'), `Сухожилие ${tendon[0]}`, `Tendo musculi ${tendon[1]}`, tendon[2])
}

muscle('Tibialis anterior|Anterior tibial', 'Передняя большеберцовая мышца', 'tibialis anterior',
  'Лежит спереди вдоль большеберцовой кости. Поднимает переднюю часть стопы при шаге и поворачивает подошву внутрь.',
  ['передней большеберцовой мышцы', 'tibialis anterioris',
    'Проходит спереди от голеностопного сустава к медиальной клиновидной и I плюсневой костям. Передаёт усилие мышцы, поднимающей стопу к голени.'])
muscle('Tibialis posterior|Posterior tibial', 'Задняя большеберцовая мышца', 'tibialis posterior',
  'Лежит глубоко на задней стороне голени. Поворачивает подошву внутрь, помогает опустить носок и поддерживает внутренний свод стопы.',
  ['задней большеберцовой мышцы', 'tibialis posterioris',
    'Огибает внутреннюю лодыжку сзади и прикрепляется главным образом к ладьевидной кости. Поддерживает внутренний свод стопы при опоре.'])
muscle('Fibularis longus|Peroneus longus|Long fibular', 'Длинная малоберцовая мышца', 'fibularis longus',
  'Лежит поверхностно на наружной стороне голени. Поворачивает подошву наружу и помогает опустить переднюю часть стопы.',
  ['длинной малоберцовой мышцы', 'fibularis longi',
    'Проходит позади наружной лодыжки, огибает кубовидную кость и пересекает подошву к основанию I плюсневой и медиальной клиновидной костям. Поддерживает поперечный свод.'])
muscle('Fibularis brevis|Peroneus brevis|Short fibular', 'Короткая малоберцовая мышца', 'fibularis brevis',
  'Лежит под длинной малоберцовой мышцей на наружной стороне голени. Поворачивает подошву наружу и помогает стабилизировать стопу при шаге.',
  ['короткой малоберцовой мышцы', 'fibularis brevis',
    'Проходит за наружной лодыжкой к выступу у основания V плюсневой кости. Передаёт тягу мышцы, поворачивающей подошву наружу.'])
muscle('Fibularis tertius|Peroneus tertius|Third fibular', 'Третья малоберцовая мышца', 'fibularis tertius',
  'Небольшая мышца спереди в нижней части голени. Помогает поднимать стопу и поворачивать подошву наружу. У некоторых людей отсутствует.',
  ['третьей малоберцовой мышцы', 'fibularis tertii',
    'Проходит перед голеностопным суставом к тыльной стороне основания V плюсневой кости. Помогает поднимать наружный край стопы.'])
muscle('Extensor digitorum longus|Long extensor of toes', 'Длинный разгибатель пальцев', 'extensor digitorum longus',
  'Лежит на передней стороне голени. Разгибает II–V пальцы и поднимает стопу, чтобы пальцы не задевали поверхность при шаге.',
  ['длинного разгибателя пальцев', 'extensoris digitorum longi',
    'Проходит спереди под удерживателями разгибателей. Четыре ветви идут по тылу стопы к фалангам II–V пальцев и разгибают их.'])
muscle('Extensor hallucis longus|Long extensor of great toe', 'Длинный разгибатель большого пальца стопы', 'extensor hallucis longus',
  'Расположен спереди между передней большеберцовой мышцей и длинным разгибателем пальцев. Разгибает большой палец и помогает поднять стопу.',
  ['длинного разгибателя большого пальца стопы', 'extensoris hallucis longi',
    'Идёт спереди от голеностопного сустава по тылу стопы к дистальной фаланге большого пальца. При сокращении мышцы поднимает палец.'])
muscle('Flexor digitorum longus|Long flexor of toes', 'Длинный сгибатель пальцев', 'flexor digitorum longus',
  'Лежит глубоко сзади на голени. Сгибает II–V пальцы и помогает удерживать свод стопы при отталкивании.',
  ['длинного сгибателя пальцев', 'flexoris digitorum longi',
    'Огибает внутреннюю лодыжку сзади. На подошве разделяется на четыре ветви к дистальным фалангам II–V пальцев, помогая сгибать их.'])
muscle('Flexor hallucis longus|Long flexor of great toe', 'Длинный сгибатель большого пальца стопы', 'flexor hallucis longus',
  'Лежит глубоко на задней стороне голени рядом с малоберцовой костью. Сгибает большой палец при отталкивании от опоры.',
  ['длинного сгибателя большого пальца стопы', 'flexoris hallucis longi',
    'Проходит позади таранной кости, затем под выступом пяточной кости и между сесамовидными костями к дистальной фаланге большого пальца. Помогает оттолкнуться при шаге.'])
muscle('Gastrocnemius', 'Икроножная мышца', 'gastrocnemius',
  'Две поверхностные головки образуют рельеф икры. Через ахиллово сухожилие мышца тянет пятку вверх. Участвует также в сгибании колена.')
add('Medial head of gastrocnemius|Medial head of gastrocnemius muscle|Gastrocnemius medial head|Gastrocnemius muscle medial head',
  'Медиальная головка икроножной мышцы', 'Caput mediale musculi gastrocnemii',
  'Внутренняя часть икроножной мышцы. Начинается над коленным суставом и вместе с наружной головкой передаёт усилие на ахиллово сухожилие.')
add('Lateral head of gastrocnemius|Lateral head of gastrocnemius muscle|Gastrocnemius lateral head|Gastrocnemius muscle lateral head',
  'Латеральная головка икроножной мышцы', 'Caput laterale musculi gastrocnemii',
  'Наружная часть икроножной мышцы. Вместе с внутренней головкой поднимает пятку при отталкивании и помогает сгибать колено.')
muscle('Soleus', 'Камбаловидная мышца', 'soleus',
  'Широкая мышца под икроножной. Через ахиллово сухожилие поднимает пятку и помогает удерживать равновесие при стоянии.')
muscle('Plantaris', 'Подошвенная мышца', 'plantaris',
  'Небольшая мышца с длинным тонким сухожилием на задней стороне голени. Слабо помогает сгибать колено и опускать носок.',
  ['подошвенной мышцы', 'plantaris',
    'Тонкое сухожилие спускается между икроножной и камбаловидной мышцами. Обычно проходит вдоль внутреннего края ахиллова сухожилия к пятке.'])
add('Triceps surae|Triceps surae muscle', 'Трёхглавая мышца голени', 'Musculus triceps surae',
  'Состоит из двух головок икроножной мышцы и камбаловидной мышцы. Через общее ахиллово сухожилие поднимает пятку при ходьбе.')
add('Achilles|Achilles tendon|Achilles tendon of foot|Calcaneal tendon|Calcaneal tendon Achilles tendon|Tendo calcaneus|Tendo Achillis|Tendon of triceps surae|Tendon of triceps surae muscle|Gastrocnemius and soleus tendon',
  'Ахиллово (пяточное) сухожилие', 'Tendo calcaneus',
  'Соединяет икроножную и камбаловидную мышцы с задней частью пяточной кости. Передаёт их усилие и поднимает пятку при отталкивании. Связки выполняют другую задачу: соединяют кости и ограничивают чрезмерные движения.')
add('Fibular tendons|Peroneal tendons|Tendons of fibular muscles|Tendons of peroneal muscles', 'Сухожилия малоберцовых мышц', 'Tendines musculorum fibularium',
  'Сухожилия длинной и короткой малоберцовых мышц проходят за наружной лодыжкой. Через них мышцы поворачивают подошву наружу и помогают удерживать стопу при опоре.')

// Собственные мышцы стопы
muscle('Extensor digitorum brevis|Extensor digitorum brevis of foot', 'Короткий разгибатель пальцев', 'extensor digitorum brevis',
  'Лежит на тыле стопы и идёт от пяточной кости к сухожилиям длинного разгибателя. Помогает разгибать II–IV пальцы.',
  ['короткого разгибателя пальцев', 'extensoris digitorum brevis',
    'На тыле стопы соединяется с сухожилиями длинного разгибателя, помогая выпрямлять II–IV пальцы.'])
muscle('Extensor hallucis brevis', 'Короткий разгибатель большого пальца стопы', 'extensor hallucis brevis',
  'Идёт от пяточной кости по тылу стопы к большому пальцу. Разгибает его в плюснефаланговом суставе.',
  ['короткого разгибателя большого пальца стопы', 'extensoris hallucis brevis',
    'Прикрепляется сверху к основанию проксимальной фаланги большого пальца и помогает поднять его.'])
muscle('Flexor digitorum brevis', 'Короткий сгибатель пальцев', 'flexor digitorum brevis',
  'Лежит под подошвенным апоневрозом. Сгибает средние фаланги II–V пальцев и поддерживает продольный свод.',
  ['короткого сгибателя пальцев', 'flexoris digitorum brevis',
    'Ветви идут к средним фалангам II–V пальцев. В каждой есть щель, через которую проходит сухожилие длинного сгибателя.'])
muscle('Flexor hallucis brevis', 'Короткий сгибатель большого пальца стопы', 'flexor hallucis brevis',
  'Расположен на подошве вдоль I плюсневой кости. Сгибает большой палец у его основания и помогает отталкиваться от опоры.',
  ['короткого сгибателя большого пальца стопы', 'flexoris hallucis brevis',
    'Две ветви с сесамовидными костями идут к основанию проксимальной фаланги большого пальца. Передают усилие при его сгибании.'])
add('Medial head of flexor hallucis brevis', 'Медиальная головка короткого сгибателя большого пальца стопы', 'Caput mediale musculi flexoris hallucis brevis',
  'Лежит у внутреннего края стопы. В её сухожилии находится медиальная сесамовидная кость. Вместе с латеральной головкой сгибает большой палец у основания.')
add('Lateral head of flexor hallucis brevis', 'Латеральная головка короткого сгибателя большого пальца стопы', 'Caput laterale musculi flexoris hallucis brevis',
  'Лежит ближе ко второму пальцу. В её сухожилии находится латеральная сесамовидная кость. Помогает прижать большой палец к опоре при отталкивании.')
muscle('Abductor hallucis', 'Мышца, отводящая большой палец стопы', 'abductor hallucis',
  'Проходит по внутреннему краю подошвы от пятки к большому пальцу. Отводит его от второго пальца и поддерживает внутренний свод.')
muscle('Adductor hallucis', 'Мышца, приводящая большой палец стопы', 'adductor hallucis',
  'Две головки на подошве тянут большой палец в сторону второго. Помогают удерживать поперечный свод переднего отдела стопы.')
add('Oblique head of adductor hallucis', 'Косая головка мышцы, приводящей большой палец стопы', 'Caput obliquum musculi adductoris hallucis',
  'Идёт наискось по подошве от оснований II–IV плюсневых костей к большому пальцу. Тянет его в сторону второго пальца и помогает сгибать у основания.')
add('Transverse head of adductor hallucis', 'Поперечная головка мышцы, приводящей большой палец стопы', 'Caput transversum musculi adductoris hallucis',
  'Проходит поперёк подошвы на уровне оснований пальцев. Приближает большой палец ко второму и помогает поддерживать поперечный свод стопы.')
muscle('Abductor digiti minimi|Abductor digiti minimi of foot|Abductor digiti minimi pedis', 'Мышца, отводящая мизинец стопы', 'abductor digiti minimi pedis',
  'Проходит вдоль наружного края подошвы от пяточной кости к мизинцу. Отводит мизинец и помогает сгибать его.')
muscle('Flexor digiti minimi brevis|Flexor digiti minimi brevis of foot|Flexor digiti minimi brevis pedis|Flexor digiti minimi of foot', 'Короткий сгибатель мизинца стопы', 'flexor digiti minimi brevis pedis',
  'Лежит на подошве вдоль V плюсневой кости. Сгибает мизинец в плюснефаланговом суставе.')
muscle('Opponens digiti minimi muscle of foot|Opponens digiti minimi of foot', 'Мышца, противопоставляющая мизинец стопы', 'opponens digiti minimi pedis',
  'Небольшая мышца у наружного края подошвы. Прикрепляется к V плюсневой кости и слегка тянет её в сторону подошвы. Часто сливается с коротким сгибателем мизинца.')
muscle('Quadratus plantae|Flexor accessorius', 'Квадратная мышца подошвы', 'quadratus plantae',
  'Идёт от пяточной кости к сухожилию длинного сгибателя пальцев. Направляет его тягу вдоль стопы при сгибании II–V пальцев.')
add('Lumbricals|Lumbrical muscles|Lumbricals of foot|Lumbrical muscles of foot', 'Червеобразные мышцы стопы', 'Musculi lumbricales pedis',
  'Начинаются на сухожилиях длинного сгибателя пальцев. Сгибают II–V пальцы у основания и помогают выпрямлять их в межфаланговых суставах.')
add('Dorsal interossei|Dorsal interossei of foot|Dorsal interossei muscles of foot|Dorsal interosseous muscles of foot', 'Тыльные межкостные мышцы стопы', 'Musculi interossei dorsales pedis',
  'Четыре мышцы в промежутках между плюсневыми костями. Разводят пальцы относительно оси второго пальца.')
add('Plantar interossei|Plantar interossei of foot|Plantar interossei muscles|Plantar interosseous muscles of foot', 'Подошвенные межкостные мышцы', 'Musculi interossei plantares',
  'Три мышцы с подошвенной стороны III–V плюсневых костей. Приближают соответствующие пальцы ко второму пальцу.')

// Удерживатели сухожилий, фасции и поверхностные слои
add('Superior extensor retinaculum|Superior extensor retinaculum of foot|Superior extensor retinaculum of ankle|Superior retinaculum of extensor muscles',
  'Верхний удерживатель сухожилий разгибателей', 'Retinaculum musculorum extensorum superius',
  'Поперечная полоса плотной ткани спереди над лодыжками. Прижимает сухожилия разгибателей к голени при подъёме стопы.')
add('Inferior extensor retinaculum|Inferior extensor retinaculum of foot|Inferior extensor retinaculum of ankle|Inferior retinaculum of extensor muscles',
  'Нижний удерживатель сухожилий разгибателей', 'Retinaculum musculorum extensorum inferius',
  'Разветвлённая полоса на передней стороне голеностопного сустава. Направляет сухожилия разгибателей к тылу стопы.')
add('Flexor retinaculum|Flexor retinaculum of foot|Flexor retinaculum of ankle|Retinaculum of flexor muscles|Laciniate ligament',
  'Удерживатель сухожилий сгибателей', 'Retinaculum musculorum flexorum',
  'Натянут между внутренней лодыжкой и пяточной костью. Под ним вместе с сухожилиями проходят большеберцовый нерв и сосуды.')
add('Superior fibular retinaculum|Superior fibularis retinaculum|Superior peroneal retinaculum|Superior retinaculum of fibular muscles',
  'Верхний удерживатель сухожилий малоберцовых мышц', 'Retinaculum musculorum fibularium superius',
  'Удерживает сухожилия длинной и короткой малоберцовых мышц в борозде позади наружной лодыжки.')
add('Inferior fibular retinaculum|Inferior fibularis retinaculum|Inferior peroneal retinaculum|Inferior retinaculum of fibular muscles',
  'Нижний удерживатель сухожилий малоберцовых мышц', 'Retinaculum musculorum fibularium inferius',
  'На наружной стороне пяточной кости удерживает сухожилия малоберцовых мышц в каналах ниже наружной лодыжки.')
add('Plantar aponeurosis|Plantar fascia', 'Подошвенный апоневроз', 'Aponeurosis plantaris',
  'Плотная пластинка под кожей подошвы идёт от пятки к пальцам. При отталкивании натягивается и помогает сохранять продольный свод стопы.')
add('Crural fascia|Fascia of leg|Deep fascia of leg', 'Фасция голени', 'Fascia cruris',
  'Плотная оболочка вокруг мышц голени. У голеностопного сустава её утолщения образуют удерживатели сухожилий.')
add('Skin|Skin of foot|Foot skin|Skin of ankle|Ankle skin|Skin of leg|Skin of lower limb|Skin of lower leg|Skin of leg and foot|Cutis',
  'Кожа', 'Cutis',
  'Защищает ткани и воспринимает прикосновение, давление и температуру. Под кожей заметны два костных выступа: внутренняя лодыжка относится к большеберцовой кости, наружная — к малоберцовой.')
add('Nail plate (foot)|Toenail plate', 'Ногтевая пластинка пальца стопы', 'Lamina unguis',
  'Твёрдая пластинка из кератина лежит на ногтевом ложе над дистальной фалангой. Защищает кончик пальца от давления и трения.')
add('Subcutaneous tissue|Subcutaneous fat|Subcutaneous adipose tissue|Subcutis|Hypodermis|Superficial fascia|Subcutaneous tissue of foot|Subcutaneous tissue of leg|Fat',
  'Подкожная клетчатка', 'Tela subcutanea',
  'Слой рыхлой соединительной и жировой ткани между кожей и глубокой фасцией. Здесь проходят поверхностные вены и чувствительные нервы. На подошве жировые подушки смягчают давление.')
add('Heel fat pad|Heel pad|Calcaneal fat pad', 'Жировая подушка пятки', 'Corpus adiposum calcaneum',
  'Слой жировой ткани под пяточной костью. Соединительнотканные перегородки удерживают его на месте, помогая смягчить удар пятки при шаге.')

// Основные сосуды и нервы
add('Anterior tibial artery', 'Передняя большеберцовая артерия', 'Arteria tibialis anterior',
  'Снабжает кровью передние мышцы голени. Спускается между сухожилиями разгибателей и переходит в тыльную артерию стопы.')
add('Posterior tibial artery', 'Задняя большеберцовая артерия', 'Arteria tibialis posterior',
  'Проходит за внутренней лодыжкой рядом с большеберцовым нервом. На стопе делится на медиальную и латеральную подошвенные артерии.')
add('Fibular artery|Peroneal artery', 'Малоберцовая артерия', 'Arteria fibularis',
  'Спускается глубоко вдоль малоберцовой кости. Её ветви снабжают кровью мышцы голени, область наружной лодыжки и пятку.')
add('Dorsalis pedis artery|Dorsal artery of foot|Dorsalis pedis', 'Тыльная артерия стопы', 'Arteria dorsalis pedis',
  'Продолжение передней большеберцовой артерии на тыле стопы. Идёт рядом с сухожилием длинного разгибателя большого пальца и снабжает кровью стопу.')
add('Medial plantar artery', 'Медиальная подошвенная артерия', 'Arteria plantaris medialis',
  'Ветвь задней большеберцовой артерии. Идёт вдоль внутреннего края подошвы к большому пальцу.')
add('Lateral plantar artery', 'Латеральная подошвенная артерия', 'Arteria plantaris lateralis',
  'Идёт к наружному краю подошвы и поворачивает к основаниям плюсневых костей, участвуя в образовании глубокой подошвенной дуги.')
add('Great saphenous vein|Long saphenous vein', 'Большая подкожная вена ноги', 'Vena saphena magna',
  'Собирает кровь у внутреннего края стопы и поднимается под кожей впереди внутренней лодыжки.')
add('Small saphenous vein|Short saphenous vein', 'Малая подкожная вена ноги', 'Vena saphena parva',
  'Собирает кровь у наружного края стопы. Проходит позади наружной лодыжки и поднимается по задней стороне голени.')
add('Dorsal venous arch of foot|Dorsal venous arch', 'Тыльная венозная дуга стопы', 'Arcus venosus dorsalis pedis',
  'Расположена под кожей на тыле стопы. Собирает кровь от пальцев и направляет её в поверхностные вены ноги.')
add('Tibial nerve|Posterior tibial nerve', 'Большеберцовый нерв', 'Nervus tibialis',
  'Идёт позади внутренней лодыжки под удерживателем сгибателей. Его ветви управляют мышцами подошвы и передают ощущения от её кожи.')
add('Deep fibular nerve|Deep peroneal nerve', 'Глубокий малоберцовый нерв', 'Nervus fibularis profundus',
  'Проходит спереди от голеностопного сустава. Управляет разгибателями и передаёт ощущения от кожи между большим и вторым пальцами.')
add('Superficial fibular nerve|Superficial peroneal nerve', 'Поверхностный малоберцовый нерв', 'Nervus fibularis superficialis',
  'Управляет длинной и короткой малоберцовыми мышцами. Его кожные ветви обеспечивают чувствительность большей части тыла стопы.')
add('Sural nerve', 'Икроножный нерв', 'Nervus suralis',
  'Чувствительный нерв позади наружной лодыжки. Передаёт ощущения от кожи наружного края стопы и части пятки.')
add('Saphenous nerve', 'Подкожный нерв', 'Nervus saphenus',
  'Спускается по внутренней стороне голени рядом с большой подкожной веной. Обеспечивает чувствительность кожи у внутренней лодыжки и внутреннего края стопы.')
add('Medial plantar nerve', 'Медиальный подошвенный нерв', 'Nervus plantaris medialis',
  'Ветвь большеберцового нерва. Передаёт ощущения от внутренней части подошвы и управляет частью мышц пальцев.')
add('Lateral plantar nerve', 'Латеральный подошвенный нерв', 'Nervus plantaris lateralis',
  'Ветвь большеберцового нерва. Обеспечивает чувствительность наружной части подошвы и управляет многими мелкими мышцами стопы.')

export function describe(name: string): { ru: string; latin: string; description: string } {
  const card = cards.get(key(name))
  return card ? { ...card } : { ru: name, latin: '', description: '' }
}
