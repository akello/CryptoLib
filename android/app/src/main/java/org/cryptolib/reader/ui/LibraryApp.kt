package org.cryptolib.reader.ui

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.text.method.LinkMovementMethod
import android.widget.TextView
import android.widget.Toast
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Book
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.CloudOff
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.Download
import androidx.compose.material.icons.outlined.ErrorOutline
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.OpenInNew
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedCard
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.foundation.text.KeyboardOptions
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import io.noties.markwon.Markwon
import org.cryptolib.reader.data.DocumentContent
import org.cryptolib.reader.data.LibraryEntry
import org.cryptolib.reader.data.LibraryManifest
import org.cryptolib.reader.data.Review
import org.cryptolib.reader.data.ReviewPaper
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LibraryApp(model: MainViewModel) {
    val state by model.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val context = LocalContext.current

    BackHandler(enabled = state.selected != null, onBack = model::closeReader)
    LaunchedEffect(state.error, state.notice) {
        val message = state.error ?: state.notice
        if (message != null) {
            snackbar.showSnackbar(message)
            model.dismissMessages()
        }
    }

    if (state.showSettings) {
        SourceDialog(state.baseUrl, state.settingsError, model::hideSettings, model::saveBaseUrl)
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        "C/  CryptoLib",
                        fontFamily = FontFamily.Serif,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                },
                actions = {
                    IconButton(onClick = model::refresh, enabled = !state.syncing) {
                        Icon(Icons.Outlined.Refresh, contentDescription = "Обновить каталог")
                    }
                    IconButton(onClick = model::showSettings) {
                        Icon(Icons.Outlined.Settings, contentDescription = "Настройки источника")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background,
                    titleContentColor = MaterialTheme.colorScheme.primary,
                    actionIconContentColor = MaterialTheme.colorScheme.onSurfaceVariant,
                ),
            )
        },
        bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.background) {
                LibrarySection.entries.forEach { section ->
                    NavigationBarItem(
                        selected = state.section == section,
                        onClick = { model.changeSection(section) },
                        icon = {
                            val icon = when (section) {
                                LibrarySection.REVIEWS -> Icons.Outlined.Description
                                LibrarySection.TOPICS -> Icons.Outlined.MenuBook
                                LibrarySection.GLOSSARY -> Icons.Outlined.Book
                            }
                            Icon(icon, contentDescription = null)
                        },
                        label = { Text(section.title) },
                    )
                }
            }
        },
        snackbarHost = { SnackbarHost(snackbar) },
        containerColor = MaterialTheme.colorScheme.background,
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            if (!state.online) {
                Surface(color = MaterialTheme.colorScheme.surfaceVariant) {
                    Row(
                        Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 8.dp),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(Icons.Outlined.CloudOff, null, Modifier.size(17.dp))
                        Spacer(Modifier.width(8.dp))
                        Text("Офлайн-режим · доступна сохранённая библиотека", style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
            when {
                state.loading -> LoadingState("Открываем библиотеку…")
                state.manifest == null -> EmptyLibrary(model::refresh, model::showSettings, state.syncing)
                else -> BoxWithConstraints(Modifier.fillMaxSize()) {
                    val wide = maxWidth >= 840.dp
                    if (wide) {
                        Row(Modifier.fillMaxSize()) {
                            Surface(Modifier.width(360.dp).fillMaxHeight()) {
                                Catalog(state, state.manifest!!, model)
                            }
                            VerticalDivider()
                            Box(Modifier.weight(1f).fillMaxHeight()) {
                                state.selected?.let { entry ->
                                    Reader(entry, state, model, false)
                                } ?: ReaderPlaceholder()
                            }
                        }
                    } else {
                        state.selected?.let { entry ->
                            Reader(entry, state, model, true)
                        } ?: Catalog(state, state.manifest!!, model)
                    }
                }
            }
        }
    }

    LaunchedEffect(Unit) {
        if (state.baseUrl.isBlank()) {
            Toast.makeText(context, "Укажите адрес библиотеки в настройках", Toast.LENGTH_LONG).show()
        }
    }
}

@Composable
private fun VerticalDivider() {
    Surface(color = MaterialTheme.colorScheme.outlineVariant, modifier = Modifier.width(1.dp).fillMaxHeight()) {}
}

@Composable
private fun Catalog(state: LibraryUiState, manifest: LibraryManifest, model: MainViewModel) {
    val query = state.query.trim()
    val entries = remember(manifest, state.section, state.topicGroup, query) {
        val sectionEntries = manifest.entriesFor(state.section.id)
        if (query.isBlank()) {
            if (state.section == LibrarySection.TOPICS && state.topicGroup != TopicGroup.ALL) {
                sectionEntries.filter { it.group == state.topicGroup.id }
            } else {
                sectionEntries
            }
        } else manifest.allEntries.filter { entry ->
            listOf(entry.title, entry.summary.orEmpty(), entry.tags.joinToString(" "), entry.paper_ids.joinToString(" "))
                .joinToString(" ").lowercase(Locale.ROOT).contains(query.lowercase(Locale.ROOT))
        }
    }
    LazyColumn(Modifier.fillMaxSize()) {
        item {
            Column(Modifier.padding(horizontal = 20.dp, vertical = 16.dp)) {
                Text(if (query.isBlank()) state.section.title else "Поиск по библиотеке", style = MaterialTheme.typography.headlineMedium)
                Text(
                    "${entries.size} ${plural(entries.size, "материал", "материала", "материалов")}",
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    style = MaterialTheme.typography.bodySmall,
                )
                Spacer(Modifier.height(14.dp))
                OutlinedTextField(
                    value = state.query,
                    onValueChange = model::changeQuery,
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("Название, тема или ePrint ID") },
                    leadingIcon = { Icon(Icons.Outlined.Search, contentDescription = null) },
                    singleLine = true,
                    label = { Text("Поиск") },
                )
                if (state.section == LibrarySection.TOPICS && query.isBlank()) {
                    Spacer(Modifier.height(12.dp))
                    TopicGroupNavigation(manifest, state.topicGroup, model::changeTopicGroup)
                }
            }
        }
        items(entries, key = { it.path }) { entry ->
            EntryRow(entry, state.selected?.path == entry.path) { model.selectEntry(entry) }
        }
        if (entries.isEmpty()) {
            item { EmptySearch(onReset = { model.changeQuery("") }) }
        }
        item {
            OfflinePanel(state, model::downloadAll)
            Text(
                "Источник: ${state.baseUrl}",
                modifier = Modifier.padding(horizontal = 22.dp, vertical = 16.dp),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodySmall,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
private fun TopicGroupNavigation(
    manifest: LibraryManifest,
    selectedGroup: TopicGroup,
    onSelect: (TopicGroup) -> Unit,
) {
    LazyRow(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        items(TopicGroup.entries, key = { it.id }) { group ->
            val count = if (group == TopicGroup.ALL) {
                manifest.topics.size
            } else {
                manifest.topics.count { it.group == group.id }
            }
            FilterChip(
                selected = selectedGroup == group,
                onClick = { onSelect(group) },
                label = { Text("${group.title} $count", maxLines = 1) },
                modifier = Modifier.height(44.dp),
            )
        }
    }
}

@Composable
private fun EntryRow(entry: LibraryEntry, selected: Boolean, onClick: () -> Unit) {
    Surface(onClick = onClick, color = if (selected) MaterialTheme.colorScheme.surfaceVariant else MaterialTheme.colorScheme.background) {
        Column(Modifier.fillMaxWidth().padding(horizontal = 22.dp, vertical = 17.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(
                    if (entry.isReview) formatDate(entry.date).ifBlank { "ОБЗОР" } else if (entry.kind == "topic") "КОНСПЕКТ" else "ГЛОССАРИЙ",
                    color = MaterialTheme.colorScheme.primary,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                )
                if (entry.paper_ids.isNotEmpty()) {
                    Text(
                        "${entry.paper_ids.size} ${plural(entry.paper_ids.size, "работа", "работы", "работ")}",
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        style = MaterialTheme.typography.labelSmall,
                    )
                }
            }
            Spacer(Modifier.height(6.dp))
            Text(entry.title, style = MaterialTheme.typography.titleLarge)
            entry.summary?.let {
                Spacer(Modifier.height(7.dp))
                Text(it, color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodyMedium)
            }
            if (entry.tags.isNotEmpty()) {
                Spacer(Modifier.height(9.dp))
                Text(
                    entry.tags.take(3).joinToString("  ") { "#$it" },
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    style = MaterialTheme.typography.labelSmall,
                )
            }
        }
    }
    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
}

@Composable
private fun OfflinePanel(state: LibraryUiState, onDownload: () -> Unit) {
    OutlinedCard(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 18.dp),
        colors = CardDefaults.outlinedCardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Column(Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    if (state.offlineReady) Icons.Outlined.CheckCircle else Icons.Outlined.Download,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary,
                )
                Spacer(Modifier.width(10.dp))
                Text(if (state.offlineReady) "Библиотека офлайн" else "Чтение без сети", fontWeight = FontWeight.Bold)
            }
            Spacer(Modifier.height(7.dp))
            Text(
                if (state.offlineReady) "Все тексты сохранены на устройстве. Обновление выполняется вручную."
                else "Скачайте обзоры, конспекты и глоссарий одним пакетом. PDF открываются отдельно.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            if (state.syncing && state.progressTotal > 0) {
                Spacer(Modifier.height(12.dp))
                LinearProgressIndicator(
                    progress = { state.progressDone.toFloat() / state.progressTotal },
                    modifier = Modifier.fillMaxWidth(),
                )
                Text("${state.progressDone} из ${state.progressTotal}", style = MaterialTheme.typography.bodySmall)
            }
            Spacer(Modifier.height(10.dp))
            Button(onClick = onDownload, enabled = !state.syncing && state.online && !state.offlineReady) {
                Icon(Icons.Outlined.Download, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text(if (state.offlineReady) "Всё скачано" else if (state.syncing) "Сохраняем…" else "Скачать всё")
            }
        }
    }
}

@Composable
private fun Reader(entry: LibraryEntry, state: LibraryUiState, model: MainViewModel, showBack: Boolean) {
    val context = LocalContext.current
    val review = (state.document as? DocumentContent.FullReview)?.review
    val listState = remember(entry.path) { LazyListState() }
    val html = (state.document as? DocumentContent.Html)?.source
    if (html != null && !state.documentLoading && state.documentError == null) {
        HtmlReader(
            entry = entry,
            html = html,
            showBack = showBack,
            onBack = model::closeReader,
            onPdf = entry.artifacts["pdf"]?.let { artifact ->
                { openExternal(context, joinUrl(state.baseUrl, artifact.path)) }
            },
            onExternal = { url -> openExternal(context, url) },
            related = entry.related.mapNotNull { path -> state.manifest?.findEntry(path) },
            onRelated = { path ->
                state.manifest?.findEntry(path)?.let(model::selectEntry)
            },
        )
        return
    }
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        state = listState,
        contentPadding = androidx.compose.foundation.layout.PaddingValues(22.dp),
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (showBack) {
                    TextButton(onClick = model::closeReader) {
                        Icon(Icons.Outlined.ArrowBack, contentDescription = null)
                        Spacer(Modifier.width(5.dp))
                        Text("К каталогу")
                    }
                }
                Spacer(Modifier.weight(1f))
                entry.artifacts["pdf"]?.let { artifact ->
                    TextButton(onClick = { openExternal(context, joinUrl(state.baseUrl, artifact.path)) }) {
                        Text("PDF выпуска")
                        Icon(Icons.Outlined.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                    }
                }
            }
            Text(
                listOfNotNull(formatDate(entry.date).takeIf { it.isNotBlank() }, review?.period_label).joinToString(" · "),
                color = MaterialTheme.colorScheme.primary,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
            )
            Spacer(Modifier.height(8.dp))
            Text(entry.title, style = MaterialTheme.typography.headlineLarge)
            entry.summary?.let {
                Spacer(Modifier.height(12.dp))
                Text(it, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            TagRow(entry.tags)
            Spacer(Modifier.height(18.dp))
            HorizontalDivider()
        }
        when {
            state.documentLoading -> item { LoadingState("Загружаем материал…") }
            state.documentError != null -> item { ErrorState(state.documentError!!) { model.selectEntry(entry) } }
            review != null -> {
                item {
                    Spacer(Modifier.height(20.dp))
                    Text(review.intro, style = MaterialTheme.typography.bodyLarge, fontFamily = FontFamily.Serif, fontSize = 18.sp)
                    Spacer(Modifier.height(8.dp))
                    Text("Основа разбора: ${review.review_basis}.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                items(review.papers, key = { it.eprint_id }) { paper -> ReviewPaperBlock(paper, context) }
                if (review.updates.isNotEmpty()) {
                    item {
                        Spacer(Modifier.height(26.dp))
                        Text("Обновления ранее размещённых работ", style = MaterialTheme.typography.headlineMedium)
                        review.updates.forEach { group ->
                            Spacer(Modifier.height(14.dp))
                            Text(group.date, style = MaterialTheme.typography.titleLarge)
                            group.items.forEach { paper ->
                                TextButton(onClick = { openExternal(context, paper.url) }) {
                                    Text("${paper.eprint_id} — ${paper.title}")
                                }
                            }
                        }
                    }
                }
                item {
                    Spacer(Modifier.height(28.dp))
                    Text("Источники", style = MaterialTheme.typography.headlineMedium)
                    MarkdownText(review.source_notes)
                }
            }
            state.document is DocumentContent.Markdown -> item {
                Spacer(Modifier.height(20.dp))
                MarkdownText((state.document as DocumentContent.Markdown).source)
            }
        }
        if (entry.related.isNotEmpty() && state.manifest != null) {
            item {
                Spacer(Modifier.height(28.dp))
                Text("Связанные материалы", style = MaterialTheme.typography.headlineMedium)
                entry.related.forEach { path ->
                    state.manifest.findEntry(path)?.let { related ->
                        TextButton(onClick = { model.selectEntry(related) }) {
                            Text(related.title)
                            Icon(Icons.Outlined.OpenInNew, null, Modifier.size(16.dp))
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ReviewPaperBlock(paper: ReviewPaper, context: Context) {
    Column(Modifier.fillMaxWidth().padding(vertical = 24.dp)) {
        HorizontalDivider()
        Spacer(Modifier.height(22.dp))
        Text("IACR EPRINT ${paper.eprint_id}", color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(7.dp))
        Text(paper.title, style = MaterialTheme.typography.headlineMedium)
        Spacer(Modifier.height(7.dp))
        Text(paper.paper_title, style = MaterialTheme.typography.bodyMedium, fontFamily = FontFamily.Serif, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(paper.authors.joinToString(", "), style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(top = 6.dp))
        Text(paper.meta, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 5.dp))
        Spacer(Modifier.height(12.dp))
        Text(paper.body, style = MaterialTheme.typography.bodyLarge, fontFamily = FontFamily.Serif, fontSize = 17.sp, lineHeight = 27.sp)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            TextButton(onClick = { openExternal(context, paper.url) }) { Text("Статья") }
            TextButton(onClick = { openExternal(context, paper.pdf_url) }) {
                Text("PDF")
                Icon(Icons.Outlined.OpenInNew, contentDescription = null, modifier = Modifier.size(15.dp))
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun TagRow(tags: List<String>) {
    FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.padding(top = 14.dp)) {
        tags.forEach { tag ->
            Surface(color = MaterialTheme.colorScheme.surfaceVariant, shape = MaterialTheme.shapes.small) {
                Text(tag, modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp), style = MaterialTheme.typography.labelSmall)
            }
        }
    }
}

@Composable
private fun MarkdownText(markdown: String) {
    val context = LocalContext.current
    val color = MaterialTheme.colorScheme.onSurface
    val linkColor = MaterialTheme.colorScheme.primary
    val markwon = remember { Markwon.create(context) }
    AndroidView(
        modifier = Modifier.fillMaxWidth(),
        factory = { viewContext ->
            TextView(viewContext).apply {
                textSize = 17f
                setLineSpacing(8f, 1f)
                movementMethod = LinkMovementMethod.getInstance()
                setTextIsSelectable(true)
            }
        },
        update = { textView ->
            textView.setTextColor(android.graphics.Color.argb((color.alpha * 255).toInt(), (color.red * 255).toInt(), (color.green * 255).toInt(), (color.blue * 255).toInt()))
            textView.setLinkTextColor(android.graphics.Color.argb((linkColor.alpha * 255).toInt(), (linkColor.red * 255).toInt(), (linkColor.green * 255).toInt(), (linkColor.blue * 255).toInt()))
            markwon.setMarkdown(textView, markdown)
        },
    )
}

@Composable
private fun LoadingState(label: String) {
    Column(Modifier.fillMaxWidth().padding(48.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        CircularProgressIndicator()
        Spacer(Modifier.height(14.dp))
        Text(label, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun ErrorState(message: String, onRetry: () -> Unit) {
    Column(Modifier.padding(vertical = 32.dp), horizontalAlignment = Alignment.Start) {
        Icon(Icons.Outlined.ErrorOutline, contentDescription = null, tint = MaterialTheme.colorScheme.error)
        Spacer(Modifier.height(10.dp))
        Text(message, color = MaterialTheme.colorScheme.error)
        TextButton(onClick = onRetry) { Text("Повторить") }
    }
}

@Composable
private fun EmptyLibrary(onRefresh: () -> Unit, onSettings: () -> Unit, syncing: Boolean) {
    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(28.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Icon(Icons.Outlined.CloudOff, contentDescription = null, modifier = Modifier.size(42.dp))
        Spacer(Modifier.height(18.dp))
        Text("Библиотека ещё не загружена", style = MaterialTheme.typography.headlineMedium)
        Spacer(Modifier.height(10.dp))
        Text("Проверьте адрес источника и подключение к сети. После первого скачивания тексты будут доступны офлайн.", textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        Spacer(Modifier.height(20.dp))
        Button(onClick = onRefresh, enabled = !syncing) { Text(if (syncing) "Загружаем…" else "Загрузить каталог") }
        TextButton(onClick = onSettings) { Text("Настроить источник") }
    }
}

@Composable
private fun ReaderPlaceholder() {
    Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
        Icon(Icons.Outlined.MenuBook, contentDescription = null, modifier = Modifier.size(44.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
        Spacer(Modifier.height(14.dp))
        Text("Выберите материал", style = MaterialTheme.typography.headlineMedium)
        Text("Обзор, конспект или термин откроется здесь", color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun EmptySearch(onReset: () -> Unit) {
    Column(Modifier.padding(32.dp)) {
        Icon(Icons.Outlined.Search, contentDescription = null)
        Spacer(Modifier.height(8.dp))
        Text("Ничего не найдено", style = MaterialTheme.typography.titleLarge)
        Text("Попробуйте другой термин или ePrint ID", color = MaterialTheme.colorScheme.onSurfaceVariant)
        TextButton(onClick = onReset) { Text("Сбросить поиск") }
    }
}

@Composable
private fun SourceDialog(initialUrl: String, error: String?, onDismiss: () -> Unit, onSave: (String) -> Unit) {
    var url by remember { mutableStateOf(initialUrl) }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Источник библиотеки") },
        text = {
            Column {
                Text("Адрес статического сайта, где опубликованы data/manifest.json и content/. Офлайн-файлы останутся на устройстве.", style = MaterialTheme.typography.bodyMedium)
                Spacer(Modifier.height(14.dp))
                OutlinedTextField(
                    value = url,
                    onValueChange = { url = it },
                    label = { Text("HTTP(S) адрес") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Uri),
                    isError = error != null,
                    modifier = Modifier.fillMaxWidth(),
                )
                error?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }
            }
        },
        confirmButton = { TextButton(onClick = { onSave(url) }) { Text("Сохранить") } },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Отмена") } },
    )
}

internal fun formatDate(value: String?): String {
    if (value.isNullOrBlank()) return ""
    return runCatching {
        LocalDate.parse(value.take(10)).format(DateTimeFormatter.ofPattern("d MMMM yyyy", Locale("ru")))
    }.getOrDefault(value.take(10))
}

private fun plural(value: Int, one: String, few: String, many: String): String {
    val mod100 = value % 100
    val mod10 = value % 10
    return when {
        mod100 in 11..14 -> many
        mod10 == 1 -> one
        mod10 in 2..4 -> few
        else -> many
    }
}

private fun joinUrl(base: String, path: String): String = "${base.trimEnd('/')}/${path.trimStart('/')}"

private fun openExternal(context: Context, url: String) {
    try {
        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
    } catch (_: ActivityNotFoundException) {
        Toast.makeText(context, "Нет приложения для открытия ссылки", Toast.LENGTH_SHORT).show()
    }
}
