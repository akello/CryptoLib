---
title: "SP-сеть — чередование подстановок и перестановок"
status: published
updated: 2026-12-22
tags: [block-ciphers, SPN, AES, Kuznyechik]
summary: "Конструкция блочного шифра, в которой весь блок проходит через обратимые нелинейные и линейные слои."
related: [content/topics/sp_network_block_ciphers.md, content/topics/feistel_network_block_ciphers.md, content/glossary/s-box.md, content/glossary/feistel-network.md, content/glossary/confusion-diffusion.md]
---

# SP-сеть

**SP-сеть** (*Substitution–Permutation Network*, SPN) — блочная конструкция, чередующая добавление раундовых ключей, слои подстановки и обратимые линейные преобразования. В одной из форм записи

$$
T_k(x)=L\bigl(S(x\oplus k)\bigr),
$$

где $S$ — параллельные нелинейные S-блоки, а $L$ — линейный слой.

В отличие от сети Фейстеля, здесь весь блок проходит через каждый слой. Для расшифрования нужны обратные преобразования в обратном порядке:

$$
T_k^{-1}(y)=S^{-1}\bigl(L^{-1}(y)\bigr)\oplus k.
$$

Поэтому $S$ и $L$ должны быть биективными на множестве состояний. В AES слои называются `SubBytes`, `ShiftRows` и `MixColumns`; последний раунд имеет особую структуру. «Кузнечик» также использует SP-сеть, хотя его развёртывание ключа содержит сеть Фейстеля.

Обратимость обеспечивает лишь корректность, а не стойкость к криптоанализу.

## Источник

NIST. [FIPS 197-upd1. Advanced Encryption Standard](https://doi.org/10.6028/NIST.FIPS.197-upd1).
