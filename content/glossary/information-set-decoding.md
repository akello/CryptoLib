---
title: "Information Set Decoding — декодирование по информационному множеству"
status: published
updated: 2026-12-22
tags: [code-based, ISD, Prange, cryptanalysis]
summary: "Семейство алгоритмов решения задачи декодирования, перебирающих предположения о расположении ошибок по координатам."
related: [content/topics/code_based_post_quantum_cryptography.md, content/glossary/syndrome-decoding.md, content/glossary/birthday-bound.md, content/glossary/classic-mceliece.md]
---

# Information Set Decoding

**Information Set Decoding** (*ISD*) — семейство общих алгоритмов декодирования линейных кодов и основной ориентир при оценке стойкости многих кодовых схем.

В базовом алгоритме Прейнджа выбирают $k$ координат $I$ и предполагают, что на них нет ошибок. Если дополнительная подматрица $H_J$ обратима, оставшаяся часть ошибки вычисляется как

$$
e_J=H_J^{-1}s,
$$

после чего проверяется вес всего найденного вектора. Вероятность удачного расположения $t$ ошибок среди $n$ позиций при размерности $k$ равна

$$
p_{\rm pos}=\frac{\binom{n-k}{t}}{\binom nt}.
$$

Современные варианты Lee–Brickell, Stern, Dumer, MMT, BJMM и May–Ozerov допускают часть ошибок внутри множества и используют поиск совпадений в списках. Их оценка должна учитывать время и память, а не только число попыток.

Квантовые методы могут менять показатели сложности, но нельзя механически делить пополам стоимость любого классического ISD без учёта квантовых запросов и реализации.

## Источник

E. Prange. [The Use of Information Sets in Decoding Cyclic Codes](https://doi.org/10.1109/TIT.1962.1057777). 1962.
