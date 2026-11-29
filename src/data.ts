import { Banknote, BatteryCharging, Building2, ChartNoAxesCombined, CircleCheck, ClipboardList, Factory, House, Leaf, PanelsTopLeft, PlugZap, ShieldCheck, Sprout, Sun, Wrench, Zap } from 'lucide-react'

export const company: {
  name: string
  demo: boolean
  phone?: string
  email?: string
  address?: string
  mapsUrl?: string
  mapEmbedUrl?: string
  instagram?: string
  linkedin?: string
} = { name: 'Hélio Solar', demo: true }

export const rooftopPhoto = {
  image: '/images/telhado-fotovoltaico.webp',
  mobile: '/images/telhado-fotovoltaico-mobile.webp',
  alt: 'Painéis fotovoltaicos instalados sobre telhas cerâmicas em um bairro residencial',
  source: 'https://commons.wikimedia.org/wiki/File:Rooftop_solar_photovoltaic_installation.jpg',
  license: 'https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br',
}

export const nav = [
  ['inicio', 'Início'], ['sobre', 'Sobre'], ['beneficios', 'Benefícios'], ['servicos', 'Serviços'],
  ['projetos', 'Projetos'], ['simulacao', 'Simulação'], ['contato', 'Contato'],
] as const

export const benefits = [
  { id: 'economia', icon: Banknote, title: 'Economia na conta de luz', description: 'Use a energia gerada no próprio imóvel e reduza a compra de eletricidade da rede.' },
  { id: 'limpa', icon: Leaf, title: 'Energia limpa e sustentável', description: 'A geração fotovoltaica aproveita uma fonte renovável e funciona sem queima de combustíveis no local.' },
  { id: 'imovel', icon: Building2, title: 'Valorização do imóvel', description: 'A geração própria pode ser um diferencial em imóveis com projeto bem documentado.' },
  { id: 'retorno', icon: ChartNoAxesCombined, title: 'Retorno sobre o investimento', description: 'Compare o investimento com a economia projetada para avaliar a proposta no longo prazo.' },
  { id: 'manutencao', icon: Wrench, title: 'Baixa manutenção', description: 'Com inspeção e limpeza conforme o local, a rotina de manutenção tende a ser simples.' },
  { id: 'tarifas', icon: ShieldCheck, title: 'Proteção parcial contra reajustes', description: 'A geração própria reduz a parcela de energia comprada da rede. Tarifas e cobranças remanescentes continuam sujeitas a reajustes.' },
  { id: 'independencia', icon: BatteryCharging, title: 'Maior autonomia energética', description: 'A geração própria reduz a dependência da rede durante o dia. Autonomia durante apagões exige uma solução específica.' },
  { id: 'tecnologia', icon: Zap, title: 'Tecnologia de alta eficiência', description: 'Módulos, inversores e monitoramento são dimensionados para o local e o perfil de consumo.' },
]

export const flow = [
  { icon: Sun, title: 'O sol chega', description: 'A luz incide nos módulos instalados no telhado, em cobertura ou no solo.' },
  { icon: PanelsTopLeft, title: 'Os módulos geram', description: 'As células fotovoltaicas transformam a luz em eletricidade de corrente contínua.' },
  { icon: PlugZap, title: 'O inversor converte', description: 'O inversor entrega corrente alternada, compatível com as instalações do imóvel.' },
  { icon: House, title: 'O imóvel consome', description: 'A geração disponível atende parte do consumo instantâneo.' },
  { icon: CircleCheck, title: 'Excedentes viram créditos', description: 'Quando aplicável, a energia injetada pode ser compensada conforme as regras da distribuidora.' },
]

export const propertyTypes = ['Residencial', 'Comercial', 'Rural', 'Industrial'] as const
export const leadTypes = [...propertyTypes, 'Instalação fotovoltaica', 'Manutenção e suporte', 'Consultoria e dimensionamento', 'Ainda não sei'] as const

export const services = [
  { icon: House, title: 'Solar residencial', description: 'Projeto pensado para sua rotina, seu telhado e o consumo da sua casa.', type: 'Residencial', image: '/images/referencia-casa.webp' },
  { icon: Factory, title: 'Solar comercial', description: 'Geração dimensionada para o consumo e os horários de operação da empresa.', type: 'Comercial', image: '/images/referencia-empresa.webp' },
  { icon: Factory, title: 'Solar industrial', description: 'Análise do perfil de carga, da demanda contratada e das condições de conexão da unidade.', type: 'Industrial' },
  { icon: Sprout, title: 'Solar rural', description: 'Soluções para propriedades e operações no campo, com estudo de área e rede local.', type: 'Rural', image: '/images/referencia-campo.webp' },
  { icon: PanelsTopLeft, title: 'Instalação fotovoltaica', description: 'Montagem, proteções elétricas, testes e orientação para o início da operação.', type: 'Instalação fotovoltaica' },
  { icon: Wrench, title: 'Manutenção e suporte', description: 'Inspeção do sistema, avaliação de desempenho e suporte técnico.', type: 'Manutenção e suporte' },
  { icon: ClipboardList, title: 'Consultoria e dimensionamento', description: 'Análise do consumo e do local para escolher a potência e os equipamentos adequados.', type: 'Consultoria e dimensionamento' },
] as const

type Project = {
  type: typeof propertyTypes[number]
  title: string
  image: string
  alt: string
  description: string
  location?: string
  illustrative?: boolean
  credit?: { author: string; source: string; license: string; terms: string }
}

export const projects: Project[] = [
  { type: 'Residencial', title: 'Geração no telhado de casa', image: '/images/referencia-casa.webp', alt: 'Módulos fotovoltaicos sobre o telhado de uma residência', description: 'Vista aérea de uma instalação residencial. A posição dos módulos depende do espaço e da exposição ao sol.', illustrative: true,
    credit: { author: 'Ellen Whisk', source: 'https://commons.wikimedia.org/wiki/File:Rooftop-solar-Polaron-solar.jpg', license: 'CC BY-SA 4.0', terms: 'https://creativecommons.org/licenses/by-sa/4.0/' } },
  { type: 'Comercial', title: 'Coberturas que geram energia', image: '/images/referencia-empresa.webp', alt: 'Fileiras de módulos sobre a cobertura de um galpão comercial', description: 'Telhados comerciais podem aproveitar a área disponível para gerar eletricidade no horário de maior uso.', illustrative: true,
    credit: { author: 'Pete Cruse', source: 'https://commons.wikimedia.org/wiki/File:Commercial_buildings_with_solar_panels_on_the_roof_-_geograph.org.uk_-_8031930.jpg', license: 'CC BY-SA 2.0', terms: 'https://creativecommons.org/licenses/by-sa/2.0/' } },
  { type: 'Rural', title: 'Geração em área aberta', image: '/images/referencia-campo.webp', alt: 'Painéis fotovoltaicos instalados no solo de uma propriedade rural', description: 'Módulos sobre estrutura de solo em uma propriedade rural. O projeto precisa prever acesso para manutenção.', illustrative: true,
    credit: { author: 'Agne27', source: 'https://commons.wikimedia.org/wiki/File:Close_up_of_solar_panels_in_the_vineyard.jpg', license: 'CC BY-SA 3.0', terms: 'https://creativecommons.org/licenses/by-sa/3.0/' } },
]

export const trust = [
  { icon: ClipboardList, title: 'Projeto personalizado', text: 'Consumo, orientação solar e sombreamento entram no estudo antes da proposta.' },
  { icon: ShieldCheck, title: 'Segurança na instalação', text: 'Etapas de montagem, proteções elétricas e testes previstos no projeto.' },
  { icon: PanelsTopLeft, title: 'Equipamentos dimensionados', text: 'Módulos, inversores e componentes compatíveis com o imóvel e a operação.' },
  { icon: Wrench, title: 'Suporte após a instalação', text: 'Orientação para acompanhar a geração e cuidar do sistema ao longo do uso.' },
]

export const reviews: { name: string; quote: string; rating?: number; source?: string }[] = []
