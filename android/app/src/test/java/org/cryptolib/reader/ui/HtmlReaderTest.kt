package org.cryptolib.reader.ui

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
}
