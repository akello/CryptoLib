package org.cryptolib.reader.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val Pine = Color(0xFF165F5B)
val PineDark = Color(0xFF0D403E)
val Paper = Color(0xFFF4F7F6)
val PaperDeep = Color(0xFFE9F0EE)
val Ink = Color(0xFF202B2A)
val InkSoft = Color(0xFF536764)
val Line = Color(0xFFD4E0DC)

private val LightColors = lightColorScheme(
    primary = Pine,
    onPrimary = Paper,
    primaryContainer = PaperDeep,
    onPrimaryContainer = PineDark,
    secondary = PineDark,
    onSecondary = Paper,
    background = Paper,
    onBackground = Ink,
    surface = Paper,
    onSurface = Ink,
    surfaceVariant = PaperDeep,
    onSurfaceVariant = InkSoft,
    outline = Line,
    outlineVariant = Line,
    error = Color(0xFF9E3D35),
    onError = Paper,
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF83C9BF),
    onPrimary = Color(0xFF103A37),
    primaryContainer = Color(0xFF234B47),
    onPrimaryContainer = Color(0xFFD1EBE5),
    secondary = Color(0xFFB4D7D0),
    onSecondary = Color(0xFF173B38),
    background = Color(0xFF15201F),
    onBackground = Color(0xFFE1EBE8),
    surface = Color(0xFF15201F),
    onSurface = Color(0xFFE1EBE8),
    surfaceVariant = Color(0xFF22312F),
    onSurfaceVariant = Color(0xFFB5C7C2),
    outline = Color(0xFF435A56),
    outlineVariant = Color(0xFF435A56),
    error = Color(0xFFF2A59E),
    onError = Color(0xFF4A1512),
)

@Composable
fun CryptoLibTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = if (isSystemInDarkTheme()) DarkColors else LightColors,
        typography = MaterialTheme.typography.copy(
            headlineLarge = TextStyle(
                fontFamily = FontFamily.Serif,
                fontSize = 32.sp,
                lineHeight = 38.sp,
                fontWeight = FontWeight.SemiBold,
                letterSpacing = (-0.5).sp,
            ),
            headlineMedium = TextStyle(
                fontFamily = FontFamily.Serif,
                fontSize = 25.sp,
                lineHeight = 31.sp,
                fontWeight = FontWeight.SemiBold,
            ),
            titleLarge = TextStyle(
                fontFamily = FontFamily.Serif,
                fontSize = 20.sp,
                lineHeight = 26.sp,
                fontWeight = FontWeight.SemiBold,
            ),
            bodyLarge = TextStyle(fontSize = 16.sp, lineHeight = 25.sp),
            bodyMedium = TextStyle(fontSize = 14.sp, lineHeight = 21.sp),
            labelLarge = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight.SemiBold),
        ),
        content = content,
    )
}
