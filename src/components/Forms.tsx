import { useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { BarChart3, Calculator, Clipboard, Mail, MapPin, MessageCircle, Phone, Zap } from 'lucide-react'
import { company, leadTypes, propertyTypes } from '../data.ts'
import { billCents, currency, defaultShare, estimate, httpsUrl, leadText, shareMax, validPhone, validateLead, validateSimulation, whatsappUrl, type Lead, type Simulation } from '../leads.ts'

const whatsappNumber = import.meta.env.VITE_WHATSAPP
export const directContact = whatsappUrl(whatsappNumber, 'Olá! Quero conversar sobre um projeto de energia solar.')
const endpoint = httpsUrl(import.meta.env.VITE_LEAD_ENDPOINT)

function Field({ id, label, error, children, wide }: { id: string; label: string; error?: string; children: ReactNode; wide?: boolean }) {
  return <div className={wide ? 'field field-wide' : 'field'}><label htmlFor={id}>{label}</label>{children}{error && <span className="field-error" id={id + '-error'}>{error}</span>}</div>
}

function fieldProps(prefix: string, name: string, error: string | undefined) {
  const id = prefix + '-' + name
  return { id, name, 'aria-invalid': Boolean(error), 'aria-describedby': error ? id + '-error' : undefined, required: true }
}

type Briefing = { values: Simulation; cents: number }

export function Simulator({ onQuote }: { onQuote: (values: Partial<Lead>) => void }) {
  const [errors, setErrors] = useState<ReturnType<typeof validateSimulation>>({})
  const [share, setShare] = useState(defaultShare)
  const [briefing, setBriefing] = useState<Briefing | null>(null)
  const result = briefing ? estimate(briefing.cents, share) : null

  function simulate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget)) as Simulation
    const nextErrors = validateSimulation(values)
    const first = Object.keys(nextErrors)[0]
    setErrors(nextErrors)
    if (first) {
      document.getElementById('sim-' + first)?.focus()
      return
    }
    const cents = billCents(values.bill)
    if (cents === null) return
    setBriefing({ values, cents })
    requestAnimationFrame(() => document.getElementById('sim-result')?.focus())
  }

  function apply() {
    if (!briefing || !result) return
    const { name, phone, city, type } = briefing.values
    onQuote({ name, phone, city, type, message: 'Minha conta média é de ' + currency(briefing.cents) + '. Gostaria de avaliar o potencial de economia para meu imóvel.' })
  }

  return <section className="section simulator" id="simulacao" aria-labelledby="sim-title">
    <div className="wrap">
      <div className="section-heading" data-reveal><div><p className="kicker"><span /> Simulador de economia</p><h2 id="sim-title">Descubra quanto você pode <em>economizar com energia solar.</em></h2></div><p>Use o valor da sua conta e ajuste a parcela que deseja simular. O cálculo é ilustrativo e serve de base para conversar sobre o projeto.</p></div>
      <div className="simulator-grid" data-reveal>
        <form className="sim-form" aria-label="Simular economia" onSubmit={simulate} noValidate onChange={(event) => {
          const input = event.target
          if (!(input instanceof HTMLInputElement || input instanceof HTMLSelectElement)) return
          const field = input.name as keyof Simulation
          setErrors(previous => previous[field] ? { ...previous, [field]: undefined } : previous)
          setBriefing(null)
        }}>
          <h3>Seus dados de consumo</h3>
          <div className="form-grid">
            <Field id="sim-name" label="Nome" error={errors.name}><input {...fieldProps('sim','name',errors.name)} autoComplete="name" maxLength={100} /></Field>
            <Field id="sim-phone" label="WhatsApp" error={errors.phone}><input {...fieldProps('sim','phone',errors.phone)} type="tel" autoComplete="tel" maxLength={26} /></Field>
            <Field id="sim-city" label="Cidade" error={errors.city}><input {...fieldProps('sim','city',errors.city)} autoComplete="address-level2" maxLength={100} /></Field>
            <Field id="sim-type" label="Tipo de imóvel" error={errors.type}><select {...fieldProps('sim','type',errors.type)} defaultValue=""><option value="">Selecione</option>{propertyTypes.map(item => <option key={item}>{item}</option>)}</select></Field>
            <Field id="sim-bill" label="Valor médio da conta de energia (R$)" error={errors.bill} wide><input {...fieldProps('sim','bill',errors.bill)} inputMode="decimal" placeholder="Ex.: 350,50" maxLength={22} /></Field>
          </div>
          <button type="submit" className="button button-sun"><Calculator size={19} aria-hidden="true" /> Quero minha simulação</button>
        </form>
        <div className="sim-output">
          <div className="sim-output-heading"><span><BarChart3 size={22} aria-hidden="true" /></span><h3 id="sim-result" tabIndex={-1}>Cenário de economia</h3></div>
          <div className="share-field"><label htmlFor="sim-share">Parcela da conta a simular <output htmlFor="sim-share">{share}%</output></label>
            <input id="sim-share" type="range" min="0" max={shareMax} step="1" value={share} onChange={event => setShare(Number(event.target.value))} />
          </div>
          <div className="chart" style={{ '--remaining': (100 - share) + '%' } as CSSProperties}>
            <div><span>Conta atual {briefing && <b>{currency(briefing.cents)}</b>}</span><i /></div>
            <div><span>Conta no cenário {result && <b>{currency(result.remaining)}</b>}</span><i /></div>
          </div>
          {result && <div className="sim-totals" aria-live="polite">
            <div><span>Economia mensal ilustrativa</span><strong>{currency(result.monthly)}</strong></div>
            <div><span>Em 12 meses</span><strong>{currency(result.annual)}</strong></div>
          </div>}
          <p className="sim-note">O percentual é escolhido por você. A economia real depende da tarifa, do consumo, da geração e das cobranças que permanecem na conta.</p>
          {briefing && <a href="#contato" className="button button-ghost" onClick={apply}>Usar dados no orçamento</a>}
        </div>
      </div>
    </div>
  </section>
}

export function Contact({ values, onChange }: { values: Lead; onChange: (patch: Partial<Lead>) => void }) {
  const [attempted, setAttempted] = useState(false)
  const [draft, setDraft] = useState<Lead | null>(null)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<Lead | null>(null)
  const [notice, setNotice] = useState<{ for: Lead; text: string } | null>(null)
  const [map, setMap] = useState(false)
  const errors = attempted ? validateLead(values) : {}
  const prepared = draft === values
  const message = prepared ? leadText(values) : ''
  const wa = prepared ? whatsappUrl(whatsappNumber, message) : null
  const phone = company.phone && validPhone(company.phone) ? company.phone : undefined
  const mapsUrl = httpsUrl(company.mapsUrl)
  const mapEmbed = httpsUrl(company.mapEmbedUrl)
  const instagram = httpsUrl(company.instagram)
  const linkedin = httpsUrl(company.linkedin)

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateLead(values)
    setAttempted(true)
    const first = Object.keys(nextErrors)[0]
    if (first) {
      document.getElementById('lead-' + first)?.focus()
      return
    }
    setNotice(null)
    setDraft(values)
    requestAnimationFrame(() => document.getElementById('lead-preview-title')?.focus())
  }

  async function send() {
    if (!endpoint || !prepared || sending || sent === values) return
    setSending(true)
    setNotice(null)
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values), signal: AbortSignal.timeout(12000) })
      if (!response.ok || (await response.json())?.success !== true) throw new Error('Lead not accepted')
      setSent(values)
      setNotice({ for: values, text: 'O canal de atendimento confirmou o recebimento.' })
    } catch {
      setNotice({ for: values, text: 'Não foi possível confirmar o envio. Tente novamente ou use outro canal disponível.' })
    } finally {
      setSending(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setNotice({ for: values, text: 'Mensagem copiada.' })
    } catch {
      setNotice({ for: values, text: 'Selecione o texto da prévia para copiar.' })
    }
  }

  const fields = [
    { key:'name', label:'Nome', type:'text', autoComplete:'name', maxLength:100 },
    { key:'phone', label:'Telefone / WhatsApp', type:'tel', autoComplete:'tel', maxLength:26 },
    { key:'email', label:'E-mail', type:'email', autoComplete:'email', maxLength:130 },
    { key:'city', label:'Cidade', type:'text', autoComplete:'address-level2', maxLength:100 },
  ] as const

  return <section className="section contact" id="contato" aria-labelledby="contact-title">
    <div className="wrap contact-grid">
      <div className="contact-copy" data-reveal><p className="kicker"><span /> Contato e orçamento</p><h2 id="contact-title">Vamos conversar <em>sobre seu projeto?</em></h2>
        <p>Conte onde pretende instalar o sistema e o que quer resolver. Você pode revisar a mensagem antes de escolher como enviá-la.</p>
        <div className="contact-details">
          {directContact && <a href={directContact} target="_blank" rel="noopener noreferrer"><MessageCircle size={21} aria-hidden="true" /> Atendimento por WhatsApp</a>}
          {phone && <a href={'tel:' + phone.replace(/[^\d+]/g, '')}><Phone size={21} aria-hidden="true" /> {phone}</a>}
          {company.email && <a href={'mailto:' + company.email}><Mail size={21} aria-hidden="true" /> {company.email}</a>}
          {company.address && <p><MapPin size={21} aria-hidden="true" /> {company.address}</p>}
          {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}
          {linkedin && <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
          {mapsUrl && <a href={mapsUrl} target="_blank" rel="noopener noreferrer">Abrir localização</a>}
        </div>
        {mapEmbed && (map ? <iframe src={mapEmbed} title="Localização da empresa" loading="lazy" referrerPolicy="no-referrer" /> :
          <button type="button" className="button button-dark" onClick={() => setMap(true)}>Carregar mapa</button>)}
      </div>
      <form className="contact-form" aria-label="Solicitar orçamento" onSubmit={review} noValidate>
        <fieldset disabled={sending} className="contact-fields">
          <legend className="sr-only">Dados do projeto</legend>
          <div className="form-grid">
            {fields.map(({ key,label,type,autoComplete,maxLength }) => <Field id={'lead-' + key} label={label} error={errors[key]} key={key}>
              <input {...fieldProps('lead',key,errors[key])} type={type} autoComplete={autoComplete} maxLength={maxLength} value={values[key]} onChange={event => onChange({ [key]: event.target.value })} />
            </Field>)}
            <Field id="lead-type" label="Tipo de projeto" error={errors.type} wide><select {...fieldProps('lead','type',errors.type)} value={values.type} onChange={event => onChange({ type: event.target.value })}>
              <option value="">Selecione</option>{leadTypes.map(type => <option key={type}>{type}</option>)}
            </select></Field>
            <Field id="lead-message" label="Mensagem" error={errors.message} wide><textarea {...fieldProps('lead','message',errors.message)} value={values.message} rows={4} maxLength={1600} onChange={event => onChange({ message: event.target.value })} /></Field>
          </div>
        </fieldset>
        <p className="contact-note">{!endpoint && !directContact && !company.email
          ? 'Versão demonstrativa. Revise e copie a mensagem enquanto os canais oficiais aguardam cadastro.'
          : 'Seus dados só seguem para o canal escolhido quando você confirma o envio.'}</p>
        <button type="submit" className="button button-dark" disabled={sending}><Zap size={18} aria-hidden="true" /> Revisar solicitação</button>
        {prepared && <div className="lead-preview">
          <h3 id="lead-preview-title" tabIndex={-1}>Prévia do orçamento</h3><pre>{message}</pre>
          <div className="preview-actions">
            {wa && <a className="button button-dark" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" /> Abrir WhatsApp</a>}
            {endpoint && <button type="button" className="button button-dark" disabled={sending || sent === values} onClick={send}>{sent === values ? 'Recebido' : sending ? 'Enviando…' : 'Enviar solicitação'}</button>}
            {company.email && <a className="button button-dark" href={'mailto:' + company.email + '?subject=' + encodeURIComponent('Orçamento de energia solar') + '&body=' + encodeURIComponent(message)}>Abrir e-mail</a>}
            <button type="button" className="button button-outline" onClick={copy}><Clipboard size={17} aria-hidden="true" /> Copiar mensagem</button>
          </div>
          <p role="status">{notice?.for === values ? notice.text : ''}</p>
        </div>}
      </form>
    </div>
  </section>
}
