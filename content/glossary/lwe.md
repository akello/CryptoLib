---
title: "LWE — обучение с ошибками"
status: published
updated: 2026-12-22
tags: [LWE, lattices, post-quantum, encryption]
summary: "Задача восстановления секрета или различения шумных линейных уравнений по модулю q."
related: [content/topics/lattice_based_cryptography.md, content/topics/fully_homomorphic_encryption.md, content/glossary/module-lwe.md, content/glossary/ring-learning-with-errors.md, content/glossary/ml-kem.md, content/glossary/lattice.md]
---

# LWE

**LWE** (*Learning With Errors*) — задача о системе линейных уравнений с небольшой ошибкой.

Для секрета $s\in\mathbb Z_q^n$, случайных $a_i$ и ошибок $e_i$ из заданного распределения выдаются пары

$$
(a_i,b_i),\qquad b_i=\langle a_i,s\rangle+e_i\pmod q.
$$

В матричной форме:

$$
b=As+e\pmod q.
$$

Различают:

- **Search-LWE** — восстановить секрет $s$;
- **Decision-LWE** — отличить $(A,As+e)$ от $(A,u)$ с равномерным $u$.

Без ошибки секрет при достаточном числе уравнений восстанавливается линейной алгеброй. Шум превращает задачу в декодирование и связывает её с задачей ближайшего вектора.

## На что влияют параметры

Размерность, модуль, распределения секрета и ошибки, число образцов и структура матрицы определяют практическую сложность. Редукции от задач на решётках дают теоретическую связь, но не заменяют оценку конкретных атак и параметров.
