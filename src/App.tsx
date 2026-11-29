import { useEffect, useState } from 'react'
import { Menu, MessageCircle, X, Zap } from 'lucide-react'
import { company, nav } from './data.ts'
import { type Lead, httpsUrl } from './leads.ts'
import { Benefits, Hero, HowItWorks } from './components/Energy.tsx'
import { About, FinalCall, Projects, Services, Trust } from './components/Institution.tsx'
import { Contact, directContact, Simulator } from './components/Forms.tsx'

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
  const [benefit,setBenefit] = useState('economia')
  const [contact,setContact] = useState<Lead>(initialLead)
  const updateContact = (patch: Partial<Lead>) => setContact(current => ({ ...current, ...patch }))
  const quote = (type: string) => updateContact({ type })

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('entered')
        observer.unobserve(entry.target)
      }
    }, { threshold: .08 })
    document.querySelectorAll('[data-reveal]').forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  return <>
    <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
    <Header />
    <main id="conteudo">
      <Hero onBenefit={setBenefit} whatsapp={directContact} />
      <Benefits selected={benefit} onSelect={setBenefit} />
      <HowItWorks />
      <About />
      <Services onQuote={quote} />
      <Simulator onQuote={updateContact} />
      <Projects onQuote={quote} />
      <Trust />
      <FinalCall whatsapp={directContact} />
      <Contact values={contact} onChange={updateContact} />
    </main>
    <Footer />
    <a className="float-contact" href={directContact ?? '#contato'} target={directContact ? '_blank' : undefined} rel={directContact ? 'noopener noreferrer' : undefined} aria-label={directContact ? 'Abrir atendimento no WhatsApp' : 'Ir para o formulário de contato'}><MessageCircle size={23} aria-hidden="true" /></a>
  </>
}
