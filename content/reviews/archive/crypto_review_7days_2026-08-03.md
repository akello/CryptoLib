---
title: "Обзор IACR ePrint · 27 июля – 3 августа 2026 г."
date: "2026-08-03"
summary: "Архивный выпуск: 27 июля – 3 августа 2026 г."
status: published
tags: ["eprint", "archive"]
---

## Охват обзора

Всего свежих статей 2026 года: 25 (из них 10 выбраны как наиболее значимые). Включены только статьи, впервые опубликованные в 2026 году; статьи прошлых лет с обновлениями исключены.

| Категория | Статей в обзоре |
|---|---:|
| Криптографические протоколы | 6 |
| Атаки и криптоанализ | 5 |
| Реализация | 5 |
| Криптография с открытым ключом | 5 |
| Приложения | 2 |
| Теоретические основы | 2 |

## Атаки и криптоанализ

### Resource Estimation of the Distributed Quantum Algorithm for the Elliptic Curve Logarithm Problem

[IACR ePrint 2026/1244](https://eprint.iacr.org/2026/1244) · 2026-08-01

Квантовые ресурсные оценки атаки на ECDLP через распределённую квантовую архитектуру (DQC) — соединение малых QPU вместо монолитного квантового компьютера. Снимает узкое место по числу логических кубитов для модулярной инверсии. Ключевой ориентир для планирования постквантового перехода ECC.

> **Выбор редакции.** Атаки: конкретные ресурсные оценки распределённой квантовой атаки на ECDLP — ключевой ориентир сроков постквантового перехода.

### Cryptanalysis of the Subfield Bilinear Collision Problem

[IACR ePrint 2026/916](https://eprint.iacr.org/2026/916) · 2026-07-31

Криптоанализ допущения Subfield Bilinear Collision (SBC), введённого для MPC-in-the-Head схемы подписи Huth-Joux (Crypto 2024, улучшена на Asiacrypt 2025 через VOLE-in-the-Head). Показывает связь SBC с известными задачами и улучшает атаку на само допущение — ставит под вопрос безопасность компактной схемы подписи.

> **Выбор редакции.** Атаки: криптоанализ нового допущения SBC, введённого для компактной MPC-in-the-Head подписи (Crypto'24/Asiacrypt'25) — ставит под вопрос её обоснованность.

### Breaking Optimized HQC: The First Cache-Timing Full Decryption Oracle Key-Recovery Attack in Post-Quantum Cryptography

[IACR ePrint 2026/693](https://eprint.iacr.org/2026/693) · 2026-07-30

Первая полная атака восстановления ключа через оракул расшифрования с использованием кэш-тайминга на HQC — схему, отобранную NIST для стандартизации. Показывает, что оптимизированная (быстрая) реализация HQC уязвима на уровне исходного кода, несмотря на математическую стойкость. Критически важный результат для практического развёртывания HQC.

> **Выбор редакции.** Атаки: первая полная атака на расшифрование HQC (стандарт NIST) через кэш-тайминг. Критично для практической безопасности одного из главных постквантовых KEM.

### An Attack on High Rate McEliece Cryptosystems Using Generalized Reed Solomon Codes with Weight 2 Mask

[IACR ePrint 2026/1538](https://eprint.iacr.org/2026/1538) · 2026-07-27

Закрывает открытый вопрос об атаках на McEliece-схемы с GRS-кодами, где маскирующая матрица имеет вес 2 (ранее взламывались только веса от 1 до предыдущего предела). Расширяет класс успешно криптоанализируемых code-based конструкций high-rate McEliece.

> **Выбор редакции.** Атаки/PK: закрывает многолетний открытый вопрос об атаке на high-rate McEliece с весом маски 2.

### An analysis of a weakened version of PRISM

[IACR ePrint 2026/906](https://eprint.iacr.org/2026/906) · 2026-07-27

Анализирует ослабленную версию PRISM (PKC'25) — hash-and-sign схемы подписи на основе изогений большой простой степени. Исследует последствия хеширования сообщений на ограниченное множество степеней для стойкости схемы.


## Криптографические протоколы

### A Unified Treatment of Reachability and Indistinguishability Properties: First-Order Logic with Overwhelming Truth

[IACR ePrint 2026/143](https://eprint.iacr.org/2026/143) · 2026-08-03

Новый унифицированный формально-логический подход к верификации криптографических свойств (достижимость и неразличимость) через логику первого порядка с 'overwhelming truth'. Устраняет проблемы классического подхода при квантификации по трассам исполнения (например, паразитные свидетели типа nonce-guessing oracle). Важный вклад в инструментарий формальной верификации протоколов.

> **Выбор редакции.** Протоколы: новый унифицированный логический формализм верификации криптографических свойств, устраняющий известные артефакты квантификации по трассам.

### On the Suitability of Syndrome Decoding for Proof-of-Work under Quantum Adversaries: Design and Analysis

[IACR ePrint 2026/1526](https://eprint.iacr.org/2026/1526) · 2026-07-31

Исследует Proof-of-Work на основе задачи декодирования синдромов как альтернативу хеш-based PoW, устойчивую к квантовым атакам. Анализирует пригодность конструкции для децентрализованного консенсуса в постквантовую эпоху.

### Threshold FHE with Short Decryption Shares without a Semi-trusted Server

[IACR ePrint 2026/957](https://eprint.iacr.org/2026/957) · 2026-07-29

Пороговое полностью гомоморфное шифрование с короткими долями расшифрования, не требующее полудоверенного сервера. Убирает архитектурное допущение, которое ограничивало децентрализованное применение threshold FHE.

> **Выбор редакции.** Протоколы: пороговое FHE без полудоверенного сервера — важный шаг к полностью децентрализованному конфиденциальному вычислению.

### Efficient Single-Round Obfuscation of Search and Result Patterns in Searchable Encryption

[IACR ePrint 2026/1471](https://eprint.iacr.org/2026/1471) · 2026-07-28

Однораундовая обфускация паттернов поиска и результатов в searchable encryption. Закрывает известную утечку метаданных (access/search pattern leakage) в практичных SSE-схемах за один раунд взаимодействия.

### Validity in Responsive Byzantine Agreement

[IACR ePrint 2026/1183](https://eprint.iacr.org/2026/1183) · 2026-07-27

Исследует свойство валидности в отзывчивых (responsive) протоколах византийского консенсуса — важная теоретическая работа для дизайна блокчейн-консенсусов с оптимальной латентностью.

### PRISM with a pinch of salt: Simple, Efficient and Strong(er) hash-and-sign from isogenies

[IACR ePrint 2026/443](https://eprint.iacr.org/2026/443) · 2026-07-27

Улучшенная версия PRISM — более простая, эффективная и с усиленными гарантиями безопасности hash-and-sign схема подписи на основе изогений большой степени.


## Реализация

### Accelerating TFHE: Scalable Multiplication Algorithms and Efficient Carry Handling

[IACR ePrint 2026/810](https://eprint.iacr.org/2026/810) · 2026-07-30

Масштабируемые алгоритмы умножения и эффективная обработка переноса для TFHE. Умножение шифротекстов остаётся узким местом FHE-схем при ML-нагрузках; работа напрямую атакует эту проблему.

> **Выбор редакции.** Реализация: устраняет главное узкое место TFHE (умножение шифротекстов), важно для приватного ML.

### LazyArc: Dynamic Out-of-Order Engine for High-Throughput FHE

[IACR ePrint 2026/363](https://eprint.iacr.org/2026/363) · 2026-07-30

Динамический движок внеочередного выполнения (out-of-order) для высокопроизводительного FHE, аналогично микроархитектурным техникам классических CPU. Повышает пропускную способность вычислений на зашифрованных данных.

### Janus-FHE: Reducing Microarchitectural Leakage in GPU-Based Homomorphic Encryption

[IACR ePrint 2026/362](https://eprint.iacr.org/2026/362) · 2026-07-30

Показывает, что микроархитектурное поведение GPU при вычислениях BFV relinearization (key switching, округление, модулярная коррекция) создаёт наблюдаемые аппаратные следы даже при криптографической стойкости схемы. Предлагает меры защиты от таких утечек в GPU HE-библиотеках.

### Isochronous Fixed-Weight Sampling in Hardware

[IACR ePrint 2026/218](https://eprint.iacr.org/2026/218) · 2026-07-30

Аппаратные реализации изохронного (constant-time) сэмплирования фиксированного веса для постквантовых схем NTRU-HPS, Streamlined NTRU Prime и Classic McEliece. Устраняет тайминг-утечки при генерации ключей на аппаратном уровне.

> **Выбор редакции.** Реализация: аппаратное constant-time сэмплирование для NTRU/McEliece — закрывает класс тайминг-атак на уровне железа.

### Falcon Verify on AVX-512: Speed Records

[IACR ePrint 2026/1539](https://eprint.iacr.org/2026/1539) · 2026-07-27

Рекордно быстрая верификация подписи FALCON (NIST PQC стандарт) с использованием AVX-512 векторных инструкций. Практический вклад в ускорение постквантовых подписей на современных серверных CPU.


## Криптография с открытым ключом

### ANSA-IBKEM: Practical Quantum-Safe Identity-Based Key Encapsulation via Annular NTRU Trapdoors

[IACR ePrint 2026/1449](https://eprint.iacr.org/2026/1449) · 2026-08-03

Практичная постквантовая identity-based key encapsulation (IBKEM) на основе кольцевых NTRU-ловушек и переиспользования стандартизированной PQC-арифметики. Балансирует компактность шифротекстов, низкую вероятность отказа расшифрования и эффективное извлечение приватных ключей — три требования, которые существующие NTRU-based IBE удовлетворяли лишь частично.

> **Выбор редакции.** PK-криптография: практичная постквантовая identity-based KEM, впервые сбалансированно решающая три конкурирующих требования NTRU-IBE.

### A gentle introduction to lattice-based cryptography

[IACR ePrint 2026/1098](https://eprint.iacr.org/2026/1098) · 2026-08-02

Доступное введение в решётчатую криптографию: Kyber (ML-KEM), Dilithium (ML-DSA) и Falcon (FN-DSA) с математическим фундаментом по решёткам. Рассчитано на старшекурсников и начинающих исследователей — отличный обучающий материал по постквантовым стандартам NIST.

> **Выбор редакции.** Обучающий материал: отличное доступное введение в Kyber/Dilithium/Falcon для тех, кто хочет разобраться в математике постквантовых стандартов

### NIST. Advanced cryptography from lattice isomorphism — new constructions of IBE and FHE

[IACR ePrint 2026/465](https://eprint.iacr.org/2026/465) · 2026-07-28

Новые конструкции identity-based encryption и полностью гомоморфного шифрования на основе задачи изоморфизма решёток (LIP). Расширяет класс криптографических примитивов, выводимых из этого относительно нового постквантового допущения.

### An Attack on High Rate McEliece Cryptosystems Using GRS Codes with Weight 2 Mask

[IACR ePrint 2026/1538](https://eprint.iacr.org/2026/1538) · 2026-07-27

См. также в разделе «Атаки»: закрывает открытый случай атаки на high-rate McEliece-варианты с весом маски 2.

### Multi-key Fully Homomorphic Encryption with Non-Interactive Setup in the Plain Model

[IACR ePrint 2026/322](https://eprint.iacr.org/2026/322) · 2026-07-29

Multi-key FHE с неинтерактивной настройкой в чистой модели (без CRS/доверенной настройки). Убирает архитектурное требование, упрощая развёртывание многопользовательского FHE.


## Приложения

### CoSecRAG: Efficient Vector Similarity Search with Database and Query Privacy for RAG

[IACR ePrint 2026/1442](https://eprint.iacr.org/2026/1442) · 2026-08-01

Эффективный приватный поиск похожих векторов с защитой конфиденциальности и базы данных, и запроса — для retrieval-augmented generation (RAG) систем. Актуально на фоне растущего использования RAG в LLM-приложениях с чувствительными данными.

### ELLMo: Packing- and Depth-Aware Encrypted Transformer Inference

[IACR ePrint 2026/198](https://eprint.iacr.org/2026/198) · 2026-07-28

Приватный инференс трансформеров с учётом упаковки и глубины схемы шифрования. Продвигает практичность конфиденциального инференса LLM/трансформерных моделей поверх FHE.


## Теоретические основы

### A New Insight into Constructing Cryptographic Boolean Functions via Walsh Spectral Analysis

[IACR ePrint 2026/985](https://eprint.iacr.org/2026/985) · 2026-08-02

Единый фреймворк построения криптографических булевых функций с заданными спектральными свойствами через анализ спектра Уолша. Развивает теоретический инструментарий проектирования S-блоков и хеш-функций.

### Spectral Theory of Isogeny Graphs and Quantum Sampling of Secure Supersingular Elliptic Curves

[IACR ePrint 2026/171](https://eprint.iacr.org/2026/171) · 2026-07-30

Спектральная теория графов изогений и квантовое сэмплирование безопасных суперсингулярных эллиптических кривых. Теоретический фундамент для оценки стойкости изогенийных криптосхем и генерации безопасных параметров.

## Источники

IACR ePrint Archive · https://eprint.iacr.org/days/7 · Дата формирования: 3 августа 2026
