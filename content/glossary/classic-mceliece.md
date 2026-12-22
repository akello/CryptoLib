---
title: "Classic McEliece — кодовый KEM на двоичных кодах Гоппы"
status: published
updated: 2026-12-22
tags: [code-based, McEliece, Niederreiter, KEM, Goppa]
summary: "Постквантовый механизм инкапсуляции ключей, использующий секретный эффективный декодер двоичного кода Гоппы."
related: [content/topics/code_based_post_quantum_cryptography.md, content/glossary/linear-code.md, content/glossary/syndrome-decoding.md, content/glossary/information-set-decoding.md, content/glossary/kem.md, content/glossary/ind-cca.md]
---

# Classic McEliece

**Classic McEliece** — KEM, развивший идеи криптосистем Мак-Элиса и Нидеррайтера. Секретный ключ содержит структуру двоичного кода Гоппы и эффективный декодер, а открытый ключ представляет код в виде, для которого предполагается трудным восстановить маловесную ошибку.

В представлении Нидеррайтера шифртекст связан с синдромом:

$$
c=H_{\rm pub}e,\qquad \operatorname{wt}(e)=t.
$$

Владелец секрета использует скрытую структуру для декодирования, а современная KEM-обёртка с хешированием и неявным отказом обеспечивает заданную модель IND-CCA.

Характерный практический профиль — очень большой открытый ключ и небольшой шифртекст. Размеры зависят от набора параметров; их нельзя сравнивать с другими KEM без учёта инфраструктуры распределения ключей.

NP-полнота общей задачи SD не является доказательством стойкости Classic McEliece. Нужны оценки ISD на соответствующих параметрах и отдельный анализ структурных атак на коды Гоппы.

## Источники

Classic McEliece team. [Спецификация и реализации](https://classic.mceliece.org/spec.html). R. J. McEliece. [A Public-Key Cryptosystem Based on Algebraic Coding Theory](https://ipnpr.jpl.nasa.gov/progress_report2/42-44/44N.PDF).
