---
title: "SLH-DSA — хеш-подпись без сохранения состояния"
status: published
updated: 2026-12-22
tags: [SLH-DSA, SPHINCS+, FIPS-205, hash-based]
summary: "Стандартизованная NIST хеш-подпись на основе SPHINCS+, использующая FORS, WOTS+ и гипердерево без счётчика одноразовых ключей."
related: [content/topics/hash_based_post_quantum_cryptography.md, content/glossary/hash-based-signature.md, content/glossary/wots-plus.md, content/glossary/merkle-tree.md, content/glossary/euf-cma.md]
---

# SLH-DSA

**SLH-DSA** (*Stateless Hash-Based Digital Signature Algorithm*) — стандарт FIPS 205, основанный на SPHINCS+. Схема сочетает подпись FORS, одноразовые ключи WOTS+ и многоуровневое гипердерево XMSS.

Рандомизатор $R$ и хеш сообщения определяют индексы нижнего дерева, листа и элементов FORS. Нижняя подпись WOTS+ удостоверяет открытый ключ FORS, а следующие уровни связывают вычисленные корни с открытым корнем `PK.root`.

Термин **stateless** означает, что подписывающая сторона не ведёт глобальный счётчик следующего свободного листа, как LMS или XMSS. Это устраняет риск повторной выдачи ключа из-за отката такого счётчика, но требует соблюдать параметры и пределы использования, установленные стандартом.

Наборы `s` имеют более короткую подпись, а `f` рассчитаны на более быстрое формирование ценой её длины. Выбор SHA-2 или SHAKE, категория стойкости и размеры ключей задаются конкретным набором FIPS 205.

## Источник

NIST. [FIPS 205. Stateless Hash-Based Digital Signature Standard](https://doi.org/10.6028/NIST.FIPS.205). 2024.
