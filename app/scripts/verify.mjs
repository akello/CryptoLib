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
const navigation = {
  reviews: /^(Обзоры и разборы|Обзоры)\s+\d+$/,
  topics: /^(Тематические конспекты|Темы)\s+\d+$/,
  glossary: /^Глоссарий\s+\d+$/,
}
const openSection = async (section) => {
  await page.getByRole('button', { name: navigation[section] }).click()
}
const assertNoOverflow = async (label) => {
  const dimensions = await page.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }))
  assert.ok(dimensions.scrollWidth <= dimensions.width, `${label}: ${JSON.stringify(dimensions)}`)
}
const assertRichDocument = async () => {
  await page.locator('.markdown-body .katex').first().waitFor()
  assert.ok(await page.locator('.markdown-body .katex').count() > 5)
  await page.locator('.markdown-body h2').first().waitFor()
  assert.equal(await page.locator('.katex-error').count(), 0)
  assert.equal(await page.locator('.markdown-body [node]').count(), 0)
  const displayMath = page.locator('.markdown-body .katex-display')
  assert.equal(await displayMath.count(), await page.locator('.markdown-body .math-scroll > .katex-display').count())
  const baseDisplay = await page.locator('.markdown-body .katex .base').first().evaluate((element) => getComputedStyle(element).display)
  assert.equal(baseDisplay, 'inline-block', 'KaTeX CSS and renderer versions must match')
}
const assertGlossaryDocument = async (entry) => {
  await page.locator('.markdown-body h2').first().waitFor()
  assert.ok(!(await page.locator('.reader-summary').textContent())?.includes('$'), `${entry.title}: формула в summary не рендерится`)
  assert.ok(await page.locator('.markdown-body p').count() >= 3, `${entry.title}: недостаточно текста`)
  assert.ok(await page.locator('.markdown-body a[href^="https://"]').count() >= 1, `${entry.title}: нет первичного источника`)
  assert.equal(await page.locator('.katex-error').count(), 0)
  assert.equal(await page.locator('.markdown-body [node]').count(), 0)
  if (['polyalphabetic-substitution', 'entropy', 'min-entropy', 'syndrome-decoding', 'isogeny', 'elliptic-curve', 'ecdsa', 'double-ratchet', 'pedersen-commitment', 'two-time-pad'].includes(entry.slug)) {
    await page.locator('.markdown-body .katex-display').first().waitFor()
  }
}

const codeTopic = 'Теоретико-кодовая криптография: математические задачи, сложность и постквантовые схемы'
const hashTopic = 'Постквантовые подписи на основе хеш-функций'
const newGlossaryEntries = [
  { slug: 'polyalphabetic-substitution', title: 'Многоалфавитная замена — выбор подстановки по позиции и ключу', topic: 'Шифр Виженера' },
  { slug: 'autokey', title: 'Автоключ — продолжение ключа данными сообщения', topic: 'Шифр Виженера' },
  { slug: 'kasiski-examination', title: 'Метод Касиски — поиск периода по повторениям', topic: 'Шифр Виженера' },
  { slug: 'rotor-cipher-machine', title: 'Роторная шифровальная машина — меняющиеся механические подстановки', topic: 'Как работала «Энигма» и как раскрыли её шифр' },
  { slug: 'straddling-checkerboard', title: 'Straddling checkerboard — разнозначная шифровальная таблица', topic: 'Шифр ВИК советской разведки' },
  { slug: 'perfect-secrecy', title: 'Совершенная секретность — независимость сообщения и шифртекста', topic: 'Клод Шеннон. «Теория связи в секретных системах»' },
  { slug: 'one-time-pad', title: 'Одноразовый блокнот — равномерный ключ на одно сообщение', topic: 'Клод Шеннон. «Теория связи в секретных системах»' },
  { slug: 'unicity-distance', title: 'Расстояние единственности — оценка длины однозначного чтения', topic: 'Клод Шеннон. «Теория связи в секретных системах»' },
  { slug: 'confusion-diffusion', title: 'Перемешивание и рассеивание — принципы построения шифров', topic: 'Клод Шеннон. «Теория связи в секретных системах»' },
  { slug: 'entropy', title: 'Энтропия Шеннона — средняя неопределённость источника', topic: 'Случайность в криптографии' },
  { slug: 'min-entropy', title: 'Мин-энтропия — неопределённость наиболее вероятного исхода', topic: 'Случайность в криптографии' },
  { slug: 'csprng', title: 'CSPRNG — криптографически стойкий генератор случайных чисел', topic: 'Случайность в криптографии' },
  { slug: 'drbg', title: 'DRBG — детерминированный генератор случайных битов', topic: 'Случайность в криптографии' },
  { slug: 'reseeding', title: 'Повторный посев — обновление состояния генератора свежей энтропией', topic: 'Случайность в криптографии' },
  { slug: 'entropy-conditioning', title: 'Кондиционирование источника энтропии — обработка сырого шума', topic: 'Случайность в криптографии' },
  { slug: 'rejection-sampling', title: 'Выборка с отбрасыванием — равномерный результат без модульного смещения', topic: 'Случайность в криптографии' },
  { slug: 'feistel-network', title: 'Сеть Фейстеля — обратимый раунд с необязательно обратимой функцией', topic: 'Блочные шифры на основе сети Фейстеля' },
  { slug: 'sp-network', title: 'SP-сеть — чередование подстановок и перестановок', topic: 'Блочные шифры на основе SP-сетей' },
  { slug: 'blind-signature', title: 'Слепая подпись — подписание скрытого от подписанта сообщения', topic: 'Слепая электронная подпись' },
  { slug: 'one-more-unforgeability', title: 'One-more unforgeability — стойкость к получению лишней подписи', topic: 'Слепая электронная подпись' },
  { slug: 'bootstrapping', title: 'Bootstrapping — обновление шифртекста для продолжения вычислений', topic: 'Полностью гомоморфное шифрование' },
  { slug: 'ring-learning-with-errors', title: 'RLWE — задача обучения с ошибками в кольце', topic: 'Полностью гомоморфное шифрование' },
  { slug: 'secret-sharing', title: 'Разделение секрета — доли с заданной структурой доступа', topic: 'Безопасные многосторонние вычисления' },
  { slug: 'shamir-secret-sharing', title: 'Схема Шамира — пороговое разделение на многочлене', topic: 'Безопасные многосторонние вычисления' },
  { slug: 'beaver-triples', title: 'Тройки Бивера — предварительная подготовка умножения в MPC', topic: 'Безопасные многосторонние вычисления' },
  { slug: 'garbled-circuit', title: 'Искажённая схема — вычисление булевой схемы на случайных метках', topic: 'Безопасные многосторонние вычисления' },
  { slug: 'sigma-protocol', title: 'Σ-протокол — обязательство, вызов и ответ', topic: 'Доказательства с нулевым разглашением' },
  { slug: 'proof-of-knowledge', title: 'Доказательство знания — возможность извлечения свидетеля', topic: 'Доказательства с нулевым разглашением' },
  { slug: 'linear-code', title: 'Линейный код — подпространство для кодирования и исправления ошибок', topic: codeTopic },
  { slug: 'syndrome-decoding', title: 'Syndrome Decoding — поиск ошибки малого веса по синдрому', topic: codeTopic },
  { slug: 'information-set-decoding', title: 'Information Set Decoding — декодирование по информационному множеству', topic: codeTopic },
  { slug: 'classic-mceliece', title: 'Classic McEliece — кодовый KEM на двоичных кодах Гоппы', topic: codeTopic },
  { slug: 'hash-based-signature', title: 'Хеш-подпись — цифровая подпись на основе хеш-функций', topic: hashTopic },
  { slug: 'wots-plus', title: 'WOTS+ — одноразовая подпись на цепочках Винтерница', topic: hashTopic },
  { slug: 'merkle-tree', title: 'Дерево Меркла — хеш-дерево с путём аутентификации', topic: hashTopic },
  { slug: 'slh-dsa', title: 'SLH-DSA — хеш-подпись без сохранения состояния', topic: hashTopic },
  { slug: 'isogeny', title: 'Изогения — отображение эллиптических кривых с ядром', topic: 'Постквантовая криптография на изогениях' },
  { slug: 'sidh-sike', title: 'SIDH и SIKE — взломанные протоколы на изогениях', topic: 'Постквантовая криптография на изогениях' },
]
assert.equal(newGlossaryEntries.length, 38)
const latestGlossaryEntries = [
  { slug: 'elliptic-curve', title: 'Эллиптическая кривая над конечным полем — группа точек', topic: 'Криптография на эллиптических кривых' },
  { slug: 'ecdlp', title: 'ECDLP — дискретное логарифмирование на эллиптической кривой', topic: 'Криптография на эллиптических кривых' },
  { slug: 'ecdh', title: 'ECDH — обмен ключами на эллиптической кривой', topic: 'Криптография на эллиптических кривых' },
  { slug: 'ecdsa', title: 'ECDSA — подпись на эллиптической кривой', topic: 'Криптография на эллиптических кривых' },
  { slug: 'eddsa', title: 'EdDSA и Ed25519 — детерминированная подпись на кривой Эдвардса', topic: 'Криптография на эллиптических кривых' },
  { slug: 'x25519', title: 'X25519 — согласование ключа на Curve25519', topic: 'Криптография на эллиптических кривых' },
  { slug: 'gost-34-10', title: 'ГОСТ 34.10 — российская цифровая подпись', topic: 'Криптография на эллиптических кривых' },
  { slug: 'fialka-m125', title: 'М-125 «Фиалка» — советская десятироторная шифровальная машина', topic: 'Шифровальная машина М-125 «Фиалка»' },
  { slug: 'cryptographic-hash-function', title: 'Криптографическая хеш-функция — дайджест с вычислительными свойствами', topic: 'Криптографические хеш-функции' },
  { slug: 'preimage-resistance', title: 'Стойкость к прообразу и второму прообразу', topic: 'Криптографические хеш-функции' },
  { slug: 'merkle-damgard', title: 'Конструкция Меркла — Дамгарда — итеративное сжатие сообщения', topic: 'Криптографические хеш-функции' },
  { slug: 'sponge-construction', title: 'Губчатая конструкция — поглощение входа и выдача результата', topic: 'Криптографические хеш-функции' },
  { slug: 'sha-2', title: 'SHA-2 — семейство хеш-функций на конструкции Меркла — Дамгарда', topic: 'Криптографические хеш-функции' },
  { slug: 'sha-3', title: 'SHA-3 — стандарт хеширования на перестановке Keccak', topic: 'Криптографические хеш-функции' },
  { slug: 'xof', title: 'XOF — функция с расширяемым выходом', topic: 'Криптографические хеш-функции' },
  { slug: 'stribog', title: '«Стрибог» — российская хеш-функция ГОСТ 34.11', topic: 'Криптографические хеш-функции' },
  { slug: 'hmac', title: 'HMAC — код аутентификации на основе хеш-функции', topic: 'Криптографические хеш-функции' },
  { slug: 'hkdf', title: 'HKDF — выработка ключей через Extract и Expand', topic: 'Криптографические хеш-функции' },
  { slug: 'memory-hard-function', title: 'Память-трудная функция — защита парольного хеширования', topic: 'Криптографические хеш-функции' },
  { slug: 'end-to-end-encryption', title: 'Сквозное шифрование — ключи только на конечных устройствах', topic: 'Сквозное шифрование в мессенджерах' },
  { slug: 'double-ratchet', title: 'Double Ratchet — двойной храповик ключей сообщений', topic: 'Сквозное шифрование в мессенджерах' },
  { slug: 'forward-secrecy', title: 'Прямая секретность — защита прошлых сеансов после компрометации', topic: 'Сквозное шифрование в мессенджерах' },
  { slug: 'post-compromise-security', title: 'Восстановление после компрометации — защита будущих сообщений', topic: 'Сквозное шифрование в мессенджерах' },
  { slug: 'pqxdh', title: 'PQXDH — постквантовое начало асинхронного сеанса Signal', topic: 'Сквозное шифрование в мессенджерах' },
  { slug: 'sender-keys', title: 'Sender Keys — групповая рассылка по ключу отправителя', topic: 'Сквозное шифрование в мессенджерах' },
  { slug: 'safety-number', title: 'Число безопасности — проверка ключей собеседника', topic: 'Сквозное шифрование в мессенджерах' },
  { slug: 'triple-ratchet', title: 'Triple Ratchet — сочетание классического и постквантового храповиков', topic: 'Сквозное шифрование в мессенджерах' },
  { slug: 'access-structure', title: 'Структура доступа — разрешённые коалиции участников', topic: 'Схемы разделения секрета' },
  { slug: 'blakley-secret-sharing', title: 'Схема Блэкли — разделение секрета через гиперплоскости', topic: 'Схемы разделения секрета' },
  { slug: 'verifiable-secret-sharing', title: 'Проверяемое разделение секрета — контроль согласованности долей', topic: 'Схемы разделения секрета' },
  { slug: 'feldman-commitment', title: 'Обязательства Фельдмана — проверка долей через показатели', topic: 'Схемы разделения секрета' },
  { slug: 'pedersen-commitment', title: 'Обязательство Педерсена — совершенное сокрытие значения', topic: 'Схемы разделения секрета' },
  { slug: 'distributed-key-generation', title: 'Распределённая генерация ключа — общий ключ без единственного дилера', topic: 'Схемы разделения секрета' },
  { slug: 'threshold-signature', title: 'Пороговая подпись — совместное подписание без сборки ключа', topic: 'Схемы разделения секрета' },
  { slug: 'proactive-secret-sharing', title: 'Проактивное разделение секрета — обновление долей между эпохами', topic: 'Схемы разделения секрета' },
  { slug: 'vernam-cipher', title: 'Шифр Вернама — сложение сообщения с ключевой лентой', topic: 'Шифр Вернама и проект «Венона»' },
  { slug: 'two-time-pad', title: 'Двухразовый блокнот — опасное повторное использование гаммы', topic: 'Шифр Вернама и проект «Венона»' },
  { slug: 'venona-project', title: '«Венона» — проект изучения советских шифртелеграмм', topic: 'Шифр Вернама и проект «Венона»' },
  { slug: 'codebook', title: 'Кодовая книга — словарь обозначений для слов и сообщений', topic: 'Шифр Вернама и проект «Венона»' },
]
assert.equal(latestGlossaryEntries.length, 39)
const verifiedGlossaryEntries = [...newGlossaryEntries, ...latestGlossaryEntries]
assert.equal(verifiedGlossaryEntries.length, 77)

try {
  await page.goto(baseURL, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Механизмы доверия: от Tamarin до ML-DSA', exact: true }).waitFor()
  check('Новый обзор загружается из JSON')
  assert.equal(await page.locator('.paper').count(), 8)
  const newPaperPdfLinks = await page.locator('.paper-links a[href$=".pdf"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')))
  assert.deepEqual(newPaperPdfLinks, ['3385', '3388', '3390', '3392', '3394', '3399', '3400', '3402'].map((id) => `https://eprint.iacr.org/2026/${id}.pdf`))
  check('Все восемь полнотекстовых разборов содержат точные ссылки на PDF')
  await assertNoOverflow('Desktop overflow')
  await page.screenshot({ path: `${qaDir}desktop.png` })
  check('Desktop: нет горизонтального переполнения')

  await page.getByRole('button', { name: /On Extending Integral Distinguishers — расширенный обзор/ }).first().click()
  await page.getByRole('heading', { name: 'Короткое резюме', exact: true }).waitFor()
  const paperPdf = page.getByRole('link', { name: 'PDF выпуска' })
  await paperPdf.waitFor()
  assert.match(await paperPdf.getAttribute('href') || '', /\.pdf$/)
  check('Импортированный Markdown-разбор открывается с оригинальным PDF')

  await page.getByRole('button', { name: /Подпись Шнора vs подпись Эль-Гамаля/ }).click()
  await page.getByRole('heading', { name: 'Подпись Шнора vs подпись Эль-Гамаля', exact: true }).waitFor()
  await assertRichDocument()
  await page.locator('.markdown-body .table-scroll table').first().waitFor()
  await page.getByRole('heading', { name: '1. Математическая база', exact: true }).waitFor()
  await page.locator('.markdown-body .table-scroll').first().scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${qaDir}desktop-schnorr.png` })
  check('Schnorr/ElGamal: формулы KaTeX, разделы и таблицы отображаются')

  await page.getByRole('button', { name: /Обзор IACR ePrint за 10 дней/ }).click()
  await page.getByRole('heading', { name: 'Обзор IACR ePrint за 10 дней', exact: true }).waitFor()
  await page.getByRole('heading', { name: /HAWK Controversy/ }).waitFor()
  await page.locator('.markdown-body .table-scroll table').first().waitFor()
  await page.locator('.markdown-body blockquote').first().waitFor()
  assert.equal(await page.getByText(/Текст восстановлен из PDF/).count(), 0)
  await page.locator('.markdown-body .table-scroll').first().scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${qaDir}desktop-archive.png` })
  check('Архивный обзор: таблица, абзацы, заголовки и комментарии читаются единообразно')

  await openSection('topics')
  const expectedTopicGroups = [
    { label: 'История', count: 5, titles: ['Как работала «Энигма» и как раскрыли её шифр', 'Шифр ВИК советской разведки', 'Шифр Виженера', 'Шифровальная машина М-125 «Фиалка»', 'Шифр Вернама и проект «Венона»'] },
    { label: 'Блочные шифры', count: 3, titles: ['Композиции шифрования и аутентификации: EtM, E&M, MtE', 'Блочные шифры на основе сети Фейстеля', 'Блочные шифры на основе SP-сетей'] },
    { label: 'Асимметричные механизмы', count: 3, titles: ['Слепая электронная подпись', 'Полностью гомоморфное шифрование', 'Криптография на эллиптических кривых'] },
    { label: 'Теория', count: 9, titles: ['Парадокс дней рождений и его применение в криптографии', 'Булевы функции в криптографии: свойства, бент-функции и современные результаты', 'Формальные модели стойкости в криптографии: IND, INT, EUF и SUF', 'Случайность в криптографии', 'Клод Шеннон. «Теория связи в секретных системах»', 'Zero-knowledge: с чего начать', 'Доказательства с нулевым разглашением', 'Криптографические хеш-функции', 'Схемы разделения секрета'] },
    { label: 'Посткванты', count: 4, titles: ['Теоретико-кодовая криптография: математические задачи, сложность и постквантовые схемы', 'Постквантовые подписи на основе хеш-функций', 'Постквантовая криптография на изогениях', 'Криптография на решётках: математические основы, предположения о сложности и постквантовые схемы'] },
    { label: 'Разное', count: 3, titles: ['Криптозащита дальномерных кодов GNSS (M-код, P(Y), SCE/SCA/NMA)', 'Безопасные многосторонние вычисления', 'Сквозное шифрование в мессенджерах'] },
  ]
  const allTopicTitles = expectedTopicGroups.flatMap((group) => group.titles)
  for (const group of [{ label: 'Все', count: 27, titles: allTopicTitles }, ...expectedTopicGroups]) {
    const button = page.locator('.topic-group-button').filter({ hasText: group.label })
    await button.waitFor()
    assert.equal((await button.locator('.topic-group-count').textContent())?.trim(), String(group.count))
    await button.click()
    assert.equal(await button.getAttribute('aria-pressed'), 'true')
    assert.equal(await page.locator('.catalog-list .entry-item').count(), group.count)
    const titles = await page.locator('.catalog-list .entry-title').allTextContents()
    assert.deepEqual([...titles].sort(), [...group.titles].sort(), `${group.label}: неверный состав группы`)
    if (group.label === 'История') await page.screenshot({ path: `${qaDir}desktop-topic-groups.png` })
  }
  await page.locator('.topic-group-button').filter({ hasText: 'Все' }).click()
  check('Группы конспектов содержат ожидаемые материалы, а «Все» восстанавливает 27 записей')

  await page.getByRole('button', { name: /Композиции шифрования и аутентификации/ }).click()
  await assertRichDocument()
  await page.locator('.markdown-body .table-scroll table').first().waitFor()
  await page.getByRole('button', { name: /Парадокс дней рождений/ }).click()
  await assertRichDocument()
  await page.locator('.markdown-body .katex-display').first().waitFor()
  check('Конспекты по AE и парадоксу дней рождений содержат отрендеренные формулы')

  await page.getByRole('button', { name: /Формальные модели стойкости/ }).click()
  await page.getByRole('heading', { name: 'Формальные модели стойкости в криптографии: IND, INT, EUF и SUF', exact: true }).waitFor()
  await assertRichDocument()
  await page.locator('.markdown-body .katex-display').first().scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${qaDir}desktop-formal-models.png` })
  check('Новый конспект по формальным моделям открывается с блоками KaTeX')

  await page.getByRole('button', { name: /Криптозащита дальномерных кодов GNSS/ }).click()
  await page.getByRole('heading', { name: 'Криптозащита дальномерных кодов GNSS (M-код, P(Y), SCE/SCA/NMA)', exact: true }).waitFor()
  check('Импортированная тематическая подборка открывается')
  await page.getByRole('button', { name: /Zero-knowledge: с чего начать/ }).click()
  await page.getByRole('heading', { name: 'Zero-knowledge: с чего начать', exact: true }).waitFor()
  check('Ручной Markdown-конспект открывается')

  const newTopicTitles = [
    'Слепая электронная подпись',
    'Блочные шифры на основе сети Фейстеля',
    'Полностью гомоморфное шифрование',
    'Безопасные многосторонние вычисления',
    'Блочные шифры на основе SP-сетей',
    'Доказательства с нулевым разглашением',
    'Шифр Виженера',
    'Случайность в криптографии',
    'Криптография на эллиптических кривых',
    'Шифровальная машина М-125 «Фиалка»',
    'Криптографические хеш-функции',
    'Сквозное шифрование в мессенджерах',
    'Схемы разделения секрета',
    'Шифр Вернама и проект «Венона»',
  ]
  for (const title of newTopicTitles) {
    await openSection('topics')
    await page.getByRole('button', { name: new RegExp(title) }).click()
    await page.getByRole('heading', { name: title, exact: true }).waitFor()
    await assertRichDocument()
    assert.ok(await page.locator('.markdown-body p').count() > 5, `${title}: недостаточно текстового содержимого`)
    assert.equal(await page.locator('.markdown-body code.language-mermaid').count(), 0, `${title}: Mermaid не поддерживается офлайн-читалкой`)
    await page.locator('.markdown-body .table-scroll table').first().waitFor()
    await assertNoOverflow(`Desktop: ${title}`)
  }
  await page.screenshot({ path: `${qaDir}desktop-new-topics.png` })
  check('Четырнадцать новых конспектов открываются с формулами, абзацами, таблицами и без переполнения')

  await openSection('glossary')
  await page.getByRole('button', { name: /Soundness — стойкость к ложному доказательству/ }).click()
  await page.getByRole('heading', { name: 'Soundness — стойкость к ложному доказательству', exact: true }).waitFor()
  await page.getByRole('button', { name: /Zero-knowledge: с чего начать/ }).click()
  await page.getByRole('heading', { name: 'Zero-knowledge: с чего начать', exact: true }).waitFor()
  check('Связь между ручными материалами работает')

  for (const entry of verifiedGlossaryEntries) {
    await openSection('glossary')
    await page.getByRole('button', { name: entry.title }).first().click()
    await page.getByRole('heading', { name: entry.title, exact: true }).waitFor()
    await assertGlossaryDocument(entry)
    await assertNoOverflow(`Desktop: ${entry.title}`)
    if (['perfect-secrecy', 'blind-signature', 'shamir-secret-sharing', 'syndrome-decoding', 'isogeny', 'ecdsa', 'double-ratchet', 'pedersen-commitment'].includes(entry.slug)) {
      await page.screenshot({ path: `${qaDir}desktop-glossary-${entry.slug}.png` })
    }
    await page.locator('.related-block').getByRole('button', { name: entry.topic, exact: true }).click()
    await page.getByRole('heading', { name: entry.topic, exact: true }).waitFor()
  }
  check('Все 77 новых терминов открываются, содержат источники и ведут к нужным конспектам')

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
  await page.waitForFunction(async () => (await (await caches.open('cryptolib-shell-v2')).keys()).length >= 70, undefined, { timeout: 10000 })
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys()
    const cache = await caches.open('cryptolib-content-v1')
    const requests = await cache.keys()
    return { keys, urls: requests.map((request) => request.url) }
  })
  for (const path of [
    ...verifiedGlossaryEntries.map((entry) => `${entry.slug}.md`),
    'zero-knowledge-basics.md',
    'authenticated_encryption_modes.md',
    'birthday_paradox_cryptography.md',
    'formal_cryptographic_security_models.md',
    'blind_signatures.md',
    'feistel_network_block_ciphers.md',
    'fully_homomorphic_encryption.md',
    'secure_multiparty_computation.md',
    'sp_network_block_ciphers.md',
    'zero_knowledge_proofs.md',
    'vigenere_cipher.md',
    'randomness_in_cryptography.md',
    'elliptic_curves.md',
    'fialka_m125.md',
    'hash_functions.md',
    'messenger_e2ee.md',
    'secret_sharing.md',
    'vernam_venona.md',
    'schnorr_vs_elgamal.md',
    'crypto_review_10days_2026-07-07.md',
    '2026-12-09.json',
    '2026-12-15.json',
    '2026-12-22.json',
  ]) {
    assert.ok(cached.urls.some((url) => url.includes(path)), `Not cached: ${path}`)
  }
  report.cache = cached
  report.serviceWorker = await page.evaluate(async () => ({
    controller: navigator.serviceWorker.controller?.scriptURL ?? null,
    registrations: (await navigator.serviceWorker.getRegistrations()).map((registration) => ({ scope: registration.scope, active: registration.active?.scriptURL })),
    shell: (await (await caches.open('cryptolib-shell-v2')).keys()).map((request) => request.url),
  }))
  assert.ok(report.serviceWorker.shell.length >= 70, 'App shell was not fully precached')
  check('Service worker и Cache Storage сохраняют новые и архивные материалы')

  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.clearBrowserCache')
  await context.setOffline(true)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.getByRole('heading', { name: 'Механизмы доверия: от Tamarin до ML-DSA', exact: true }).waitFor()
  await openSection('topics')
  await page.getByRole('button', { name: /Формальные модели стойкости/ }).click()
  await assertRichDocument()
  await openSection('topics')
  await page.getByRole('button', { name: /Полностью гомоморфное шифрование/ }).click()
  await assertRichDocument()
  await openSection('topics')
  await page.getByRole('button', { name: /Криптографические хеш-функции/ }).click()
  await assertRichDocument()
  await openSection('topics')
  await page.getByRole('button', { name: /Сквозное шифрование в мессенджерах/ }).click()
  await assertRichDocument()
  await openSection('reviews')
  await page.getByRole('button', { name: /Обзор IACR ePrint за 10 дней/ }).click()
  await page.getByRole('heading', { name: /HAWK Controversy/ }).waitFor()
  await search.fill('2026/2403')
  await page.getByRole('button', { name: /Practical and Efficient MPC from FHE/ }).first().click()
  await page.getByRole('heading', { name: 'Отправная точка: FHE-MPC по схеме Джентри', exact: true }).waitFor()
  check('После очистки HTTP-кэша новые конспекты, архив и разборы открываются офлайн')
  await context.setOffline(false)

  await page.setViewportSize({ width: 375, height: 812 })
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Обзоры и разборы', exact: true }).waitFor()
  await assertNoOverflow('Mobile catalog overflow')
  await page.screenshot({ path: `${qaDir}mobile-catalog.png` })
  check('375 px: каталог читается без горизонтального скролла')

  await page.getByRole('button', { name: /Механизмы доверия: от Tamarin до ML-DSA/ }).first().click()
  await page.getByRole('heading', { name: /Tamarin в Lean\. Когда вердикт/ }).waitFor()
  await page.screenshot({ path: `${qaDir}mobile-reader.png` })
  await assertNoOverflow('Mobile reader overflow')
  await page.getByRole('button', { name: 'К каталогу' }).click()
  await page.getByRole('heading', { name: 'Обзоры и разборы', exact: true }).waitFor()
  check('375 px: чтение и возврат к каталогу работают')

  await openSection('topics')
  const mobileHistory = page.locator('.topic-group-button').filter({ hasText: 'История' })
  await mobileHistory.click()
  assert.equal(await page.locator('.catalog-list .entry-item').count(), 5)
  await page.screenshot({ path: `${qaDir}mobile-topic-groups.png` })
  await assertNoOverflow('Mobile topic groups overflow')
  await page.getByRole('button', { name: /Шифр Виженера/ }).click()
  await page.getByRole('heading', { name: 'Шифр Виженера', exact: true }).waitFor()
  await assertRichDocument()
  await page.getByRole('button', { name: 'К каталогу' }).click()
  assert.equal(await mobileHistory.getAttribute('aria-pressed'), 'true')
  assert.equal(await page.locator('.catalog-list .entry-item').count(), 5)
  check('375 px: группа «История» сохраняется после чтения и возврата к каталогу')

  await page.locator('.topic-group-button').filter({ hasText: 'Все' }).click()
  await page.getByRole('button', { name: /Формальные модели стойкости/ }).click()
  await assertRichDocument()
  await page.locator('.markdown-body .katex-display').first().scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${qaDir}mobile-formal-models.png` })
  await assertNoOverflow('Mobile formal models overflow')
  check('375 px: формулы нового конспекта не расширяют страницу')

  for (const title of newTopicTitles) {
    await openSection('topics')
    await page.getByRole('button', { name: new RegExp(title) }).click()
    await page.getByRole('heading', { name: title, exact: true }).waitFor()
    await assertRichDocument()
    await page.locator('.markdown-body .katex-display').first().scrollIntoViewIfNeeded()
    await assertNoOverflow(`375 px: ${title}`)
  }
  await page.screenshot({ path: `${qaDir}mobile-new-topics.png` })
  check('375 px: все четырнадцать новых конспектов читаются без горизонтального переполнения')

  for (const entry of verifiedGlossaryEntries) {
    await openSection('glossary')
    await page.getByRole('button', { name: entry.title }).first().click()
    await page.getByRole('heading', { name: entry.title, exact: true }).waitFor()
    await assertGlossaryDocument(entry)
    await assertNoOverflow(`375 px: ${entry.title}`)
    if (['min-entropy', 'rejection-sampling', 'sidh-sike', 'safety-number', 'two-time-pad'].includes(entry.slug)) {
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.screenshot({ path: `${qaDir}mobile-glossary-${entry.slug}.png`, fullPage: false })
    }
  }
  check('375 px: все 77 новых терминов читаются без горизонтального переполнения')

  await openSection('topics')
  await page.getByRole('button', { name: /Композиции шифрования и аутентификации/ }).click()
  await assertRichDocument()
  await page.locator('.markdown-body .katex-display').first().scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${qaDir}mobile-authenticated-encryption.png` })
  await assertNoOverflow('Mobile AE overflow')

  await openSection('reviews')
  await page.getByRole('button', { name: /Обзор IACR ePrint за 10 дней/ }).click()
  await page.getByRole('heading', { name: /HAWK Controversy/ }).scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${qaDir}mobile-archive.png` })
  await assertNoOverflow('Mobile archive overflow')
  check('375 px: конспекты, таблицы и архивный обзор остаются читаемыми')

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
