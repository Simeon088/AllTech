import type { ProductCardData } from '../components/ProductCard'
import { warrantyLabel } from './format.ts'

export const compareLimit = 4

export function comparisonIds(raw: string | null) {
  const ids = (raw ?? '').split(',').filter(id => /^[1-9]\d*$/.test(id)).map(Number).filter(Number.isSafeInteger)
  return [...new Set(ids)].slice(0, compareLimit)
}

type Item = { id: number; category_id: number }

export function restoreComparison<T extends Item>(ids: number[], products: T[]) {
  const ordered = ids.flatMap(id => products.filter(p => p.id === id))
  return ordered.filter(p => p.category_id === ordered[0].category_id).slice(0, compareLimit)
}

export function selectionAction(items: Item[], next: Item) {
  if (items.some(p => p.id === next.id)) return 'remove'
  if (items.length && items[0].category_id !== next.category_id) return 'replace'
  return items.length >= compareLimit ? 'full' : 'add'
}

const normalize = (text: string) => text.trim().replace(/\s+/g, ' ').toLowerCase()

export function comparisonRows(products: ProductCardData[]) {
  const fields = new Map<string, string>()
  const specs = products.map(p => {
    const values = new Map<string, string[]>()
    for (const spec of [...p.product_specs].sort((a, b) => a.sort_order - b.sort_order)) {
      const key = normalize(spec.name)
      if (!key || !spec.value.trim() || key === 'гаранция') continue
      if (!fields.has(key)) fields.set(key, spec.name.trim())
      values.set(key, [...(values.get(key) ?? []), spec.value.trim()])
    }
    return values
  })
  const row = (name: string, values: string[]) => ({
    name, values, different: new Set(values.map(normalize)).size > 1,
  })
  return [
    { title: 'Обща информация', rows: [
      row('Производител', products.map(p => p.brands?.name ?? '—')),
      row('Гаранция', products.map(warrantyLabel)),
      row('Наличност', products.map(p => p.stock ? p.stock + ' бр.' : 'Изчерпан')),
    ] },
    { title: 'Технически характеристики', rows: [...fields].map(([key, name]) =>
      row(name, specs.map(values => values.get(key)?.join(', ') ?? '—'))) },
  ]
}
