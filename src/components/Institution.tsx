import { useEffect, useRef, useState } from 'react'
import { Check, ChevronRight, MessageCircle, Star, Sun, X, Zap } from 'lucide-react'
import { company, projects, propertyTypes, reviews, services, trust } from '../data.ts'
import { httpsUrl } from '../leads.ts'

export function About() {
  return <section className="section about" id="sobre" aria-labelledby="about-title">
    <div className="wrap about-grid">
      <div className="about-brief" data-reveal>
        <p className="kicker">Sobre a {company.name}</p>
        <h2 id="about-title">O projeto começa com a <em>sua conta de luz.</em></h2>
      </div>
      <div className="about-copy" data-reveal>
        <p>O consumo dos últimos meses ajuda a decidir o tamanho do sistema. A área disponível e o sombreamento dizem onde faz sentido instalar os módulos. Esses dados também ajudam a comparar propostas.</p>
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
      <div className="section-heading" data-reveal><h2 id="services-title">Serviços de <em>energia solar</em></h2><p>Escolha o tipo de imóvel ou o serviço que você precisa.</p></div>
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
        <p className="kicker"><span /> {project.type}{project.illustrative ? ' · Referência' : ''}</p>
        <h3 id="project-title">{project.title}</h3><p>{project.description}</p>
        {project.location && <p>{project.location}</p>}
        {project.credit && <p className="photo-credit">Foto de <a href={project.credit.source}>{project.credit.author}</a> · <a href={project.credit.terms}>{project.credit.license}</a></p>}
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
      <div className="section-heading" data-reveal><h2 id="projects-title">Onde as placas <em>podem ser instaladas</em></h2>
        <p>{company.demo ? 'Fotos de referência de instalações em casas, empresas e propriedades rurais.' : 'Veja como cada sistema se adapta ao local e ao perfil de consumo.'}</p>
      </div>
      <div className="project-filters" role="group" aria-label="Categoria de instalação">
        {['Todos', ...propertyTypes.filter(type => projects.some(project => project.type === type))].map(type => <button type="button" key={type} aria-pressed={filter === type} onClick={() => setFilter(type)}>{type}</button>)}
      </div>
      <p className="sr-only" role="status">{shown.length === 1 ? 'Uma instalação exibida' : shown.length + ' instalações exibidas'}</p>
      <div className="project-grid">
        {shown.map(project => <article className="project-card" key={project.title}>
          <button type="button" onClick={() => setSelected(project)}>
            <span className="project-photo"><img src={project.image} alt="" loading="lazy" decoding="async" /></span>
            <span className="project-name"><span>{project.type}{project.illustrative ? ' · Referência' : ''}</span><strong>{project.title}</strong></span>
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
      <div className="section-heading" data-reveal><div><p className="kicker"><span /> Diferenciais</p><h2 id="trust-title">O que avaliar <em>num projeto solar</em></h2></div><p>O desempenho de um sistema começa nas decisões de projeto e depende do cuidado na instalação.</p></div>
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
      <div><h2 id="final-title">Quer saber quantas placas <em>seu imóvel precisa?</em></h2>
        <p>Tenha uma conta de luz em mãos. Ela ajuda a estimar a potência do sistema e a comparar opções de instalação.</p>
        <div className="hero-actions"><a className="button button-sun" href="#contato"><Zap size={18} aria-hidden="true" /> Solicitar orçamento</a>
          <a className="button button-ghost" href={whatsapp ?? '#contato'} target={whatsapp ? '_blank' : undefined} rel={whatsapp ? 'noopener noreferrer' : undefined}><MessageCircle size={18} aria-hidden="true" /> {whatsapp ? 'Falar no WhatsApp' : 'Abrir formulário de contato'}</a></div></div>
    </div>
  </section>
}
