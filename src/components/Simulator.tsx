import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Calculator, Coins, FileText, MessageCircle, Zap } from 'lucide-react'
import { company, propertyTypes } from '../data.ts'
import { billCents, currency, whatsappUrl, type Lead } from '../leads.ts'
import { assumptions, horizons, project, type Projection } from '../projection.ts'
import { useVisible } from './motion.ts'

const states = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ')
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })
const format = (value: number) => number.format(value)
const financial = (value: number) => currency(Math.round(value))
const whatsappNumber = import.meta.env.VITE_WHATSAPP

function Amount({ value }: { value: number }) {
  const [display, setDisplay] = useState(value)
  const previous = useRef(value)
  const [ref, visible] = useVisible<HTMLSpanElement>()
  useEffect(() => {
    if (!visible || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      previous.current = value
      setDisplay(value)
      return
    }
    const initial = previous.current
    if (initial === value) return
    const start = performance.now()
    let frame = 0
    const tick = (time: number) => {
      const progress = Math.min(1, (time - start) / 440)
      const next = initial + (value - initial) * (1 - (1 - progress) ** 3)
      previous.current = next
      setDisplay(next)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, visible])
  const animate = visible && !matchMedia('(prefers-reduced-motion: reduce)').matches
  return <span ref={ref}><span aria-hidden="true">{financial(animate ? display : value)}</span><span className="sr-only">{financial(value)}</span></span>
}

function ProjectionChart({ result }: { result: Projection }) {
  const [years, setYears] = useState<(typeof horizons)[number]>(25)
  const [chart, visible] = useVisible<HTMLDivElement>()
  const points = result.points.slice(0, years + 1)
  const maximum = Math.max(1, ...points.map(({ grid, solar }) => Math.max(grid, solar)))
  const x = (year: number) => 110 + 574 * year / years
  const y = (value: number) => 230 - value / maximum * 202
  const line = (key: 'grid' | 'solar') => points.map((point, i) => (i ? 'L' : 'M') + x(point.year) + ' ' + y(point[key])).join(' ')
  const payback = result.payback !== null && result.payback <= years ? result.payback : null
  const fill = points.slice(1).map((after,i) => {
    const before = points[i]
    if (before.net <= 0 && after.net <= 0) return ''
    const crossing = before.net * after.net < 0 ? i - before.net / (after.net - before.net) : null
    const start = before.net < 0 && crossing !== null ? crossing : i
    const end = after.net < 0 && crossing !== null ? crossing : i+1
    const toGrid = (year: number) => y(year * points[1].grid)
    const toSolar = (year: number) => y(before.solar + (year-i) * (after.solar-before.solar))
    return 'M'+x(start)+' '+toGrid(start)+' L'+x(end)+' '+toGrid(end)+' L'+x(end)+' '+toSolar(end)+' L'+x(start)+' '+toSolar(start)+' Z'
  }).join(' ')
  const end = points[years]
  return <div ref={chart} className={'projection' + (visible ? ' is-visible' : '')}>
    <div className="projection-head"><div><h3>Evolução dos gastos</h3><p>Conta acumulada, instalação e manutenção</p></div>
      <div className="choices" role="group" aria-label="Horizonte da projeção">{horizons.map(year => <button type="button" key={year} aria-pressed={years === year} onClick={() => setYears(year)}>{year} anos</button>)}</div>
    </div>
    <svg key={years} className="projection-graph" viewBox="0 0 704 265" role="img" aria-label={'Em ' + years + ' anos, gasto sem solar de ' + currency(end.grid) + ' e com solar de ' + currency(end.solar)}>
      {[0,.25,.5,.75,1].map(level => <g key={level}><path d={'M110 ' + y(level * maximum) + ' H684'} /><text x="0" y={y(level * maximum) + 4}>{'R$ ' + compact.format(level * maximum / 100)}</text></g>)}
      {fill && <path className="saving-area" d={fill} />}
      <path className="projection-line grid-line" pathLength="1" d={line('grid')} />
      <path className="projection-line solar-line" pathLength="1" d={line('solar')} />
      {payback !== null && <circle cx={x(payback)} cy={y(payback * points[1].grid)} r="5" />}
      {[0, Math.round(years / 2), years].map(year => <text key={year} x={x(year)} y="254" textAnchor={year === years ? 'end' : year ? 'middle' : 'start'}>{year} anos</text>)}
    </svg>
    <div className="graph-legend"><span>Sem solar <strong>{currency(end.grid)}</strong></span><span>Com solar <strong>{currency(end.solar)}</strong></span>{payback !== null && <span>Retorno <strong>{format(payback)} anos</strong></span>}</div>
  </div>
}

function BillComparison({ bill, result }: { bill: number; result: Projection }) {
  return <div className="bill-comparison">
    <div className="bill-slip"><FileText aria-hidden="true" size={21} /><span>Conta atual</span><strong><Amount value={bill} /></strong><i /></div>
    <span className="bill-flow" aria-hidden="true"><Zap size={20} /></span>
    <div className="bill-slip solar-slip"><FileText aria-hidden="true" size={21} /><span>Conta estimada</span><strong><Amount value={result.remaining} /></strong><i /></div>
    <div className="saving-meter" style={{ '--saved': (result.monthly / bill * 100) + '%' } as CSSProperties}><Coins size={25} aria-hidden="true" /><div><span>Economia mensal estimada</span><strong><Amount value={result.monthly} /></strong><i /></div></div>
  </div>
}

type PremiseField = { key: 'tariff' | 'fixedCharge' | 'yieldPerKw' | 'directUse' | 'wireBTariff'; label: string; value: number; max: number; step: number }
const fields: PremiseField[] = [
  { key: 'tariff', label: 'Tarifa variável (R$/kWh)', value: assumptions.tariff, max: 20, step: .01 },
  { key: 'fixedCharge', label: 'Cobranças fixas (R$/mês)', value: assumptions.fixedCharge, max: 10000, step: .01 },
  { key: 'yieldPerKw', label: 'Produtividade (kWh/kWp/mês)', value: assumptions.yieldPerKw, max: 300, step: 1 },
  { key: 'directUse', label: 'Autoconsumo (%)', value: assumptions.directUse * 100, max: 100, step: 1 },
  { key: 'wireBTariff', label: 'Componente Fio B (R$/kWh)', value: assumptions.wireBTariff, max: 10, step: .01 },
]

export function Simulator({ onQuote, onProjection }: { onQuote: (values: Partial<Lead>) => void; onProjection: (value: Projection | null) => void }) {
  const [bill, setBill] = useState('')
  const [consumption, setConsumption] = useState('')
  const [install, setInstall] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [distributor, setDistributor] = useState('')
  const [type, setType] = useState('')
  const [phase, setPhase] = useState(assumptions.minimumKwh)
  const [premises, setPremises] = useState<Partial<Record<PremiseField['key'], number>>>({})
  const cents = billCents(bill)
  const installation = install.trim() ? billCents(install) : undefined
  const result = useMemo(() => cents === null || installation === null ? null : project({
    ...premises, bill: cents, consumption: Number(consumption) || undefined,
    install: installation, minimumKwh: phase, directUse: premises.directUse === undefined ? undefined : premises.directUse / 100,
  }), [cents, consumption, installation, phase, premises])
  useEffect(() => onProjection(result), [onProjection, result])
  const message = result && cents !== null ? [
    '☀️ Olá! Quero avaliar meu cenário de energia solar com a equipe da ' + company.name + '.',
    '',
    '📋 Dados do imóvel e consumo',
    '💡 Conta atual: ' + currency(cents),
    '⚡️ Consumo mensal: ' + format(result.consumption) + ' kWh' + (consumption ? '' : ' (inferido)'),
    '📍 Local: ' + ([city.trim(), state].filter(Boolean).join(' / ') || 'a informar'),
    '🔌 Distribuidora: ' + (distributor.trim() || 'a informar'),
    '🏠 Imóvel: ' + (type || 'a informar'),
    '🔋 Instalação: ' + currency(result.installation) + (installation ? ' (informada)' : ' (estimada)'),
    '',
    '☀️ Resultado da simulação',
    '💡 Conta estimada: ' + currency(result.remaining),
    '💰 Economia estimada: ' + currency(result.monthly) + '/mês | ' + currency(result.annual) + '/ano inicial',
    '📈 Economia líquida: ' + horizons.map(year => year + ' anos ' + currency(result.points[year].net)).join(' | '),
    '⏱️ Retorno: ' + (result.payback === null ? 'fora do horizonte de 25 anos' : format(result.payback) + ' anos'),
  ].join('\n') : ''
  const whatsapp = message ? whatsappUrl(whatsappNumber, message) : null
  const apply = () => onQuote({ city: [city.trim(), state].filter(Boolean).join(' / '), ...(type ? { type } : {}), message })

  return <section className="section simulator" id="simulacao" aria-labelledby="sim-title">
    <div className="wrap">
      <div className="section-heading" data-reveal><div><p className="kicker"><span /> Simulador de economia</p><h2 id="sim-title">Quanto custa <em>continuar sem solar?</em></h2></div><p>Informe sua conta de luz e compare os gastos ao longo do tempo. A simulação é gratuita e dispensa cadastro.</p></div>
      <div className="simulator-grid">
        <form className="sim-form solar-form" aria-label="Simular economia" onSubmit={event => event.preventDefault()}>
          <h3><Calculator size={21} aria-hidden="true" /> Seu consumo</h3>
          <label htmlFor="sim-bill">Valor médio da conta de energia (R$)</label>
          <input id="sim-bill" inputMode="decimal" placeholder="Ex.: 450,00" maxLength={22} value={bill} aria-invalid={Boolean(bill && cents === null)} onChange={event => setBill(event.target.value)} />
          <input aria-label="Ajustar valor médio da conta" type="range" min=".01" max={Math.max(3000, (cents ?? 0) / 100)} step="any" value={(cents ?? 50_000) / 100} aria-valuetext={currency(cents ?? 50_000)} onChange={event => setBill(event.currentTarget.valueAsNumber.toFixed(2).replace('.', ','))} />
          <div className="form-grid">
            <label>Consumo (kWh/mês)<input type="number" min="1" max="1000000" step="any" placeholder="Opcional" value={consumption} onChange={event => setConsumption(event.target.validity.valid ? event.target.value : '')} /></label>
            <label>Instalação (R$)<input placeholder="Se souber" inputMode="decimal" maxLength={22} value={install} aria-invalid={installation === null} onChange={event => setInstall(event.target.value)} /></label>
            <label>Cidade<input autoComplete="address-level2" maxLength={100} value={city} onChange={event => setCity(event.target.value)} /></label>
            <label>Estado<select autoComplete="address-level1" value={state} onChange={event => setState(event.target.value)}><option value="">Selecione</option>{states.map(uf => <option key={uf}>{uf}</option>)}</select></label>
            <label>Distribuidora<input maxLength={100} value={distributor} onChange={event => setDistributor(event.target.value)} /></label>
            <label>Tipo de imóvel<select value={type} onChange={event => setType(event.target.value)}><option value="">Selecione</option>{propertyTypes.map(item => <option key={item}>{item}</option>)}</select></label>
          </div>
          <details className="premises"><summary>Ajustar premissas da projeção</summary>
            <div className="form-grid">{fields.map(field => <label key={field.key}>{field.label}
              <input type="number" min={field.key === 'yieldPerKw' || field.key === 'tariff' ? field.step : 0} max={field.max} step={field.step} placeholder={String(field.value)} defaultValue="" onChange={event => {
                const value = event.currentTarget.valueAsNumber
                const valid = event.currentTarget.validity.valid
                setPremises(current => ({ ...current, [field.key]: Number.isFinite(value) && valid ? value : undefined }))
              }} />
            </label>)}
              <label>Disponibilidade da rede<select value={phase} onChange={event => setPhase(Number(event.target.value))}><option value="30">Monofásica · 30 kWh</option><option value="50">Bifásica · 50 kWh</option><option value="100">Trifásica · 100 kWh</option></select></label>
            </div>
            <p>Use a tarifa, o Fio B e as cobranças da sua fatura. Sem tarifa informada, usamos o consumo e o valor variável da conta ou R$ 1,00/kWh como referência.</p>
          </details>
        </form>
        <div className="sim-output solar-output">
          <h3>Seu cenário solar</h3>
          {result && cents !== null ? <>
            <BillComparison bill={cents} result={result} />
            <dl className="financial-totals">
              <div><dt>Economia no primeiro ano</dt><dd>{currency(result.annual)}</dd></div>
              <div><dt>Retorno estimado</dt><dd>{result.payback === null ? 'Sem retorno em 25 anos' : format(result.payback) + ' anos'}</dd></div>
              {[5, 10, 25].map(year => <div key={year}><dt>Economia acumulada em {year} anos</dt><dd>{currency(result.points[year].grid - result.points[year].solar + result.installation + result.maintenance * year)}</dd></div>)}
              <div><dt>Economia líquida em 25 anos</dt><dd className={result.points[25].net >= 0 ? 'positive' : ''}>{currency(result.points[25].net)}</dd></div>
            </dl>
            {whatsapp ? <a className="button button-sun" href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} aria-hidden="true" /> Quero economizar esse valor</a> :
              <a className="button button-sun" href="#contato" onClick={apply}><Zap size={19} aria-hidden="true" /> Quero economizar esse valor</a>}
            {whatsapp && <a className="simulation-transfer" href="#contato" onClick={apply}>Usar dados no formulário de orçamento</a>}
          </> : <div className="empty-simulation"><Calculator size={34} aria-hidden="true" /><p>{bill || install ? 'Revise os valores da conta e da instalação para calcular a projeção.' : 'Digite o valor da conta ou mova o controle para calcular a estimativa.'}</p></div>}
        </div>
      </div>
      {result && <ProjectionChart result={result} />}
      <details className="projection-notes" open><summary>Como calculamos esta estimativa preliminar</summary>
        <p>O sistema é dimensionado para produzir inicialmente {assumptions.sizingShare * 100}% do consumo informado ou inferido. {result && <>Neste cenário, a potência é de {format(result.capacity)} kWp e a geração média inicial é de {format(result.generated)} kWh/mês. </>}Usamos R$ {format(assumptions.installedPricePerKw)}/kWp quando o custo de instalação é desconhecido, manutenção de {assumptions.annualMaintenance * 100}% do investimento por ano e perda de geração de {format(assumptions.annualDegradation * 100)}% ao ano.</p>
        <p>O cenário preliminar de baixa tensão considera autoconsumo imediato, compensação dos excedentes, custo de disponibilidade e cobranças fixas. No exemplo de transição do art. 27 da Lei 14.300/2022, incidimos 60%, 75% e 90% do Fio B sobre a energia compensada em 2026, 2027 e 2028. De 2029 em diante, 100% do Fio B é uma hipótese de projeção. <a href="https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14300.htm" target="_blank" rel="noopener noreferrer">Consultar Lei 14.300/2022</a></p>
        <p>Cidade e distribuidora seguem no orçamento para validação local. A projeção usa valores constantes, sem inflação, reajustes, financiamento ou substituição de equipamentos. Tarifas, impostos, enquadramento, sombreamento e sazonalidade devem ser validados no projeto. Unidades em alta tensão precisam de análise específica de demanda e tarifas por horário.</p>
      </details>
    </div>
  </section>
}
