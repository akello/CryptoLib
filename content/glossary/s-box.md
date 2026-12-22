---
title: "S-box — векторная булева функция подстановки"
status: published
updated: 2026-12-22
tags: [S-box, boolean-functions, differential-cryptanalysis]
summary: "Нелинейное отображение блока входных битов в блок выходных битов, используемое в итеративных шифрах."
related: [content/topics/boolean_functions_in_cryptography.md, content/topics/sp_network_block_ciphers.md, content/reviews/paper-analyses/2026-1672_AFS_ARX_Large_State_S-boxes.md, content/glossary/apn.md, content/glossary/nonlinearity.md, content/glossary/sp-network.md, content/glossary/confusion-diffusion.md]
---

# S-box

**S-box** (*substitution box*, S-блок) — отображение

$$
F:\mathbb F_2^n\longrightarrow\mathbb F_2^m.
$$

Он задаёт нелинейную подстановку в блочном шифре, хеш-функции или другом симметричном примитиве. S-box не обязан быть перестановкой и не обязан иметь одинаковые размеры входа и выхода, хотя в многих шифрах $n=m$.

## Что анализируют

- нелинейность всех ненулевых комбинаций выходных координат;
- дифференциальную равномерность и таблицу разностей;
- алгебраическую степень;
- неподвижные точки и другие структурные свойства;
- стоимость программной и аппаратной реализации;
- устойчивость реализации к побочным каналам.

Например, S-box AES строится обращением в $\mathbb F_{2^8}$ с последующим обратимым аффинным преобразованием. Его свойства важны, но стойкость AES определяется также линейным слоем, распространением активности и числом раундов.

Сильный S-box отдельно не доказывает стойкость всего шифра.
