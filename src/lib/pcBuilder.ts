export const slots = [
  { key: 'cpu', label: 'Процесор', category: 'procesori' },
  { key: 'board', label: 'Дънна платка', category: 'dunni-platki' },
  { key: 'ram', label: 'Оперативна памет', category: 'ram-pamet' },
  { key: 'gpu', label: 'Видеокарта', category: 'video-karti' },
  { key: 'ssd', label: 'SSD диск', category: 'ssd-diskove' },
  { key: 'cooler', label: 'Охлаждане', category: 'ohlazhdane' },
  { key: 'case', label: 'Кутия', category: 'kompyutarni-kutii' },
  { key: 'psu', label: 'Захранване', category: 'zahranvasti-blokove' },
] as const

export type Slot = typeof slots[number]['key']
export type Part = {
  id: number
  name: string
  slug: string
  price: number
  stock: number
  categories: { slug: string }
  product_images: { url: string; is_main: boolean }[]
  product_specs: { name: string; value: string; sort_order: number }[]
}
export type Build = Partial<Record<Slot, Part>>
export type Selection = Partial<Record<Slot, number>>
type Conflict = { slots: Slot[]; message: string }

const required: Record<Slot, string[]> = {
  cpu: ['Сокет', 'Вградено видео', 'Бюджет за CPU'],
  board: ['Сокет', 'Тип RAM', 'Формат', 'RAM слотове', 'SSD слот'],
  ram: ['Тип RAM', 'Модули', 'Формат'],
  gpu: ['Консумация', 'Препоръчано захранване', 'Захранващ конектор', 'Дължина'],
  ssd: ['Формат'],
  cooler: ['Сокети', 'Височина'],
  case: ['Формати на дънната платка', 'Макс. дължина на видеокарта', 'Макс. височина на охладител',
    'Макс. дължина на захранване', 'Формат на захранването'],
  psu: ['Мощност', 'Конектори за видеокарта', 'Формат', 'Дължина'],
}

function spec(part: Part | undefined, field: string) {
  return part?.product_specs.find(s => s.name === field)?.value.trim() ?? ''
}

function supports(part: Part, key: string, value: string) {
  return spec(part, key).split(',').some(v => v.trim() === value)
}

const amount = (part: Part | undefined, key: string) => Number.parseInt(spec(part, key), 10) || 0

export function resolveBuild(products: Part[], selection: Selection): Build {
  const build: Build = {}
  for (const { key, category } of slots) {
    const part = products.find(p => p.id === selection[key] && p.categories.slug === category)
    if (part) build[key] = part
  }
  return build
}

export function inspectBuild(build: Build) {
  const { cpu, board, ram, gpu, ssd, cooler, case: box, psu } = build
  const integrated = spec(cpu, 'Вградено видео') === 'Да' && !gpu
  const conflicts: Conflict[] = []
  const issue = (slots: Slot[], message: string) => conflicts.push({ slots, message })
  const missing: Slot[] = []
  let cents = 0
  for (const { key } of slots) {
    const part = build[key]
    if (!part) {
      if (!(integrated && key === 'gpu')) missing.push(key)
      continue
    }
    cents += Math.round(part.price * 100)
    if (part.stock < 1) issue([key], part.name + ' е изчерпан.')
    const incomplete = required[key].some(field => {
      if (/^(Мощност|Консумация|Бюджет|Препоръчано|Модули|RAM слотове|Макс\.|Дължина|Височина)/.test(field)) {
        return amount(part, field) <= 0
      }
      return !spec(part, field)
    })
    if (incomplete) issue([key], 'Липсват данни за проверка на ' + part.name + '.')
  }

  const socket = spec(cpu, 'Сокет')
  if (cpu && board && socket !== spec(board, 'Сокет')) {
    issue(['cpu', 'board'], 'Процесорът е за ' + socket + ', а дънната платка е с ' + spec(board, 'Сокет') + '.')
  }
  if (board && ram) {
    if (spec(board, 'Тип RAM') !== spec(ram, 'Тип RAM') || spec(ram, 'Формат') !== 'DIMM') {
      issue(['ram', 'board'], 'Платката изисква ' + spec(board, 'Тип RAM') + ' DIMM памет.')
    }
    if (amount(board, 'RAM слотове') < amount(ram, 'Модули')) issue(['ram', 'board'], 'Няма достатъчно слотове за паметта.')
  }
  if (ssd && board && !supports(board, 'SSD слот', spec(ssd, 'Формат'))) {
    issue(['ssd', 'board'], 'Платката няма подходящ слот за избрания SSD диск.')
  }
  if (cooler && cpu && !supports(cooler, 'Сокети', socket)) {
    issue(['cpu', 'cooler'], 'Охладителят не поддържа сокет ' + socket + '.')
  }
  if (box) {
    if (board && !supports(box, 'Формати на дънната платка', spec(board, 'Формат'))) {
      issue(['case', 'board'], 'Кутията не побира ' + spec(board, 'Формат') + ' дънна платка.')
    }
    if (gpu && amount(gpu, 'Дължина') > amount(box, 'Макс. дължина на видеокарта')) {
      issue(['case', 'gpu'], 'Видеокартата е твърде дълга за кутията.')
    }
    if (cooler && amount(cooler, 'Височина') > amount(box, 'Макс. височина на охладител')) {
      issue(['case', 'cooler'], 'Охладителят е твърде висок за кутията.')
    }
    if (psu && (!supports(box, 'Формат на захранването', spec(psu, 'Формат')) ||
      amount(psu, 'Дължина') > amount(box, 'Макс. дължина на захранване'))) {
      issue(['case', 'psu'], 'Захранването не пасва в кутията.')
    }
  }

  // Budget 75 W for the rest of the system, allow 25% headroom and round up to 50 W.
  const watts = cpu || gpu ? amount(cpu, 'Бюджет за CPU') + amount(gpu, 'Консумация') + 75 : 0
  const gpuMinimum = amount(gpu, 'Препоръчано захранване')
  const recommended = Math.max(Math.ceil(watts * 1.25 / 50) * 50, gpuMinimum)
  if (psu && amount(psu, 'Мощност') < recommended) {
    const affected: Slot[] = ['psu']
    if (gpu) affected.push('gpu')
    if (cpu && recommended > gpuMinimum) affected.push('cpu')
    issue(affected, 'Избери захранване с мощност поне ' + recommended + ' W.')
  }
  if (psu && gpu && !supports(psu, 'Конектори за видеокарта', spec(gpu, 'Захранващ конектор'))) {
    issue(['psu', 'gpu'], 'Видеокартата изисква ' + spec(gpu, 'Захранващ конектор') + ' конектор, който липсва при това захранване.')
  }

  return { integrated, missing, conflicts, watts, recommended, total: cents / 100,
    ready: !conflicts.length && !missing.length }
}

// The example uses available parts sorted by price. It is not a fixed-price bundle.
export function exampleBuild(parts: Part[]): Selection | null {
  const selection: Selection = {}
  const build: Build = {}
  for (const { key, category } of slots) {
    const part = parts.find(p => p.categories.slug === category && !inspectBuild({ ...build, [key]: p }).conflicts.length)
    if (!part) return null
    build[key] = part
    selection[key] = part.id
  }
  return selection
}
