export type SearchFields = {
  name: string
  model?: string | null
  sku?: string
  brands?: { name: string } | null
  categories?: { name: string; slug: string } | null
}

export const SEARCH_COLUMNS = 'name,model,sku,brands(name),categories(name,slug)'

const latin: Record<string, string> = {
  а:'a', б:'b', в:'v', г:'g', д:'d', е:'e', ж:'zh', з:'z', и:'i', й:'y',
  к:'k', л:'l', м:'m', н:'n', о:'o', п:'p', р:'r', с:'s', т:'t', у:'u',
  ф:'f', х:'h', ц:'ts', ч:'ch', ш:'sh', щ:'sht', ъ:'a', ь:'y', ю:'yu', я:'ya',
}

export function normalizeSearch(text: string) {
  return text.toLowerCase().replace(/[а-я]/g, c => latin[c] ?? c)
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

// One missing, extra, replaced or transposed letter. Never guess model numbers.
function closeWord(a: string, b: string) {
  if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1 || /\d/.test(a + b)) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (a.length !== b.length) {
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i)
  }
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
}

export function searchMatches<T extends SearchFields>(rows: T[], query: string) {
  const term = normalizeSearch(query)
  const exact: T[] = []
  const similar: T[] = []
  if (!term) return { matches: exact, approximate: false }
  const tokens = term.split(' ')
  for (const row of rows) {
    const values = [row.name, row.model, row.sku, row.brands?.name, row.categories?.name, row.categories?.slug]
    const fields = values.filter((x): x is string => !!x).map(normalizeSearch)
    const words = fields.join(' ').split(' ')
    const compact = fields.map(f => f.replaceAll(' ', ''))
    const missing = tokens.filter(token => !fields.some(field => field.includes(token)) &&
      !(token.length >= 4 && compact.some(field => field.includes(token))))
    if (!missing.length) exact.push(row)
    else if (missing.length === 1 && words.some(word => closeWord(missing[0], word))) similar.push(row)
  }
  return exact.length ? { matches: exact, approximate: false } : { matches: similar, approximate: similar.length > 0 }
}

export function addSearch(history: string[], query: string) {
  const value = query.trim().replace(/\s+/g, ' ')
  const key = normalizeSearch(value)
  if (!key) return history
  return [value, ...history.filter(item => normalizeSearch(item) !== key)].slice(0, 5)
}
