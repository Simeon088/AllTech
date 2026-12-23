const key = (uid?: string) => 'alltech:recent:' + (uid ?? 'guest')

export function recent(uid?: string): number[] {
  try {
    const ids = JSON.parse(localStorage.getItem(key(uid)) ?? '[]')
    return Array.isArray(ids) ? ids.filter(Number.isSafeInteger).slice(0, 12) : []
  } catch { return [] }
}

export function remember(id: number, uid?: string) {
  try {
    localStorage.setItem(key(uid), JSON.stringify([id, ...recent(uid).filter(n => n !== id)].slice(0, 12)))
  } catch { /* Storage is optional. */ }
}
