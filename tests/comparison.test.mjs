import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { comparisonIds, comparisonRows, restoreComparison, selectionAction } from '../src/lib/comparison.ts'

const models = [1, 2, 3, 4, 5].map(id => ({ id, category_id: 12 }))
const other = { id: 6, category_id: 13 }

test('shared comparison accepts up to four distinct positive, safe product IDs', () => {
  assert.deepEqual(comparisonIds(null), [])
  assert.deepEqual(comparisonIds('0,-1,3,003,4.2,3,x,99999999999999999999,2,1,4,5'), [3, 2, 1, 4])
})

test('restoring keeps the requested order and the first available category', () => {
  assert.deepEqual(restoreComparison([9, 3, 6, 1], [...models, other]), [models[2], models[0]])
  assert.deepEqual(restoreComparison([9], models), [])
  assert.deepEqual(restoreComparison([6, 3], [...models, other]), [other])
})

test('toggle allows removal at the limit and requires confirmation for a category change', () => {
  const selected = models.slice(0, 4)
  assert.equal(selectionAction([], models[0]), 'add')
  assert.equal(selectionAction(selected, models[2]), 'remove')
  assert.equal(selectionAction(selected, models[4]), 'full')
  assert.equal(selectionAction(selected, other), 'replace')
})

test('rows align repeated and missing specifications and ignore case and whitespace', () => {
  const spec = (name, value, sort_order) => ({ name, value, sort_order })
  const base = { stock: 5, warranty_months: 24 }
  const [common, specs] = comparisonRows([
    { ...base, product_specs: [spec('Портове', 'HDMI', 2), spec('Цвят', 'Светло син', 1), spec('Портове', 'USB', 3)] },
    { ...base, stock: 0, warranty_months: 0, product_specs: [
      spec(' цвят ', 'СВЕТЛО  СИН', 1), spec('Гаранция', 'Доживотна', 2), spec('Резолюция', '4K', 3),
    ] },
  ])
  assert.deepEqual(specs.rows.map(r => r.name), ['Цвят', 'Портове', 'Резолюция'])
  assert.deepEqual(specs.rows.map(r => r.different), [false, true, true])
  assert.deepEqual(specs.rows[1].values, ['HDMI, USB', '—'])
  assert.deepEqual(specs.rows[2].values, ['—', '4K'])
  assert.deepEqual(common.rows.find(r => r.name === 'Гаранция').values, ['24 месеца', 'Доживотна'])
  assert.deepEqual(common.rows.find(r => r.name === 'Наличност').values, ['5 бр.', 'Изчерпан'])
})
