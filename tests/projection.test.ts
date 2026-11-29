import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assumptions, project, wireBShare } from '../src/projection.ts'

test('compensa apenas excedentes e preserva as cobranças fixas', () => {
  const result = project({
    bill: 52_500, consumption: 500, tariff: 1, fixedCharge: 25,
    minimumKwh: 50, directUse: .4, wireBTariff: .25,
  })
  const generated = 500 * assumptions.sizingShare
  const direct = generated * .4
  const credit = (generated - direct) * (1 - .25 * wireBShare(assumptions.calendarYear))
  assert.equal(result.remaining, 2_500 + Math.round((500 - direct - credit) * 100))
  assert.equal(result.imported, 500 - direct)
  assert.equal(result.annual, result.monthly * 12)
})

test('custo de disponibilidade limita a redução prevista da conta', () => {
  const result = project({ bill: 12_500, consumption: 100, tariff: 1, fixedCharge: 25, minimumKwh: 100 })
  assert.equal(result.remaining, 12_500)
  assert.equal(result.monthly, 0)
  assert.equal(result.payback, null)
  assert.ok(result.points[25].net < 0)
})

test('retorno interpola o cruzamento e a economia líquida inclui instalação e manutenção', () => {
  const result = project({ bill: 60_000, consumption: 575, install: 1_500_000 })
  assert.notEqual(result.payback, null)
  const crossing = result.payback!
  const before = result.points[Math.floor(crossing)]
  const after = result.points[Math.ceil(crossing)]
  assert.ok(before.net <= 0 && after.net >= 0)
  const end = result.points[25]
  assert.equal(end.net, end.grid - end.solar)
  assert.ok(end.solar >= result.installation + 25 * result.maintenance)
})

test('Fio B na transição e hipótese para os anos seguintes', () => {
  assert.equal(wireBShare(2026), .60)
  assert.equal(wireBShare(2027), .75)
  assert.ok(Math.abs(wireBShare(2028) - .90) < Number.EPSILON)
  assert.equal(wireBShare(2029), 1)
})
