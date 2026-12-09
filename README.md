# CryptoLib

Открытая личная библиотека по криптографии: еженедельные обзоры IACR ePrint, тематические конспекты и глоссарий. Репозиторий является источником данных для веб-версии и Android-приложения с офлайн-доступом.

Публичная версия: https://akello.github.io/CryptoLib/

## Структура

- `content/eprint/YYYY/YYYY-MM-DD.json` — канонический источник опубликованного обзора.
- `content/eprint/YYYY/YYYY-MM-DD.{md,html,pdf}` — производные форматы, которые генерируются из JSON.
- `content/eprint/drafts/` — автоматические черновики по метаданным и аннотациям; это ещё не научные обзоры.
- `content/reviews/` — отдельные разборы и архивные выпуски в Markdown; одноимённые PDF сохраняются как оригинальная вёрстка.
- `data/eprint/inbox/` — открытые метаданные новых и обновлённых работ.
- `content/topics/` — тематические материалы.
- `content/glossary/` — термины и определения.
- `data/manifest.json` — версия контента, пути, размеры и SHA-256 файлов для синхронизации клиентов.
- `papers/` — локально предоставленные полные тексты для проверки; автоматический сборщик их не добавляет.

Для структурированных ePrint-выпусков JSON — единственный редактируемый источник. Не нужно вносить независимые правки в производные Markdown, HTML и PDF: они будут перезаписаны. Отдельные разборы и импортированные архивные выпуски в `content/reviews/` редактируются как Markdown с front matter; если рядом есть одноимённый PDF, манифест подключает его автоматически.

## Еженедельный сбор

GitHub Actions запускается **каждый понедельник в 06:15 UTC** и охватывает семь календарных дат, включая день запуска. Его также можно запустить вручную через `workflow_dispatch`.

Процесс создаёт pull request, а не публикует непроверенные выводы:

1. Получает [официальную RSS-ленту IACR ePrint](https://eprint.iacr.org/rss/rss.xml) и годовые списки.
2. Отделяет новые работы от обновлений ранее размещённых.
3. Сохраняет авторов, даты, категории, аннотации, лицензии, совпадения с ключевыми словами и точные PDF-ссылки.
4. Создаёт черновик с чек-листом полного разбора и обновляет манифест.
5. Открывает pull request для проверки.

Настройки окна, ключевых слов и user agent находятся в `config/eprint.json`. PDF автоматически не скачиваются и не добавляются в репозиторий: метаданные распространяются открыто, но лицензии самих статей различаются.

Локальный запуск:

```bash
python -m pip install -r requirements.txt
python scripts/collect_eprint.py
python scripts/build_manifest.py
```

Для воспроизводимой проверки можно зафиксировать момент и окно:

```bash
python scripts/collect_eprint.py \
  --now 2026-12-09T07:43:48Z \
  --lookback-days 4 \
  --output data/eprint/inbox/test-2026-12-09.json \
  --draft content/eprint/drafts/test-2026-12-09.md
```

Если файл черновика уже существует, сборщик сохраняет его без изменений. Автоматический повторный запуск не затирает ручную работу.

## Публикация полного обзора

1. Проверить черновик и скачать нужные статьи по точным ссылкам на PDF.
2. Прочитать полные тексты: модель, предположения, доказательства, эксперименты и ограничения.
3. Создать JSON по `schemas/eprint-review.schema.json`. Для каждой разобранной работы указать `review_basis: full_text`.
4. Сгенерировать все форматы:

   ```bash
   python scripts/render_review.py content/eprint/2026/2026-12-09.json --pdf
   ```

5. Проверить текст, ссылки и визуальную вёрстку PDF.
6. Обновить манифест:

   ```bash
   python scripts/build_manifest.py
   ```

Локально генератор PDF использует шрифты из `DAIMON_CJK_FONT_REGULAR` и `DAIMON_CJK_FONT_BOLD`. На другой машине передайте Unicode-шрифты с кириллицей явно:

```bash
python scripts/render_review.py content/eprint/2026/2026-12-09.json --pdf \
  --font-regular /path/to/DejaVuSans.ttf \
  --font-bold /path/to/DejaVuSans-Bold.ttf
```

Playwright и браузер не требуются: PDF собирается через ReportLab.

## Ручные материалы без ePrint

Тематические знания добавляются независимо от еженедельного сборщика:

1. Скопируйте `templates/manual-entry.md` в `content/topics/` или `content/glossary/` и дайте файлу понятное имя.
2. Заполните front matter: `title`, `updated`, `tags`, `summary`, `status`. Через `related` можно связать запись с другими темами, терминами и обзорами.
3. Напишите основной текст в обычном Markdown и укажите источники. Статус `draft` скрывает запись из публикации.
4. Выполните `python scripts/build_manifest.py`. При следующем `npm run dev` или `npm run build` новая запись автоматически попадёт в веб-читалку.

Сборщик ePrint не редактирует и не удаляет ручные материалы. Он работает только с `data/eprint/inbox/`, `content/eprint/drafts/` и манифестом. Примеры уже добавлены: `content/topics/zero-knowledge-basics.md` и `content/glossary/soundness.md`.

## Веб-читалка

Приложение находится в `app/`: React + TypeScript + Vite, локальные шрифты, PWA service worker. В нём есть три раздела, глобальный поиск, связи между материалами и мобильный режим чтения.

```bash
python scripts/build_manifest.py
cd app
npm install
npm run dev
```

`predev` и `prebuild` вызывают `scripts/sync_web_content.py`: опубликованные файлы копируются в статический каталог приложения, а канонические источники остаются в `content/` и `data/`.

Для production-сборки:

```bash
npm run build
```

Результат находится в `app/dist/` и публикуется на GitHub Pages. Workflow `.github/workflows/pages.yml` автоматически проверяет и собирает сайт после изменений в `main`, затем разворачивает его на https://akello.github.io/CryptoLib/. Его также можно запустить вручную через **Actions → Publish GitHub Pages → Run workflow**.

Сервисный работник предкэширует оболочку и шрифты. Кнопка **«Сохранить офлайн»** дополнительно сохраняет манифест, JSON обзоров и Markdown ручных записей. PDF кэшируются при открытии. Офлайн-режим включается только в production-сборке, а не в dev-сервере.

Браузерная проверка использует установленный Chrome:

```bash
npm run build
python -m http.server 7100 --bind 127.0.0.1 --directory dist
# В другом терминале из app/:
npm run verify:web
```

На macOS путь к Chrome определён по умолчанию; на другой системе задайте `CHROME_PATH`. Тест проходит по разделам, проверяет поиск, связи, мобильную ширину 375 px и повторное открытие без сети после очистки HTTP-кэша.

## Android

Нативный проект находится в `android/`: Kotlin, Jetpack Compose, Material 3 и Markwon. Приложение использует тот же `data/manifest.json`, что и веб-версия.

Основные возможности:

- разделы обзоров, тем и глоссария, глобальный поиск и связи между материалами;
- чтение JSON-обзоров и Markdown без сервера приложения;
- пакетное скачивание текстов во внутреннее хранилище с проверкой размера и SHA-256;
- сначала открывается последняя сохранённая версия, поэтому каталог и чтение работают без сети;
- ручное обновление и настройка HTTP(S)-адреса источника;
- внешние ссылки на оригинальные статьи и PDF.

Адрес по умолчанию задаётся свойством `libraryBaseUrl` в `android/gradle.properties` и указывает на публичный HTTPS-сайт GitHub Pages. Для локальной разработки его можно переопределить без изменения файла: `./gradlew -PlibraryBaseUrl=http://10.0.2.2:7100/ :app:assembleDebug`. В приложении адрес также можно заменить через настройки источника. Разрешение незашифрованного HTTP присутствует только в debug-варианте.

```bash
cd android
./gradlew :app:assembleDebug
./gradlew :app:testDebugUnitTest
```

Debug APK появится в `android/app/build/outputs/apk/debug/` и предназначен для разработки. В [GitHub Releases](https://github.com/akello/CryptoLib/releases) начиная с версии `0.1.1` публикуется release APK, подписанный постоянным ключом пользователя и предназначенный для прямой установки. Это не публикация в Google Play.

Release и debug имеют разные подписи, поэтому Android не обновляет один вариант поверх другого: перед переходом необходимо удалить старую версию, а её локальные скачанные материалы будут удалены. Последующие release-сборки должны подписываться тем же ключом.

Для локальной release-сборки задайте `CRYPTOLIB_RELEASE_STORE_FILE`, `CRYPTOLIB_RELEASE_STORE_PASSWORD`, `CRYPTOLIB_RELEASE_KEY_ALIAS` и `CRYPTOLIB_RELEASE_KEY_PASSWORD` через переменные окружения, не записывая секреты в проект, затем выполните:

```bash
cd android
./gradlew :app:assembleRelease :app:testReleaseUnitTest
```

APK появится в `android/app/build/outputs/apk/release/`. Перед публикацией необходимо проверить его подпись через `apksigner verify`. Каталог `android/.signing/` предназначен только для временных локальных файлов и исключён из Git.

## Проверки

```bash
python -m py_compile scripts/*.py
python scripts/render_review.py content/eprint/2026/2026-12-09.json --pdf
python scripts/build_manifest.py --generated-at 2026-12-09T12:35:00Z
```

Манифест включает только опубликованные выпуски и материалы. Черновики не попадают в список контента для клиентов. `content_version` вычисляется из отсортированных путей и SHA-256, поэтому при неизменном содержимом и заданном `--generated-at` сборка воспроизводима.
