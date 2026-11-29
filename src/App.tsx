import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Menu, MessageCircle, X, Zap } from 'lucide-react'
import { company, nav } from './data.ts'
import { type Lead, httpsUrl } from './leads.ts'
import { EnergyChapter, HowItWorks } from './components/Energy.tsx'
import { About, FinalCall, Projects, Services, Trust } from './components/Institution.tsx'
import { Contact, directContact } from './components/Forms.tsx'
import { Simulator } from './components/Simulator.tsx'
import type { Projection } from './projection.ts'

const GlobalOutage = lazy(() => import('./components/GlobalOutage.tsx').then(module => ({ default: module.GlobalOutage })))
const SmartHouse = lazy(() => import('./components/Experience.tsx').then(module => ({ default: module.SmartHouse })))
const SolarCycle = lazy(() => import('./components/Experience.tsx').then(module => ({ default: module.SolarCycle })))
const PhotovoltaicSystem = lazy(() => import('./components/Experience.tsx').then(module => ({ default: module.PhotovoltaicSystem })))
const Installation = lazy(() => import('./components/Experience.tsx').then(module => ({ default: module.Installation })))
const SolarCity = lazy(() => import('./components/Experience.tsx').then(module => ({ default: module.SolarCity })))
const BeforeAfter = lazy(() => import('./components/Experience.tsx').then(module => ({ default: module.BeforeAfter })))
const EnvironmentalImpact = lazy(() => import('./components/Experience.tsx').then(module => ({ default: module.EnvironmentalImpact })))

function Brand() {
  return <a className="brand" href="#inicio" aria-label={company.name + ', início'}><img src="/marca.svg" alt="" width="39" height="39" /><span>{company.name}</span></a>
}

function Header() {
  const [expanded,setExpanded] = useState(false)
  const [scrolled,setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', update, { passive:true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])
  return <header className={'site-header' + (scrolled ? ' is-scrolled' : '')} onKeyDown={event => {
    if (expanded && event.key === 'Escape') {
      setExpanded(false)
      document.getElementById('nav-toggle')?.focus()
    }
  }}>
    <div className="wrap header-inner">
      <Brand />
      <nav className={expanded ? 'menu is-open' : 'menu'} id="menu" aria-label="Navegação principal">{nav.map(([id,label]) => <a href={'#' + id} key={id} onClick={() => setExpanded(false)}>{label}</a>)}</nav>
      <div className="header-actions">
        <a href="#contato" className="button button-sun header-quote"><Zap size={16} aria-hidden="true" /> <span>Orçamento</span></a>
        <button id="nav-toggle" className="menu-toggle" type="button" aria-controls="menu" aria-expanded={expanded} aria-label={expanded ? 'Fechar menu' : 'Abrir menu'} onClick={() => setExpanded(!expanded)}>{expanded ? <X size={23} /> : <Menu size={23} />}</button>
      </div>
    </div>
  </header>
}

function Footer() {
  const instagram = httpsUrl(company.instagram)
  const linkedin = httpsUrl(company.linkedin)
  return <footer className="footer">
    <div className="wrap footer-main"><div><Brand /><p>Energia solar para casas, empresas e propriedades rurais.</p></div>
      <nav aria-label="Navegação de rodapé"><a href="#beneficios">Benefícios</a><a href="#servicos">Serviços</a><a href="#projetos">Projetos</a><a href="#simulacao">Simular economia</a></nav>
      <div className="footer-contact"><a href="#contato">Solicitar orçamento</a>
        {company.email && <a href={'mailto:' + company.email}>{company.email}</a>}
        {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}
        {linkedin && <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
      </div>
    </div>
    <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} {company.name}</span>{company.demo && <span>Marca e instalações demonstrativas</span>}</div>
  </footer>
}

const initialLead: Lead = { name:'', phone:'', email:'', city:'', type:'', message:'' }

export function App() {
  const outageRange = useRef<HTMLDivElement>(null)
  const [benefit,setBenefit] = useState('economia')
  const [contact,setContact] = useState<Lead>(initialLead)
  const [projection, setProjection] = useState<Projection | null>(null)
  const updateContact = (patch: Partial<Lead>) => setContact(current => ({ ...current, ...patch }))
  const quote = (type: string) => updateContact({ type })

  useEffect(() => {
    const loader = document.getElementById('solar-loader')
    let loaderActive = true
    if (loader) {
      loader.setAttribute('aria-valuenow','75')
      loader.querySelector('output')!.textContent = '75%'
      const texture = document.querySelector<HTMLImageElement>('.cell-texture')
      const finish = () => {
        if (!loaderActive) return
        loader.classList.add('loaded')
        loader.setAttribute('aria-valuenow','100')
        loader.querySelector('output')!.textContent = '100%'
        loader.addEventListener('animationend', () => loader.remove(), { once: true })
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) loader.remove()
      }
      if (texture) void texture.decode().then(finish,finish)
      else finish()
    }
    const main = document.getElementById('conteudo')
    function magnet(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const button = (event.target as Element).closest<HTMLElement>('.button-sun, .float-contact')
      if (!button) return
      const box = button.getBoundingClientRect()
      button.style.setProperty('--magnet-x', (event.clientX-box.left-box.width/2)*.04+'px')
      button.style.setProperty('--magnet-y', (event.clientY-box.top-box.height/2)*.11+'px')
    }
    function resetMagnet(event: PointerEvent) {
      const button = (event.target as Element).closest<HTMLElement>('.button-sun, .float-contact')
      if (!button || event.relatedTarget instanceof Node && button.contains(event.relatedTarget)) return
      button.style.removeProperty('--magnet-x')
      button.style.removeProperty('--magnet-y')
    }
    const discharges = new Map<HTMLElement, Animation>()
    function discharge(event: MouseEvent) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const button = (event.target as Element).closest<HTMLElement>('.button, .float-contact, .hero-wa')
      if (!button || button.matches(':disabled, [aria-disabled="true"]')) return
      discharges.get(button)?.cancel()
      button.setAttribute('data-electric-pulse','')
      const animation = button.animate([
        { boxShadow: '0 0 0 2px var(--electric-core), 0 0 26px var(--electric-glow)' },
        { boxShadow: '0 0 0 7px transparent, 0 0 30px transparent' },
      ], { duration: 420, easing: 'ease-out' })
      discharges.set(button, animation)
      animation.onfinish = () => {
        discharges.delete(button)
        button.removeAttribute('data-electric-pulse')
      }
    }
    document.addEventListener('click',discharge)
    document.addEventListener('pointermove',magnet)
    document.addEventListener('pointerout',resetMagnet)
    const unbind = () => {
      loaderActive = false
      document.removeEventListener('click',discharge)
      discharges.forEach((animation,button) => {
        animation.cancel()
        button.removeAttribute('data-electric-pulse')
      })
      discharges.clear()
      document.removeEventListener('pointermove',magnet)
      document.removeEventListener('pointerout',resetMagnet)
    }
    if (!('IntersectionObserver' in window)) return unbind
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('entered')
        observer.unobserve(entry.target)
      }
    }, { threshold: .08 })
    const observe = (node: Element) => {
      if (node.matches('[data-reveal]')) observer.observe(node)
      node.querySelectorAll('[data-reveal]').forEach(child => observer.observe(child))
    }
    if (main) observe(main)
    const changes = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
      if (node instanceof Element && (node instanceof HTMLElement)) observe(node)
    })))
    if (main) changes.observe(main, { childList: true, subtree: true })
    return () => { observer.disconnect(); changes.disconnect(); unbind() }
  }, [])

  return <>
    <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
    <Header />
    <main id="conteudo" className="solar-page">
      <EnergyChapter selected={benefit} onSelect={setBenefit} whatsapp={directContact} />
      <Suspense><SmartHouse /></Suspense>
      <HowItWorks />
      <Simulator onQuote={updateContact} onProjection={setProjection} />
      <div ref={outageRange} id="apagao">
        <Suspense><SolarCycle result={projection} /></Suspense>
      </div>
      <Suspense><PhotovoltaicSystem /><Installation /><SolarCity /></Suspense>
      <Services onQuote={quote} />
      <Suspense><BeforeAfter result={projection} /><EnvironmentalImpact result={projection} /></Suspense>
      <Projects onQuote={quote} />
      <About />
      <Trust />
      <FinalCall whatsapp={directContact} />
      <Contact values={contact} onChange={updateContact} />
    </main>
    <Footer />
    <Suspense><GlobalOutage range={outageRange} /></Suspense>
    <a className="float-contact" href={directContact ?? '#contato'} target={directContact ? '_blank' : undefined} rel={directContact ? 'noopener noreferrer' : undefined} aria-label={directContact ? 'Abrir atendimento no WhatsApp' : 'Ir para o formulário de contato'}><MessageCircle size={23} aria-hidden="true" /></a>
  </>
}
