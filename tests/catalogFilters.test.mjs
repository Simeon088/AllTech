import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { filterCatalog } from '../src/lib/catalogFilters.ts'

const rows = [
  { id: 1, brand_id: 1, price: 600, old_price: 710, stock: 1, avg_rating: 4,
    product_specs: [{ name: 'Оперативна памет', value: '16GB (2x 8192MB) - DDR5' }, { name: 'Памет', value: '512GB SSD NVMe' }] },
  { id: 2, brand_id: 2, price: 490, old_price: null, stock: 0, avg_rating: 3,
    product_specs: [{ name: 'RAM', value: '8 GB' }, { name: 'SSD', value: '512 GB' }] },
  { id: 3, brand_id: 2, price: 710, old_price: 750, stock: 2, avg_rating: 0,
    product_specs: [{ name: 'RAM', value: '16 GB' }, { name: 'SSD', value: '1TB' }] },
]
const filter = query => filterCatalog(rows, new URLSearchParams('category=laptopi&' + query))

test('values within one group are alternatives, different groups must all match', () => {
  const result = filter('spec.ram=8+GB&spec.ram=16+GB&spec.ssd=512+GB')
  assert.deepEqual(result.ids, [1, 2])
  assert.equal(result.count('spec.ssd', '1 TB'), 1)
  assert.equal(result.count('spec.ram', '16 GB'), 1)
})

test('counts ignore their own selection and include the remaining filters', () => {
  const result = filter('spec.ram=16+GB&brand=1&promo=1')
  assert.deepEqual(result.ids, [1])
  assert.equal(result.count('brand', '2'), 1)
  assert.equal(result.count('spec.ram', '8 GB'), 0)
  assert.equal(result.count('stock'), 1)
})

test('prices, stock and ratings apply before pagination', () => {
  assert.deepEqual(filter('min=500.50&max=600&stock=1&rating=4').ids, [1])
  assert.deepEqual(filter('max=0').ids, [])
  assert.equal(filterCatalog([...rows, ...rows, ...rows, ...rows, ...rows], new URLSearchParams()).count('rating','0'), 15)
})

test('empty results keep selected filters removable and unrelated categories ignore them', () => {
  assert.deepEqual(filter('spec.ram=32+GB').ids, [])
  assert.ok(filter('spec.ram=32+GB').groups[0].options.includes('32 GB'))
  assert.deepEqual(filterCatalog(rows, new URLSearchParams('category=mishki&spec.ram=8+GB')).ids, [1, 2, 3])
})
