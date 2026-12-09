---
title: "Обзор IACR ePrint · 13–26 октября 2026 г."
date: "2026-10-26"
summary: "Архивный выпуск: 13–26 октября 2026 г."
status: published
tags: ["eprint", "archive"]
---

## Главное

 (1) первый доказуемо субэкспоненциальный классический алгоритм search-LWE с линейным числом образцов через rejection sampling на суперрешётках (2026/2640) — закрыт открытый вопрос DEL'25; асимптотический результат, не атака на стандартизированные параметры. (2) Herding-атака на хеширование сообщений в HSS/LMS и XMSS с SHA-256 — потеря до ~100 бит в формальном пределе, 39 бит для SHA-256/192 (2026/2635). (3) Одна трасса без профилирования восстанавливает ключ ML-DSA (2026/2643). (4) Ускорение матричного умножения (вкл. результат OpenAI) ускоряет решётчатое решето (2026/2622).

## Охват обзора

Всего свежих статей 2026 года с прошлого обзора (13–26 октября): 91. В обзор включены 37 наиболее содержательных, из них 10 отмечены как ключевые. Включены только статьи, впервые опубликованные в 2026 году.

| Категория | Статей в обзоре |
|---|---:|
| Атаки и криптоанализ | 8 |
| Теоретические основы | 6 |
| Криптография с открытым ключом | 6 |
| Криптографические протоколы | 6 |
| Реализация | 4 |
| Симметричная криптография | 4 |
| Приложения | 3 |

## Атаки и криптоанализ

### Subexponential Algorithms for LWE via Rejection Sampling on Superlattices

[IACR ePrint 2026/2640](https://eprint.iacr.org/2026/2640) · 2026-10-26

Закрывает открытую проблему суперрешёточной линии: Ducas–Engelberts–Loyer получили субэкспоненциальный алгоритм для ∞-SIS, но указали на препятствие к переносу на LWE; аналогичная трудность осталась недоказанной у Kirchner–Fouque. Два уточнения через rejection sampling решают её: (1) отбраковка снимает зависящий от сдвига нормировочный множитель при сэмплировании из сдвинутой масштабированной решётки; (2) случайные вспомогательные суперрешётки и отбраковка на разности двух гауссовских образцов. Итог — первый доказуемо субэкспоненциальный классический search-LWE при простом модуле и константной ширине ошибки, с линейным числом независимых образцов, тогда как primal/dual базовые оценки экспоненциальны, а прежние доказуемые BKW требуют много образцов. Как и 2026/2386 — асимптотика в специальном режиме, не атака на конкретные параметры.

> **Главная тема.** Атаки: первый доказуемо субэкспоненциальный классический search-LWE с линейным числом образцов (суперрешётки + rejection sampling). Закрыт открытый вопрос Ducas–Engelberts–Loyer и пробел Kirchner–Fouque. Асимптотика в специальном режиме — не атака на параметры ML-KEM/ML-DSA, но суперрешёточная серия (1587→1844→2386→2640) становится главной теоретической темой осени.

### A Kelsey–Kohno Attack Variant against SHA-2 Message Digests in HSS/LMS and XMSS

[IACR ePrint 2026/2635](https://eprint.iacr.org/2026/2635) · 2026-10-25

Многоцелевая second-preimage атака на хеширование сообщений в стандартизированных stateful хеш-подписях HSS/LMS и XMSS с SHA-256 и усечённым SHA-256/192 — herding-техника Kelsey–Kohno плюс expandable message Kelsey–Schneier против внутренних chaining-состояний длинных сообщений. При лимите NIST на число подписей (распределённых по любому числу ключей) стоимость в вызовах сжимающей функции для SHA-256 падает на ~100 бит в формальном пределе максимальной длины сообщения; для SHA-256/192 — на 39 бит при любой длине. Поскольку атака объединяет подписи между ключами, даже первая подпись отдельного ключа вносит вклад в экспозицию всей экосистемы. Эксплуатируется узкое chaining-состояние SHA-256. Атаки: herding-атака Kelsey–Kohno на HSS/LMS и XMSS с SHA-256 — потеря до ~100 бит в формальном пределе длины сообщения и 39 бит для SHA-256/192, с объединением подписей между ключами. Прямо касается SP 800-208 и профилей IETF.

### Non-profiled Single-Trace ML-DSA Secret Key Recovery by Horizontal Distribution Analysis

[IACR ePrint 2026/2643](https://eprint.iacr.org/2026/2643) · 2026-10-26

Единственной трассы достаточно для восстановления ключа ML-DSA (Dilithium) без профилирования и клон-устройства: сравнение наблюдаемого распределения выборок с ожидаемым распределением утечки по весу Хэмминга через гауссовскую смесь; горизонтальный характер даёт много наблюдений с одной трассы через разбиение и стекинг. Продолжение линии 2026/1904 (horizontal fusion) — планка требований к атакующему ML-DSA падает дальше. Атаки: восстановление ключа ML-DSA по одной трассе без профилирования и клон-устройства.

### When Elliptic-Curve Semiprimality Certificates Reveal Factors

[IACR ePrint 2026/2620](https://eprint.iacr.org/2026/2620) · 2026-10-26

Публичные сертификаты полупростоты (доказательство, что N = pq, без раскрытия p, q) могли бы поддерживать генерацию модулей. Формализуя их по мотивам примеров Reble и Broadhurst, авторы показывают, что эллиптико-кривые сертификаты могут утекать информацию, достаточную для факторизации, — т.е. не сохраняют трудность факторизации. Атаки: EC-сертификаты полупростоты могут раскрывать множители.

### Decision Attacks on Known-Covariance Ring-LWE via Public Gram Determinants

[IACR ePrint 2026/2638](https://eprint.iacr.org/2026/2638) · 2026-10-25

Decision-атаки на Ring-LWE с известной ковариацией через публичные определители Грама — структурная утечка, когда распределение ошибки известно противнику.

### Chosen Commitments and Certified Decoding Regions in the Adaptive Threshold Schnorr Attack

[IACR ePrint 2026/2632](https://eprint.iacr.org/2026/2632) · 2026-10-24

Уточнение адаптивных атак на пороговые Schnorr-подписи (FROST-класс) через выбранные коммитменты и сертифицированные области декодирования.

### GKS Fully Homomorphic Encryption: Security Analysis

[IACR ePrint 2026/2523](https://eprint.iacr.org/2026/2523) · 2026-10-24

Анализ безопасности FHE-схемы GKS — проверка недавно предложенной конструкции на стойкость.

### Extraction meets Distillation — cryptanalytic recovery of neural-network parameters

[IACR ePrint 2026/2628](https://eprint.iacr.org/2026/2628) · 2026-10-24

Соединяет криптоаналитическое извлечение направлений весов (ReLU → Leaky ReLU) с обучением на предсказанных метках для реконструкции полносвязных сетей — продолжение кластера «криптоанализ нейросетей».


## Теоретические основы

### Faster Matrix Multiplication Leads to Faster Lattice Sieving

[IACR ePrint 2026/2622](https://eprint.iacr.org/2026/2622) · 2026-10-24

Ссылаясь на недавнее улучшение экспоненты матричного умножения ω от OpenAI, показывает, что при достаточно малом ω эвристическое решётчатое решето ускоряется на константу в показателе под сферической эвристикой BDGL; уже с известными алгоритмами умножения поиск внутри BDGL-корзин становится субквадратичным. Неожиданный мост между прогрессом в матричном умножении (в т.ч. ИИ-найденным) и конкретной стойкостью решёточной PQC. Основания: ускорение матричного умножения (вкл. результат OpenAI) → ускорение решётчатого решета — неожиданный канал влияния ИИ-открытий на стойкость PQC.

### Nearly Optimal Hardness for CVP and NCP with Preprocessing

[IACR ePrint 2026/2634](https://eprint.iacr.org/2026/2634) · 2026-10-25

Почти оптимальная трудность CVP и ближайшего кодового слова с предобработкой (CVPP/NCPP) — базовых задач для анализа атак с предвычислением на решётки и коды.

### PPAD Hardness from SIS

[IACR ePrint 2026/2603](https://eprint.iacr.org/2026/2603) · 2026-10-22

Трудность класса PPAD (равновесия Нэша и т.п.) из SIS — продолжает линию Chen–Freitag–Jin–Wichs (STOC 2025), опуская криптографическое допущение до стандартного решёточного. Основания: PPAD-трудность из SIS.

### Quantum Cryptomania with Classical Communication without One-Way Functions

[IACR ePrint 2026/2607](https://eprint.iacr.org/2026/2607) · 2026-10-25

Квантовая криптография «cryptomania» (сильные примитивы) с классической коммуникацией без односторонних функций — развитие результатов Kretschmer о том, что в квантовом мире OWF не необходимы.

### Learning with Quantization and Worst Case Lattice Problems

[IACR ePrint 2026/2613](https://eprint.iacr.org/2026/2613) · 2026-10-23

Learning with Quantization (LWQ) — вариант LWE с квантованием — и его связь с worst-case решёточными задачами.

### On the Subtleties of Non-Malleability in IVC: Notions, Attacks and Constructions

[IACR ePrint 2026/2631](https://eprint.iacr.org/2026/2631) · 2026-10-24

Тонкости немалеабельности инкрементально проверяемых вычислений: понятия, атаки на существующие конструкции и новые построения.


## Криптография с открытым ключом

### The Exact Bit Security of Hash-Based Signatures

[IACR ePrint 2026/2626](https://eprint.iacr.org/2026/2626) · 2026-10-24

Машинно-проверенный (Lean 4) анализ битовой стойкости хеш-подписей: разные способы учёта работы противника дают разные «биты». На примере двух XMSS-инстансов — под большинством конвенций ожидаемая стойкость строгой неподделываемости, но под самой консервативной — ниже. Вместе с 2026/2635 и 2026/2624 (LMS в ideal-cipher модели) — тройной пересмотр оснований stateful хеш-подписей за неделю. PK: машинно-проверенная (Lean 4) битовая стойкость XMSS — вместе с 2026/2635 и 2026/2624 неделя пересмотра оснований stateful хеш-подписей.

### Balsamic: One-round Threshold UOV from GPU-Accelerated FHE

[IACR ePrint 2026/2604](https://eprint.iacr.org/2026/2604) · 2026-10-22

Однораундовая пороговая подпись UOV на GPU-ускоренном FHE — пороговизация многомерного финалиста NIST.

### Integer Coordinate Families and Threshold RSA Signatures for Any Prime Exponent

[IACR ePrint 2026/2601](https://eprint.iacr.org/2026/2601) · 2026-10-22

Пороговые RSA-подписи для любого простого экспонента через целочисленные координатные семейства — снимает давнее ограничение на экспоненты.

### Exact Error Bootstrapping and Comb Bootstrapping in FHEW/TFHE

[IACR ePrint 2026/2630](https://eprint.iacr.org/2026/2630) · 2026-10-24

Точный бутстрэппинг ошибки и comb-бутстрэппинг в FHEW/TFHE — вместе с 2026/2616 (Descent-PBS за пределы размерности кольца), 2026/2618 (CKKS над сопряжённо-инвариантным кольцом) и 2026/2600 — бутстрэппинг остаётся самой активной темой FHE.

### Efficient Laconic Oblivious Transfer with Malicious Security

[IACR ePrint 2026/2593](https://eprint.iacr.org/2026/2593) · 2026-10-22

Эффективный лаконичный OT со злонамеренной стойкостью — коммуникация получателя не зависит от размера его базы данных.

### Getting to the right root: radical isogenies of every degree

[IACR ePrint 2026/2595](https://eprint.iacr.org/2026/2595) · 2026-10-22

Радикальные изогении произвольной степени — расширение техники, ускоряющей CSIDH-подобные конструкции.


## Криптографические протоколы

### Highly Efficient and Round-Optimal Asymmetric PAKE

[IACR ePrint 2026/246](https://eprint.iacr.org/2026/246) · 2026-10-25

Высокоэффективный асимметричный PAKE с оптимальным числом раундов — на фоне недавнего результата о квантовой небезопасности (O)EKE (2026/2280) конструкции aPAKE с новыми доказательствами особенно актуальны.

### VeilDNS: Post-Quantum DNS Privacy from the First UDP Packet

[IACR ePrint 2026/2629](https://eprint.iacr.org/2026/2629) · 2026-10-24

Постквантовая приватность DNS с первого UDP-пакета — защита самого первого запроса без установления соединения; практически важно для PQ-миграции инфраструктуры. Протоколы: PQ-приватность DNS с первого UDP-пакета.

### The SecureDrop Protocol: End-to-End Encrypted Whistleblowing for All

[IACR ePrint 2026/1484](https://eprint.iacr.org/2026/1484) · 2026-10-22

Протокол SecureDrop (платформа анонимных сообщений для журналистов, Freedom of the Press Foundation): формальный дизайн сквозного шифрования — редкий случай публичной спецификации высокорисковой системы. Протоколы: публичная спецификация протокола SecureDrop.

### Faster and Smaller Anonymous Credentials from Standardized Signatures

[IACR ePrint 2026/2615](https://eprint.iacr.org/2026/2615) · 2026-10-25

Анонимные учётные данные поверх стандартизированных подписей — быстрее и компактнее; актуально для EUDI Wallet и подобных систем.

### Strongly Adaptive Asynchronous Byzantine Agreement with Linear Communication

[IACR ePrint 2026/2627](https://eprint.iacr.org/2026/2627) · 2026-10-26

Асинхронное византийское соглашение против сильно адаптивного противника с линейной коммуникацией — вместе с 2026/320 (статистическое асинхронное MPC с линейной коммуникацией) и 2026/2269 (consensus in one shot) — активная неделя для асинхронных протоколов.

### ANNULAR: Post-Quantum Private Transactions from Isogenies with Recursive Batch Verification

[IACR ePrint 2026/2596](https://eprint.iacr.org/2026/2596) · 2026-10-22

Постквантовые приватные транзакции на изогениях с рекурсивной батч-верификацией.


## Реализация

### HAETAE on a Diet: Less Stack, Less Time on Low-End Microcontrollers

[IACR ePrint 2026/2578](https://eprint.iacr.org/2026/2578) · 2026-10-25

Дальнейшее сокращение стека и времени HAETAE (корейский стандарт) на младших микроконтроллерах.

### AVX-512 Acceleration of SQIsign 3.0 Verification

[IACR ePrint 2026/2505](https://eprint.iacr.org/2026/2505) · 2026-10-23

AVX-512 ускорение верификации SQIsign 3.0 — серия реализационных работ по SQIsign продолжается.

### RISQrypt: Fast, Secure and Agile Hardware-Software Co-Design for PQC

[IACR ePrint 2026/312](https://eprint.iacr.org/2026/312) · 2026-10-22

Крипто-гибкий HW/SW ко-дизайн для PQC на RISC-V с учётом side-channel безопасности.

### The Good, the Bad, and the Noisy: Ring-Oscillator-Based TRNGs

[IACR ePrint 2026/2597](https://eprint.iacr.org/2026/2597) · 2026-10-22

Систематический анализ ГСЧ на кольцевых осцилляторах — качество энтропии в реальном кремнии.


## Приложения

### BitVM3: Efficient Bitcoin Bridges via Garbled Circuits

[IACR ePrint 2026/933](https://eprint.iacr.org/2026/933) · 2026-10-23

BitVM3 — эффективные Bitcoin-мосты на garbled circuits (ср. оценку их PQ-стоимости в 2026/2383).

### SoK: Private LLM Inference using Approximate Homomorphic Encryption

[IACR ePrint 2026/935](https://eprint.iacr.org/2026/935) · 2026-10-23

Систематизация приватного LLM-инференса на приближённом FHE (CKKS) — ориентирующий обзор.

### Energy Consumption of Post-Quantum Cryptography on Constrained and General-Purpose Architectures

[IACR ePrint 2026/2557](https://eprint.iacr.org/2026/2557) · 2026-10-25

Энергопотребление PQC на ограниченных и универсальных архитектурах — практический параметр, редко измеряемый.


## Симметричная криптография

### Revisiting AES Key Wrap: Forgery Bounds, Structural Observations, and Recommendations

[IACR ePrint 2026/2636](https://eprint.iacr.org/2026/2636) · 2026-10-25

NIST пересматривает SP 800-38F (AES Key Wrap KW/KWP). Авторы показывают, что заявленные в стандарте вероятности подделки не учитывают адаптивные атаки, дают корректные границы для KW, KWP и TKW и отмечают, что проверка ожидаемой длины открытого текста меняет картину. Расширенная версия технических комментариев в NIST. Симметричная: границы подделки в SP 800-38F (AES Key Wrap) не учитывают адаптивные атаки — вклад в текущую ревизию стандарта NIST.

### Pairwise Independence of Ten-Round AES

[IACR ePrint 2026/2608](https://eprint.iacr.org/2026/2608) · 2026-10-23

Попарная независимость 10-раундового AES (вместе с 2026/2304 о Gram-моментах) — продвижение в доказуемых статистических свойствах полного AES.

### Tight Post-Quantum Multi-Key Security of the FX Construction

[IACR ePrint 2026/2614](https://eprint.iacr.org/2026/2614) · 2026-10-23

Точная постквантовая многоключевая безопасность FX-конструкции (DESX-подобное усиление ключа).

### ANIMAGUS: A Provably Secure Tweakable Wide-Block Mode

[IACR ePrint 2026/229](https://eprint.iacr.org/2026/229) · 2026-10-23

Доказуемо безопасный tweakable wide-block режим — для дискового шифрования и форматосохраняющих применений.

## Источники

IACR ePrint Archive · https://eprint.iacr.org/days/14 · Дата формирования: 26 октября 2026
