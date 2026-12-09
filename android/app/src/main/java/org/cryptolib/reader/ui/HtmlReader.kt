package org.cryptolib.reader.ui

import android.annotation.SuppressLint
import android.net.Uri
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import androidx.webkit.WebViewAssetLoader
import org.cryptolib.reader.data.LibraryEntry

private const val READER_ORIGIN = "https://appassets.androidplatform.net"

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun HtmlReader(
    entry: LibraryEntry,
    html: String,
    showBack: Boolean,
    onBack: () -> Unit,
    onPdf: (() -> Unit)?,
    onExternal: (String) -> Unit,
    related: List<LibraryEntry>,
    onRelated: (String) -> Unit,
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val dark = isSystemInDarkTheme()
    val hasPdf = onPdf != null
    val currentBack by rememberUpdatedState(onBack)
    val currentPdf by rememberUpdatedState(onPdf)
    val currentExternal by rememberUpdatedState(onExternal)
    val currentRelated by rememberUpdatedState(onRelated)
    val document = remember(html, dark, related, entry, showBack, hasPdf) {
        readerDocument(html, dark, related, readerHeader(entry, showBack, hasPdf))
    }
    val assetLoader = remember {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
            .build()
    }
    val webView = remember(entry.path) {
        WebView(context).apply {
            settings.javaScriptEnabled = false
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.blockNetworkLoads = true
            settings.domStorageEnabled = false
            isVerticalScrollBarEnabled = true
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest,
                ) = assetLoader.shouldInterceptRequest(request.url)

                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest,
                ): Boolean {
                    val url = request.url.toString()
                    if (request.url.scheme == "cryptolib") {
                        when (request.url.host) {
                            "related" -> request.url.getQueryParameter("path")?.let(currentRelated)
                            "back" -> currentBack()
                            "pdf" -> currentPdf?.invoke()
                        }
                        return true
                    }
                    if (url.startsWith(READER_ORIGIN)) return false
                    if (request.url.scheme == "https" || request.url.scheme == "http") {
                        currentExternal(url)
                    }
                    return true
                }
            }
        }
    }
    DisposableEffect(webView) {
        onDispose {
            webView.stopLoading()
            webView.destroy()
        }
    }

    AndroidView(
        modifier = Modifier.fillMaxSize(),
        factory = { webView },
    )
    LaunchedEffect(webView, document) {
        webView.loadDataWithBaseURL(
            "$READER_ORIGIN/reader/",
            document,
            "text/html",
            "utf-8",
            null,
        )
    }
}

internal fun readerDocument(
    fragment: String,
    dark: Boolean,
    related: List<LibraryEntry> = emptyList(),
    header: String = "",
): String = """
    <!doctype html>
    <html lang="ru">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src $READER_ORIGIN 'unsafe-inline'; font-src $READER_ORIGIN; img-src $READER_ORIGIN data:">
      <link rel="stylesheet" href="/assets/reader/reader.css">
      <link rel="stylesheet" href="/assets/reader/katex.min.css">
      <link rel="stylesheet" href="/assets/reader/literata.css">
      <link rel="stylesheet" href="/assets/reader/manrope.css">
    </head>
    <body class="${if (dark) "dark" else "light"}">
      <main class="document-content">$header$fragment${relatedSection(related)}</main>
    </body>
    </html>
""".trimIndent()

internal fun readerHeader(
    entry: LibraryEntry,
    showBack: Boolean,
    hasPdf: Boolean,
): String = buildString {
    append("<header class=\"reader-header\">")
    if (showBack || hasPdf) {
        append("<nav class=\"reader-nav\" aria-label=\"Навигация по документу\">")
        if (showBack) {
            append("<a class=\"reader-back\" href=\"cryptolib://back\"><span aria-hidden=\"true\">←</span> К каталогу</a>")
        }
        if (hasPdf) {
            append("<a class=\"reader-pdf\" href=\"cryptolib://pdf\">PDF выпуска <span aria-hidden=\"true\">↗</span></a>")
        }
        append("</nav>")
    }
    formatDate(entry.date).takeIf { it.isNotBlank() }?.let {
        append("<p class=\"reader-date\">${it.htmlEscape()}</p>")
    }
    append("<h1 class=\"reader-title\">${entry.title.htmlEscape()}</h1>")
    entry.summary?.takeIf { it.isNotBlank() }?.let {
        append("<p class=\"reader-summary\">${it.htmlEscape()}</p>")
    }
    if (entry.tags.isNotEmpty()) {
        val tags = entry.tags.joinToString("") { "<span class=\"reader-tag\">${it.htmlEscape()}</span>" }
        append("<div class=\"reader-tags\">$tags</div>")
    }
    append("</header>")
}

private fun relatedSection(related: List<LibraryEntry>): String {
    if (related.isEmpty()) return ""
    val links = related.joinToString("") { entry ->
        val target = "cryptolib://related?path=${Uri.encode(entry.path)}"
        """<a class="related-link" href="$target"><span>${entry.title.htmlEscape()}</span><span aria-hidden="true">→</span></a>"""
    }
    return """<section class="related-block"><h2>Связанные материалы</h2>$links</section>"""
}

private fun String.htmlEscape(): String = this
    .replace("&", "&amp;")
    .replace("<", "&lt;")
    .replace(">", "&gt;")
    .replace("\"", "&quot;")
    .replace("'", "&#39;")
