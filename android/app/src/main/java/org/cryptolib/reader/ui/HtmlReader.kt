package org.cryptolib.reader.ui

import android.annotation.SuppressLint
import android.net.Uri
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ArrowBack
import androidx.compose.material.icons.outlined.OpenInNew
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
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
    val currentExternal by rememberUpdatedState(onExternal)
    val currentRelated by rememberUpdatedState(onRelated)
    val document = remember(html, dark, related) { readerDocument(html, dark, related) }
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
                    if (request.url.scheme == "cryptolib" && request.url.host == "related") {
                        request.url.getQueryParameter("path")?.let(currentRelated)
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

    Column(Modifier.fillMaxSize()) {
        Column(Modifier.fillMaxWidth().padding(horizontal = 22.dp, vertical = 14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (showBack) {
                    TextButton(onClick = onBack) {
                        Icon(Icons.Outlined.ArrowBack, contentDescription = null)
                        Spacer(Modifier.width(5.dp))
                        Text("К каталогу")
                    }
                }
                Spacer(Modifier.weight(1f))
                if (onPdf != null) {
                    TextButton(onClick = onPdf) {
                        Text("PDF выпуска")
                        Icon(Icons.Outlined.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                    }
                }
            }
            formatDate(entry.date).takeIf { it.isNotBlank() }?.let {
                Text(
                    it,
                    color = MaterialTheme.colorScheme.primary,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                )
                Spacer(Modifier.height(8.dp))
            }
            Text(entry.title, style = MaterialTheme.typography.headlineLarge)
            entry.summary?.takeIf { it.isNotBlank() }?.let {
                Spacer(Modifier.height(12.dp))
                Text(it, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            TagRow(entry.tags)
            Spacer(Modifier.height(18.dp))
            HorizontalDivider()
        }
        AndroidView(
            modifier = Modifier.fillMaxWidth().weight(1f),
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
}

internal fun readerDocument(
    fragment: String,
    dark: Boolean,
    related: List<LibraryEntry> = emptyList(),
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
      <main class="document-content">$fragment${relatedSection(related)}</main>
    </body>
    </html>
""".trimIndent()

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
