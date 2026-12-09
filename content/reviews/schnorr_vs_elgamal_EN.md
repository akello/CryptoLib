---
title: "Schnorr vs ElGamal Signatures"
summary: "English edition: cryptographic properties, security proofs, signature sizes and practical characteristics."
status: published
tags: ["digital-signatures", "schnorr", "elgamal", "english"]
---

_Текст восстановлен из PDF. Формулы и таблицы сверяйте с оригинальной вёрсткой в PDF-файле._

Digital Signature Schemes  
Schnorr Signature vs ElGamal Signature  
A detailed cryptographic comparison of two foundational discrete-logarithm-based  
signature schemes: security proofs, signature sizes, structural differences, and  
practical implications — with an in-depth treatment of Schnorr's security proof in the  
Random Oracle Model.  
Property ElGamal (1985) Schnorr (1989)  
Signature size 2|p| ~ 6144 bits @ 128-bit sec. |q|+|H| = 512 bits @ 128-bit sec.  
Provable security None (standard model) Yes — ROM, Forking Lemma  
Hash binding H(m) only H(m || r) — commit-then-hash  
Sigma-protocol No Yes  
Descendants DSA, ECDSA EdDSA, BIP-340, MuSig2  
Table 0. Quick-reference comparison

1. Mathematical Foundation  
Both schemes rest on the assumed hardness of the Discrete Logarithm Problem (DLP).  
Let G be a cyclic group of prime order q with generator g. Given y = g x mod p, the DLP  
asks to recover x. No polynomial-time algorithm is known; the best classical attacks  
(index calculus, GNFS) run in sub-exponential time L[1/3].  
Shor's quantum algorithm solves DLP in polynomial time O(n^3), making all DLP-based  
schemes quantum-vulnerable. Post-quantum replacements are Dilithium (ML-DSA, NIST FIPS  
204) and Falcon.  
1.1 Common Parameters  
Symbol Meaning Typical size (classical / modern)  
p Large safe prime 1024 / 3072 bits  
q Prime divisor of (p-1) 160 / 256 bits  
g Generator of subgroup of order q --  
x Private key (secret scalar) |q| bits  
y = g^x mod p Public key |p| bits  
H( . ) Cryptographic hash function SHA-256 / SHA-3-256  
Table 1. Shared parameters  
2. The ElGamal Signature Scheme  
Proposed by Taher ElGamal in 1985, this scheme was among the first practical  
DLP-based signatures. Its core equation ties the message hash to a random  
commitment r via a modular linear equation over Z_(p-1).  
2.1 Key Generation  
Choose a safe prime p, generator g, and a random private key x ∈ [1, p-2]. Compute  
public key y = g x mod p.  
2.2 Signing  
Step Role Operation Formula  
1 Nonce Pick random k k in [1, p-2], gcd(k, p-1) = 1  
2 Commitment Compute r r = g^k mod p  
3 Response Solve for s s = k^(-1) * (H(m) - x*r) mod (p-1)  
4 Output Emit signature (r, s)  
2.3 Verification

Given (m, r, s) and public key y, accept iff:  
g^H(m) = y^r * r^s (mod p)  
Correctness: substituting r = g^k and s = k^(-1)(H(m)-xr), the right-hand side becomes  
g^(xr) * g^(k*s) = g^(xr + H(m) - xr) = g^H(m). QED.  
2.4 Small-number example  
Illustrative only — real p must be >= 3072 bits.  
p = 23, g = 5, x = 6  
y = 5^6 mod 23 = 8  
Sign: H(m) = 14, k = 3  
r = 5^3 mod 23 = 10  
k^(-1) mod 22: 3*15 = 45 = 1 mod 22 => k^(-1) = 15  
s = 15*(14 - 6*10) mod 22 = 15*(-46 mod 22) mod 22  
= 15*(-2) mod 22 = -30 mod 22 = 14  
Signature: (r=10, s=14)  
Verify: g^H(m) = 5^14 mod 23  
y^r * r^s = 8^10 * 10^14 mod 23 => both sides match

3. The Schnorr Signature Scheme  
Claus-Peter Schnorr introduced this scheme in 1989 as a more efficient and  
theoretically sound alternative. It is an instantiation of a Sigma-protocol (interactive  
proof of knowledge), made non-interactive via the Fiat-Shamir heuristic in the Random  
Oracle Model.  
3.1 Key Generation  
Choose p, q (q | p-1), generator g of the subgroup of order q. Pick private key x ∈ [1,  
q-1], compute y = g x mod p (or g^(-x) in some notations — equivalent).  
3.2 Signing — the Sigma-protocol structure  
Step Protocol Role Operation Formula  
1 Commit Random nonce k <- rand [1, q-1]  
2 Commit Compute commitment r = g^k mod p  
3 Challenge Hash binds m and r e = H(m || r)  
4 Response Compute scalar responses = k + x*e mod q  
5 Output Emit signature (s, e)  
3.3 Verification  
Step Computation  
1 r' = g^s * y^(-e) mod p  
2 e' = H(m || r')  
3 Accept iff e' = e  
Correctness: r' = g^(k+xe) * g^(-xe) = g^k = r, so e' = H(m||r') = H(m||r) = e. QED.  
3.4 Small-number example  
p = 23, q = 11, g = 4 (ord_23(4) = 11)  
x = 3, y = 4^3 mod 23 = 18  
Sign: k = 8  
r = 4^8 mod 23 = 65536 mod 23 = 6  
e = H(m || 6) => assume e = 3 (illustrative)  
s = 8 + 3*3 mod 11 = 17 mod 11 = 6  
Signature: (s=6, e=3)  
Verify:  
r' = 4^6 * 18^(-3) mod 23  
e' = H(m || r') => must equal 3

4. Schnorr's Security Proof in the Random Oracle  
Model  
This section presents the full EUF-CMA security argument for Schnorr signatures,  
following Pointcheval and Stern (EUROCRYPT 1996, J. Cryptology 2000). The proof is  
one of the cleanest examples of a provable-security reduction in public-key  
cryptography.  
4.1 Security Goal: EUF-CMA  
The standard notion is Existential Unforgeability under Chosen-Message Attack  
(EUF-CMA). A forger A is given the public key y and oracle access to a signing oracle  
Sign(.) and a hash oracle H(.). A wins if it outputs a valid forgery (m*, sigma*) for a  
message m* it never submitted to Sign(.).  
Phase What the adversary A does  
Setup Receives public key y = g^x mod p  
Queries Adaptively queries Sign(m_i) for messages of its choice; also queries H(.)  
Forgery Outputs (m*, sigma*) with m* not previously signed; wins if Verify(y, m*, sigma*) = 1  
Table 2. The EUF-CMA game  
4.2 The Random Oracle Model (ROM)  
In the ROM, the hash function H is replaced by a truly random function accessible only  
through oracle queries. The reduction controls H's answers and can program them —  
i.e., set H(x) to any desired value before A queries it. This is the key power that  
enables the proof.  
The ROM is a heuristic model: real hash functions are not truly random, and there exist  
artificial schemes secure in the ROM but insecure when any concrete hash is substituted  
(Canetti-Goldreich-Halevi 1998). However, ROM proofs are the strongest security argument  
available for most practical schemes and are considered strong evidence of security in  
practice.  
4.3 The Forking Lemma (Pointcheval-Stern 1996)  
Theorem (Forking Lemma):  
Let A be a probabilistic polynomial-time algorithm that, given a public key y and  
access to H and Sign oracles, produces a valid Schnorr forgery with probability  
epsilon >= 10 * (q_s + 1) / 2^k (where q_s = number of signing queries, k =  
security parameter). Then there exists an algorithm B that solves the Discrete  
Logarithm problem with probability epsilon' >= epsilon^2 / q_H - 1/q in  
expected time t' <= 2 * t / epsilon + O(q_H * t_H), where t_H is the cost of one H  
query.  
4.4 Proof Structure: Simulation

The reduction B runs A as a subroutine. B must simulate Sign(.) and H(.) without  
knowing x (because B is trying to compute x from y). The simulation proceeds as  
follows:  
Oracle H(m || r)  
How B simulates it: B maintains a lookup table T. On each query (m, r):  
1. If T[m, r] already exists, return T[m, r] (consistency).  
2. Otherwise, sample a fresh random e <- Z_q, store T[m, r] = e, return e.  
Why it works: A sees a uniformly random value for every fresh query — statistically identical  
to a real hash function. Consistency is maintained by the table. B can also program the oracle:  
before A queries H(m, r), B may set T[m, r] = e to any desired value — this is the key ROM  
power used in signature simulation below.  
Oracle Sign(m)  
How B simulates it (trapdoor simulation):  
1. Pick random s <- Z_q and random e <- Z_q.  
s -e  
2. Compute the commitment in reverse: r = g · y mod p.  
3. Program the hash oracle: set T[m, r] = e (if not yet queried by A).  
4. Return (s, e) as the signature.  
s -e  
Why it works: The triple (r, s, e) satisfies the verification equation g · y = r, so it is a valid  
Schnorr signature. Note that B does not know k — it chose s and e first, then derived r. This is  
the "simulation trap": B works backwards from the response to the commitment. The only  
failure mode is if A had already queried H(m, r) before B could program it — this happens with  
probability at most q_H · q_S / q, which is negligible.  
Figure 1. Oracle simulation by the reduction B  
4.5 Proof Structure: Rewinding (the Fork)  
After A produces a forgery (s*, e*) for some message m* with commitment r*, the  
reduction B executes the rewinding step:  
Run A a second time with the SAME random tape and the SAME oracle responses,  
EXCEPT: reprogram H(m* || r*) = e' where e' != e* (different challenge).  
If A again forges successfully, it outputs (s'*, e'*) with e'* = e'.  
Now B has TWO valid signatures on the SAME commitment r*:  
(s*, e*) => s* = k + x*e* (mod q)  
(s'*, e'*) => s'* = k + x*e'* (mod q)  
Subtracting: s* - s'* = x*(e* - e'*) (mod q)  
Since e* != e'*, the difference (e* - e'*) is invertible mod q, so:  
x = (s* - s'*) * (e* - e'*)^(-1) mod q <== DLP solved!  
4.6 Probability Analysis

The probability that both runs of A succeed (i.e., the fork succeeds) is analyzed via the  
Splitting Lemma. Let rho be the fraction of 'good' random tapes (those on which A  
forges). If epsilon is A's overall success probability, then by the Splitting Lemma at  
least epsilon/2 of random tapes are good. Given a good tape, the probability of a  
successful second run with a fresh challenge is at least epsilon/q_H. Therefore:  
Pr[fork succeeds] >= epsilon^2 / (2 * q_H)  
This is called a tight (or near-tight) reduction: the security loss is a factor of 2*q_H,  
which is polynomial in the security parameter. By contrast, ElGamal has no known  
reduction to DLP at all.  
4.7 The Fiat-Shamir Transform  
The Schnorr signature is exactly the Fiat-Shamir transform of the Schnorr  
identification protocol. The general principle:  
Step Interactive ID protocol Non-interactive signature (Fiat-Shamir)  
1 Commit Prover sends r = g^k Signer computes r = g^k  
2 Challenge Verifier sends random e Signer computes e = H(m || r)  
3 Response Prover sends s = k + x*e Signer computes s = k + x*e  
4 Verify Verifier checks g^s*y^(-e)=r Verifier checks g^s*y^(-e), rehashes  
Table 4. Fiat-Shamir transform from ID protocol to signature  
Security of the transform: if the underlying ID protocol is honest-verifier zero-knowledge  
(HVZK) and has the special soundness property (two accepting transcripts with the same  
commitment but different challenges allow extraction of the witness), then the resulting  
signature is EUF-CMA secure in the ROM. Schnorr's ID protocol satisfies both.

5. Cryptographic Differences  
5.1 Commitment structure and hash binding  
This is the most important structural difference. In ElGamal the challenge is e = H(m)  
— the hash covers only the message. In Schnorr the challenge is e = H(m || r) — the  
hash covers both the message and the commitment r. This commit-then-hash design is  
what makes the Forking Lemma work: the reduction can reprogram the hash on (m, r)  
without affecting other queries, because r is included in the input.  
Practical consequence: Schnorr signatures are non-malleable by construction. In  
ElGamal the pair (r, -s mod p-1) can yield a valid signature on a related message under  
certain hash instantiations, creating a malleability surface that DSA and ECDSA must  
patch separately with extra checks.  
5.2 Nonce space and k-reuse catastrophe  
Property ElGamal Schnorr  
Nonce domain Z*(p-1), size ~ 2^|p| Z_q, size ~ 2^|q|  
Coprimality req. gcd(k, p-1) = 1 required Not required  
k reuse Immediate key recovery Immediate key recovery  
Partial k leak (b bits) Lattice attack (HNP) Lattice attack (HNP)  
Deterministic k (RFC 6979)Yes (DSA/ECDSA) Yes (Ed25519, BIP-340)  
Table 5. Nonce properties  
Key recovery from two signatures (r, s1) and (r, s2) sharing k: s1 - s2 = k^(-1) * (H(m1) -  
H(m2)) (ElGamal) or s1 - s2 = x*(e1 - e2) (Schnorr), both giving x immediately. This exact  
vulnerability broke Sony PlayStation 3's ECDSA implementation in 2010.  
5.3 Malleability  
A signature scheme is malleable if an adversary can transform a valid signature (m,  
sigma) into another valid signature (m', sigma') without knowing the private key.  
ElGamal is malleable: given (r, s), the pair (r*g^t mod p, s + something) may verify for  
a related message depending on the hash used. Schnorr is non-malleable in the ROM:  
changing s forces e' = H(m || r') != e because r' = g^s' * y^(-e) moves off the correct  
commitment.  
5.4 Sigma-protocol capabilities  
Feature ElGamal Schnorr  
Threshold t-of-n signing Not efficient Yes — additive secret sharing of x  
Multi-signature (MuSig2) Not efficient n signers, 1 signature, 1 verification  
Proof of knowledge of x No direct construction Schnorr PoK: (r, e, s) is a ZKP  
Adapter signatures No Yes — enable atomic swaps without smart contracts

Batch verification No Yes — n+1 exponentiations for n signatures  
Ring signatures Indirectly Direct via OR-proofs on Sigma-protocols  
Table 6. Sigma-protocol extensions

6. Security Assessment  
6.1 Summary table  
Security Property ElGamal Schnorr  
EUF-CMA (ROM) Assumed, no reduction Proven via Forking Lemma  
Tight reduction to DLP None known Near-tight: loss O(q_H)  
Standard model proof None None (inherent ROM barrier)  
Malleability Potentially malleable Non-malleable (ROM)  
Key recovery from k reuse Yes Yes  
Lattice attack on biased k Yes (HNP, Nguyen 2001) Yes (HNP)  
Quantum security (Shor) Broken in poly time Broken in poly time  
Post-quantum replacement ML-DSA (Dilithium) ML-DSA (Dilithium), Falcon  
Table 7. Security comparison  
6.2 Recommended parameter sizes (NIST SP 800-57)  
Security level |p| (ElGamal/DSA) |q| EC equivalent Valid until  
80 bits (deprecated) 1024 bits 160 bits P-160 Expired 2013  
112 bits (minimum) 2048 bits 224 bits P-224 2030+  
128 bits (recommende3d0)72 bits 256 bits P-256 / secp256k1 2030+  
192 bits 7680 bits 384 bits P-384 2030+  
256 bits 15360 bits 512 bits P-521 2030+  
Table 8. NIST SP 800-57 parameter recommendations

7. Signature and Key Sizes  
7.1 Formal size analysis  
Scheme Signature elements Size formula Size @ 128-bit security  
ElGamal (classic) (r, s) both in Z_p 2 * |p| 2 * 3072 = 6144 bits = 768 bytes  
DSA (ElGamal family) (r, s) both in Z_q 2 * |q| 2 * 256 = 512 bits = 64 bytes  
Schnorr (classic DL) (s in Z_q, e = H output) |q| + |H| 256 + 256 = 512 bits = 64 bytes  
ECDSA (EC-DSA) (r, s) both in Z_q 2 * |q| 2 * 256 = 512 bits = 64 bytes  
Ed25519 (EC-Schnorr) (R point, s scalar) |q| + |q| 256 + 256 = 512 bits = 64 bytes  
BIP-340 Schnorr (r x-coord, s scalar) |q| + |q| 256 + 256 = 512 bits = 64 bytes  
Table 9. Signature sizes at 128-bit security  
Key insight: classic ElGamal is 12x larger than all modern variants. DSA fixed this by  
restricting both r and s to the subgroup Z_q. Schnorr on elliptic curves (Ed25519, BIP-340)  
achieves 64 bytes — the theoretical minimum for 128-bit DL-based security.  
7.2 Public key and computation comparison  
Parameter ElGamal (DL) Schnorr (DL) ECDSA Ed25519  
Public key size |p| ~ 3072 bits |p| ~ 3072 bits ~513 bits 256 bits  
Signature size 6144 bits 512 bits 512 bits 512 bits  
Sign cost (dominant op) 1 modexp + 1 modinv1 modexp 1 modexp (EC) 2 ScalarMult  
Verify cost 2 modexp 2 modexp 2 modexp (EC) 2 ScalarMult  
Batch verify (n sigs) No n+1 modexp n+1 (EC) n+1 ScalarMult  
Table 10. Key sizes and computational cost  
Batch verification detail: for n Schnorr signatures (s_i, e_i) on messages m_i, pick  
random a_i in Z_q and verify sum(a_i * s_i) * G = sum(a_i * (k_i*G + e_i*y_i)) in one  
multi-exponentiation — O(n+1) total vs O(2n) for individual verification. ElGamal  
cannot be batched efficiently.

8. Final Comparison and Conclusion  
Criterion ElGamal Schnorr Winner  
Signature size 2|p| — very large |q|+|H| — compact Schnorr  
Provable security (ROM) No reduction to DLP Forking Lemma — tight Schnorr  
Malleability Potentially malleable Non-malleable Schnorr  
k-reuse vulnerability Yes, fatal Yes, fatal Tie  
Quantum resistance None (Shor breaks it) None (Shor breaks it) Tie  
Sigma-protocol / ZKP No Full Sigma-protocol Schnorr  
Multi-signatures Inefficient MuSig2, FROST Schnorr  
Batch verification No Yes Schnorr  
Deterministic signing RFC 6979 (DSA) RFC 6979 / Ed25519 style Tie  
Standardization ANSI X9.31 (obsolete) ISO/IEC 14888-3, BIP-340 Schnorr  
Historical influence DSA, ECDSA (billions of devEicdeDs)SA, Bitcoin Taproot Tie  
Table 11. Final comparison across all criteria  
8.1 Conclusion  
ElGamal (1985) is a historically pivotal scheme that directly inspired DSA and ECDSA.  
In its original form it suffers from an oversized signature (2|p|), the absence of a  
provable security reduction in any model, and potential malleability vulnerabilities.  
Schnorr (1989) is cryptographically superior on every measurable dimension: compact  
signature (|q|+|H|), a near-tight EUF-CMA reduction to DLP via the Forking Lemma in  
the ROM, structural non-malleability, and native support for multi-signatures, batch  
verification, and zero-knowledge proofs through its Sigma-protocol structure.  
Both schemes are quantum-vulnerable. Their post-quantum successors — Dilithium  
(ML-DSA, NIST FIPS 204) and Falcon — replace the discrete logarithm hard problem  
with lattice problems (Module-LWE / NTRU), providing security against Shor's  
algorithm.  
References: T. ElGamal, 'A public key cryptosystem and a signature scheme based on discrete logarithms',  
IEEE Trans. Inf. Theory 31(4), 1985. | C.P. Schnorr, 'Efficient identification and signatures for smart cards',  
CRYPTO 1989, LNCS 435. | D. Pointcheval, J. Stern, 'Security proofs for signature schemes', EUROCRYPT  
1996; extended in J. Cryptology 13(3), 2000. | R. Canetti, O. Goldreich, S. Halevi, 'The random oracle  
methodology revisited', STOC 1998. | NIST SP 800-57 Part 1 Rev. 5, 2020. | BIP-340 (Bitcoin Schnorr). |  
NIST FIPS 204 (ML-DSA / Dilithium), 2024.
