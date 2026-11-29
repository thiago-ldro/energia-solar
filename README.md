# Hélio Solar

Site institucional e comercial para energia fotovoltaica. A experiência liga um módulo flutuante a uma rede de vantagens e a maquetes interativas de residência, cidade, instalação e componentes fotovoltaicos. Inclui ciclo dia e noite, medidor, comparação antes e depois, simulador financeiro, galeria com filtros e ficha de orçamento.

A marca Hélio Solar, o módulo e as imagens de instalações são demonstrativos. Projetos ilustrativos ficam identificados na galeria. Avaliações aparecem apenas quando cadastradas.

## Executar e testar

Requer Node.js 22.16 ou superior.

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm run preview
```

Para os testes de interface, use `npx playwright install chromium`, gere a build com `npm run build` e execute `npm run test:e2e`. O Playwright lê os arquivos de `dist` em uma origem reservada para testes, sem enviar solicitações a serviços externos. Para usar um Chromium instalado no sistema, defina `PLAYWRIGHT_CHROMIUM_EXECUTABLE` com o caminho do binário.

## Personalizar

- Em `src/data.ts`, atualize a marca, os canais oficiais, os serviços, os projetos e os depoimentos autorizados. Ative os dados reais alterando `company.demo` para `false` e cadastrando os projetos com `illustrative: false`.
- Substitua o logotipo em `public/marca.svg` e as imagens em `public/images`. A galeria aceita imagem, categoria, descrição, localização e texto alternativo. Renomeie os arquivos na configuração se usar novos caminhos.
- Configure `company.mapsUrl` para o link da localização e, opcionalmente, `company.mapEmbedUrl` para a URL HTTPS de incorporação. O mapa só faz requisições depois que o visitante escolhe carregá-lo.
- Em `index.html`, revise o título, a descrição e os dados de compartilhamento. Retire o `noindex` após validar o domínio e as informações da empresa. A paleta fica nas variáveis iniciais de `src/styles.css`.

## Simulação e contato

O simulador calcula o cenário imediatamente, sem cadastro. Compara tarifas constantes, autoconsumo, compensação com Fio B, encargos fixos e disponibilidade, dimensionamento preliminar, degradação e manutenção. O gráfico inclui a instalação e o custo anual de manutenção. Cidade e distribuidora seguem na mensagem de orçamento para validar o cenário com dados locais.

Edite o ano-base, as premissas padrão e o fator ambiental em `src/projection.ts`. Para habilitar a projeção de CO₂, cadastre um fator documentado em kg por kWh e a URL da fonte. As fotografias da abertura, do circuito de vantagens e da galeria são referências externas. As atribuições e licenças Creative Commons aparecem junto à foto da abertura, no circuito e no detalhe de cada instalação. Os arquivos de referência foram redimensionados e convertidos para WebP.

Copie `.env.example` para `.env.local` ou configure as seguintes variáveis no serviço de deploy:

- `VITE_WHATSAPP` recebe o número oficial com DDI e DDD, somente dígitos. A ficha abre o WhatsApp com o texto preenchido para o visitante confirmar.
- `VITE_LEAD_ENDPOINT` recebe uma URL HTTPS opcional para enviar o orçamento ao serviço da empresa. A aplicação faz um POST JSON contendo `name`, `phone`, `email`, `city`, `type` e `message`. Configure o serviço para validar os dados, tratar abusos e permitir a origem do site por CORS. O navegador só exibe a confirmação quando o endpoint aceita o pedido e responde HTTP 2xx com `{"success":true}`.
- `company.email` habilita uma opção de abrir o aplicativo de e-mail com a solicitação preparada.

Variáveis `VITE_` ficam públicas no JavaScript final. Mantenha credenciais no serviço de atendimento. Sem canais oficiais configurados, a ficha exibe a prévia para revisão e cópia. O site não persiste os dados preenchidos nem inclui analytics.

## Deploy

Importe o repositório na Vercel ou na Netlify. As configurações incluídas executam `npm run build` e publicam `dist`. Depois de cadastrar os canais oficiais, gere uma nova build e confirme o recebimento de um orçamento de teste.
