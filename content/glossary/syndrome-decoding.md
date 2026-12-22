---
title: "Syndrome Decoding — поиск ошибки малого веса по синдрому"
status: published
updated: 2026-12-22
tags: [code-based, SD, NP-complete, decoding]
summary: "Вычислительная задача найти вектор заданного малого веса, соответствующий известному синдрому."
related: [content/topics/code_based_post_quantum_cryptography.md, content/glossary/linear-code.md, content/glossary/information-set-decoding.md, content/glossary/classic-mceliece.md]
---

# Syndrome Decoding

**Декодирование по синдрому** (*Syndrome Decoding*, SD) в двоичной постановке требует по проверочной матрице $H$, синдрому $s$ и порогу $t$ найти вектор $e$ такой, что

$$
He=s,\qquad \operatorname{wt}(e)\leq t.
$$

В криптографических схемах часто задают точный вес $\operatorname{wt}(e)=t$ и случайное распределение матриц и ошибок. Существуют также задача различения синдрома и структурированные варианты, например QCSD.

Общая задача существования решения NP-полна по теореме Берлекэмпа, Мак-Элиса и ван Тилборга. Это результат о худшем случае: он не доказывает трудность каждого случайного экземпляра, не задаёт конкретную экспоненциальную нижнюю границу и сам по себе не доказывает постквантовую стойкость схемы.

При оценке протокола нужно учитывать распределение открытых ключей, плотность решений, параметры веса и лучшие алгоритмы декодирования.

## Источник

E. R. Berlekamp, R. J. McEliece, H. C. A. van Tilborg. [On the Inherent Intractability of Certain Coding Problems](https://doi.org/10.1109/TIT.1978.1055873).
