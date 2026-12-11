---
title: "INT-CTXT — целостность шифртекста"
status: published
updated: 2026-12-11
tags: [INT-CTXT, integrity, security-definitions]
summary: "Невозможность создать новый допустимый шифртекст, даже если он расшифровывается в ранее использованное сообщение."
related: [content/topics/formal_cryptographic_security_models.md, content/topics/authenticated_encryption_modes.md, content/glossary/ind-cca.md]
---

# INT-CTXT

**INT-CTXT** (*Integrity of Ciphertexts*) — модель целостности, запрещающая противнику создать **любой новый допустимый шифртекст**.

Если $\mathcal L_C$ — множество шифртекстов, уже полученных от оракула шифрования, успешная подделка $C'$ удовлетворяет

$$
D_K(C')\ne\bot\quad\land\quad C'\notin\mathcal L_C.
$$

Новый шифртекст может соответствовать старому сообщению — это всё равно нарушение INT-CTXT. Поэтому данная модель сильнее INT-PTXT, где запрещено создавать шифртекст лишь для нового открытого текста:

$$
\mathrm{INT\text{-}CTXT}\Longrightarrow\mathrm{INT\text{-}PTXT}.
$$

## Граница определения

Точное повторное воспроизведение ранее полученного $C_i$ не считается победой в этой игре. Следовательно, INT-CTXT не заменяет защиту от replay: для неё нужны проверка свежести и состояние протокола.

В сочетании с IND-CPA свойство INT-CTXT используется в стандартном переходе к IND-CCA и в обосновании композиции Encrypt-then-MAC при соответствующих предположениях.
