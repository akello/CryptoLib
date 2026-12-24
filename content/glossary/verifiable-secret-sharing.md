---
title: "Проверяемое разделение секрета — контроль согласованности долей"
status: published
updated: 2026-12-24
tags: [VSS, secret-sharing, commitments]
summary: "Расширение разделения секрета, позволяющее участникам проверять согласованность долей и действий распределителя без раскрытия остальных долей."
related: [content/topics/secret_sharing.md, content/glossary/shamir-secret-sharing.md, content/glossary/feldman-commitment.md, content/glossary/pedersen-commitment.md]
---

# Проверяемое разделение секрета

**Проверяемое разделение секрета** (*verifiable secret sharing*, VSS) дополняет обычную выдачу долей средствами проверки их согласованности. Цель — не позволить нечестному распределителю незаметно выдать несовместимые значения разным участникам.

В схемах Фельдмана и Педерсена публикуются обязательства коэффициентов многочлена. Владелец доли проверяет локальное равенство, не раскрывая само значение остальным участникам.

Проверка отдельной доли не составляет весь протокол. Необходимы общий видимый набор обязательств, правила жалоб, исключения нарушителей и завершения, когда часть сторон недоступна или ведёт себя злонамеренно.

VSS служит основой распределённой генерации ключей и пороговых подписей. Свойства сокрытия и связывания обязательств зависят от конкретной конструкции и не всегда являются одновременно информационно-теоретическими.

## Источники

P. Feldman. [A Practical Scheme for Non-interactive Verifiable Secret Sharing](https://www.cs.umd.edu/~gasarch/TOPICS/secretsharing/feldmanVSS.pdf). T. Pedersen. [Non-Interactive and Information-Theoretic Secure Verifiable Secret Sharing](https://www.cs.cornell.edu/courses/cs754/2001fa/129.PDF).
