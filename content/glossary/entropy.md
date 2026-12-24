---
title: "Энтропия Шеннона — средняя неопределённость источника"
status: published
updated: 2026-12-24
tags: [entropy, Shannon, randomness]
summary: "Средняя неопределённость дискретной случайной величины, измеряемая в битах при логарифме по основанию два."
related: [content/topics/randomness_in_cryptography.md, content/topics/shannon_secrecy_systems.md, content/glossary/min-entropy.md, content/glossary/unicity-distance.md, content/topics/secret_sharing.md, content/topics/vernam_venona.md]
---

# Энтропия Шеннона

Для случайной величины $X$ с вероятностями исходов $p_x$ **энтропия Шеннона** равна

$$
H(X)=-\sum_{x:p_x>0}p_x\log_2p_x.
$$

Единица измерения — бит. Для $n$ независимых равномерных битов энтропия равна $n$. Условная энтропия $H(X\mid Y)$ измеряет среднюю остаточную неопределённость $X$ после наблюдения $Y$.

Энтропия описывает распределение, а не отдельную строку. Длинная последовательность с большим числом различных символов может быть полностью предсказуемой и потому непригодной для ключей.

Средняя энтропия не всегда достаточна для оценки вероятности угадать значение с первой попытки: для этого обычно используют мин-энтропию.

## Источники

C. E. Shannon. [A Mathematical Theory of Communication](https://llp.mit.edu/6S197/resources/entropy.pdf). [RFC 4086. Randomness Requirements for Security](https://www.rfc-editor.org/rfc/rfc4086.html).
