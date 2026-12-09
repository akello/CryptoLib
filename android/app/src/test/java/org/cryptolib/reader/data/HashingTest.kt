package org.cryptolib.reader.data

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class HashingTest {
    @Test
    fun verifiesSizeAndSha256() {
        val artifact = Artifact(
            path = "content/example.md",
            size_bytes = 3,
            sha256 = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
        )
        assertTrue(Hashing.matches("abc".toByteArray(), artifact))
        assertFalse(Hashing.matches("abd".toByteArray(), artifact))
        assertFalse(Hashing.matches("ab".toByteArray(), artifact))
    }
}
