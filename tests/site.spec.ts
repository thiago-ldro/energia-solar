import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'

const types: Record<string,string> = {
  '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml',
  '.webp':'image/webp', '.woff2':'font/woff2',
}

test.beforeEach(async ({ page }) => {
  await page.route('https://helio.test/**', async route => {
    const path = new URL(route.request().url()).pathname
    const file = path === '/' ? 'index.html' : path.slice(1)
    await route.fulfill({ contentType: types[extname(file)] ?? 'application/octet-stream', body: await readFile(join('dist',file)) })
  })
})

test('menu móvel e trilhas alteram a vantagem em foco', async ({ page }) => {
  await page.setViewportSize({ width:390,height:844 })
  await page.goto('/')
  const menu = page.getByRole('navigation',{name:'Navegação principal'})
  const toggle = page.getByRole('button',{name:'Abrir menu'})
  await expect(menu).toBeHidden()
  await toggle.click()
  await expect(menu.getByRole('link',{name:'Serviços'})).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await page.getByRole('link',{name:'Valorização',exact:true}).click()
  await expect(page).toHaveURL(/#beneficios$/)
  const options = page.getByRole('group',{name:'Vantagens da energia solar'})
  await expect(options.getByRole('button')).toHaveCount(8)
  await expect(options.getByRole('button',{name:'Valorização do imóvel'})).toHaveAttribute('aria-pressed','true')
  await options.getByRole('button',{name:'Baixa manutenção'}).click()
  await expect(page.locator('#benefit-description')).toContainText('inspeção e limpeza')
})

test('a luz percorre as trilhas e realça a vantagem sob o cursor', async ({ page }) => {
  await page.setViewportSize({ width:1440,height:900 })
  await page.emulateMedia({ reducedMotion:'no-preference' })
  await page.goto('/')
  await expect(page.locator('.charge-light')).toHaveCSS('animation-name','collect-light')
  await page.locator('.hero-node.node-0').hover()
  const wire = page.locator('.circuit-hero .wire.is-active')
  await expect(wire).toHaveCount(1)
  await expect(wire.locator('.wire-pulse')).toHaveCSS('animation-name','current-active')
  await page.getByRole('link',{name:'Economia',exact:true}).click()
  await expect(page.locator('.energy-board')).toHaveClass(/entered/)
  await expect(page.locator('.circuit-board .wire-draw').first()).toHaveCSS('animation-name','trace-wire')
})

test('simulação imediata reage à conta e preserva informações do orçamento', async ({ page }) => {
  await page.goto('/#simulacao')
  const sim = page.getByRole('form', { name:'Simular economia' })
  const results = page.locator('.solar-output')
  await sim.getByLabel('Valor médio da conta de energia').fill('500,00')
  await sim.getByLabel('Consumo (kWh/mês)').fill('475')
  await sim.getByLabel('Instalação (R$)').fill('15.000,00')
  await sim.getByLabel('Cidade').fill('Fortaleza')
  await sim.getByLabel('Estado').selectOption('CE')
  await sim.getByLabel('Tipo de imóvel').selectOption('Residencial')
  await expect(results.getByText('Economia líquida em 25 anos')).toBeVisible()
  await expect(results.locator('.bill-slip').first().locator('.sr-only')).toHaveText(/500,00/)
  await sim.getByRole('slider').press('ArrowRight')
  await expect(results.locator('.bill-slip').first().locator('.sr-only')).not.toHaveText(/500,00/)
  await sim.getByLabel('Valor médio da conta de energia').fill('500,00')
  await page.getByRole('button', { name:'10 anos', exact:true }).click()
  await expect(page.getByRole('img', { name:/Em 10 anos/ })).toBeVisible()
  await page.getByRole('link',{name:'Quero economizar esse valor'}).click()
  const lead = page.getByRole('form',{name:'Solicitar orçamento'})
  await expect(lead.getByLabel('Tipo de projeto')).toHaveValue('Residencial')
  await expect(lead.getByLabel('Mensagem')).toHaveValue(/500,00/)
  await lead.getByLabel('Nome').fill('Ana Lima')
  await lead.getByLabel('Telefone / WhatsApp').fill('(85) 98888-0101')
  await expect(lead.getByLabel('E-mail (opcional)')).not.toHaveAttribute('required')
  await lead.getByRole('button',{name:'Revisar solicitação'}).click()
  await expect(lead.getByRole('heading',{name:'Prévia do orçamento'})).toBeFocused()
  await expect(lead.locator('pre')).toContainText('📍 Cidade: Fortaleza / CE')
  await expect(lead.locator('pre')).not.toContainText('✉️ E-mail:')
  await expect(lead.getByRole('link',{name:'Abrir WhatsApp'})).toHaveCount(0)
})

test('cenas respondem aos controles e levam ao serviço correspondente', async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' })
  await page.goto('/')
  const house = page.locator('#residencia')
  await house.getByRole('slider',{name:/Energia no circuito/}).press('End')
  await expect(house.locator('.powered')).toHaveCount(6)
  const cycle = page.locator('#ciclo-solar')
  await cycle.getByRole('slider',{name:'Horário ilustrativo'}).press('End')
  await expect(cycle.locator('.cycle-readout')).toContainText('Rede elétrica')
  await cycle.getByRole('checkbox',{name:'Com bateria'}).check()
  await expect(cycle.locator('.cycle-readout')).toContainText('Bateria com carga disponível')
  await cycle.getByRole('button', { name:'Simular apagão' }).click()
  await expect(cycle.getByRole('img', { name:/Uma lâmpada acesa pela bateria solar/ })).toBeVisible()
  await expect(cycle.locator('.blackout-bulb')).toHaveCount(1)
  await expect(cycle.getByRole('status')).toContainText('Rede indisponível')
  await cycle.getByRole('button', { name:'Restaurar energia' }).click()
  await expect(cycle.locator('.blackout-scene')).toHaveCount(0)
  await expect(cycle.getByRole('checkbox', { name:'Com bateria' })).toBeChecked()
  const system = page.locator('#sistema')
  await system.getByRole('group',{name:'Componentes do sistema'}).getByRole('button',{name:'Inversor',exact:true}).click()
  await expect(system.locator('.scene-description')).toContainText('corrente alternada')
  await page.locator('#instalacao').getByRole('button',{name:/Ativação do sistema/}).click()
  await expect(page.locator('#instalacao .stage-6')).toBeVisible()
  await page.getByRole('navigation',{name:'Serviços por tipo de imóvel'}).getByRole('link',{name:'Indústrias'}).click()
  await expect(page).toHaveURL(/#servico-industrial$/)
  await expect(page.locator('#servico-industrial')).toContainText('demanda contratada')
})

test('filtros e detalhes ilustrativos com atalho para orçamento', async ({ page }) => {
  await page.goto('/')
  const gallery = page.locator('#projetos')
  await expect(gallery.getByRole('article')).toHaveCount(3)
  await gallery.getByRole('button',{name:'Rural',exact:true}).click()
  await expect(gallery.getByRole('article')).toHaveCount(1)
  await gallery.getByRole('button',{name:/Geração em área aberta/}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await gallery.getByRole('button',{name:/Geração em área aberta/}).click()
  await page.getByRole('link',{name:'Quero um projeto assim'}).click()
  await expect(page).toHaveURL(/#contato$/)
  await expect(page.getByLabel('Tipo de projeto')).toHaveValue('Rural')
})

test('a build carrega sem erros e se adapta a cinco larguras', async ({ page }) => {
  const issues: string[] = []
  page.on('pageerror', error => issues.push(error.message))
  page.on('requestfailed', request => issues.push(request.failure()?.errorText ?? 'Falha no recurso'))
  await page.goto('/')
  await expect(page.getByRole('heading',{name:'O sol trabalha. Você economiza.'})).toBeVisible()
  await page.waitForFunction(() => document.querySelector<HTMLImageElement>('.cell-texture')?.naturalWidth)
  for (const width of [320,390,768,1024,1440]) {
    await page.setViewportSize({ width,height:860 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  expect(issues).toEqual([])
})
