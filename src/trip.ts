// Все общие сведения о поездке меняются здесь. Не добавляйте личные данные и ссылки на бронь.
export type DateKey = `${number}-${number}-${number}`
export type StopId = 'arrival' | 'phangan' | 'samui' | 'phuket'
export type Island = Exclude<StopId, 'arrival'>
export type Money = 'USD' | 'EUR' | 'THB'
export type Status = 'booked' | 'found' | 'plan'

export const statusLabels: Record<Status, string> = {
  booked: 'Забронировано', found: 'Найдена цена', plan: 'Плановый бюджет',
}

export const site = {
  name: 'Thailand 2027 — Island Trip',
  start: '2027-03-19' as DateKey,
  end: '2027-04-04' as DateKey,
  guide: [260000, 270000],
  people: 3,
  perPersonLimit: 270000,
  rates: { USD: 88, EUR: 90, THB: 2.7 } as Record<Money, number>,
  housingReserveUSD: 2000,
  rateHint: 'Плановые курсы в рублях. Для доллара ожидаем 85–88 ₽.',
  housingPreference: 'Ищем виллу с бассейном и тремя отдельными спальнями или три отдельные комнаты либо апартамента.',
  links: {
    unsplash: 'https://unsplash.com/license',
    roadSafety: 'https://www.gov.uk/foreign-travel-advice/thailand/safety-and-security',
  },
}

export const navigation = [
  ['route', 'Маршрут'], ['travel', 'Перелёты'], ['stays', 'Жильё'], ['budget', 'Бюджет'],
  ['activities', 'Досуг'], ['bikes', 'Байки'], ['checklist', 'Чек-лист'],
] as const

export interface Picture {
  file: string
  label: string
  alt: string
  author: string
  url?: string
}

export const photos = {
  andaman: {
    file: 'andaman.webp', label: 'Андаманское море',
    alt: 'Тайская лодка в бирюзовой бухте у известняковых скал',
    author: 'Иллюстрация обложки создана с помощью OpenAI ImageGen',
  },
  phuket: {
    file: 'phuket.webp', label: 'Пхукет · Най-Харн',
    alt: 'Полоса пляжа Най-Харн и бирюзовое море с высоты', author: 'Aleksandr Galichkin',
    url: 'https://unsplash.com/photos/aerial-view-of-a-tropical-beach-with-palm-trees-and-ocean-LRHbBae_6k0',
  },
  phangan: {
    file: 'phangan.webp', label: 'Панган',
    alt: 'Пальма над тихой бухтой Пангана', author: 'Johnny Africa',
    url: 'https://unsplash.com/photos/a-tropical-beach-with-a-palm-tree-leaning-over-the-water-IzkxzMQXIow',
  },
  samui: {
    file: 'samui.webp', label: 'Самуи',
    alt: 'Песчаный берег Самуи в тёплом свете', author: 'Andrea Ferrario',
    url: 'https://unsplash.com/photos/a-sandy-beach-next-to-the-ocean-with-palm-trees-3APAR5o1sZo',
  },
  kamala: {
    file: 'kamala.webp', label: 'Пхукет · Камала',
    alt: 'Скалы и море у пляжа Камала', author: 'Max Bvp',
    url: 'https://unsplash.com/photos/a-view-of-a-tropical-beach-with-a-mountain-in-the-background-NueFr-8knFw',
  },
  naiYang: {
    file: 'nai-yang.webp', label: 'Пхукет · Най-Янг',
    alt: 'Острова вдалеке от берега Най-Янг', author: 'Anton Gerasimov',
    url: 'https://unsplash.com/photos/a-boat-floating-on-top-of-a-large-body-of-water-D1Z56zDZzkA',
  },
  haadRin: {
    file: 'haad-rin.webp', label: 'Панган · Хаад-Рин',
    alt: 'Пляж Хаад-Рин в окружении пальм с высоты', author: 'Elliot Gouy',
    url: 'https://unsplash.com/photos/a-birds-eye-view-of-a-beach-with-houses-and-trees-aFPeXPQ5Zpw',
  },
  samuiPalm: {
    file: 'samui-palm.webp', label: 'Самуи',
    alt: 'Изогнутая пальма и океан на Самуи', author: 'Marius Kriz',
    url: 'https://unsplash.com/photos/beautiful-tropical-beach-with-palm-trees-and-sea-bC6L_jXxD8o',
  },
  laemSing: {
    file: 'laem-sing.webp', label: 'Пхукет · Лаем-Синг',
    alt: 'Волны на песке Лаем-Синга', author: 'TRAVELINGVIBE.COM',
    url: 'https://unsplash.com/photos/a-sandy-beach-next-to-a-lush-green-forest-covered-hillside-qcd0QqGMGzE',
  },
  scooter: {
    file: 'scooter.webp', label: 'Пхукет · Старый город',
    alt: 'Розовый скутер на улице Пхукета', author: 'Serge S',
    url: 'https://unsplash.com/photos/a-pink-scooter-parked-on-the-side-of-the-road-o_fXDAf2le4',
  },
} satisfies Record<string, Picture>

export const covers: Picture[] = [photos.andaman, photos.phangan, photos.phuket]

// photo — имя снимка из public/images, url — открытая страница объявления без личных параметров.
// Для трёх вариантов Самуи цена каждого задаётся отдельно и не суммируется с лимитом всей остановки.
export interface Listing {
  name?: string
  status?: Status
  area?: string
  bedrooms?: number
  pool?: boolean
  photo?: string
  credit?: string
  url?: string
  price?: number
}

export interface Stop {
  id: StopId
  name: string
  subtitle: string
  from: DateKey
  to: DateKey
  image: Picture
  landscape: Picture
  summary: string
  status: Status
  currency: 'EUR' | 'USD'
  price: number
  note: string
  areas: string[]
  listings: Listing[]
}

export const stops: Stop[] = [
  {
    id: 'arrival', name: 'Пхукет', subtitle: 'Най-Янг',
    from: '2027-03-20', to: '2027-03-21',
    image: photos.phuket, landscape: photos.naiYang,
    summary: 'Прилетаем из Москвы и ночуем у аэропорта. Утром летим на Самуи.',
    status: 'found', price: 50, currency: 'EUR',
    note: 'Рядом с аэропортом, без завтрака.', areas: ['Най-Янг'],
    listings: [{ area: 'Най-Янг' }],
  },
  {
    id: 'phangan', name: 'Панган', subtitle: 'Пляжи и фестивали',
    from: '2027-03-21', to: '2027-03-25',
    image: photos.phangan, landscape: photos.haadRin,
    summary: 'С Самуи добираемся на пароме. В планах пляжи, знакомства, закаты и вечеринки.',
    status: 'booked', price: 407, currency: 'USD',
    note: 'Бронь есть. Оплата не подтверждена.', areas: ['Баан-Тай', 'Баан-Кхай', 'Хаад-Рин'],
    listings: [{}],
  },
  {
    id: 'samui', name: 'Самуи', subtitle: 'Вилла и спорт',
    from: '2027-03-25', to: '2027-03-31',
    image: photos.samui, landscape: photos.samuiPalm,
    summary: 'Перебираемся на виллу. Чередуем море с паделом, прогулками и вечерами на Чавенге.',
    status: 'plan', price: 885, currency: 'USD',
    note: 'Сохранили три варианта. В смете один общий лимит на шесть ночей.',
    areas: ['Чавенг', 'Бопхут', 'Банг-Рак'],
    listings: [
      {}, // Вариант 1
      {}, // Вариант 2
      {}, // Вариант 3
    ],
  },
  {
    id: 'phuket', name: 'Пхукет', subtitle: 'Финальные дни',
    from: '2027-03-31', to: '2027-04-04',
    image: photos.kamala, landscape: photos.laemSing,
    summary: 'Возвращаемся на Пхукет. Оставляем время на пляжи, спорт, бич-клубы и последний закат.',
    status: 'plan', price: 600, currency: 'USD',
    note: 'Бюджет на последние четыре ночи.', areas: ['Банг-Тао', 'Ката', 'Камала'],
    listings: [{}],
  },
]

type Leg = {
  date: DateKey
  arrivalDate?: DateKey
  from: string
  to: string
  depart?: string
  arrive?: string
  type: 'international' | 'domestic' | 'ferry'
  details: string
  warning?: string
  flightNumber?: string
  connection?: string
}

export const legs: Leg[] = [
  {
    date: site.start, arrivalDate: '2027-03-20', from: 'Москва', to: 'Пхукет',
    depart: '20:55', arrive: '17:50', type: 'international',
    details: 'С пересадкой. После прилёта едем в Най-Янг.',
  },
  {
    date: '2027-03-21', from: 'Пхукет', to: 'Самуи', type: 'domestic',
    details: 'Утренний рейс. Заложим время на получение багажа и дорогу до пирса.',
  },
  {
    date: '2027-03-21', from: 'Самуи', to: 'Панган', type: 'ferry',
    details: 'Трансфер из аэропорта до пирса, затем паром на Панган.',
  },
  {
    date: '2027-03-25', from: 'Панган', to: 'Самуи', type: 'ferry',
    details: 'Паром на Самуи. После прибытия едем на виллу.',
  },
  {
    date: '2027-03-31', from: 'Самуи', to: 'Пхукет', type: 'domestic',
    details: 'Перелёт на Пхукет и переезд к месту проживания.',
  },
  {
    date: site.end, from: 'Пхукет', to: 'Москва', type: 'international',
    depart: '11:04', arrive: '23:00', details: 'Возвращаемся в Москву в тот же день.',
    warning: 'Вылет в 11:04 нужно сверить с билетом.',
  },
]

export const transport = {
  international: { label: 'Международные перелёты', price: 250000, status: 'found', note: 'Туда и обратно. Покупка не подтверждена.' },
  domestic: { label: 'Внутренние перелёты', price: 73000, status: 'found', note: 'За оба рейса. Покупка не подтверждена.' },
  ferry: { label: 'Паромы и трансферы', price: 9000, status: 'plan', note: 'Предварительная сумма на все переезды.' },
} satisfies Record<Leg['type'], {label: string; price: number; status: Status; note: string}>

export const personal = {
  food: { label: 'Питание', price: 35000, hint: 'Ориентир 35–40 тыс. ₽' },
  parties: { label: 'Тусовки и фестивали', price: 18000 },
  sports: { label: 'Спорт и экскурсии', price: 10000 },
  taxi: { label: 'Местное такси', price: 5000 },
  insurance: { label: 'Страховка и резерв', price: 10000 },
}

export const bikes = {
  dailyTHB: 400, fuelRUB: 2000,
  days: { phangan: 4, samui: 6, phuket: 4 } as Record<Island, number>,
  preferred: ['Honda PCX 160', 'Yamaha NMAX 155'],
  economy: 'Honda Click 125',
  safety: [
    'Права с категорией для выбранного мотоцикла и международное водительское удостоверение.',
    'Страховка, которая покрывает поездки на мотоцикле такого объёма.',
    'Подходящий по размеру шлем с исправной застёжкой.',
  ],
  inspection: [
    ['deposit', 'Узнать сумму, срок возврата и условия удержания депозита. Паспорт оставить у себя.'],
    ['contract', 'Сверить тариф, страховку, условия возврата и уровень топлива.'],
    ['damage', 'Снять на фото и видео байк со всех сторон, крупно снять повреждения и отметить их в договоре.'],
    ['tires', 'Осмотреть шины и зеркала, проверить оба тормоза и руль.'],
    ['lights', 'Проверить фары, стоп-сигнал, поворотники и клаксон.'],
    ['helmet', 'Примерить шлем и проверить застёжку.'],
  ],
}

export const festivals = [
  {
    date: '2027-03-21', name: 'Jungle Experience', url: 'https://jungle-experience.com/',
    note: 'Мартовскую дату ещё нужно сверить с афишей организаторов.',
  },
  {
    date: '2027-03-22', name: 'Full Moon Party', url: 'https://www.fullmoonpartythailand.com/dates',
    note: 'В календаре Хаад-Рина стоит 22 марта. Организаторы допускают перенос.',
  },
  {
    date: '2027-03-24', name: 'Waterfall Festival', url: 'https://www.waterfallpartykohphangan.com/',
    note: 'Сверим дату с организаторами перед покупкой билетов.',
  },
] satisfies { date: DateKey; name: string; url: string; note: string }[]

export const activities: Record<Island, {title:string; text:string; items: string[]}> = {
  phangan: {
    title: 'Пляжи и вечеринки',
    text: 'Днём купаемся, к закату собираемся на берегу. Вечером знакомимся с людьми и выбираем фестиваль по настроению.',
    items: ['Пляжи', 'Закаты', 'Знакомства', 'Фестивали'],
  },
  samui: {
    title: 'Вилла, падел и Чавенг',
    text: 'Начинаем день на вилле, потом идём к морю или на корт. На один из вечеров оставим кафе и ночную жизнь Чавенга.',
    items: ['Отдых на вилле', 'Пляжи', 'Падел', 'Тренажёрный зал', 'Кафе', 'Экскурсии', 'Ночная жизнь'],
  },
  phuket: {
    title: 'Последние закаты',
    text: 'Пробуем сёрфинг, если будут подходящие условия. Ещё успеем заглянуть в бич-клуб и проводить солнце у воды.',
    items: ['Пляжи', 'Бич-клубы', 'Падел', 'Тренажёрный зал', 'Сёрфинг', 'Закаты'],
  },
}

// Идеи на свободные дни, без фиктивных бронирований и расписаний.
export const dayIdeas: Partial<Record<DateKey, string>> = {
  '2027-03-19': 'Собраться в аэропорту и вылететь из Москвы.',
  '2027-03-20': 'Заселиться рядом с аэропортом и отдохнуть перед утренним рейсом.',
  '2027-03-21': 'После парома заселиться, осмотреть байки и познакомиться с островом.',
  '2027-03-22': 'Провести день на пляже и заранее договориться о такси на вечер.',
  '2027-03-23': 'Выспаться, искупаться и встретить закат у моря.',
  '2027-03-24': 'Оставить день для пляжа и собрать вещи к переезду на Самуи.',
  '2027-03-25': 'Сдать байки, перебраться на Самуи и устроить вечер на вилле.',
  '2027-03-26': 'Найти любимый пляж и выбрать кафе для завтраков.',
  '2027-03-27': 'Поиграть в падел или заглянуть в тренажёрный зал.',
  '2027-03-28': 'Съездить на экскурсию или провести время у бассейна.',
  '2027-03-29': 'Днём отдохнуть на вилле, вечером выбраться на Чавенг.',
  '2027-03-30': 'Оставить последний день на Самуи свободным и подготовиться к перелёту.',
  '2027-03-31': 'Вернуть байки, перелететь на Пхукет и заселиться.',
  '2027-04-01': 'Выбрать пляж и узнать, подходят ли условия для сёрфинга.',
  '2027-04-02': 'Сходить на падел или в зал и встретить закат в бич-клубе.',
  '2027-04-03': 'Искупаться, вернуть байки, проверить билеты и собрать вещи.',
  '2027-04-04': 'Выехать в аэропорт с запасом времени и вернуться домой.',
}

export const preparation = [
  {
    title: 'Документы и деньги',
    tasks: [
      ['passport', 'Проверить срок действия паспорта и актуальные правила въезда'],
      ['insurance', 'Оформить страховку с покрытием поездок на мотоцикле'],
      ['licence', 'Проверить категорию прав и взять международное удостоверение'],
      ['money', 'Подготовить деньги и запасной способ оплаты'],
    ],
  },
  {
    title: 'Дорога и жильё',
    tasks: [
      ['flights', 'Купить авиабилеты и сверить время обратного вылета'],
      ['ferries', 'Согласовать стыковки, паромы и трансферы до пирса'],
      ['stays', 'Выбрать виллу на Самуи и жильё на Пхукете'],
      ['booking', 'Проверить условия и оплату брони на Пангане'],
    ],
  },
  {
    title: 'Перед вылетом',
    tasks: [
      ['festivals', 'Сверить даты фестивалей и спланировать такси'],
      ['mobile', 'Подготовить связь и скачать карты островов'],
      ['cases', 'Взять пляжные вещи, спортивную обувь и защиту от солнца'],
      ['offline', 'Сохранить билеты и адреса жилья на телефоне для доступа без сети'],
    ],
  },
]
