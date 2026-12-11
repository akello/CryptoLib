---
title: "ML-DSA — постквантовая цифровая подпись"
status: published
updated: 2026-12-11
tags: [ML-DSA, Dilithium, FIPS-204, signatures]
summary: "Стандартизованная NIST подпись на модульных решётках, построенная по принципу Fiat–Shamir with aborts."
related: [content/topics/lattice_based_cryptography.md, content/glossary/module-lwe.md, content/glossary/sis.md, content/glossary/euf-cma.md, content/glossary/fiat-shamir.md]
---

# ML-DSA

**ML-DSA** (*Module-Lattice-Based Digital Signature Algorithm*) — схема цифровой подписи на модульных решётках. Стандартизована NIST в **FIPS 204** (2024); исходное семейство — CRYSTALS-Dilithium.

Конструкция использует принцип **Fiat–Shamir with aborts**. В упрощённой модели публичное соотношение имеет вид

$$
t=As_1+s_2,
$$

где $s_1,s_2$ — короткие секретные векторы. Подписант выбирает маску $y$, вычисляет $w=Ay$ и ответ $z=y+cs_1$ для вызова $c$, зависящего от сообщения и обязательства. Проверка опирается на

$$
Az-ct=Ay-cs_2.
$$

Попытки с неподходящим распределением или нормой отклоняются и повторяются; это важно для предотвращения утечки секрета.

## Параметры и стойкость

Наборы **ML-DSA-44**, **ML-DSA-65** и **ML-DSA-87** различаются категорией стойкости, размерами и производительностью. В анализе участвуют MLWE, MSIS и SelfTargetMSIS, а целью является EUF-CMA; SUF-CMA рассматривается отдельно.

Формальные гарантии зависят от точной версии схемы, параметров и модели доказательства.
