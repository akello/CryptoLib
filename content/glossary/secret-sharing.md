---
title: "Разделение секрета — доли с заданной структурой доступа"
status: published
updated: 2026-12-24
tags: [MPC, secret-sharing, threshold]
summary: "Распределение секрета на доли так, чтобы только разрешённые коалиции могли восстановить его или выполнить разрешённую операцию."
related: [content/topics/secure_multiparty_computation.md, content/glossary/multiparty-computation.md, content/glossary/shamir-secret-sharing.md, content/glossary/beaver-triples.md, content/topics/secret_sharing.md, content/glossary/access-structure.md, content/glossary/blakley-secret-sharing.md, content/glossary/verifiable-secret-sharing.md]
---

# Разделение секрета

**Разделение секрета** выдаёт участникам доли так, что неразрешённые коалиции не получают информации о секрете в выбранной модели, а разрешённые могут восстановить его или использовать в протоколе.

В аддитивном разделении между $n$ сторонами первые $n-1$ доли выбираются независимо и равномерно, а последняя дополняет сумму:

$$
x=\sum_{i=1}^{n}x_i\pmod q.
$$

Любые $n-1$ долей совместимы с каждым возможным $x$, поэтому в этой модели они не дают о нём информации. Для восстановления нужны все $n$ долей.

Сложение разделённых значений и умножение на открытый коэффициент можно выполнять локально. Умножение двух секретов обычно требует дополнительного взаимодействия или предварительно подготовленных данных.

Разделение секрета само по себе не обеспечивает активную корректность: участник может подменить долю. Для злонамеренной модели нужны проверки, аутентификация или дополнительные криптографические механизмы.

## Источник

D. Evans, V. Kolesnikov, M. Rosulek. [A Pragmatic Introduction to Secure Multi-Party Computation](https://securecomputation.org/docs/pragmaticmpc.pdf).
