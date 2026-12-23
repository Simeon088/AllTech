// Validate the whole bundle before replacing the cart, including existing quantities.
export function mergeBundle(items: Record<number, number>, parts: { id: number; stock: number }[]) {
  if (!parts.length) return null
  const next = { ...items }
  for (const { id, stock } of parts) {
    const qty = (next[id] ?? 0) + 1
    if (!Number.isInteger(stock) || qty > Math.min(stock, 99)) return null
    next[id] = qty
  }
  return next
}
