import { company, leadTypes, propertyTypes } from './data.ts'

export type Lead = { name: string; phone: string; email: string; city: string; type: string; message: string }
export type Simulation = { name: string; phone: string; city: string; type: string; bill: string }
type Issues<T> = Partial<Record<keyof T, string>>

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const currency = (cents: number) => brl.format(cents / 100)
export const defaultShare = 60
export const shareMax = 95

export function validPhone(phone: string) {
  return /^\+?[\d().\s-]+$/.test(phone) && /^[1-9]\d{9,14}$/.test(phone.replace(/\D/g, ''))
}

export function billCents(raw: string) {
  const text = raw.trim().replace(/^R\$\s*/i, '')
  if (!/^(?:\d+(?:[.,]\d{1,2})?|\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?)$/.test(text)) return null
  const normalized = text.includes(',') ? text.replace(/\./g, '').replace(',', '.') :
    /\.\d{3}$/.test(text) ? text.replace(/\./g, '') : text
  const cents = Math.round(Number(normalized) * 100)
  return Number.isFinite(cents) && cents > 0 && cents <= 100_000_000 ? cents : null
}

export function estimate(cents: number, share: number) {
  const monthly = Math.round(cents * share / 100)
  return { monthly, annual: monthly * 12, remaining: cents - monthly }
}

function common(values: { name: string; phone: string; city: string }) {
  const errors: Issues<typeof values> = {}
  if (values.name.trim().length < 2) errors.name = 'Informe seu nome.'
  if (!validPhone(values.phone.trim())) errors.phone = 'Informe um número com DDD.'
  if (values.city.trim().length < 2) errors.city = 'Informe sua cidade.'
  return errors
}

export function validateSimulation(values: Simulation) {
  const errors: Issues<Simulation> = common(values)
  if (!(propertyTypes as readonly string[]).includes(values.type)) errors.type = 'Selecione o tipo de imóvel.'
  if (billCents(values.bill) === null) errors.bill = 'Informe o valor da sua conta, por exemplo 350,50.'
  return errors
}

export function validateLead(values: Lead) {
  const errors: Issues<Lead> = common(values)
  const email = values.email.trim()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Informe um e-mail válido.'
  if (!(leadTypes as readonly string[]).includes(values.type)) errors.type = 'Selecione um tipo de projeto.'
  if (values.message.trim().length < 8) errors.message = 'Conte um pouco mais sobre seu projeto.'
  return errors
}

export function leadText(values: Lead) {
  const line = (value: string) => value.trim().replace(/\s+/g, ' ')
  return [
    '☀️ Olá, equipe da ' + company.name + '! Gostaria de solicitar um orçamento de energia solar.',
    '',
    '📋 Dados para orçamento',
    '👤 Nome: ' + line(values.name),
    '📱 WhatsApp: ' + line(values.phone),
    ...(values.email.trim() ? ['✉️ E-mail: ' + line(values.email)] : []),
    '📍 Cidade: ' + line(values.city),
    '🔋 Tipo de projeto: ' + values.type,
    '',
    '💬 Sobre meu projeto',
    values.message.trim(),
  ].join('\n')
}

export function whatsappUrl(raw: string | undefined, message?: string) {
  const phone = raw?.replace(/[+\s().-]/g, '') ?? ''
  if (!/^[1-9]\d{9,14}$/.test(phone)) return null
  return 'https://wa.me/' + phone + (message ? '?text=' + encodeURIComponent(message) : '')
}

export function httpsUrl(raw: string | undefined) {
  try {
    const url = new URL(raw ?? '')
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined
  } catch {
    return undefined
  }
}
