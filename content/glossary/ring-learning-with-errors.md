---
title: "RLWE — задача обучения с ошибками в кольце"
status: published
updated: 2026-12-22
tags: [RLWE, lattices, FHE, post-quantum]
summary: "Структурированный вариант LWE, где скалярные произведения заменены операциями в кольце многочленов."
related: [content/topics/fully_homomorphic_encryption.md, content/topics/lattice_based_cryptography.md, content/glossary/lwe.md, content/glossary/module-lwe.md, content/glossary/fully-homomorphic-encryption.md]
---

# RLWE

**RLWE** (*Ring Learning With Errors*) — кольцевой вариант задачи LWE. Типичная конструкция работает в кольце

$$
R_Q=\mathbb Z_Q[X]/(X^N+1),
$$

где $N$ обычно является степенью двойки. В упрощённой записи образец имеет вид

$$
(a,b=as+e)\in R_Q^2,
$$

где $a$ выбирается случайно, $s$ — секрет, а $e$ — малый элемент ошибки. Задачи поиска $s$ и различения таких пар с равномерными формулируются раздельно для заданного распределения параметров.

Кольцевая структура позволяет компактно представлять операции и эффективно вычислять произведения многочленов. Многие шифртексты BFV, BGV и CKKS представляются парами таких многочленов.

Дополнительная структура уменьшает размеры и ускоряет операции, но одновременно меняет вычислительное предположение. Стойкость RLWE нельзя автоматически отождествлять с произвольным LWE или с одной конкретной задачей на решётке без точной редукции и набора параметров.

## Источник

R. Ko. [The Beginner’s Textbook for Fully Homomorphic Encryption](https://fhetextbook.github.io/). Главы о LWE, RLWE и схемах FHE.
