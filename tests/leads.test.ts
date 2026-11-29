import { test } from 'node:test'
import assert from 'node:assert/strict'
import { billCents, estimate, httpsUrl, leadText, validateLead, validateSimulation, whatsappUrl } from '../src/leads.ts'

const sample = {
  name: 'Ana Lima', phone: '(85) 98888-0101', email: 'ana@example.test',
  city: 'Fortaleza', type: 'Residencial', message: 'Quero avaliar o telhado da minha casa.',
}

test('interpreta valores em reais e rejeita entradas inválidas', () => {
  assert.equal(billCents('R$ 1.250,75'), 125075)
  assert.equal(billCents('350,50'), 35050)
  assert.equal(billCents('350.50'), 35050)
  assert.equal(billCents('0'), null)
  assert.equal(billCents('1e2'), null)
  assert.equal(billCents('1.00000'), null)
})

test('calcula os cenários em centavos e anualiza o valor informado', () => {
  assert.deepEqual(estimate(50000,60), { monthly:30000, annual:360000, remaining:20000 })
  assert.deepEqual(estimate(50000,0), { monthly:0, annual:0, remaining:50000 })
  assert.deepEqual(estimate(35050,21), { monthly:7361, annual:88332, remaining:27689 })
})

test('as duas fichas validam telefone, cidade, tipo e campos próprios', () => {
  assert.deepEqual(validateLead(sample), {})
  assert.deepEqual(validateSimulation({ ...sample, bill:'450' }), {})
  assert.ok(validateLead({ ...sample, type:'fora da lista' }).type)
  assert.deepEqual(validateLead({ ...sample, email:' ' }), {})
  assert.ok(validateLead({ ...sample, email:'nome', phone:'999' }).email)
  assert.ok(validateSimulation({ ...sample, bill:'' }).bill)
})

test('codifica a mensagem do WhatsApp e exige um destino HTTPS para a API', () => {
  const message = leadText(sample)
  const url = new URL(whatsappUrl('+55 85 98888-0101',message)!)
  assert.equal(url.href.split('?')[0], 'https://wa.me/5585988880101')
  assert.equal(url.searchParams.get('text'),message)
  assert.match(message,/✉️ E-mail: ana@example\.test/)
  assert.doesNotMatch(leadText({ ...sample, email:'' }), /✉️ E-mail:/)
  assert.match(message,/📍 Cidade: Fortaleza/)
  assert.match(message,/🔋 Tipo de projeto: /)
  assert.match(message,/💬 Sobre meu projeto\n/)
  assert.equal(whatsappUrl(''),null)
  assert.equal(httpsUrl('javascript:alert(1)'),undefined)
  assert.equal(httpsUrl('https://provider.example.test/orcamento'),'https://provider.example.test/orcamento')
})
