import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { defaults, evaluate, rub, type Field } from '../src/model.ts'
import { navigation, site, stops, festivals, preparation, photos } from '../src/trip.ts'

const errors = new WeakMap<Page, string[]>()

test.beforeEach(async ({page}) => {
  const issues: string[] = []
  errors.set(page, issues)
  page.on('pageerror', e => issues.push(e.message))
  page.on('console', m => { if (m.type() === 'error') issues.push(m.text()) })
  page.on('response', r => { if (r.status()>=400) issues.push(r.status() + ' ' + r.url()) })
  const response = await page.goto('./')
  expect(response?.status()).toBe(200)
  await expect(page.getByRole('heading', { level:1 })).toHaveAccessibleName(site.name)
  await page.evaluate(() => document.fonts.ready)
})

test.afterEach(async ({page}) => {
  expect(errors.get(page)).toEqual([])
})

const byField = (page:Page, key:Field) => page.locator('[data-field='+key+']')
const clickButton = (page:Page,name:string|RegExp) => page.getByRole('button',{name,exact:typeof name==='string'}).click()

async function checkTotals(page: Page, values = defaults) {
  const result = evaluate(values)
  await expect(page.getByTestId('grand-total')).toHaveText(rub(result.total))
  await expect(page.getByTestId('per-person')).toHaveText(rub(result.perPerson))
  await expect(page.getByTestId('logistics')).toHaveText(rub(result.logistics))
  await expect(page.getByTestId('balance')).toHaveText(rub(Math.abs(result.balancePerPerson)))
}

async function checkWidth(page: Page) {
  const dimensions = await page.evaluate(() => [document.documentElement.scrollWidth,window.innerWidth])
  expect(dimensions[0]).toBeLessThanOrEqual(dimensions[1])
}

test('Обложка, общая ссылка и навигация по каждому разделу', async ({page,isMobile,baseURL}) => {
  const base = new URL(baseURL!)
  expect(page.url()).toBe(base.href)
  await expect(page).toHaveTitle(site.name)
  await expect(page.locator('html')).toHaveAttribute('lang','ru')
  const pic = page.locator('.hero-picture.visible')
  await expect(pic).toHaveAttribute('src',base.pathname+'images/andaman.webp')
  await clickButton(page,'Следующий снимок')
  await expect(pic).toHaveAttribute('alt',photos.phangan.alt)
  await clickButton(page,'Предыдущий снимок')
  await clickButton(page,'Предыдущий снимок')
  await expect(pic).toHaveAttribute('alt',photos.phuket.alt)
  await clickButton(page,'Следующий снимок')
  await page.getByRole('link',{name:'Смотреть маршрут'}).click()
  await expect(page).toHaveURL(base.href+'#route')
  for (const [id,label] of navigation) {
    if(isMobile) await clickButton(page,'Открыть меню')
    const nav = page.getByRole('navigation',{name:isMobile ? 'Мобильное меню' : 'Разделы поездки'})
    await nav.getByRole('link',{name:label,exact:true}).click()
    await expect(page).toHaveURL(base.href+'#'+id)
    await expect(page.locator('#'+id+' h2')).toBeInViewport()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await checkWidth(page)
  }
  await page.evaluate(() => {
    let value = ''
    Object.defineProperty(navigator,'clipboard',{value:{
      writeText: async (s:string) => { value=s }, readText: async () => value,
    }})
  })
  await page.locator('header .share').click()
  await expect(page.getByText('Ссылка скопирована',{exact:true})).toBeVisible()
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(base.href)
  await page.getByRole('link',{name:'Наверх'}).click()
  await expect(page.locator('.hero h1')).toBeInViewport()
})

test('Остановки, календарь и переходы к жилью',async({page})=>{
  for (const [i, stop] of stops.entries()) {
    await page.locator('.stage').nth(i).click()
    const modal = page.getByRole('dialog')
    await expect(modal).toContainText(stop.summary)
    await expect(modal.getByRole('img')).toHaveAttribute('alt',stop.landscape.alt)
    await checkWidth(page)
    if(i===1) {
      await clickButton(page,'По дням')
      await expect(page.locator('.day-content')).toContainText('Jungle Experience')
      await expect(page.locator('.day-content .mini-leg')).toHaveCount(2)
      await clickButton(page,'Этапы')
    } else if (stop.id==='samui') {
      await modal.getByRole('link',{name:'К жилью'}).click()
      await expect(page.locator('#stay-samui')).toHaveJSProperty('open',true)
      await expect(page.locator('#stay-samui summary')).toBeInViewport()
    } else {
      await page.keyboard.press('Escape')
    }
    await expect(modal).toHaveCount(0)
  }
  await clickButton(page,'Календарь')
  const cells=page.locator('.date-cell')
  await expect(cells).toHaveCount(17)
  for(let i=0;i<17;i++) {
    await cells.nth(i).click()
    await expect(page.locator('.day-head .overline')).toHaveText('День '+(i+1)+' из 17')
    await expect(page.locator('.day-content > p')).not.toBeEmpty()
  }
  await expect(page.locator('.day-content')).toContainText('11:04')
  await expect(page.getByRole('button',{name:'Следующий день'})).toBeDisabled()
  await clickButton(page,'Предыдущий день')
  await expect(page.locator('.day-head h3')).toContainText('3 апреля')
  await cells.nth(1).click()
  await expect(page.locator('.day-content')).toContainText('17:50')
  await expect(cells.nth(1).locator('.lucide-ship')).toHaveCount(0)
  for (const festival of festivals) {
    await clickButton(page,new RegExp(festival.name))
    await expect(page.locator('.day-content')).toContainText('Предварительно')
    await expect(page.locator('.day-party a')).toHaveAttribute('href',festival.url)
  }
})

test('Транспорт, статусы, три варианта без подставных объявлений',async({page})=>{
  await expect(page.locator('.leg')).toHaveCount(6)
  await expect(page.locator('.leg .warning')).toContainText('11:04')
  for (const summary of await page.locator('.leg summary').all()) await summary.click()
  await expect(page.locator('.timeline')).toContainText('до пирса')
  await expect(page.locator('.transport-summary')).toContainText('Покупка не подтверждена')
  for (const summary of await page.locator('.stay summary').all()) await summary.click()
  await expect(page.locator('#stay-samui .listing')).toHaveCount(stops[2].listings.length)
  await expect(page.locator('#stay-phangan')).toContainText('Оплата не подтверждена')
  await expect(page.locator('#stay-arrival')).toContainText('без завтрака')
  const missing = stops.flatMap(s=>s.listings).filter(l=>!l.url).length
  await expect(page.locator('.empty-listing:disabled')).toHaveCount(missing)
  await expect(page.locator('.listing a[href="#"]')).toHaveCount(0)
  await checkWidth(page)
  await page.reload()
  await page.goto('./#stay-samui')
  await expect(page.locator('#stay-samui')).toHaveJSProperty('open',true)
})

test('Калькулятор, пустой ввод, курсы, персональный лимит и сброс',async({page})=>{
  await checkTotals(page)
  await clickButton(page,'Добавить участника')
  await checkTotals(page,{...defaults,people:defaults.people+1})
  await clickButton(page,'Убрать участника')
  const custom = {...defaults}
  const edits:Partial<typeof defaults> = {
    people:5,USD:86.25,EUR:93.3,THB:2.86,limit:204000,international:198900,domestic:71400,
    ferry:11111,arrival:65.3,phangan:456,samui:931.7,phuket:610.5,food:45100,parties:22000,
    sports:14500,taxi:6000,insurance:11000,rent:450,fuel:1700,daysPhangan:3,daysSamui:5,daysPhuket:2,
  }
  for(const name of Object.keys(edits) as Field[]) {
    const field = byField(page,name)
    if (!await field.isVisible()) await field.locator('xpath=ancestor::div[contains(@class,"expense-row")]/button').click()
    const amount = edits[name]!
    await field.fill(String(amount).replace('.',','))
    await field.press('Enter')
    custom[name]=amount
    await checkTotals(page,custom)
  }
  await expect(page.locator('.balance')).toContainText('Сверх лимита')
  await expect(page.locator('#bikes .night-count')).toContainText('10 дней')
  await checkWidth(page)
  for(const bad of ['0','-1','1,5','', 'abc','100']) {
    await byField(page,'people').fill(bad)
    await expect(byField(page,'people')).toHaveAttribute('aria-invalid','true')
    await checkTotals(page,custom)
  }
  await byField(page,'people').blur()
  await page.reload()
  await checkTotals(page,custom)
  await page.locator('#budget button.reset').click()
  await clickButton(page,'Отмена')
  await checkTotals(page,custom)
  await page.locator('#budget button.reset').click()
  await page.getByRole('dialog').getByRole('button',{name:'Сбросить'}).click()
  await checkTotals(page)
  await page.reload()
  await checkTotals(page)
})

test('Планы отдыха, раздельные осмотры, чек-лист и локальное сохранение',async({page})=>{
  const activities = page.locator('#activities')
  for(const [name,part] of [['Самуи','падел'],['Пхукет','сёрфинг'],['Панган','Full Moon Party']]){
    await activities.getByRole('button',{name}).click()
    await expect(activities).toContainText(part)
  }
  await activities.locator('summary').click()
  await expect(activities).toContainText('перенос')
  const prep = page.locator('#checklist input')
  const inspection = page.locator('#bikes .check-list input')
  const ss = page.locator('#bikes .switcher')
  await inspection.nth(0).check()
  await ss.getByText('Самуи').click()
  await expect(inspection.nth(0)).not.toBeChecked()
  await inspection.nth(1).check()
  await prep.nth(0).check()
  await byField(page,'people').fill('6')
  await page.reload()
  await expect(inspection.nth(0)).toBeChecked()
  await expect(inspection.nth(1)).not.toBeChecked()
  await expect(prep.nth(0)).toBeChecked()
  await ss.getByText('Самуи').click()
  await expect(inspection.nth(1)).toBeChecked()
  await clickButton(page,'Сбросить осмотр')
  await page.getByRole('dialog').getByRole('button',{name:'Сбросить'}).click()
  await expect(inspection.nth(1)).not.toBeChecked()
  await ss.getByText('Панган').click()
  await expect(inspection.nth(0)).toBeChecked()
  const n = preparation.flatMap(g=>g.tasks).length
  for(let i=1;i<n;i++) await prep.nth(i).check()
  await expect(page.getByRole('progressbar')).toHaveJSProperty('value',n)
  await expect(page.locator('.progress-summary')).toContainText('Всё готово!')
  await clickButton(page,'Сбросить чек-лист')
  await page.getByRole('dialog').getByRole('button',{name:'Сбросить'}).click()
  await expect(page.getByRole('progressbar')).toHaveJSProperty('value',0)
  await expect(inspection.nth(0)).toBeChecked()
  await expect(byField(page,'people')).toHaveValue('6')
})

test('Нет зависимости от хранилища и разрешения буфера обмена',async({page,baseURL})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(window,'localStorage',{get:()=>{throw new DOMException('Denied','SecurityError')}})
    Object.defineProperty(navigator,'clipboard',{value:undefined})
  })
  await page.reload()
  await checkTotals(page)
  await expect(page.locator('#budget .personal-note')).toContainText('недоступно')
  await clickButton(page,'Добавить участника')
  await checkTotals(page,{...defaults,people:defaults.people+1})
  await page.locator('header .share').click()
  await expect(page.getByRole('dialog').getByRole('textbox')).toHaveValue(baseURL!)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('Нет битых якорей, картинок или небезопасных переходов',async({page,baseURL})=>{
  await clickButton(page,'Фото и иллюстрации')
  await expect(page.getByRole('dialog').locator('.photo-credit')).toHaveCount(Object.keys(photos).length)
  const checks=await page.evaluate(async () => {
    const links=Array.from(document.links)
    const images=Array.from(document.images)
    for (const img of images) img.loading='eager'
    await Promise.all(images.map(img=>img.decode()))
    return {
      bad: links.filter(a=>a.origin===location.origin && !document.getElementById(a.hash.slice(1))).map(a=>a.href),
      external: links.filter(a=>a.origin!==location.origin).map(a=>[a.protocol,a.target,a.rel]),
      images: images.map(img=>[img.src,img.naturalWidth>0]),
    }
  })
  expect(checks.bad).toEqual([])
  for(const link of checks.external) expect(link).toEqual(['https:','_blank','noopener noreferrer'])
  for(const [source,ok] of checks.images) {
    expect(String(source).startsWith(baseURL!+'images/')).toBeTruthy()
    expect(ok).toBeTruthy()
  }
  await clickButton(page,'Закрыть')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('Контент помещается на телефоне, планшете и широком экране',async({page,isMobile})=>{
  const widths=isMobile?[320,360,375,390,412,480,540]:[561,640,760,768,820,999,1001,1024,1210,1280,1536,1920]
  await page.locator('#stay-samui summary').click()
  for (const width of widths) {
    await page.setViewportSize({width,height:860})
    await checkWidth(page)
    const overlap = await page.evaluate(()=>{
      const logo=document.querySelector('header .brand')!.getBoundingClientRect()
      const nav=document.querySelector('.main-nav')!.getBoundingClientRect()
      const end=document.querySelector('.header-actions')!.getBoundingClientRect()
      const year=document.querySelector('.year')!.getBoundingClientRect()
      const action=document.querySelector('.hero-action')!.getBoundingClientRect()
      const gallery=document.querySelector('.gallery')!.getBoundingClientRect()
      return (nav.width>0 && (logo.right>nav.left || nav.right>end.left)) ||
        year.right>innerWidth || (action.bottom>gallery.top && action.right>gallery.left)
    })
    expect(overlap,'Ширина '+width).toBeFalsy()
  }
})

test('Доступные элементы управления и читаемые подписи',async({page})=>{
  const audit = async () => {
    const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    const issues=result.violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])])
    expect(issues).toEqual([])
  }
  await audit()
  await clickButton(page,'Календарь')
  await page.locator('#stay-samui summary').click()
  await page.getByRole('button',{name:/Изменить — Проживание/}).click()
  await audit()
})
