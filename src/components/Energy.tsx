import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowDown, Calculator, ChevronRight, MessageCircle, Sun, Zap } from 'lucide-react'
import { benefits, flow } from '../data.ts'
import { useVisible } from './motion.ts'

type Wire = { id: string; path: string; tip: [number, number] }

const heroWires: Wire[] = [
  { id: 'economia', path: 'M550 330 L485 452 H229 L167 490 V519', tip: [167,519] },
  { id: 'limpa', path: 'M550 330 L550 469 L500 490 V519', tip: [500,519] },
  { id: 'imovel', path: 'M550 330 L598 463 H768 L833 495 V519', tip: [833,519] },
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

function Circuit({ wires, active, kind }: { wires: Wire[]; active: string; kind: 'hero' | 'board' }) {
  const id = useId()
  return <svg className={'circuit circuit-' + kind} viewBox={kind === 'board' ? '0 0 1000 488' : '0 0 1000 560'} preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#6caeff" /><stop offset=".62" stopColor="#469cff" /><stop offset="1" stopColor="#ffd452" /></linearGradient></defs>
    {kind === 'hero' && <g><path className="hero-output" d="M550 330 L598 463 H768 L995 560" vectorEffect="non-scaling-stroke" /><circle className="hero-feed-pin" cx="995" cy="560" r="3" fill="#77c7ff" /></g>}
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
  const [ref, visible] = useVisible<HTMLElement>()
  const visual = useRef<HTMLDivElement>(null)
  const terminal = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!visible || !visual.current || !terminal.current) return
    const stage = visual.current
    const source = terminal.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const paths = Array.from(stage.querySelectorAll<SVGPathElement>('.circuit-hero path')).map(path => [path, path.getAttribute('d') ?? ''] as const)
    let frame = 0
    let drawn = 0
    const draw = (time: number) => {
      if (time-drawn >= 28 || reduced.matches) {
        const box = stage.getBoundingClientRect()
        const pin = source.getBoundingClientRect()
        const x = (pin.left+pin.width*.5-box.left)/box.width*1000
        const y = (pin.top+pin.height*.5-box.top)/box.height*560
        paths.forEach(([path, original]) => path.setAttribute('d', original.replace('M550 330','M'+x.toFixed(1)+' '+y.toFixed(1))))
        const sun = stage.querySelector('.sun-glare')?.getBoundingClientRect()
        const panel = source.closest('.solar-module')?.getBoundingClientRect()
        if (sun && panel) {
          stage.querySelectorAll<SVGPathElement>('.solar-rays path').forEach((ray,i) => {
            const sx = (sun.left+sun.width*.5-box.left)/box.width*1000
            const sy = (sun.top+sun.height*.5-box.top)/box.height*560
            const tx = (panel.left+panel.width*(.19+i*.10)-box.left)/box.width*1000
            const ty = (panel.top+panel.height*(.42+i*.049)-box.top)/box.height*560
            ray.setAttribute('d','M'+sx+' '+sy+' L'+tx+' '+ty)
          })
        }
        drawn = time
      }
      if (!reduced.matches) frame = requestAnimationFrame(draw)
    }
    const reset = () => { cancelAnimationFrame(frame); draw(performance.now()+30) }
    reset()
    reduced.addEventListener('change',reset)
    window.addEventListener('resize',reset)
    return () => {
      cancelAnimationFrame(frame)
      reduced.removeEventListener('change',reset)
      window.removeEventListener('resize',reset)
    }
  }, [visible])

  function point(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target = event.currentTarget
    const box = target.getBoundingClientRect()
    target.style.setProperty('--pointer-x', ((event.clientX-box.left)/box.width-.5)*17+'deg')
    target.style.setProperty('--pointer-y', ((event.clientY-box.top)/box.height-.5)*-11+'deg')
  }

  return <section ref={ref} className={'hero' + (visible ? ' is-visible' : '')} id="inicio" aria-labelledby="hero-title">
    <div className="wrap hero-main">
      <div className="hero-content">
        <p className="kicker hero-entrance"><span /> Energia solar fotovoltaica</p>
        <h1 id="hero-title" className="hero-entrance"><span>O sol trabalha.</span> <em>Você economiza.</em></h1>
        <p className="hero-lead hero-entrance">Transforme a luz do sol em economia, sustentabilidade e liberdade financeira.</p>
        <div className="hero-actions hero-entrance">
          <a className="button button-sun" href="#simulacao"><Calculator size={18} aria-hidden="true" /> Simular minha economia</a>
          <a className="button button-ghost" href="#contato"><Zap size={17} aria-hidden="true" /> Solicitar orçamento</a>
        </div>
        {whatsapp && <a className="hero-wa hero-entrance" href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" /> Falar no WhatsApp</a>}
      </div>
      <div className="hero-visual" ref={visual} onPointerMove={point} onPointerLeave={event => {
        event.currentTarget.style.removeProperty('--pointer-x')
        event.currentTarget.style.removeProperty('--pointer-y')
      }}>
        <div className="hero-orbit" aria-hidden="true" />
        <span className="sun-glare" aria-hidden="true" />
        <svg className="solar-rays" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({length:7},(_,i) => <path key={i} d={'M118 112 L'+(280+i*74)+' '+(168+i*20)} style={{'--ray-delay': i*-.25+'s'} as CSSProperties}/>)}
        </svg>
        <div className="module-space" role="img" aria-label="Placa solar tridimensional flutuante. As células acendem em sequência sob os raios do sol.">
          <div className="solar-module">
            <div className="module-rim" />
            <img className="cell-texture" src="/images/celulas.webp" alt="" width="880" height="526" fetchPriority="high" />
            <div className="cell-charge" aria-hidden="true">{Array.from({length:48},(_,i) => <i key={i} style={{'--cell-delay': ((i%8)*.075+Math.floor(i/8)*.091)+'s'} as CSSProperties}/>)}</div>
            <span className="module-terminal" ref={terminal} />
          </div>
        </div>
        <div className="charge-light" aria-hidden="true" />
        <span className="hero-particle one" aria-hidden="true" /><span className="hero-particle two" aria-hidden="true" /><span className="hero-particle three" aria-hidden="true" />
        <Circuit wires={heroWires} active={active} kind="hero" />
        <div className="hero-nodes">
          {benefits.slice(0,3).map(({ id,icon: Icon }, index) => <a key={id} href="#beneficios" className={'hero-node node-' + index}
            onClick={() => onBenefit(id)} onPointerEnter={() => setActive(id)} onPointerLeave={() => setActive('')} onFocus={() => setActive(id)} onBlur={() => setActive('')}>
            <Icon size={17} aria-hidden="true" /> {heroBenefits[index]}
          </a>)}
        </div>
      </div>
    </div>
    <div className="wrap hero-bottom"><a href="#beneficios" className="scroll-link"><ArrowDown size={17} aria-hidden="true" /> Role para explorar</a><span className="hero-stage-name"><Sun size={15} aria-hidden="true"/> Módulo fotovoltaico</span></div>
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
        <div><p className="kicker"><span /> Vantagens da energia solar</p><h2 id="benefits-title">Uma fonte.<br /><em>Muitas vantagens.</em></h2></div>
        <p>Selecione uma vantagem e veja como a energia gerada no imóvel pode mudar seu consumo.</p>
      </div>
      <div ref={board} className={'energy-board' + (visible ? ' is-visible' : '') + (entered ? ' entered' : '')}>
        <picture className="board-image"><img src="/images/modulo-mobile.webp" alt="" width="720" height="480" loading="lazy" decoding="async" /></picture>
        <Circuit wires={boardWires} active={hovered || current.id} kind="board" />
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
          <ChevronRight className="description-mark" size={23} aria-hidden="true" />
        </div>
      </div>
    </div>
  </section>
}

export function EnergyChapter({ selected, onSelect, whatsapp }: { selected: string; onSelect: (id: string) => void; whatsapp: string | null }) {
  const root = useRef<HTMLDivElement>(null)
  const [bridge, setBridge] = useState('')
  const [trace, setTrace] = useState(0)
  const [connector, visible] = useVisible<HTMLDivElement>()

  useEffect(() => {
    const chapter = root.current
    const end = chapter?.querySelector('.board-feed')
    const start = chapter?.querySelector('.hero-feed-pin')
    if (!chapter || !start || !end) return
    let frame = 0
    const update = () => {
      const bounds = chapter.getBoundingClientRect()
      const origin = start.getBoundingClientRect()
      const destination = end.getBoundingClientRect()
      const x0 = origin.left + origin.width/2 - bounds.left
      const y0 = origin.top + origin.height/2 - bounds.top
      const x1 = destination.left + destination.width/2 - bounds.left
      const y1 = destination.top - bounds.top
      const outside = Math.min(bounds.width - 7, Math.max(x0+9, x1+25))
      const shoulder = y1 - 17
      setBridge('M'+x0+' '+y0+' H'+outside+' V'+(shoulder-12)+' Q'+outside+' '+shoulder+' '+(outside-12)+' '+shoulder+' H'+(x1+12)+' Q'+x1+' '+shoulder+' '+x1+' '+y1)
      if (visible) setTrace(Math.max(.12, Math.min(1, (innerHeight*.83-origin.top)/Math.max(1,destination.top-origin.top))))
    }
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update) }
    const resize = new ResizeObserver(schedule)
    resize.observe(chapter)
    update()
    if (visible) addEventListener('scroll',schedule,{passive:true})
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      removeEventListener('scroll',schedule)
    }
  }, [visible])

  return <div ref={root} className="energy-chapter">
    <Hero onBenefit={onSelect} whatsapp={whatsapp} />
    <Benefits selected={selected} onSelect={onSelect} />
    <div ref={connector} className={'energy-bridge'+(visible ? ' is-visible' : '')} aria-hidden="true">
      <svg><path className="bridge-origin" d={bridge} /><path className="bridge-trace" d={bridge} pathLength="1" strokeDashoffset={1 - trace} /><path className="bridge-pulse" d={bridge} pathLength="1" /></svg>
    </div>
  </div>
}

export function HowItWorks() {
  return <section className="section how" id="como-funciona" aria-labelledby="how-title">
    <div className="wrap">
      <div className="section-heading" data-reveal><div><p className="kicker"><span /> Como funciona</p><h2 id="how-title">Da luz à <em>tomada.</em></h2></div><p>O caminho da energia fotovoltaica, do primeiro raio de sol ao consumo no imóvel.</p></div>
      <ol className="flow" data-reveal>{flow.map(({ icon: Icon,title,description }) => <li key={title}><span className="flow-icon"><Icon size={26} aria-hidden="true" /></span><h3>{title}</h3><p>{description}</p></li>)}</ol>
    </div>
  </section>
}
