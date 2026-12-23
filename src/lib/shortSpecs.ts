import type { ProductCardData } from '../components/ProductCard'

export function shortSpecs(specs: ProductCardData['product_specs']) {
  const sorted = [...specs].sort((a, b) => a.sort_order - b.sort_order)
  const cpu = sorted.find(s => s.name === 'Процесор')
  const ram = sorted.find(s => s.name === 'Оперативна памет')
  const disk = sorted.find(s => /SSD/i.test(s.value) && /памет|диск|ssd/i.test(s.name))
  const entries = [...new Set([cpu, ram, disk, ...sorted])]
  const values: string[] = []
  for (const spec of entries) {
    if (!spec || /^(Марка|Описание|Гаранция)$/i.test(spec.name)) continue
    let value = spec.value.split(' (')[0].trim().replace(/(\d)([GT]B)\b/i, '$1 $2')
    if (spec === cpu) value = value.replace(/^Intel Core (?=i\d)/, '').replace(/^(Intel |AMD )/, '')
    if (spec === disk) value = value.match(/\d+(?:[.,]\d+)? [GT]B SSD/i)?.[0] ?? value
    if (/dpi/i.test(spec.name) && /^\d+$/.test(value)) value += ' DPI'
    if (/^(Ядра|Нишки|Модули)$/.test(spec.name) && /^\d+$/.test(value)) value += ' ' + spec.name.toLowerCase()
    if (value && value.length <= 24 && !values.includes(value)) values.push(value)
    if (values.length === 3) break
  }
  return values
}
