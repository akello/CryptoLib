---
title: "Одноразовый блокнот — равномерный ключ на одно сообщение"
status: published
updated: 2026-12-24
tags: [Shannon, perfect-secrecy, XOR]
summary: "Шифр, в котором сообщение складывается с независимой равномерной ключевой последовательностью той же длины, используемой только один раз."
related: [content/topics/shannon_secrecy_systems.md, content/topics/vigenere_cipher.md, content/glossary/perfect-secrecy.md, content/glossary/entropy.md, content/topics/vernam_venona.md, content/glossary/vernam-cipher.md, content/glossary/two-time-pad.md, content/glossary/venona-project.md]
---

# Одноразовый блокнот

**Одноразовый блокнот** (*one-time pad*, OTP) для сообщения из $n$ бит использует новый независимый равномерный ключ $K$ той же длины:

$$
C=M\oplus K,\qquad M=C\oplus K.
$$

Для любой пары $m,c$ существует ровно один ключ $k=m\oplus c$, и его вероятность равна $2^{-n}$. Поэтому $P(C=c\mid M=m)=2^{-n}$ не зависит от сообщения, что даёт совершенную секретность.

Слово «одноразовый» существенно. Повторная гамма раскрывает $C_1\oplus C_2=M_1\oplus M_2$, а предсказуемый или повторно используемый ключ разрушает предпосылку доказательства. Генератор с коротким начальным значением создаёт поточный шифр, но не информационно-теоретический OTP.

## Источник

C. E. Shannon. [Communication Theory of Secrecy Systems](https://web.eecs.umich.edu/~zmao/eecs589/papers/shannon1949.pdf). 1949.
