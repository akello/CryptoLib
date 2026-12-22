package org.cryptolib.reader.data

import kotlinx.serialization.Serializable

@Serializable
data class Artifact(
    val path: String,
    val size_bytes: Long,
    val sha256: String,
)

@Serializable
data class LibraryEntry(
    val kind: String,
    val title: String,
    val status: String,
    val date: String? = null,
    val summary: String? = null,
    val tags: List<String> = emptyList(),
    val related: List<String> = emptyList(),
    val group: String = "misc",
    val paper_ids: List<String> = emptyList(),
    val artifacts: Map<String, Artifact> = emptyMap(),
) {
    val path: String
        get() = preferredReadingArtifact()?.second?.path.orEmpty()
    val isStructuredReview: Boolean
        get() = kind == "eprint-review"
    val isReview: Boolean
        get() = isStructuredReview || kind == "review-document"

    fun preferredReadingArtifact(): Pair<String, Artifact>? = when {
        isStructuredReview -> artifacts["json"]?.let { "json" to it }
        artifacts.containsKey("html") -> artifacts["html"]?.let { "html" to it }
        else -> artifacts["md"]?.let { "md" to it }
    }
}

@Serializable
data class ManifestCounts(
    val reviews: Int,
    val papers: Int,
    val topics: Int,
    val glossary: Int,
)

@Serializable
data class LibraryManifest(
    val schema_version: Int,
    val generated_at: String,
    val content_version: String,
    val counts: ManifestCounts,
    val reviews: List<LibraryEntry> = emptyList(),
    val topics: List<LibraryEntry> = emptyList(),
    val glossary: List<LibraryEntry> = emptyList(),
) {
    val allEntries: List<LibraryEntry>
        get() = reviews + topics + glossary

    fun entriesFor(section: String): List<LibraryEntry> = when (section) {
        "reviews" -> reviews
        "topics" -> topics
        else -> glossary
    }

    fun findEntry(path: String): LibraryEntry? = allEntries.firstOrNull { entry ->
        entry.path == path || entry.artifacts.values.any { artifact -> artifact.path == path }
    }
}

@Serializable
data class ReviewPaper(
    val eprint_id: String,
    val title: String,
    val paper_title: String,
    val url: String,
    val pdf_url: String,
    val meta: String,
    val authors: List<String> = emptyList(),
    val body: String,
)

@Serializable
data class UpdatedPaper(
    val eprint_id: String,
    val title: String,
    val url: String,
)

@Serializable
data class UpdateGroup(
    val date: String,
    val items: List<UpdatedPaper> = emptyList(),
)

@Serializable
data class Review(
    val title: String,
    val period_label: String,
    val intro: String,
    val review_basis: String,
    val tags: List<String> = emptyList(),
    val papers: List<ReviewPaper> = emptyList(),
    val updates: List<UpdateGroup> = emptyList(),
    val source_notes: String,
)

sealed interface DocumentContent {
    data class FullReview(val review: Review) : DocumentContent
    data class Markdown(val source: String) : DocumentContent
    data class Html(val source: String) : DocumentContent
}
