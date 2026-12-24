---
title: "KEM — механизм инкапсуляции ключей"
status: published
updated: 2026-12-24
tags: [KEM, key-establishment, public-key]
summary: "Протокольный примитив для создания общего секретного ключа и его инкапсулированного представления."
related: [content/topics/lattice_based_cryptography.md, content/glossary/ml-kem.md, content/glossary/aead.md, content/glossary/ind-cca.md, content/topics/messenger_e2ee.md, content/glossary/pqxdh.md]
---

# KEM

**KEM** (*Key Encapsulation Mechanism*) — механизм инкапсуляции ключей. Он состоит из трёх алгоритмов:

$$
(ek,dk)\leftarrow\operatorname{KeyGen}(),
$$

$$
(K,c)\leftarrow\operatorname{Encaps}(ek),\qquad
K'\leftarrow\operatorname{Decaps}(dk,c).
$$

При честном выполнении $K=K'$ с высокой вероятностью. Значение $c$ называется инкапсуляцией или шифртекстом KEM, а $K$ — общий секрет.

## Чем KEM не является

KEM не предназначен для прямого шифрования произвольного сообщения. Обычно общий секрет пропускают через KDF, а данные защищают AEAD. Такая комбинация называется гибридным шифрованием.

KEM также не аутентифицирует участников сам по себе. Для протокола необходимо отдельно определить, кто владеет открытым ключом, как он проверен и как предотвращаются атаки активного противника.

Стойкость оценивается в подходящей модели, например IND-CPA или IND-CCA. Некорректные инкапсуляции должны обрабатываться по спецификации, без утечки полезной информации через ошибки или время выполнения.
