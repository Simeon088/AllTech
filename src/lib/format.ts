export const CURRENCY = '€'
const group = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')

export const money = (n: number) =>
  group(Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + '\u00A0' + CURRENCY

export function warrantyLabel(product: { warranty_months: number; product_specs: { name: string; value: string }[] }) {
  return product.warranty_months > 0 ? product.warranty_months + ' месеца'
    : product.product_specs.find(s => s.name === 'Гаранция')?.value ?? '—'
}
