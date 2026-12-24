---
title: "HMAC — код аутентификации на основе хеш-функции"
status: published
updated: 2026-12-24
tags: [HMAC, MAC, hash-functions, authentication]
summary: "Ключевая конструкция аутентификации сообщений с двумя применениями хеша и фиксированными внутренней и внешней масками ключа."
related: [content/topics/hash_functions.md, content/topics/formal_cryptographic_security_models.md, content/glossary/message-authentication-code.md, content/glossary/hkdf.md]
---

# HMAC

**HMAC** (*Hash-based Message Authentication Code*) вычисляет тег сообщения с помощью общего секретного ключа $K$ и криптографической хеш-функции $H$:

$$
\operatorname{HMAC}_K(M)=H((K_0\oplus opad)\parallel H((K_0\oplus ipad)\parallel M)).
$$

Здесь $K_0$ — ключ, приведённый к размеру блока базовой функции, а $ipad$ и $opad$ — разные фиксированные маски. Например, HMAC-SHA-256 выдаёт полный тег длиной 32 байта.

Любой владелец общего ключа способен вычислить тот же тег, поэтому HMAC не является публично проверяемой цифровой подписью и не обеспечивает неотказуемость. Он также не скрывает содержимое сообщения.

Для сравнения тегов используют проверку без раннего выхода, а для защиты от повторной передачи протокол добавляет счётчик, свежесть и контекст. Усечение тега должно быть явно разрешено профилем с учётом потери стойкости.

## Источник

IETF. [RFC 2104: HMAC](https://www.rfc-editor.org/rfc/rfc2104.html). Определение, ключи и контрольные примеры.
