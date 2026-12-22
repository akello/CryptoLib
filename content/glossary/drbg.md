---
title: "DRBG — детерминированный генератор случайных битов"
status: published
updated: 2026-12-22
tags: [DRBG, NIST-SP-800-90A, randomness]
summary: "Алгоритм с внутренним состоянием, который детерминированно вырабатывает биты на основе начального значения и обновлений."
related: [content/topics/randomness_in_cryptography.md, content/glossary/csprng.md, content/glossary/reseeding.md, content/glossary/entropy-conditioning.md]
---

# DRBG

**DRBG** (*Deterministic Random Bit Generator*) — детерминированный механизм, который после инициализации хранит внутреннее состояние, выдаёт псевдослучайные биты и обновляет это состояние по определённому алгоритму.

Начальный посев (*instantiate*) должен обеспечить состояние достаточной непредсказуемостью. При повторном посеве (*reseed*) в него включают свежий входной материал. Дополнительный вход может связывать выход с контекстом, но не заменяет энтропию.

NIST SP 800-90A Rev. 1 описывает механизмы Hash_DRBG, HMAC_DRBG и CTR_DRBG, а также пределы запросов и требования к посеву. В зависимости от механизма и параметров рассматриваются:

- **backtracking resistance** — защита прежних выходов при последующей компрометации состояния;
- **prediction resistance** — защита будущих выходов благодаря свежей энтропии.

Сам по себе детерминированный алгоритм не создаёт энтропию. Без качественного начального состояния он лишь воспроизводит предсказуемую последовательность.

## Источник

NIST. [SP 800-90A Rev. 1. Recommendation for Random Number Generation Using Deterministic Random Bit Generators](https://csrc.nist.gov/pubs/sp/800/90/a/r1/final).
