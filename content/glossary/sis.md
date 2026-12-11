---
title: "SIS — поиск короткого целочисленного решения"
status: published
updated: 2026-12-11
tags: [SIS, lattices, post-quantum, hash]
summary: "Задача найти ненулевой короткий вектор z с Az = 0 по модулю q."
related: [content/topics/lattice_based_cryptography.md, content/glossary/lattice.md, content/glossary/collision-resistance.md, content/glossary/ml-dsa.md]
---

# SIS

**SIS** (*Short Integer Solution*) — задача поиска короткого ненулевого решения модульной линейной системы.

Для случайной $A\in\mathbb Z_q^{n\times m}$ требуется найти

$$
z\in\mathbb Z^m\setminus\{0\},\qquad
Az\equiv0\pmod q,\qquad
\|z\|_2\le\beta.
$$

Без ограничения длины задачу можно решать линейной алгеброй. Обычно также требуется $\beta<q$, чтобы исключить тривиальный вектор $(q,0,\ldots,0)^T$.

Решения образуют $q$-арную решётку

$$
\mathcal L_q^\perp(A)=\{z\in\mathbb Z^m:Az=0\pmod q\}.
$$

## Связь с хешированием

Для $H_A(x)=Ax\pmod q$ коллизия $H_A(x)=H_A(x')$ даёт $z=x-x'$ с $Az=0$. Для битовых входов получается короткий ненулевой вектор. Так SIS связывается с коллизионной стойкостью.

Неоднородный вариант ISIS требует $Az=u\pmod q$ и используется в конструкциях подписей. Структурированные MSIS и SelfTargetMSIS имеют собственные определения и предположения.
