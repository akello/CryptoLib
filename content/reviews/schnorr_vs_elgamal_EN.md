---
title: "Schnorr vs ElGamal Signatures"
summary: "English edition: cryptographic properties, security proofs, signature sizes and practical characteristics."
status: published
tags: ["digital-signatures", "schnorr", "elgamal", "english"]
---

A detailed comparison of two foundational discrete-logarithm-based signature schemes: their security models, structural differences, signature sizes and practical implications, including the role of the Forking Lemma in Schnorr's Random Oracle Model proof.

| Property | ElGamal (1985) | Schnorr (1989) |
|---|---|---|
| Signature size | $2\lvert p\rvert$ | $\lvert q\rvert+\lvert H\rvert$ |
| Provable security | No direct analogue of Schnorr's reduction | EUF-CMA in the ROM via the Forking Lemma |
| Hash binding | $H(m)$ | $H(m\mathbin\|r)$ |
| $\Sigma$-protocol | No | Yes |
| Descendants | DSA, ECDSA | EdDSA, BIP-340, MuSig2 |

## 1. Mathematical foundation

Both schemes rest on the assumed hardness of the Discrete Logarithm Problem (DLP). Let $G$ be a cyclic group of prime order $q$ with generator $g$. Given $y=g^x$, the DLP asks for $x$. No polynomial-time classical algorithm is known for appropriately chosen groups; the best algorithms for finite fields, including index calculus and GNFS, are sub-exponential.

Shor's quantum algorithm solves DLP in polynomial time, making these schemes quantum-vulnerable. Post-quantum replacements include ML-DSA (Dilithium, NIST FIPS 204) and Falcon.

### 1.1. Common parameters

| Symbol | Meaning | Typical size: classical / modern |
|---|---|---|
| $p$ | Large safe prime | 1024 / 3072 bits |
| $q$ | Prime divisor of $p-1$ | 160 / 256 bits |
| $g$ | Generator of a subgroup of order $q$ | — |
| $x$ | Private scalar | $\lvert q\rvert$ bits |
| $y=g^x\bmod p$ | Public key | $\lvert p\rvert$ bits |
| $H(\cdot)$ | Cryptographic hash function | SHA-256 / SHA-3-256 |

## 2. The ElGamal signature scheme

Proposed by Taher ElGamal in 1985, this was among the first practical DLP-based signature schemes. Its verification equation ties the message hash to a random commitment $r$ through a modular linear equation over $\mathbb Z_{p-1}$.

### 2.1. Key generation

Choose a safe prime $p$, a generator $g$ and a random private key $x\in[1,p-2]$. Compute

$$
y=g^x\bmod p.
$$

### 2.2. Signing

| Step | Role | Operation | Formula |
|---:|---|---|---|
| 1 | Nonce | Pick a random invertible nonce | $k\in[1,p-2]$, $\gcd(k,p-1)=1$ |
| 2 | Commitment | Compute $r$ | $r=g^k\bmod p$ |
| 3 | Response | Solve for $s$ | $s=k^{-1}(H(m)-xr)\bmod(p-1)$ |
| 4 | Output | Emit the signature | $(r,s)$ |

### 2.3. Verification

Given $(m,r,s)$ and the public key $y$, accept if and only if

$$
\boxed{g^{H(m)}\equiv y^r r^s\pmod p.}
$$

Substituting $r=g^k$ and $s=k^{-1}(H(m)-xr)$ gives

$$
y^r r^s=g^{xr}g^{ks}=g^{xr+H(m)-xr}=g^{H(m)}\pmod p.
$$

### 2.4. Small-number example

This example is illustrative only; real parameters must provide a modern security level. Let $p=23$, $g=5$ and $x=6$:

$$
y=5^6\bmod23=8.
$$

For $H(m)=14$ and $k=3$:

$$
\begin{aligned}
r&=5^3\bmod23=10,\\
k^{-1}\bmod22&=15,\\
s&=15(14-6\cdot10)\bmod22=14.
\end{aligned}
$$

The signature is $(r,s)=(10,14)$. Verification gives

$$
5^{14}\equiv8^{10}\cdot10^{14}\equiv13\pmod{23}.
$$

## 3. The Schnorr signature scheme

Claus-Peter Schnorr introduced this scheme in 1989. It is obtained from a $\Sigma$-protocol — an interactive proof of knowledge — through the Fiat–Shamir transform in the Random Oracle Model.

### 3.1. Key generation

Choose $p$ and $q$ with $q\mid p-1$, and a generator $g$ of the subgroup of order $q$. Pick $x\in[1,q-1]$ and compute

$$
y=g^x\bmod p.
$$

Some notations use $y=g^{-x}$ instead, with corresponding sign changes in verification.

### 3.2. Signing: the $\Sigma$-protocol structure

| Step | Protocol role | Operation | Formula |
|---:|---|---|---|
| 1 | Commit | Choose a random nonce | $k\xleftarrow{\mathrm{unif.}}[1,q-1]$ |
| 2 | Commit | Compute the commitment | $r=g^k\bmod p$ |
| 3 | Challenge | Bind the message and commitment | $e=H(m\mathbin\|r)$ |
| 4 | Response | Compute the scalar response | $s=k+xe\bmod q$ |
| 5 | Output | Emit the signature | $(s,e)$ |

### 3.3. Verification

| Step | Computation |
|---:|---|
| 1 | $r'=g^s y^{-e}\bmod p$ |
| 2 | $e'=H(m\mathbin\|r')$ |
| 3 | Accept if and only if $e'=e$ |

Correctness follows from

$$
r'=g^{k+xe}g^{-xe}=g^k=r\pmod p,
$$

so $e'=H(m\mathbin\|r')=H(m\mathbin\|r)=e$.

### 3.4. Small-number example

Let $p=23$, $q=11$ and $g=4$, so $\operatorname{ord}_{23}(4)=11$. Choose $x=3$ and $k=8$:

$$
y=4^3\bmod23=18,\qquad r=4^8\bmod23=6.
$$

For illustration, assume $e=H(m\mathbin\|6)=3$. Then

$$
s=8+3\cdot3\bmod11=6.
$$

The signature is $(s,e)=(6,3)$, and

$$
r'=4^6\cdot18^{-3}=4^6\cdot4^{-9}=4^{-3}\equiv4^8\equiv6\pmod{23}.
$$

Thus $r'=r$ and, under the assumed toy hash value, $e'=e=3$.

## 4. Schnorr's security proof in the Random Oracle Model

This section presents the structure of the EUF-CMA security argument, following Pointcheval and Stern. Exact bounds depend on the variant of the Forking Lemma and the signing-oracle model, but the simulation and extraction ideas remain the same.

### 4.1. Security goal: EUF-CMA

Existential Unforgeability under Chosen-Message Attack (EUF-CMA) gives a forger $\mathcal A$ the public key $y$ and access to a signing oracle $\operatorname{Sign}(\cdot)$ and a hash oracle $H(\cdot)$. The adversary wins by producing a valid signature for a message that it never submitted to the signing oracle.

| Phase | Adversary's action |
|---|---|
| Setup | Receives $y=g^x\bmod p$ |
| Queries | Adaptively queries $\operatorname{Sign}(m_i)$ and $H(\cdot)$ |
| Forgery | Outputs $(m^*,\sigma^*)$, where $m^*$ was not signed, and $\operatorname{Verify}(y,m^*,\sigma^*)=1$ |

### 4.2. The Random Oracle Model

In the ROM, $H$ is modelled as a truly random function accessible only through oracle queries. The reduction controls and can program its answers before the adversary queries the relevant input.

This is an idealised model: real hash functions are not random oracles. Canetti, Goldreich and Halevi constructed artificial schemes that are secure in the ROM but insecure when the oracle is replaced by any concrete function. Nevertheless, a ROM proof provides a meaningful, precisely scoped security argument for practical schemes.

### 4.3. The Forking Lemma

Let $\mathcal A$ produce a valid Schnorr forgery with probability $\varepsilon$. The reduction reruns it with the same random tape and the same oracle answers up to a selected hash query, then changes that answer. If both runs succeed with the same commitment but different challenges, the secret discrete logarithm can be extracted.

Ignoring secondary terms, the reduction's success probability is of order $\varepsilon^2/q_H$, where $q_H$ is the number of hash queries. This is **not a tight reduction**: both the squaring of $\varepsilon$ and the hash-query loss matter when selecting concrete parameters.

### 4.4. Simulating the oracles

The reduction $\mathcal B$ receives $y=g^x$ and must simulate both oracles without knowing $x$.

**Hash oracle $H(m\mathbin\|r)$.** The reduction maintains a table $T$:

1. If $T[m,r]$ exists, return it.
2. Otherwise sample $e\xleftarrow{\mathrm{unif.}}\mathbb Z_q$, store $T[m,r]=e$ and return it.
3. When programming is required, assign $T[m,r]$ before $\mathcal A$ queries that input.

Every fresh response is uniform and repeated responses are consistent, exactly as the adversary expects from a random oracle.

**Signing oracle $\operatorname{Sign}(m)$.** The reduction works backwards:

1. Sample $s,e\xleftarrow{\mathrm{unif.}}\mathbb Z_q$.
2. Compute $r=g^s y^{-e}\bmod p$.
3. Program $T[m,r]=e$ if this input has not already been queried.
4. Return $(s,e)$.

The resulting transcript satisfies $g^s y^{-e}=r$ without the reduction knowing the nonce. A collision with an earlier hash query can force the simulation to abort; the probability of this event is included in the precise theorem statement.

### 4.5. Rewinding and extraction

Suppose $\mathcal A$ outputs a forgery $(s^*,e^*)$ for $m^*$ with commitment $r^*$. Run it again with the same random tape and answers, except that $H(m^*\mathbin\|r^*)$ is reprogrammed to $e'\ne e^*$. A second successful forgery gives two equations:

$$
\begin{aligned}
s^*&=k+xe^*\pmod q,\\
s'&=k+xe'\pmod q.
\end{aligned}
$$

Subtracting eliminates the unknown nonce:

$$
s^*-s'=x(e^*-e')\pmod q.
$$

Since $e^*\ne e'$ and $q$ is prime, the difference is invertible:

$$
\boxed{x=(s^*-s')(e^*-e')^{-1}\bmod q.}
$$

This extracts the discrete logarithm and completes the reduction. A simplified estimate for successful forking is $\varepsilon^2/(2q_H)$, up to the precise lemma and secondary failure terms; it must not be described as a tight proof.

### 4.6. The Fiat–Shamir transform

| Step | Interactive identification | Non-interactive signature |
|---:|---|---|
| 1 | Prover sends $r=g^k$ | Signer computes $r=g^k$ |
| 2 | Verifier sends random $e$ | Signer computes $e=H(m\mathbin\|r)$ |
| 3 | Prover sends $s=k+xe$ | Signer computes $s=k+xe$ |
| 4 | Verifier checks $g^s y^{-e}=r$ | Verifier reconstructs $r$ and rehashes |

The underlying identification protocol is honest-verifier zero-knowledge and has special soundness: two accepting transcripts with the same commitment but different challenges reveal the witness. These properties support the signature's EUF-CMA proof in the ROM.

## 5. Cryptographic differences

### 5.1. Commitment structure and hash binding

In ElGamal the hash covers only the message, $e=H(m)$. In Schnorr it covers both the message and the commitment, $e=H(m\mathbin\|r)$. The latter structure allows the reduction to reprogram the hash on $(m,r)$ without changing unrelated queries.

This also prevents the simple signature transformations described below, provided that elements are canonically encoded. Strong unforgeability still depends on the exact signature variant and its encoding rules.

### 5.2. Nonce space and reuse

| Property | ElGamal | Schnorr |
|---|---|---|
| Nonce domain | $\mathbb Z_{p-1}^*$ | $\mathbb Z_q$ |
| Coprimality | $\gcd(k,p-1)=1$ | Not required |
| Reused $k$ | Immediate key recovery | Immediate key recovery |
| Partial $k$ leakage | Lattice/HNP attacks | Lattice/HNP attacks under the appropriate leakage model |
| Deterministic nonce | RFC 6979 for DSA/ECDSA | Ed25519-style derivation |

For two Schnorr signatures sharing a nonce,

$$
s_1-s_2=x(e_1-e_2)\pmod q,
$$

which reveals $x$. The corresponding vulnerability in an ECDSA implementation led to the Sony PlayStation 3 key recovery in 2010. Deterministic nonce generation removes reliance on an external random-number generator during signing, but does not protect against implementation leakage or a compromised secret key.

### 5.3. Malleability and encoding

A signature scheme is malleable if an adversary can transform a valid signature into another valid signature without knowing the private key. ElGamal admits transformations of the signature and a related message under unsuitable hash or encoding choices.

Schnorr's $e=H(m\mathbin\|r)$ binds the commitment to the message and prevents the simple transformations considered here. This observation should not be confused with an unconditional guarantee for every encoding: canonical representation and the precise EUF/SUF definition remain essential.

### 5.4. $\Sigma$-protocol capabilities

| Feature | ElGamal | Schnorr |
|---|---|---|
| Threshold signing | No general efficient construction | Secret sharing and threshold protocols |
| Multi-signature | No general efficient construction | MuSig2 and related protocols |
| Proof of knowledge of $x$ | No direct $\Sigma$-construction | Native Schnorr proof of knowledge |
| Adapter signatures | No direct construction | Supported by suitable extensions |
| Batch verification | No general efficient method | Multi-exponentiation |
| Ring signatures | No direct construction | OR-proofs over $\Sigma$-protocols |

## 6. Security assessment

### 6.1. Summary

| Security property | ElGamal | Schnorr |
|---|---|---|
| EUF-CMA | Depends on the variant and model | Proven in the ROM via the Forking Lemma |
| Reduction to DLP | No direct analogue of Schnorr's proof | Non-tight ROM reduction |
| Standard-model proof | Depends on the variant | The proof discussed here requires the ROM |
| Key recovery from nonce reuse | Yes | Yes |
| Lattice attack on biased nonces | Yes, under the appropriate leakage model | Yes, under the appropriate leakage model |
| Quantum security | Broken by Shor's algorithm | Broken by Shor's algorithm |
| Post-quantum replacement | ML-DSA, Falcon | ML-DSA, Falcon |

### 6.2. Parameter sizes

| Security level | $\lvert p\rvert$ for finite-field DSA | $\lvert q\rvert$ | EC equivalent |
|---:|---:|---:|---|
| 80 bits, deprecated | 1024 bits | 160 bits | P-160, deprecated |
| 112 bits | 2048 bits | 224 bits | P-224 |
| 128 bits | 3072 bits | 256 bits | P-256 / secp256k1 |
| 192 bits | 7680 bits | 384 bits | P-384 |
| 256 bits | 15360 bits | 512 bits | P-521 |

These are historical NIST SP 800-57 size correspondences, not a recommendation to deploy a new discrete-logarithm-based system where post-quantum security is required.

## 7. Signature and key sizes

### 7.1. Signature sizes

The following are typical values at approximately 128-bit security, excluding container overhead and additional metadata.

| Scheme | Signature elements | Size formula | Typical size |
|---|---|---:|---:|
| Classical ElGamal | $r$ and $s$, each of size order $p$ | $2\lvert p\rvert$ | 6144 bits = 768 bytes |
| Classical Schnorr | $s\in\mathbb Z_q$ and hash $e$ | $\lvert q\rvert+\lvert H\rvert$ | 512 bits = 64 bytes |
| DSA | $r,s\in\mathbb Z_q$ | $2\lvert q\rvert$ | 512 bits = 64 bytes |
| ECDSA | $r,s\in\mathbb Z_q$ | $2\lvert q\rvert$ | Usually 64 bytes in raw form |
| Ed25519 | Point $R$ and scalar $s$ | $256+256$ bits | 64 bytes |
| BIP-340 Schnorr | $x$-coordinate $r$ and scalar $s$ | $256+256$ bits | 64 bytes |

Classical ElGamal is much larger than the elliptic-curve variants. DSA reduces signature elements by using the subgroup of order $q$, while Ed25519 and BIP-340 provide compact 64-byte encodings.

### 7.2. Public keys and computation

| Parameter | ElGamal, DL | Schnorr, DL | ECDSA | Ed25519 |
|---|---:|---:|---:|---:|
| Public key | About 3072 bits | About 3072 bits | Up to 513 bits uncompressed | 256 bits |
| Signature | About 6144 bits | About 512 bits | About 512 bits | 512 bits |
| Signing | 1 modexp + inversion | 1 modexp | EC operations | 1 fixed-base scalar multiplication |
| Verification | 2 modexp | 2 modexp | EC operations | Scalar operations |
| Batch verification | No general efficient method | Available | Specialised methods | Available |

For $n$ Schnorr signatures $(s_i,e_i)$ on messages $m_i$, random coefficients $a_i$ allow checks to be combined:

$$
g^{\sum_i a_i s_i}
=\left(\prod_i r_i^{a_i}\right)y^{\sum_i a_i e_i},
\qquad r_i=g^{s_i}y^{-e_i}.
$$

Multi-exponentiation replaces independent verification operations. Random coefficients and a precise batch-verification model are required.

## 8. Final comparison and conclusion

| Criterion | ElGamal | Schnorr | Advantage |
|---|---|---|---|
| Signature size | $2\lvert p\rvert$ | $\lvert q\rvert+\lvert H\rvert$ | Schnorr |
| Classical ROM reduction | No direct analogue | Forking Lemma, non-tight | Schnorr |
| Nonce reuse | Fatal | Fatal | Tie |
| Quantum resistance | None | None | Tie |
| $\Sigma$-protocol / ZKP | No | Yes | Schnorr |
| Multi-signatures | No general efficient method | MuSig2, FROST | Schnorr |
| Batch verification | No general efficient method | Yes | Schnorr |
| Historical influence | DSA, ECDSA | EdDSA, BIP-340, Bitcoin Taproot | Both significant |
| Standardisation | DSA family | ISO/IEC 14888-3, BIP-340 | Depends on the application |

### 8.1. Conclusion

ElGamal (1985) directly inspired DSA and ECDSA. In its original form it has a large signature and no direct analogue of Schnorr's ROM reduction. Schnorr (1989) provides compact signatures, a natural proof-of-knowledge structure, multi-signatures and batch verification. Its classical reduction is not tight, and secure implementations still require careful nonce handling and canonical encodings.

Both schemes are quantum-vulnerable. Post-quantum successors such as ML-DSA and Falcon replace the discrete-logarithm assumption with lattice-based constructions.

## References

1. T. ElGamal. *A Public Key Cryptosystem and a Signature Scheme Based on Discrete Logarithms*. IEEE Transactions on Information Theory 31(4), 1985.
2. C. P. Schnorr. *Efficient Identification and Signatures for Smart Cards*. CRYPTO 1989, LNCS 435.
3. D. Pointcheval, J. Stern. *Security Proofs for Signature Schemes*. EUROCRYPT 1996; extended version in Journal of Cryptology 13(3), 2000.
4. R. Canetti, O. Goldreich, S. Halevi. *The Random Oracle Methodology, Revisited*. STOC 1998.
5. NIST SP 800-57 Part 1 Revision 5, 2020; BIP-340; NIST FIPS 204, 2024.
