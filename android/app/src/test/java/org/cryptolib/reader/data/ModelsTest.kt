package org.cryptolib.reader.data

import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ModelsTest {
    private val json = Json { ignoreUnknownKeys = true }

    @Test
    fun parsesPublishedManifestAndRelations() {
        val source = requireNotNull(javaClass.getResource("/manifest.json")).readText()
        val manifest = json.decodeFromString<LibraryManifest>(source)
        assertEquals(1, manifest.counts.reviews)
        assertEquals(4, manifest.counts.papers)
        assertEquals(1, manifest.counts.topics)
        assertEquals(1, manifest.counts.glossary)
        assertEquals("content/eprint/2026/2026-12-09.json", manifest.reviews.single().path)
        assertEquals("content/topics/zero-knowledge-basics.md", manifest.glossary.single().related.single())
        assertTrue(manifest.allEntries.all { it.artifacts.isNotEmpty() })
    }

    @Test
    fun parsesImportedMarkdownReview() {
        val source = """
            {
              "kind": "review-document",
              "title": "Разбор статьи",
              "status": "published",
              "date": "2026-10-12",
              "summary": "",
              "tags": ["eprint"],
              "paper_ids": ["2026/2403"],
              "artifacts": {
                "md": {"path": "content/reviews/example.md", "size_bytes": 10, "sha256": "abc"}
              }
            }
        """.trimIndent()
        val entry = json.decodeFromString<LibraryEntry>(source)
        assertTrue(entry.isReview)
        assertTrue(!entry.isStructuredReview)
        assertEquals("content/reviews/example.md", entry.path)
        assertEquals("2026/2403", entry.paper_ids.single())
    }

    @Test
    fun parsesFullReviewWithoutLosingMeasurements() {
        val source = requireNotNull(javaClass.getResource("/review.json")).readText()
        val review = json.decodeFromString<Review>(source)
        assertEquals(4, review.papers.size)
        assertEquals("2026/3226", review.papers.first().eprint_id)
        val fuzzyPsi = review.papers.single { it.eprint_id == "2026/3227" }
        assertTrue(fuzzyPsi.body.contains("δ = 32"))
        assertTrue(fuzzyPsi.body.contains("δ = 16"))
        assertEquals(5, review.updates.sumOf { it.items.size })
    }
}
