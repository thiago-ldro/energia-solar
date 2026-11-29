import { useEffect, useId, useState, type CSSProperties } from 'react'
import { MessageCircle } from 'lucide-react'
import { benefits, flow, rooftopPhoto } from '../data.ts'
import { useVisible } from './motion.ts'

type Wire = { id: string; path: string; tip: [number, number] }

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

function Circuit({ wires, active }: { wires: Wire[]; active: string }) {
  const id = useId()
  return <svg className="circuit circuit-board" viewBox="0 0 1000 488" preserveAspectRatio="none" aria-hidden="true">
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
  return <section className="hero" id="inicio" aria-labelledby="hero-title">
    <div className="wrap hero-main">
      <div className="hero-content">
        <p className="hero-market">Energia solar para casas, empresas e propriedades rurais</p>
        <h1 id="hero-title"><span>O sol trabalha.</span> <em>Você economiza.</em></h1>
        <p className="hero-lead">Use sua conta de luz para estimar quanto pode economizar e saber o que considerar antes de instalar as placas.</p>
        <div className="hero-actions">
          <a className="button button-sun" href="#simulacao">Simular minha economia</a>
          <a className="button button-ghost" href="#contato">Solicitar orçamento</a>
        </div>
        {whatsapp && <a className="hero-wa" href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" /> Falar no WhatsApp</a>}
      </div>
      <figure className="hero-photo">
        <picture>
          <source media="(max-width: 760px)" srcSet={rooftopPhoto.mobile} />
          <img src={rooftopPhoto.image} alt={rooftopPhoto.alt} width="1440" height="971" fetchPriority="high" />
        </picture>
        <figcaption>
          <span>Instalação residencial de referência</span>
          <span>Foto de <a href={rooftopPhoto.source}>Marta Victoria</a> · <a href={rooftopPhoto.license}>CC BY-SA 4.0</a></span>
        </figcaption>
      </figure>
    </div>
    <nav className="wrap hero-benefits" aria-label="Benefícios em destaque">
      {benefits.slice(0,3).map(({ id, icon: Icon }, index) =>
        <a key={id} href="#beneficios" onClick={() => onBenefit(id)}>
          <Icon size={18} aria-hidden="true" /> {heroBenefits[index]}
        </a>
      )}
    </nav>
  </section>
}

export function Benefits({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const [hovered, setHovered] = useState('')
  const [board, visible] = useVisible<HTMLDivElement>()
  const [entered,setEntered] = useState(false)
  useEffect(() => { if (visible) setEntered(true) }, [visible])
  const current = benefits.find(item => item.id === selected) ?? benefits[0]
  const Icon = current.icon
  return <section id="beneficios" className="section benefits" aria-labelledby="benefits-title">
    <div className="wrap">
      <div className="section-heading" data-reveal>
        <h2 id="benefits-title">O que muda com <em>energia solar?</em></h2>
        <p>Explore o que muda na conta, na manutenção e no uso da energia em casa ou na empresa.</p>
      </div>
      <div ref={board} className={'energy-board' + (visible ? ' is-visible' : '') + (entered ? ' entered' : '')}>
        <picture className="board-image"><img src="/images/painel-detalhe.webp" alt="" width="760" height="472" loading="lazy" decoding="async" /></picture>
        <Circuit wires={boardWires} active={hovered || current.id} />
        <span className="board-feed" aria-hidden="true" /><div className="board-options" role="group" aria-label="Vantagens da energia solar">
          {benefits.map(({ id, title, icon: BenefitIcon }, index) => <button key={id} type="button" className={'benefit-node side-' + (index<4 ? 'left' : 'right')}
            style={{ '--node-order': index % 4, '--wire-delay': (index * .16) + 's' } as CSSProperties} aria-pressed={current.id === id} aria-controls="benefit-description"
            onPointerEnter={() => setHovered(id)} onPointerLeave={() => setHovered('')} onClick={() => onSelect(id)}>
            <span><BenefitIcon size={20} aria-hidden="true" /></span>{title}
          </button>)}
        </div>
        <div className="benefit-description" id="benefit-description" aria-live="polite">
          <div className="description-icon"><Icon size={22} aria-hidden="true" /></div>
          <div><h3>{current.title}</h3><p>{current.description}</p></div>
          <span className="photo-credit board-credit"><a href={rooftopPhoto.source}>Foto de Marta Victoria</a> · <a href={rooftopPhoto.license}>CC BY-SA 4.0</a></span>
        </div>
      </div>
    </div>
  </section>
}

export function HowItWorks() {
  return <section className="section how" id="como-funciona" aria-labelledby="how-title">
    <div className="wrap">
      <div className="section-heading" data-reveal><h2 id="how-title">Como a energia chega <em>à tomada</em></h2><p>O caminho da energia fotovoltaica, do primeiro raio de sol ao consumo no imóvel.</p></div>
      <ol className="flow" data-reveal>{flow.map(({ icon: Icon,title,description }) => <li key={title}><span className="flow-icon"><Icon size={26} aria-hidden="true" /></span><h3>{title}</h3><p>{description}</p></li>)}</ol>
    </div>
  </section>
}
