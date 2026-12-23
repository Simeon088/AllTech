export const CURRENCY = '€'
const group = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')

export const money = (n: number) =>
  group(Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + '\u00A0' + CURRENCY
