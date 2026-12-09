package org.cryptolib.reader.ui

import org.cryptolib.reader.data.LibraryEntry
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class HtmlReaderTest {
    @Test
    fun allowsKatexLayoutStylesWithoutEnablingScripts() {
        val document = readerDocument("<span class=\"math-scroll\">Формула</span>", dark = true)
        assertTrue(document.contains("style-src https://appassets.androidplatform.net 'unsafe-inline'"))
        assertFalse(document.contains("script-src"))
        assertTrue(document.contains("body class=\"dark\""))
        assertTrue(document.contains("span class=\"math-scroll\""))
    }

    @Test
    fun placesHeaderInsideScrollableDocument() {
        val entry = LibraryEntry(
            kind = "topic",
            title = "Заголовок <тест>",
            status = "published",
            date = "2026-12-09",
            summary = "Описание & пояснение",
            tags = listOf("IND-CPA", "<тег>"),
        )
        val document = readerDocument(
            fragment = "<p>Основной текст</p>",
            dark = false,
            header = readerHeader(entry, showBack = true, hasPdf = true),
        )
        assertTrue(document.contains("<main class=\"document-content\"><header class=\"reader-header\">"))
        assertTrue(document.indexOf("reader-header") < document.indexOf("<p>Основной текст</p>"))
        assertTrue(document.contains("<h1 class=\"reader-title\">Заголовок &lt;тест&gt;</h1>"))
        assertTrue(document.contains("Описание &amp; пояснение"))
        assertTrue(document.contains("<span class=\"reader-tag\">&lt;тег&gt;</span>"))
        assertTrue(document.contains("href=\"cryptolib://back\""))
        assertTrue(document.contains("href=\"cryptolib://pdf\""))
    }
}
