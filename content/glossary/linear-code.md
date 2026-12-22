---
title: "Линейный код — подпространство для кодирования и исправления ошибок"
status: published
updated: 2026-12-22
tags: [code-based, linear-codes, Hamming]
summary: "Линейное подпространство векторов фиксированной длины, задаваемое порождающей или проверочной матрицей."
related: [content/topics/code_based_post_quantum_cryptography.md, content/glossary/syndrome-decoding.md, content/glossary/classic-mceliece.md]
---

# Линейный код

**Линейный $[n,k]_q$-код** — $k$-мерное подпространство $C\subseteq\mathbb F_q^n$. Его можно задать порождающей матрицей $G$ или проверочной матрицей $H$:

$$
C=\{G^Tm:m\in\mathbb F_q^k\}=\ker H,\qquad HG^T=0.
$$

Вес Хэмминга $\operatorname{wt}(x)$ — число ненулевых координат, а расстояние $d_H(x,y)=\operatorname{wt}(x-y)$. Минимальное расстояние линейного кода равно минимальному весу ненулевого кодового слова:

$$
d(C)=\min_{0\ne c\in C}\operatorname{wt}(c).
$$

Код гарантированно исправляет до $\lfloor(d-1)/2\rfloor$ ошибок. Для принятого слова $y=c+e$ синдром $s=Hy=He$ не зависит от самого кодового слова и позволяет искать вектор ошибки.

Линейность удобна для вычислений, но сама не даёт эффективного общего декодера. В кодовой криптографии секретная структура отдельных кодов как раз предоставляет эффективный способ декодирования.

## Источник

E. R. Berlekamp, R. J. McEliece, H. C. A. van Tilborg. [On the Inherent Intractability of Certain Coding Problems](https://doi.org/10.1109/TIT.1978.1055873). 1978.
