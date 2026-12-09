import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:7100/'
const executablePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const qaDir = new URL('../qa/', import.meta.url).pathname
await mkdir(qaDir, { recursive: true })

const browser = await chromium.launch({ executablePath, headless: true })
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  serviceWorkers: 'allow',
  locale: 'ru-RU',
})
const page = await context.newPage()
const consoleErrors = []
const notFound = []
page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()) })
page.on('pageerror', (error) => consoleErrors.push(error.message))
page.on('response', (response) => { if (response.status() === 404) notFound.push(response.url()) })

const report = { checks: [], consoleErrors, notFound }
const check = (name) => { report.checks.push(name); console.log(`OK: ${name}`) }

try {
  await page.goto(baseURL, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Скрытые параметры и явные границы', exact: true }).waitFor()
  check('Опубликованный обзор загружается из JSON')
  const dimensions = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }))
  assert.ok(dimensions.scrollWidth <= dimensions.width, `Desktop overflow: ${JSON.stringify(dimensions)}`)
  await page.screenshot({ path: `${qaDir}desktop.png` })
  check('Desktop: нет горизонтального переполнения')

  await page.getByRole('button', { name: /On Extending Integral Distinguishers — расширенный обзор/ }).first().click()
  await page.getByRole('heading', { name: 'Короткое резюме', exact: true }).waitFor()
  await page.getByRole('link', { name: 'PDF выпуска' }).waitFor()
  check('Импортированный Markdown-разбор открывается с оригинальным PDF')

  await page.getByRole('button', { name: /Тематические конспекты 4/ }).click()
  await page.getByRole('button', { name: /Композиции шифрования и аутентификации/ }).click()
  await page.getByText('IND-CPA + INT-CTXT ⇒ IND-CCA', { exact: true }).waitFor()
  await page.getByRole('button', { name: /Парадокс дней рождений/ }).click()
  await page.getByText('n_50% ≈ √(2N ln 2) ≈ 1,1774√N', { exact: true }).waitFor()
  check('Новые конспекты открываются с читаемыми формулами')
  await page.getByRole('button', { name: /Криптозащита дальномерных кодов GNSS/ }).click()
  await page.getByRole('heading', { name: 'Криптозащита дальномерных кодов GNSS (M-код, P(Y), SCE/SCA/NMA)', exact: true }).waitFor()
  check('Импортированная тематическая подборка открывается')
  await page.getByRole('button', { name: /Zero-knowledge: с чего начать/ }).click()
  await page.getByRole('heading', { name: 'Zero-knowledge: с чего начать', exact: true }).waitFor()
  check('Ручной Markdown-конспект открывается')
  await page.getByRole('button', { name: /Глоссарий 1/ }).click()
  await page.getByRole('heading', { name: 'Soundness — стойкость к ложному доказательству', exact: true }).waitFor()
  await page.getByRole('button', { name: /Zero-knowledge: с чего начать/ }).click()
  await page.getByRole('heading', { name: 'Zero-knowledge: с чего начать', exact: true }).waitFor()
  check('Связь между ручными материалами работает')

  const search = page.getByRole('textbox', { name: 'Поиск по всей библиотеке' })
  await search.fill('2026/3227')
  const result = page.getByRole('button', { name: /Скрытые параметры и явные границы/ }).first()
  await result.waitFor()
  await result.click()
  await page.getByRole('heading', { name: /Нечёткий PSI/ }).waitFor()
  check('Глобальный поиск по ePrint ID открывает нужный обзор')
  await search.fill('термин-которого-точно-нет')
  await page.getByRole('heading', { name: 'Ничего не найдено', exact: true }).waitFor()
  await page.getByRole('button', { name: 'Сбросить поиск' }).click()
  check('Пустой результат и сброс поиска работают')

  await page.getByRole('button', { name: 'Сохранить офлайн', exact: true }).click()
  await page.getByRole('button', { name: 'Всё офлайн', exact: true }).waitFor({ timeout: 15000 })
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.waitForFunction(async () => (await (await caches.open('cryptolib-shell-v2')).keys()).length >= 18, undefined, { timeout: 10000 })
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys()
    const cache = await caches.open('cryptolib-content-v1')
    const requests = await cache.keys()
    return { keys, urls: requests.map((request) => request.url) }
  })
  assert.ok(cached.urls.some((url) => url.includes('zero-knowledge-basics.md')))
  assert.ok(cached.urls.some((url) => url.includes('authenticated_encryption_modes.md')))
  assert.ok(cached.urls.some((url) => url.includes('birthday_paradox_cryptography.md')))
  assert.ok(cached.urls.some((url) => url.includes('2026-12-09.json')))
  report.cache = cached
  report.serviceWorker = await page.evaluate(async () => ({
    controller: navigator.serviceWorker.controller?.scriptURL ?? null,
    registrations: (await navigator.serviceWorker.getRegistrations()).map((registration) => ({ scope: registration.scope, active: registration.active?.scriptURL })),
    shell: (await (await caches.open('cryptolib-shell-v2')).keys()).map((request) => request.url),
  }))
  assert.ok(report.serviceWorker.shell.length >= 18, 'App shell was not fully precached')
  check('Service worker и Cache Storage сохраняют JSON, Markdown и манифест')

  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.clearBrowserCache')
  await context.setOffline(true)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.getByRole('heading', { name: 'Скрытые параметры и явные границы', exact: true }).waitFor()
  await page.getByRole('button', { name: /Тематические конспекты 4/ }).click()
  await page.getByRole('button', { name: /Zero-knowledge: с чего начать/ }).click()
  await page.getByRole('heading', { name: 'Zero-knowledge: с чего начать', exact: true }).waitFor()
  await page.getByRole('button', { name: /Парадокс дней рождений/ }).click()
  await page.getByText('n_50% ≈ √(2N ln 2) ≈ 1,1774√N', { exact: true }).waitFor()
  check('После отключения сети приложение, старый и новый конспекты открываются повторно')
  await search.fill('2026/2403')
  await page.getByRole('button', { name: /Practical and Efficient MPC from FHE/ }).first().click()
  await page.getByRole('heading', { name: 'Отправная точка: FHE-MPC по схеме Джентри', exact: true }).waitFor()
  check('Импортированный разбор доступен офлайн')
  await context.setOffline(false)

  await page.setViewportSize({ width: 375, height: 812 })
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Обзоры и разборы', exact: true }).waitFor()
  const mobileDimensions = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }))
  assert.ok(mobileDimensions.scrollWidth <= mobileDimensions.width, `Mobile overflow: ${JSON.stringify(mobileDimensions)}`)
  await page.screenshot({ path: `${qaDir}mobile-catalog.png` })
  check('375 px: каталог читается без горизонтального скролла')

  await page.getByRole('button', { name: /Скрытые параметры и явные границы/ }).first().click()
  await page.getByRole('heading', { name: 'Скрытые параметры и явные границы', exact: true }).waitFor()
  await page.getByRole('heading', { name: /Hotwire\. Как связать/ }).waitFor()
  await page.screenshot({ path: `${qaDir}mobile-reader.png` })
  const readerDimensions = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }))
  assert.ok(readerDimensions.scrollWidth <= readerDimensions.width, `Mobile reader overflow: ${JSON.stringify(readerDimensions)}`)
  await page.getByRole('button', { name: 'К каталогу' }).click()
  await page.getByRole('heading', { name: 'Обзоры и разборы', exact: true }).waitFor()
  check('375 px: чтение и возврат к каталогу работают')

  await page.getByRole('button', { name: /Темы 4/ }).click()
  await page.getByRole('button', { name: /Композиции шифрования и аутентификации/ }).click()
  await page.getByText('IND-CPA + INT-CTXT ⇒ IND-CCA', { exact: true }).waitFor()
  await page.screenshot({ path: `${qaDir}mobile-authenticated-encryption.png`, fullPage: true })
  const topicDimensions = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }))
  assert.ok(topicDimensions.scrollWidth <= topicDimensions.width, `Mobile topic overflow: ${JSON.stringify(topicDimensions)}`)
  check('375 px: новый конспект и формулы не вызывают горизонтальный скролл')

  assert.deepEqual(notFound, [], `404 responses: ${notFound.join(', ')}`)
  assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join(' | ')}`)
  check('Нет ошибок консоли и HTTP 404')

  report.performance = await page.evaluate(() => {
    const resources = performance.getEntriesByType('resource')
    return {
      requests: resources.length,
      encodedBytes: resources.reduce((sum, resource) => sum + (resource.encodedBodySize || 0), 0),
    }
  })
  report.status = 'passed'
} catch (error) {
  report.status = 'failed'
  report.failure = error.stack
  throw error
} finally {
  await writeFile(`${qaDir}report.json`, JSON.stringify(report, null, 2))
  await browser.close()
}
