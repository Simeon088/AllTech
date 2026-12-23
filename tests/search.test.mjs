import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addSearch, searchMatches } from '../src/lib/search.ts'

const products = [
  { name: 'ThinkVision S24-4e', model: 'S24-4e', sku: 'AT-L24', brands: { name: 'Lenovo' }, categories: { name: 'Монитори', slug: 'monitori' } },
  { name: 'Logitech MX Master 3S', sku: 'AT-910007501', categories: { name: 'Мишки', slug: 'mishki' } },
  { name: 'HP 15-fc1002nu', model: 'DY3G7EA', categories: { name: 'Лаптопи', slug: 'laptopi' } },
]
test('names, brands, codes, Cyrillic and multiple terms work together', () => {
  for (const q of ['lenovo', 'Леново', 'монитор lenovo', 's244e', 'AT-L24']) {
    assert.deepEqual(searchMatches(products, q).matches, [products[0]])
  }
  for (const q of ['мишка', 'мишки', 'mishki', 'MX 3s', '910007501']) {
    assert.deepEqual(searchMatches(products, q).matches, [products[1]])
  }
  assert.deepEqual(searchMatches(products, 'dy3g7ea').matches, [products[2]])
})

test('fallback handles one letter edit, keeps exact matches first and preserves numbers', () => {
  for (const q of ['Lenvo', 'Lenovvo', 'Lemovo', 'Lenvoo', 'logitehc', 'монитрои']) {
    assert.equal(searchMatches(products, q).approximate, true, q)
  }
  const exact = { name: 'Lenvo' }
  assert.deepEqual(searchMatches([...products, exact], 'Lenvo').matches, [exact])
  for (const q of ['15-fc1003nu', 'HP 16', 'S24-5e', '   ', '%_,()', 'несъществуващ']) {
    assert.deepEqual(searchMatches(products, q).matches, [])
  }
})

test('history keeps five distinct searches in most recent order', () => {
  const values = ['HP','Lenovo','Мишки','Лаптопи','Dell','RTX','  lenovo  '].reduce(addSearch, [])
  assert.deepEqual(values, ['lenovo','RTX','Dell','Лаптопи','Мишки'])
  assert.deepEqual(addSearch(values, '  '), values)
})
