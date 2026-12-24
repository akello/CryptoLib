---
title: "Triple Ratchet — сочетание классического и постквантового храповиков"
status: published
updated: 2026-12-24
tags: [Triple-Ratchet, SPQR, Signal, post-quantum]
summary: "Конструкция Signal, объединяющая ключи Double Ratchet с секретами постквантового механизма SPQR при дальнейшем обновлении переписки."
related: [content/topics/messenger_e2ee.md, content/glossary/double-ratchet.md, content/glossary/pqxdh.md, content/glossary/post-compromise-security.md]
---

# Triple Ratchet

**Triple Ratchet** — конструкция протокола Signal, в которой материал классического Double Ratchet объединяется с ключами постквантового механизма **SPQR** перед защитой сообщения.

SPQR периодически вносит новый постквантовый секрет в уже продолжающуюся переписку. Относительно крупные служебные данные могут передаваться частями вместе с обычными сообщениями, а классическая цепочка продолжает работать между обновлениями.

Упрощённо итоговый ключ сообщения можно представить как

$$
MK_i=\operatorname{KDF}(MK_i^{DR}\parallel MK_i^{PQ}).
$$

Triple Ratchet относится к последующему развитию сеанса, а PQXDH — к установлению начального секрета. Ни один из этих механизмов не шифрует заново открытые сообщения, уже сохранённые пользователем или попавшие в отдельный архив.

## Источник

Signal. [Signal Protocol and Post-Quantum Ratchets](https://signal.org/blog/spqr/). SPQR и объединение ключей в Triple Ratchet.
