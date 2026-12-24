---
title: "Birthday bound — граница дней рождений"
status: published
updated: 2026-12-24
tags: [birthday-bound, hash, collisions, probability]
summary: "Появление совпадений после порядка квадратного корня от размера пространства случайных значений."
related: [content/topics/birthday_paradox_cryptography.md, content/topics/code_based_post_quantum_cryptography.md, content/topics/feistel_network_block_ciphers.md, content/glossary/collision-resistance.md, content/glossary/information-set-decoding.md, content/topics/hash_functions.md, content/glossary/cryptographic-hash-function.md]
---

# Граница дней рождений

**Граница дней рождений** — квадратичная зависимость числа случайных выборок от вероятности хотя бы одного совпадения. В пространстве из $N$ значений совпадение становится существенно вероятным уже после порядка $\sqrt N$ выборок.

Для $n$ независимых равномерных значений:

$$
P_{\mathrm{coll}}(n)=1-\prod_{i=0}^{n-1}\left(1-\frac{i}{N}\right)
\approx1-e^{-n(n-1)/(2N)}.
$$

Вероятность около $1/2$ достигается при

$$
n\approx1{,}1774\sqrt N.
$$

Для $b$-битной хеш-функции $N=2^b$, поэтому общий поиск коллизии имеет масштаб $2^{b/2}$.

## Где возникает

Границу учитывают не только для хешей, но и при анализе случайных идентификаторов, тегов, блоков шифртекста, nonce и режимов шифрования. Однако «парадокс дней рождений» не даёт универсального ответа для любого алгоритма: распределение значений, модель противника, повторные запросы и конкретная конструкция могут менять итоговую оценку.
