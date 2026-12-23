import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { exampleBuild, inspectBuild, resolveBuild, slots } from '../src/lib/pcBuilder.ts'
import { mergeBundle } from '../src/lib/cartBundle.ts'

const sql = readFileSync(new URL('../supabase/pc-components.sql', import.meta.url), 'utf8')
const parts = JSON.parse(sql.split('$catalog$')[1]).map((row, i) => ({
  ...row, id: i + 1, stock: 5, categories: { slug: row.category },
  product_specs: row.specs.map(([name, value], sort_order) => ({ name, value, sort_order })),
})).sort((a,b) => a.price - b.price)
const part = text => {
  const match = parts.find(p => p.name.includes(text))
  assert.ok(match, text)
  return match
}
const base = resolveBuild(parts, exampleBuild(parts))
const am5 = { ...base, cpu: part('7600X'), board: part('B650M'), ram: part('DDR5-6000') }
const intel = { ...am5, cpu: part('14400F'), board: part('B760'), case: part('320R') }

test('import has unique product codes, valid descriptions, pictures and data for each slot', () => {
  assert.equal(new Set(parts.map(p => p.sku)).size, parts.length)
  assert.equal(new Set(parts.map(p => p.slug)).size, parts.length)
  assert.doesNotMatch(JSON.stringify(parts), /undefined|NaN|\[object Object\]/)
  for (const {key, category} of slots) {
    const choices = parts.filter(p => p.category === category)
    assert.ok(choices.length >= 2, key)
    for (const p of choices) {
      assert.ok(p.images.length && p.price > 0)
      assert.deepEqual(inspectBuild({ [key]: p }).conflicts, [])
    }
  }
})

test('AM4, AM5 and LGA 1700 examples all pass and totals are calculated in cents', () => {
  for (const build of [base, am5, intel]) assert.ok(inspectBuild(build).ready)
  const { total, recommended, watts } = inspectBuild(base)
  assert.equal(total, 1187)
  assert.equal(watts, 278)
  assert.equal(recommended, 500)
  assert.equal(inspectBuild({ ...base, cpu: { ...base.cpu, price: 99.95 } }).total, 1147.95)
  assert.equal(inspectBuild({}).ready, false)
})

test('an integrated GPU is optional only for a CPU with graphics', () => {
  assert.ok(inspectBuild({ ...am5, gpu: undefined }).ready)
  for (const build of [base, intel]) {
    assert.deepEqual(inspectBuild({ ...build, gpu: undefined }).missing, ['gpu'])
  }
})

test('rejects mixed sockets, wrong RAM, an ATX board in a small case and missing data', () => {
  for (const build of [
    { ...base, cpu: am5.cpu }, { ...am5, ram: base.ram }, { ...intel, case: base.case },
    { ...base, ssd: { ...base.ssd, product_specs: [] } }, { ...base, gpu: { ...base.gpu, stock: 0 } },
  ]) assert.equal(inspectBuild(build).ready, false)
})

test('physical clearances, drive format and cooler sockets must fit', () => {
  for (const [slot, field, invalid] of [
    ['gpu', 'Дължина', '450 мм'], ['cooler', 'Височина', '180 мм'], ['psu', 'Дължина', '201 мм'],
    ['ssd', 'Формат', 'SATA'], ['cooler', 'Сокети', 'AM5'], ['ram', 'Модули', '8'],
  ]) {
    const build = structuredClone(base)
    build[slot].product_specs.find(s => s.name === field).value = invalid
    assert.equal(inspectBuild(build).ready, false, field)
  }
})

test('a powerful enough PSU can still lack the correct GPU cable', () => {
  const build = { ...base, gpu: part('5060 Ti') }
  assert.equal(inspectBuild(build).recommended, 600)
  const result = inspectBuild({ ...build, psu: part('BC-650') })
  assert.equal(result.conflicts.length, 1)
  assert.match(result.conflicts[0].message, /16-pin/)
  assert.ok(inspectBuild({ ...build, psu: part('PL750D') }).ready)
})

test('bundle respects existing quantities and never partially changes the cart', () => {
  const cart = { 999: 2, [base.cpu.id]: 1 }
  const selected = Object.values(base)
  const merged = mergeBundle(cart, selected)
  assert.equal(merged[999], 2)
  assert.equal(merged[base.cpu.id], 2)
  assert.equal(Object.keys(merged).length, 9)
  assert.equal(mergeBundle(cart, [...selected, { id: 999, stock: 2 }]), null)
  assert.equal(mergeBundle({ 999: 99 }, [{ id: 999, stock: 100 }]), null)
  assert.deepEqual(cart, { 999: 2, [base.cpu.id]: 1 })
})
