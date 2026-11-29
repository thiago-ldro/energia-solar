import { useMemo, useState, type CSSProperties } from 'react'
import { Battery, Building2, Factory, House, Leaf, Moon, Sprout, Sun, Zap } from 'lucide-react'
import { currency } from '../leads.ts'
import { assumptions, type Projection } from '../projection.ts'
import { Globe } from './Globe.tsx'
import { clamp01, useScrollScene } from './motion.ts'
import { city, devices, house, system } from './solarScenes.ts'
import { SolarStage } from './SolarStage.tsx'

const energy = new Intl.NumberFormat('pt-BR',{ maximumFractionDigits: 1 })
const percent = (value: number) => Math.round(value*100)

function Rotation({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return <label className="rotation">Ângulo da maquete<input type="range" min="-.28" max=".28" step=".02" value={value} onChange={event => onChange(Number(event.target.value))} /></label>
}

export function SmartHouse() {
  const { ref, visible, progress } = useScrollScene<HTMLElement>()
  const [rotation,setRotation] = useState(0)
  const [manual,setManual] = useState<number | null>(null)
  const power = manual ?? clamp01(progress * 1.22)
  const stage = useMemo(() => house('cutaway',power),[power])
  return <section ref={ref} className="section experience smart-house" id="residencia" aria-labelledby="house-title">
    <div className="wrap experience-grid">
      <div className="experience-copy" data-reveal>
        <p className="kicker"><span /> Residência inteligente</p>
        <h2 id="house-title">Da placa à <em>tomada.</em></h2>
        <p>O inversor converte a energia dos módulos para uso no imóvel. A eletricidade percorre o circuito e chega aos equipamentos.</p>
        <ol className="device-sequence">{devices.map((label,i) => <li className={power > (i+1)/8 ? 'powered' : ''} key={label}><i aria-hidden="true"/>{label}<span className="sr-only">{power > (i+1)/8 ? ' energizado' : ' desligado'}</span></li>)}</ol>
      </div>
      <div className="scene-console">
        <SolarStage stage={stage} label="Maquete de uma casa com vista do interior, módulos no telhado e cabos até o inversor e os equipamentos" visible={visible} rotation={rotation}/>
        <div className="scene-controls">
          <label htmlFor="house-power">Energia no circuito <output>{percent(power)}%</output><input id="house-power" type="range" min="0" max="1" step=".01" value={power} onChange={event => setManual(Number(event.target.value))} /></label>
          <Rotation value={rotation} onChange={setRotation}/>
          {manual !== null && <button type="button" onClick={() => setManual(null)}>Acompanhar rolagem</button>}
        </div>
      </div>
    </div>
  </section>
}

function Meter({ result, generation, storage, time }: { result: Projection | null; generation: number; storage: boolean; time: number }) {
  const consumption = result?.consumption ?? 0
  const ratio = consumption > 0 && result ? 1 - result.imported / consumption : 0
  const gridRatio = storage ? 0 : 1 - clamp01(ratio * generation)
  return <div className="digital-meter">
    <div className="meter-heading"><Zap size={17} aria-hidden="true" /> Medidor de energia</div>
    <div className="meter-screen"><small>Parcela estimada atendida pela rede</small><strong>{result && consumption > 0 ? percent(gridRatio)+'%' : '—'}</strong>
      <svg viewBox="0 0 290 45" preserveAspectRatio="none" role="img" aria-label="Curva ilustrativa de geração ao longo do dia">
        <path d="M0 39H290M0 24H290M0 9H290" className="meter-grid" />
        <path d="M0 39H20Q48 39 68 23Q96 0 122 8Q154 16 171 31Q181 39 200 39H290" className="meter-curve" />
        <circle cx={20+time*260} cy={39-generation*29} r="3.5" />
      </svg>
      <div className="meter-track"><i style={{ width: result ? percent(gridRatio)+'%' : '0%' }} /></div>
    </div>
    {result ? <dl><div><dt>Consumo mensal de referência</dt><dd>{energy.format(consumption)} kWh</dd></div><div><dt>Geração mensal estimada</dt><dd>{energy.format(result.generated)} kWh</dd></div><div><dt>Importação mensal antes dos créditos</dt><dd>{energy.format(result.imported)} kWh</dd></div></dl> : <p><a href="#simulacao">Preencha o simulador</a> para ver a estimativa do seu imóvel.</p>}
  </div>
}

export function SolarCycle({ result }: { result: Projection | null }) {
  const { ref, visible, progress } = useScrollScene<HTMLElement>()
  const [manual,setManual] = useState<number | null>(null)
  const [battery,setBattery] = useState(false)
  const time = manual ?? progress
  const generation = time < .74 ? Math.max(0,Math.sin(Math.PI*time/.74)) : 0
  const nighttime = time >= .74
  const horizon = Math.min(1, Math.max(0, (time-.51)/.35))
  const blueSky = Math.round(generation*100)
  const daySky = 'color-mix(in srgb, #285c77 '+blueSky+'%, #623746)'
  const sky = 'color-mix(in srgb, #08162f '+Math.round(horizon*100)+'%, '+daySky+')'
  const stage = useMemo(() => house('closed',generation,{ battery, nighttime }),[battery,generation,nighttime])
  const status = nighttime ? (battery ? 'Bateria com carga disponível' : 'Rede elétrica') : generation < .12 ? 'Rede elétrica e geração baixa' : 'Geração solar e rede elétrica'
  return <section ref={ref} className="section experience solar-cycle" id="ciclo-solar" aria-labelledby="cycle-title">
    <div className="wrap">
      <div className="section-heading" data-reveal><div><p className="kicker"><span /> Ciclo solar</p><h2 id="cycle-title" tabIndex={-1}>Quando muda a luz, <em>muda a fonte.</em></h2></div><p>De dia, a geração acompanha o sol. À noite, o imóvel recorre à rede ou a uma bateria, se instalada e com carga.</p></div>
      <div className="cycle-grid">
        <div className="scene-console">
          <SolarStage stage={stage} label="Residência solar em um ciclo de amanhecer, tarde, pôr do sol e noite" visible={visible} progress={time} color={sky} />
          <div className="cycle-readout">{nighttime ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />} <span>{status}</span> <strong>{percent(generation)}% da geração de pico</strong></div>
          <div className="scene-controls">
            <label>Horário ilustrativo<input type="range" min="0" max="1" step=".01" value={time} onChange={event => setManual(Number(event.target.value))} /></label>
            <label className="toggle-battery"><input type="checkbox" checked={battery} onChange={event => setBattery(event.target.checked)} /><Battery size={19} aria-hidden="true" /> Com bateria</label>
            {manual !== null && <button type="button" onClick={() => setManual(null)}>Acompanhar rolagem</button>}
          </div>
        </div>
        <Meter result={result} generation={generation} storage={battery && nighttime} time={time} />
      </div>
      <div className="sr-only">
        <p>Quando tudo apaga, sua energia pode continuar.</p>
        <p>Com um sistema solar equipado com armazenamento e backup, você pode manter equipamentos essenciais funcionando mesmo durante uma interrupção no fornecimento de energia.</p>
        <p>Mais do que economia. Energia para quando você precisa.</p>
      </div>
    </div>
  </section>
}

const parts = [
  { label:'Painéis solares', description:'Transformam a radiação solar em eletricidade de corrente contínua.' },
  { label:'Estruturas de fixação', description:'Sustentam os painéis na cobertura ou no solo e mantêm a inclinação de projeto.' },
  { label:'Cabos', description:'Conduzem a eletricidade entre os módulos, o inversor, as proteções e o quadro do imóvel.' },
  { label:'Inversor', description:'Converte a corrente contínua em corrente alternada para uso no imóvel.' },
  { label:'Dispositivos de proteção', description:'Protegem o circuito e permitem seccionar o sistema para inspeções e manutenção.' },
  { label:'Medidor de energia', description:'Registra a energia importada da rede e, em instalações conectadas, o excedente exportado.' },
  { label:'Baterias opcionais', description:'Armazenam energia quando o projeto inclui equipamentos compatíveis e capacidade adequada.' },
] as const

export function PhotovoltaicSystem() {
  const { ref, visible, progress } = useScrollScene<HTMLElement>()
  const [active,setActive] = useState(0)
  const [manual,setManual] = useState<number | null>(null)
  const position = manual ?? progress
  const stage = useMemo(() => system(position,active),[position,active])
  return <section ref={ref} className="section experience system-section" id="sistema" aria-labelledby="system-title">
    <div className="wrap experience-grid">
      <div className="experience-copy" data-reveal>
        <p className="kicker"><span /> Vista explodida</p><h2 id="system-title">Por dentro do <em>sistema.</em></h2>
        <p>Selecione os componentes para entender como cada peça participa da geração solar.</p>
        <div className="choices part-choices" role="group" aria-label="Componentes do sistema">{parts.map(({label},i) => <button type="button" key={label} aria-pressed={active===i} onClick={() => setActive(i)}>{label}</button>)}</div>
        <div className="scene-description" aria-live="polite"><h3>{parts[active].label}</h3><p>{parts[active].description}</p></div>
      </div>
      <div className="scene-console">
        <SolarStage stage={stage} label="Painéis, fixações, cabos, inversor, proteções, medidor e bateria em vista explodida" visible={visible} zoom={82} spots={parts} active={active} onSelect={setActive} />
        <div className="scene-controls">
          <label htmlFor="system-assembly">Montagem do sistema <output>{percent(position)}%</output><input id="system-assembly" type="range" min="0" max="1" step=".01" value={position} onChange={event => setManual(Number(event.target.value))} /></label>
          {manual !== null && <button type="button" onClick={() => setManual(null)}>Acompanhar rolagem</button>}
        </div>
      </div>
    </div>
  </section>
}

const steps = [
  ['Análise do imóvel','Verificamos a área, a orientação, o sombreamento e as condições da cobertura.'],
  ['Dimensionamento','O consumo e a geração esperada orientam a potência do sistema.'],
  ['Desenvolvimento do projeto','O projeto define a posição dos módulos, o trajeto dos cabos e as proteções.'],
  ['Instalação das estruturas','As fixações são instaladas conforme o tipo de cobertura.'],
  ['Encaixe das placas','Os módulos são posicionados nos perfis e conectados em conjuntos.'],
  ['Cabos e inversor','A equipe conecta os módulos ao inversor e às proteções no quadro elétrico.'],
  ['Ativação do sistema','Após testes e procedimentos da distribuidora, o sistema começa a gerar.'],
] as const

export function Installation() {
  const { ref, visible, progress } = useScrollScene<HTMLElement>()
  const [manual,setManual] = useState<number | null>(null)
  const phase = manual ?? progress
  const current = Math.min(6,Math.floor(phase*7))
  const buildProgress = manual === null ? phase : manual === 1 ? 1 : (current + .65)/7
  const stage = useMemo(() => house('installation',buildProgress),[buildProgress])
  return <section ref={ref} className="section experience installation" id="instalacao" aria-labelledby="install-title">
    <div className="wrap experience-grid">
      <div className="experience-copy" data-reveal>
        <p className="kicker"><span /> Instalação fotovoltaica</p><h2 id="install-title">Do projeto à <em>ativação.</em></h2>
        <div className="install-steps" role="group" aria-label="Etapas da instalação">
          {steps.map(([label],i) => <button type="button" key={label} aria-pressed={current===i} onClick={() => setManual(i===6 ? 1 : i/7+.015)}><span>{i+1}</span>{label}</button>)}
        </div>
      </div>
      <div className="scene-console">
        <div className={'installation-stage stage-'+current}><SolarStage stage={stage} label={'Maquete de instalação solar na etapa '+steps[current][0]} visible={visible} />
          {current < 3 && <span className="survey-outline" aria-hidden="true" />}
        </div>
        <div className="scene-controls scene-description"><h3>{steps[current][0]}</h3><p>{steps[current][1]}</p>
          {manual !== null && <button type="button" onClick={() => setManual(null)}>Acompanhar rolagem</button>}
        </div>
      </div>
    </div>
  </section>
}

const districts = [
  { label:'Residências', href:'#servico-residencial', icon:House, description:'Geração próxima ao consumo, com módulos dimensionados para o telhado e a rotina da casa.' },
  { label:'Comércios', href:'#servico-comercial', icon:Building2, description:'Coberturas comerciais podem gerar energia durante o horário de operação.' },
  { label:'Indústrias', href:'#servico-industrial', icon:Factory, description:'Projetos industriais consideram demanda, perfil de carga e condições de conexão.' },
  { label:'Propriedades rurais', href:'#servico-rural', icon:Sprout, description:'Módulos em coberturas ou no solo podem atender diferentes atividades no campo.' },
] as const

export function SolarCity() {
  const { ref, visible } = useScrollScene<HTMLElement>()
  const [active,setActive] = useState(0)
  const stage = useMemo(() => city(active),[active])
  return <section ref={ref} className="section experience solar-city" id="cidade-solar" aria-labelledby="city-title">
    <div className="wrap">
      <div className="section-heading" data-reveal><div><p className="kicker"><span /> Aplicações da energia solar</p><h2 id="city-title">Uma cidade <em>movida pelo sol.</em></h2></div><p>Explore como a geração fotovoltaica se adapta a residências, negócios e propriedades rurais.</p></div>
      <div className="scene-console city-console">
        <SolarStage stage={stage} label="Cidade isométrica com casa, prédios comerciais, indústria, veículos elétricos e geração fotovoltaica rural" visible={visible} zoom={63} spots={districts} onSelect={setActive} />
        <nav className="city-links" aria-label="Serviços por tipo de imóvel">{districts.map(({label,href,icon:Icon},i) => <a key={label} href={href} className={i===active?'active':''} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}><Icon size={21} aria-hidden="true" />{label}</a>)}</nav>
        <p className="scene-description">{districts[active].description}</p>
      </div>
    </div>
  </section>
}

export function BeforeAfter({ result }: { result: Projection | null }) {
  const [ratio,setRatio] = useState(.54)
  const { ref, visible } = useScrollScene<HTMLElement>()
  const before = useMemo(() => house('closed',0,{solar:false}),[])
  const after = useMemo(() => house('closed',1),[])
  const percentage = percent(ratio)
  const bill = result ? result.remaining + result.monthly : null
  return <section ref={ref} className="section experience comparison" id="comparacao" aria-labelledby="comparison-title">
    <div className="wrap experience-grid">
      <div className="experience-copy" data-reveal>
        <p className="kicker"><span /> Antes e depois</p><h2 id="comparison-title">O mesmo imóvel. <em>Outra conta.</em></h2>
        <p>Arraste o controle para revelar os módulos, os equipamentos e o caminho da energia solar.</p>
        {result && bill !== null ? <dl className="comparison-money">
          <div className={ratio<.5 ? "selected-bill" : undefined}><dt>Conta atual</dt><dd>{currency(bill)}</dd></div>
          <div className={ratio>=.5 ? "selected-bill" : undefined}><dt>Conta estimada com solar</dt><dd>{currency(result.remaining)}</dd></div>
          <div className="comparison-saving" style={{ '--comparison-alpha': .2 + ratio*.8 } as CSSProperties}><dt>Economia mensal estimada</dt><dd>{currency(result.monthly)}</dd><i style={{width: (ratio*result.monthly/bill*100)+'%'}} /></div>
        </dl> : <a href="#simulacao" className="button button-dark">Simular minha economia</a>}
      </div>
      <div className="scene-console">
        <div className="compare-stage" style={{ '--comparison': percentage+'%' } as CSSProperties}>
          <SolarStage stage={before} label="Residência antes da instalação solar" visible={false} />
          <div className="compare-after"><SolarStage stage={after} label="Residência após a instalação solar" visible={visible} /></div>
          <span className="compare-divider" aria-hidden="true" /><span className="compare-label">Depois</span><span className="compare-label before-label">Antes</span>
        </div>
        <div className="scene-controls"><label htmlFor="compare-reveal">Área com energia solar <output>{percentage}%</output><input id="compare-reveal" type="range" min="0" max="1" step=".01" value={ratio} onChange={event => setRatio(Number(event.target.value))}/></label></div>
      </div>
    </div>
  </section>
}

export function EnvironmentalImpact({ result }: { result: Projection | null }) {
  const { ref, visible, progress } = useScrollScene<HTMLElement>()
  const factor = assumptions.emissions
  const impact = result && factor ? result.points[1].avoided * factor.kgPerKwh : null
  return <section ref={ref} className="section experience environmental" id="impacto" aria-labelledby="impact-title">
    <div className="wrap experience-grid">
      <div className="experience-copy" data-reveal>
        <p className="kicker"><span /> Impacto ambiental</p><h2 id="impact-title">Energia solar, <em>efeito local.</em></h2>
        <p>A geração fotovoltaica produz eletricidade no imóvel sem queima de combustíveis durante a operação.</p>
        <div className="environment-reading"><Leaf size={23} aria-hidden="true" /><div>
          <h3>{result ? energy.format(result.generated * 12)+' kWh de geração no primeiro ano' : 'Geração renovável no imóvel'}</h3>
          {impact !== null && factor ? <p>{energy.format(impact)} kg de CO₂ potencialmente evitados no primeiro ano. <a href={factor.source}>Fonte do fator de emissão</a></p> : <p>A estimativa de CO₂ depende de um fator de emissão documentado para a eletricidade substituída.</p>}
        </div></div>
      </div>
      <Globe visible={visible} progress={progress} />
    </div>
  </section>
}
