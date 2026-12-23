type Field = {
  key: string
  title: string
  names: string[]
  format?: (value: string) => string
}

const model = (value: string) => value.split(' (')[0].replace(/[™®]/g, '')
const capacity = (value: string) => value.match(/\d+(?:[.,]\d+)?\s*[GT]B/i)?.[0].replace(/\s*([GT]B)/i, ' $1') ?? value
const screen: Field = {
  key: 'screen', title: 'Диагонал', names: ['Екран', 'Размер на екрана'],
  format: value => value.replace(/^(\d+(?:[.,]\d+)?).*$/, (_, n: string) => n.replace('.', ',') + '″'),
}
const connection: Field = { key: 'connection', title: 'Свързаност', names: ['Свързаност', 'Вид свързване'] }
const light: Field = { key: 'lighting', title: 'Подсветка', names: ['Подсветка'] }
const computer: Field[] = [
  { key: 'ram', title: 'RAM памет', names: ['Оперативна памет', 'RAM'], format: capacity },
  { key: 'ssd', title: 'SSD', names: ['Памет', 'Solid state drive (ssd)', 'SSD'], format: capacity },
  { key: 'cpu', title: 'Процесор', names: ['Процесор'], format: model },
  { key: 'gpu', title: 'Видеокарта', names: ['Видео карта', 'Видеокарта'], format: model },
]

const fields: Record<string, Field[]> = {
  laptopi: [...computer, screen],
  kompyutri: computer,
  'geymarski-kompyutri': computer,
  'ofis-kompyutri': computer,
  'rabotni-stantsii': computer,
  monitori: [
    { key: 'hz', title: 'Честота на опресняване', names: ['Честота на опресняване', 'Опреснителна честота'], format: v => v.replace(/\s*Hz/i, ' Hz') },
    { key: 'panel', title: 'Матрица', names: ['Тип lcd матрица', 'Матрица'] },
    screen,
    { key: 'resolution', title: 'Резолюция', names: ['Резолюция'], format: model },
    { key: 'response', title: 'Време за реакция', names: ['Време за реакция'], format: v => v.replace(/\s*ms/gi, ' ms') },
  ],
  mishki: [
    { key: 'dpi', title: 'Чувствителност', names: ['Чувствителност [dpi]', 'DPI'], format: v => v.replace(/\s*dpi$/i, '') + ' DPI' },
    connection,
    { key: 'weight', title: 'Тегло', names: ['Тегло [Грама]', 'Тегло'], format: v => /^\d+$/.test(v) ? v + ' г' : v },
    { key: 'sensor', title: 'Тип сензор', names: ['Тип сензор'] },
    light,
  ],
  klaviaturi: [
    { key: 'type', title: 'Вид клавиатура', names: ['Тип'] },
    { key: 'format', title: 'Формат', names: ['Формат'] },
    { key: 'bg', title: 'БДС кирилизация', names: ['БДС Кирилизация'] },
    light, connection,
  ],
  slushalki: [
    { key: 'type', title: 'Тип слушалки', names: ['Тип'], format: model },
    connection,
    { key: 'mic', title: 'Микрофон', names: ['Микрофон'] },
    { key: 'noise', title: 'Шумопотискане', names: ['Шумопотискащи'] },
    { key: 'gaming', title: 'Геймърски', names: ['Геймърски'] },
  ],
}

export type IndexRow = {
  id: number
  brand_id: number | null
  price: number
  old_price: number | null
  avg_rating: number
  stock: number
  product_specs?: { name: string; value: string }[]
}

export function categoryFields(slug: string) {
  return Object.hasOwn(fields, slug) ? fields[slug] : []
}

export function filterCatalog(rows: IndexRow[], params: URLSearchParams) {
  const definitions = categoryFields(params.get('category') ?? '')
  const min = Number(params.get('min') || 0)
  const max = Number(params.get('max') || Infinity)
  const inStock = params.get('stock') === '1'
  const onSale = params.get('promo') === '1'
  const minRating = Number(params.get('rating'))
  const selected = (key: string) => new Set(params.getAll(key))
  const groups = definitions.map(field => ({
    ...field, key: 'spec.' + field.key, selected: selected('spec.' + field.key),
  }))
  const brands = selected('brand')
  const counts = new Map<string, Map<string, number>>()
  function count(key: string, value: string, add: boolean) {
    const options = counts.get(key) ?? new Map<string, number>()
    counts.set(key, options)
    options.set(value, (options.get(value) ?? 0) + Number(add))
  }
  const ids: number[] = []
  for (const row of rows) {
    const values = new Map<string, string>()
    const misses = new Set<string>()
    const brand = String(row.brand_id)
    if (brands.size && !brands.has(brand)) misses.add('brand')
    if (row.price < min || row.price > max) misses.add('price')
    if (inStock && row.stock <= 0) misses.add('stock')
    if (onSale && row.old_price === null) misses.add('promo')
    if (row.avg_rating < minRating) misses.add('rating')
    for (const group of groups) {
      const raw = row.product_specs?.find(s => group.names.includes(s.name))?.value.trim()
      const value = raw && group.format ? group.format(raw) : raw
      if (value) values.set(group.key, value)
      if (group.selected.size && (!value || !group.selected.has(value))) misses.add(group.key)
    }
    if (!misses.size) ids.push(row.id)
    // Count each option against the other groups, so alternatives stay selectable.
    const matchesOthers = (key: string) => !misses.size || (misses.size === 1 && misses.has(key))
    if (row.brand_id !== null) count('brand', brand, matchesOthers('brand'))
    for (const [key, value] of values) count(key, value, matchesOthers(key))
    if (row.stock > 0) count('stock', '1', matchesOthers('stock'))
    if (row.old_price !== null) count('promo', '1', matchesOthers('promo'))
    for (const rating of [0, 3, 4]) {
      if (row.avg_rating >= rating) count('rating', String(rating), matchesOthers('rating'))
    }
  }
  const options = (key: string) => counts.get(key) ?? new Map<string, number>()
  return {
    ids,
    count: (key: string, value = '1') => options(key).get(value) ?? 0,
    brands: options('brand'),
    groups: groups.map(group => ({
      ...group,
      options: [...new Set([...options(group.key).keys(), ...group.selected])]
        .sort((a,b) => a.localeCompare(b, 'bg', { numeric: true })),
    })).filter(group => group.options.length),
  }
}
