package org.cryptolib.reader.data

import java.security.MessageDigest

object Hashing {
    fun matches(bytes: ByteArray, artifact: Artifact): Boolean {
        if (bytes.size.toLong() != artifact.size_bytes) return false
        val digest = MessageDigest.getInstance("SHA-256").digest(bytes)
        val actual = digest.joinToString("") { "%02x".format(it) }
        return actual.equals(artifact.sha256, ignoreCase = true)
    }
}
