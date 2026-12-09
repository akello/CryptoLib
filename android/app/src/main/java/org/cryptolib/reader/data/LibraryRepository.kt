package org.cryptolib.reader.data

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.OkHttpClient
import okhttp3.Request
import org.cryptolib.reader.BuildConfig
import java.io.File
import java.io.IOException
import java.util.concurrent.TimeUnit

class LibraryRepository(private val context: Context) {
    private val json = Json { ignoreUnknownKeys = true }
    private val client = OkHttpClient.Builder()
        .connectTimeout(20, TimeUnit.SECONDS)
        .readTimeout(45, TimeUnit.SECONDS)
        .build()
    private val preferences = context.getSharedPreferences("library", Context.MODE_PRIVATE)
    private val libraryDir = File(context.filesDir, "library")
    private val stageDir = File(context.filesDir, "library-stage")
    private val backupDir = File(context.filesDir, "library-backup")

    fun baseUrl(): String = preferences.getString("base_url", BuildConfig.DEFAULT_LIBRARY_URL)
        ?: BuildConfig.DEFAULT_LIBRARY_URL

    fun setBaseUrl(value: String) {
        val normalized = value.trim().let { if (it.endsWith('/')) it else "$it/" }
        val url = runCatching { normalized.toHttpUrl() }.getOrElse {
            throw IllegalArgumentException("Укажите корректный HTTP(S) адрес")
        }
        if (url.scheme != "http" && url.scheme != "https") {
            throw IllegalArgumentException("Поддерживаются только HTTP и HTTPS")
        }
        preferences.edit().putString("base_url", normalized).apply()
    }

    fun isOnline(): Boolean {
        val manager = context.getSystemService(ConnectivityManager::class.java)
        val network = manager.activeNetwork ?: return false
        val capabilities = manager.getNetworkCapabilities(network) ?: return false
        return capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    fun isOfflineReady(manifest: LibraryManifest): Boolean =
        preferences.getString("offline_version", null) == manifest.content_version

    suspend fun readCachedManifest(): LibraryManifest? = withContext(Dispatchers.IO) {
        val file = File(libraryDir, "data/manifest.json")
        if (!file.isFile) return@withContext null
        runCatching { json.decodeFromString<LibraryManifest>(file.readText()) }.getOrNull()
    }

    suspend fun refreshMetadata(): LibraryManifest = withContext(Dispatchers.IO) {
        val bytes = fetchBytes("data/manifest.json")
        val manifest = decodeManifest(bytes)
        writeAtomic(File(libraryDir, "data/manifest.json"), bytes)
        manifest
    }

    suspend fun loadDocument(entry: LibraryEntry): DocumentContent = withContext(Dispatchers.IO) {
        val (format, artifact) = entry.preferredReadingArtifact()
            ?: throw IOException("У материала нет читаемого файла")
        val file = safeFile(libraryDir, artifact.path)
        val cached = file.takeIf { it.isFile }?.readBytes()?.takeIf { Hashing.matches(it, artifact) }
        if (cached == null && format == "html" && !isOnline()) {
            entry.artifacts["md"]?.let { markdownArtifact ->
                val markdownFile = safeFile(libraryDir, markdownArtifact.path)
                val markdown = markdownFile.takeIf { it.isFile }?.readBytes()
                    ?.takeIf { Hashing.matches(it, markdownArtifact) }
                if (markdown != null) {
                    return@withContext DocumentContent.Markdown(
                        stripFrontmatter(markdown.toString(Charsets.UTF_8)),
                    )
                }
            }
        }
        val bytes = cached ?: fetchBytes(artifact.path).also { downloaded ->
            if (!Hashing.matches(downloaded, artifact)) {
                throw IOException("Контрольная сумма не совпала: ${artifact.path}")
            }
            writeAtomic(file, downloaded)
        }
        val text = bytes.toString(Charsets.UTF_8)
        when (format) {
            "json" -> DocumentContent.FullReview(json.decodeFromString<Review>(text))
            "html" -> DocumentContent.Html(text)
            else -> DocumentContent.Markdown(stripFrontmatter(text))
        }
    }

    suspend fun downloadAllLatest(onProgress: suspend (Int, Int) -> Unit): LibraryManifest =
        withContext(Dispatchers.IO) {
            stageDir.deleteRecursively()
            check(stageDir.mkdirs()) { "Не удалось создать временный каталог" }
            try {
                val manifestBytes = fetchBytes("data/manifest.json")
                val manifest = decodeManifest(manifestBytes)
                writeAtomic(File(stageDir, "data/manifest.json"), manifestBytes)
                val entries = manifest.allEntries
                onProgress(0, entries.size)
                entries.forEachIndexed { index, entry ->
                    val (_, artifact) = entry.preferredReadingArtifact()
                        ?: throw IOException("Повреждён манифест: ${entry.title}")
                    val bytes = fetchBytes(artifact.path)
                    if (!Hashing.matches(bytes, artifact)) {
                        throw IOException("Контрольная сумма не совпала: ${artifact.path}")
                    }
                    writeAtomic(safeFile(stageDir, artifact.path), bytes)
                    onProgress(index + 1, entries.size)
                }
                commitStage()
                preferences.edit().putString("offline_version", manifest.content_version).apply()
                manifest
            } catch (error: Throwable) {
                stageDir.deleteRecursively()
                throw error
            }
        }

    private fun decodeManifest(bytes: ByteArray): LibraryManifest =
        json.decodeFromString<LibraryManifest>(bytes.toString(Charsets.UTF_8))

    private fun fetchBytes(path: String): ByteArray {
        val url = baseUrl().toHttpUrl().newBuilder().addPathSegments(path).build()
        val request = Request.Builder()
            .url(url)
            .header("User-Agent", "CryptoLib-Android/0.1")
            .build()
        client.newCall(request).execute().use { response ->
            if (!response.isSuccessful) throw IOException("HTTP ${response.code}: $path")
            return response.body?.bytes() ?: throw IOException("Пустой ответ: $path")
        }
    }

    private fun commitStage() {
        backupDir.deleteRecursively()
        if (libraryDir.exists() && !libraryDir.renameTo(backupDir)) {
            throw IOException("Не удалось сохранить предыдущую офлайн-версию")
        }
        if (!stageDir.renameTo(libraryDir)) {
            backupDir.renameTo(libraryDir)
            throw IOException("Не удалось активировать новую офлайн-версию")
        }
        backupDir.deleteRecursively()
    }

    private fun writeAtomic(file: File, bytes: ByteArray) {
        file.parentFile?.mkdirs()
        val temporary = File(file.parentFile, "${file.name}.tmp")
        temporary.writeBytes(bytes)
        if (!temporary.renameTo(file)) {
            temporary.delete()
            throw IOException("Не удалось записать ${file.name}")
        }
    }

    private fun safeFile(root: File, path: String): File {
        val file = File(root, path)
        val rootPath = root.canonicalPath + File.separator
        if (!file.canonicalPath.startsWith(rootPath)) throw IOException("Небезопасный путь: $path")
        return file
    }

    private fun stripFrontmatter(markdown: String): String = markdown
        .replace(Regex("^---\\n[\\s\\S]*?\\n---\\n"), "")
        .replace(Regex("^\\s*#\\s+.*\\n"), "")
        .trim()
}
