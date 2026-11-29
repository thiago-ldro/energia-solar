import { useEffect, useRef, useState } from 'react'
import { Check, ChevronRight, MessageCircle, Star, Sun, X, Zap } from 'lucide-react'
import { company, projects, propertyTypes, reviews, services, trust } from '../data.ts'
import { httpsUrl } from '../leads.ts'

export function About() {
  return <section className="section about" id="sobre" aria-labelledby="about-title">
    <div className="wrap about-grid">
      <figure className="about-image" data-reveal>
        <img src="/images/equipe.webp" alt="Ilustração de técnicos inspecionando um sistema fotovoltaico em um telhado" width="1080" height="720" loading="lazy" decoding="async" />
        {company.demo && <figcaption>Imagem ilustrativa</figcaption>}
      </figure>
      <div className="about-copy" data-reveal>
        <p className="kicker"><span /> Sobre a {company.name}</p>
        <h2 id="about-title">Transformamos luz do sol em <em>economia para você.</em></h2>
        <p>Nossa missão é facilitar o acesso à energia limpa com projetos que façam sentido para cada imóvel. O trabalho começa pela conta de luz e pelo espaço disponível e segue pelo dimensionamento, pela instalação e pela orientação de uso.</p>
        <ul>
          <li><Check size={19} aria-hidden="true" /> Estudo de consumo e viabilidade</li>
          <li><Check size={19} aria-hidden="true" /> Projeto voltado à eficiência e à segurança</li>
          <li><Check size={19} aria-hidden="true" /> Acompanhamento da geração e suporte técnico</li>
        </ul>
        <a className="button button-dark" href="#servicos">Conheça nossos serviços</a>
      </div>
    </div>
  </section>
}

export function Services({ onQuote }: { onQuote: (type: string) => void }) {
  return <section className="section services" id="servicos" aria-labelledby="services-title">
    <div className="wrap">
      <div className="section-heading" data-reveal><div><p className="kicker"><span /> Serviços</p><h2 id="services-title">Solar para <em>cada imóvel.</em></h2></div><p>Da análise inicial à instalação e ao suporte, percorra as opções para seu projeto.</p></div>
      <div className="service-grid">{services.map(({ icon: Icon,title,description,type }) => <article className="service-card" id={'servico-' + type.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')} key={type} data-reveal>
        <span className="service-icon"><Icon size={27} aria-hidden="true" /></span>
        <h3>{title}</h3><p>{description}</p>
        <a href="#contato" className="service-link" onClick={() => onQuote(type)} aria-label={'Solicitar orçamento para ' + title}>Solicitar orçamento <ChevronRight size={17} aria-hidden="true" /></a>
      </article>)}</div>
    </div>
  </section>
}

type Project = (typeof projects)[number]

function ProjectDialog({ project, onClose, onQuote }: { project: Project; onClose: () => void; onQuote: (type: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (dialog.current && !dialog.current.open) dialog.current.showModal() }, [])
  return <dialog className="project-dialog" ref={dialog} aria-labelledby="project-title" onClose={onClose} onClick={(event) => {
    if (event.target === event.currentTarget) dialog.current?.close()
  }}>
    <article>
      <button type="button" className="close-dialog" aria-label="Fechar projeto" onClick={() => dialog.current?.close()}><X size={21} /></button>
      <img src={project.image} alt={project.alt} width="510" height="1020" />
      <div className="project-dialog-copy">
        <p className="kicker"><span /> {project.type}{project.illustrative ? ' · Ilustrativo' : ''}</p>
        <h3 id="project-title">{project.title}</h3><p>{project.description}</p>
        {project.location && <p>{project.location}</p>}
        <a className="button button-dark" href="#contato" onClick={() => { onQuote(project.type); dialog.current?.close() }}>Quero um projeto assim</a>
      </div>
    </article>
  </dialog>
}

export function Projects({ onQuote }: { onQuote: (type: string) => void }) {
  const [filter, setFilter] = useState<string>('Todos')
  const [selected, setSelected] = useState<Project | null>(null)
  const shown = filter === 'Todos' ? projects : projects.filter(project => project.type === filter)
  return <section className="section projects" id="projetos" aria-labelledby="projects-title">
    <div className="wrap">
      <div className="section-heading" data-reveal><div><p className="kicker"><span /> Projetos e instalações</p><h2 id="projects-title">Energia solar <em>na prática.</em></h2></div>
        <p>{company.demo ? 'Veja exemplos ilustrativos para casas, empresas e propriedades rurais.' : 'Veja como cada sistema se adapta ao local e ao perfil de consumo.'}</p>
      </div>
      <div className="project-filters" role="group" aria-label="Categoria de instalação">
        {['Todos', ...propertyTypes.filter(type => projects.some(project => project.type === type))].map(type => <button type="button" key={type} aria-pressed={filter === type} onClick={() => setFilter(type)}>{type}</button>)}
      </div>
      <p className="sr-only" role="status">{shown.length === 1 ? 'Uma instalação exibida' : shown.length + ' instalações exibidas'}</p>
      <div className="project-grid">
        {shown.map(project => <article className="project-card" key={project.title}>
          <button type="button" onClick={() => setSelected(project)}>
            <img src={project.image} alt="" width="510" height="1020" loading="lazy" decoding="async" />
            <span className="project-name"><span>{project.type}{project.illustrative ? ' · Ilustrativo' : ''}</span><strong>{project.title}</strong></span>
            <span className="project-open"><ChevronRight size={20} aria-hidden="true" /></span>
          </button>
        </article>)}
      </div>
      {selected && <ProjectDialog project={selected} onClose={() => setSelected(null)} onQuote={onQuote} />}
    </div>
  </section>
}

export function Trust() {
  return <section className="section trust" aria-labelledby="trust-title">
    <div className="wrap">
      <div className="section-heading" data-reveal><div><p className="kicker"><span /> Diferenciais</p><h2 id="trust-title">Qualidade em <em>cada etapa.</em></h2></div><p>O desempenho de um sistema começa nas decisões de projeto e depende do cuidado na instalação.</p></div>
      <ul className="trust-grid">{trust.map(({ icon: Icon,title,text }) => <li key={title} data-reveal><Icon size={23} aria-hidden="true" /><div><h3>{title}</h3><p>{text}</p></div></li>)}</ul>
      {reviews.length > 0 && <div className="reviews">
        <h3>O que os clientes dizem</h3>
        <div>{reviews.map(review => {
          const source = httpsUrl(review.source)
          return <figure key={review.name + review.quote}>
            {review.rating && <p className="review-rating"><Star size={18} aria-hidden="true" /> {review.rating} de 5</p>}
            <blockquote>{review.quote}</blockquote><figcaption>{source ? <a href={source}>{review.name}</a> : review.name}</figcaption>
          </figure>
        })}</div>
      </div>}
    </div>
  </section>
}

export function FinalCall({ whatsapp }: { whatsapp: string | null }) {
  return <section className="final-call" aria-labelledby="final-title">
    <div className="wrap final-inner" data-reveal>
      <div className="sun-ring" aria-hidden="true"><Sun size={118} strokeWidth={.55} /></div>
      <div><h2 id="final-title">Comece agora a economizar <em>com energia solar.</em></h2>
        <p>Solicite um orçamento personalizado e descubra a solução ideal para sua casa, empresa ou propriedade.</p>
        <div className="hero-actions"><a className="button button-sun" href="#contato"><Zap size={18} aria-hidden="true" /> Solicitar orçamento</a>
          <a className="button button-ghost" href={whatsapp ?? '#contato'} target={whatsapp ? '_blank' : undefined} rel={whatsapp ? 'noopener noreferrer' : undefined}><MessageCircle size={18} aria-hidden="true" /> {whatsapp ? 'Falar no WhatsApp' : 'Abrir formulário de contato'}</a></div></div>
    </div>
  </section>
}
