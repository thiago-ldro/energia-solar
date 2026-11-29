import { useId, useState, type CSSProperties } from 'react'
import { ArrowDown, Calculator, ChevronRight, MessageCircle, Sun, Zap } from 'lucide-react'
import { benefits, flow } from '../data.ts'

type Wire = { id: string; path: string; tip: [number, number] }

const heroWires: Wire[] = [
  { id: 'economia', path: 'M470 332 L600 250 L657 250 L712 157 L795 157', tip: [795,157] },
  { id: 'limpa', path: 'M470 332 L600 250 L669 250 L713 298 L795 298', tip: [795,298] },
  { id: 'imovel', path: 'M470 332 L550 372 L654 372 L716 439 L795 439', tip: [795,439] },
]

const mobileWires: Wire[] = [
  { id: 'economia', path: 'M505 351 L430 393 H245 L173 465', tip: [173,465] },
  { id: 'limpa', path: 'M505 351 L497 409 V465', tip: [497,465] },
  { id: 'imovel', path: 'M505 351 L610 393 H749 L825 465', tip: [825,465] },
]

const boardWires: Wire[] = [
  ...[[41,118,265],[176,237,310],[311,362,314],[446,407,360]].map(([y,mid,start],i) => ({
    id: benefits[i].id,
    path: 'M495 301 L' + start + ' ' + mid + ' L' + (start-29) + ' ' + mid + ' L280 ' + y + ' H260',
    tip: [260,y] as [number,number],
  })),
  ...[[41,118,735],[176,237,690],[311,362,686],[446,407,640]].map(([y,mid,start],i) => ({
    id: benefits[i+4].id,
    path: 'M505 301 L' + start + ' ' + mid + ' L' + (start+29) + ' ' + mid + ' L720 ' + y + ' H740',
    tip: [740,y] as [number,number],
  })),
]

function Circuit({ wires, active, kind }: { wires: Wire[]; active: string; kind: 'hero' | 'hero-mobile' | 'board' }) {
  const id = useId()
  return <svg className={'circuit circuit-' + kind} viewBox={kind === 'board' ? '0 0 1000 488' : '0 0 1000 560'} preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#6caeff" /><stop offset=".62" stopColor="#469cff" /><stop offset="1" stopColor="#ffd452" /></linearGradient></defs>
    {wires.map(({ id: wireId,path,tip }, index) => <g key={wireId} className={wireId === active ? 'wire is-active' : 'wire'} style={{ '--wire-delay': (index * .16) + 's' } as CSSProperties}>
      <path d={path} className="wire-track" vectorEffect="non-scaling-stroke" />
      <path d={path} stroke={'url(#' + id + ')'} className="wire-draw" pathLength="1" vectorEffect="non-scaling-stroke" />
      <path d={path} className="wire-pulse" pathLength="1" vectorEffect="non-scaling-stroke" />
      <circle cx={tip[0]} cy={tip[1]} r="5.2" /><circle className="wire-pin" cx={tip[0]} cy={tip[1]} r="2.4" />
    </g>)}
  </svg>
}

const heroBenefits = ['Economia', 'Energia limpa', 'Valorização']

export function Hero({ onBenefit, whatsapp }: { onBenefit: (id: string) => void; whatsapp: string | null }) {
  const [active, setActive] = useState('')
  return <section className="hero" id="inicio" aria-labelledby="hero-title">
    <div className="wrap hero-main">
      <div className="hero-content">
        <p className="kicker hero-entrance"><span /> Energia solar fotovoltaica</p>
        <h1 id="hero-title" className="hero-entrance"><span>Economize com</span> <em>energia solar</em> <span>e invista no futuro.</span></h1>
        <p className="hero-lead hero-entrance">Reduza sua conta de luz, valorize seu imóvel e tenha uma solução sustentável com instalação profissional e tecnologia de alta eficiência.</p>
        <div className="hero-actions hero-entrance">
          <a className="button button-sun" href="#contato"><Zap size={18} aria-hidden="true" /> Solicitar orçamento</a>
          <a className="button button-ghost" href="#simulacao"><Calculator size={18} aria-hidden="true" /> Simular economia</a>
        </div>
        <a className="hero-wa hero-entrance" href={whatsapp ?? '#contato'} target={whatsapp ? '_blank' : undefined} rel={whatsapp ? 'noopener noreferrer' : undefined}><MessageCircle size={17} aria-hidden="true" /> Falar no WhatsApp</a>
      </div>
      <div className="hero-visual">
        <picture className="hero-picture">
          <source media="(max-width: 700px)" srcSet="/images/modulo-mobile.webp" />
          <img src="/images/modulo.webp" alt="Módulo fotovoltaico iluminado por raios solares" width="1224" height="816" fetchPriority="high" />
        </picture>
        <div className="charge-light" aria-hidden="true" />
        <div className="hero-orbit" aria-hidden="true" />
        <span className="hero-particle one" aria-hidden="true" /><span className="hero-particle two" aria-hidden="true" /><span className="hero-particle three" aria-hidden="true" />
        <Circuit wires={heroWires} active={active} kind="hero" />
        <Circuit wires={mobileWires} active={active} kind="hero-mobile" />
        <div className="hero-nodes">
          {benefits.slice(0,3).map(({ id,icon: Icon }, index) => <a key={id} href="#beneficios" className={'hero-node node-' + index}
            onClick={() => onBenefit(id)} onPointerEnter={() => setActive(id)} onPointerLeave={() => setActive('')} onFocus={() => setActive(id)} onBlur={() => setActive('')}>
            <Icon size={17} aria-hidden="true" /> {heroBenefits[index]}
          </a>)}
        </div>
        <div className="module-caption"><Sun size={16} aria-hidden="true" /> Da luz à eletricidade</div>
      </div>
    </div>
    <div className="wrap hero-bottom"><a href="#beneficios" className="scroll-link"><ArrowDown size={17} aria-hidden="true" /> Role para explorar</a></div>
  </section>
}

export function Benefits({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const [hovered, setHovered] = useState('')
  const current = benefits.find(item => item.id === selected) ?? benefits[0]
  const Icon = current.icon
  return <section id="beneficios" className="section benefits" aria-labelledby="benefits-title">
    <div className="wrap">
      <div className="section-heading" data-reveal>
        <div><p className="kicker"><span /> Vantagens da energia solar</p><h2 id="benefits-title">Uma fonte.<br /><em>Muitas vantagens.</em></h2></div>
        <p>Selecione uma vantagem e veja como a energia gerada no imóvel pode mudar seu consumo.</p>
      </div>
      <div className="energy-board" data-reveal>
        <picture className="board-image"><img src="/images/modulo-mobile.webp" alt="" width="720" height="480" loading="lazy" decoding="async" /></picture>
        <Circuit wires={boardWires} active={hovered || current.id} kind="board" />
        <div className="board-options" role="group" aria-label="Vantagens da energia solar">
          {benefits.map(({ id, title, icon: BenefitIcon }, index) => <button key={id} type="button" className={'benefit-node side-' + (index<4 ? 'left' : 'right')}
            style={{ '--node-order': index % 4, '--wire-delay': (index * .16) + 's' } as CSSProperties} aria-pressed={current.id === id} aria-controls="benefit-description"
            onPointerEnter={() => setHovered(id)} onPointerLeave={() => setHovered('')} onClick={() => onSelect(id)}>
            <span><BenefitIcon size={20} aria-hidden="true" /></span>{title}
          </button>)}
        </div>
        <div className="benefit-description" id="benefit-description" aria-live="polite">
          <div className="description-icon"><Icon size={22} aria-hidden="true" /></div>
          <div><h3>{current.title}</h3><p>{current.description}</p></div>
          <ChevronRight className="description-mark" size={23} aria-hidden="true" />
        </div>
      </div>
    </div>
  </section>
}

export function HowItWorks() {
  return <section className="section how" id="como-funciona" aria-labelledby="how-title">
    <div className="wrap">
      <div className="section-heading" data-reveal><div><p className="kicker"><span /> Como funciona</p><h2 id="how-title">Da luz à <em>tomada.</em></h2></div><p>O caminho da energia fotovoltaica, do primeiro raio de sol ao consumo no imóvel.</p></div>
      <ol className="flow" data-reveal>{flow.map(({ icon: Icon,title,description }) => <li key={title}><span className="flow-icon"><Icon size={26} aria-hidden="true" /></span><h3>{title}</h3><p>{description}</p></li>)}</ol>
    </div>
  </section>
}
