package org.cryptolib.reader.ui

import android.app.Application
import android.net.ConnectivityManager
import android.net.Network
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import org.cryptolib.reader.data.DocumentContent
import org.cryptolib.reader.data.LibraryEntry
import org.cryptolib.reader.data.LibraryManifest
import org.cryptolib.reader.data.LibraryRepository
import java.io.IOException

enum class LibrarySection(val id: String, val title: String) {
    REVIEWS("reviews", "Обзоры"),
    TOPICS("topics", "Темы"),
    GLOSSARY("glossary", "Глоссарий"),
}

enum class TopicGroup(val id: String, val title: String) {
    ALL("all", "Все"),
    HISTORY("history", "История"),
    BLOCK_CIPHERS("block-ciphers", "Блочные шифры"),
    ASYMMETRIC("asymmetric", "Асимметричные механизмы"),
    THEORY("theory", "Теория"),
    POST_QUANTUM("post-quantum", "Посткванты"),
    MISC("misc", "Разное"),
}

data class LibraryUiState(
    val loading: Boolean = true,
    val manifest: LibraryManifest? = null,
    val section: LibrarySection = LibrarySection.REVIEWS,
    val topicGroup: TopicGroup = TopicGroup.ALL,
    val query: String = "",
    val selected: LibraryEntry? = null,
    val document: DocumentContent? = null,
    val documentLoading: Boolean = false,
    val documentError: String? = null,
    val online: Boolean = true,
    val syncing: Boolean = false,
    val progressDone: Int = 0,
    val progressTotal: Int = 0,
    val offlineReady: Boolean = false,
    val error: String? = null,
    val notice: String? = null,
    val showSettings: Boolean = false,
    val settingsError: String? = null,
    val baseUrl: String = "",
)

class MainViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = LibraryRepository(application)
    private val connectivity = application.getSystemService(ConnectivityManager::class.java)
    private val _state = MutableStateFlow(
        LibraryUiState(online = repository.isOnline(), baseUrl = repository.baseUrl()),
    )
    val state: StateFlow<LibraryUiState> = _state.asStateFlow()
    private var documentJob: Job? = null

    private val networkCallback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            _state.update { it.copy(online = true) }
        }

        override fun onLost(network: Network) {
            _state.update { it.copy(online = repository.isOnline()) }
        }
    }

    init {
        connectivity.registerDefaultNetworkCallback(networkCallback)
        loadInitial()
    }

    private fun loadInitial() {
        viewModelScope.launch {
            var manifest = repository.readCachedManifest()
            var failure: String? = null
            if (manifest == null && repository.isOnline()) {
                try {
                    manifest = repository.refreshMetadata()
                } catch (error: Throwable) {
                    failure = userMessage(error)
                }
            }
            _state.update {
                it.copy(
                    loading = false,
                    manifest = manifest,
                    offlineReady = manifest?.let(repository::isOfflineReady) == true,
                    error = if (manifest == null) failure ?: "Нет сохранённой библиотеки. Подключитесь к сети и обновите каталог." else null,
                )
            }
        }
    }

    fun changeSection(section: LibrarySection) {
        documentJob?.cancel()
        _state.update {
            it.copy(section = section, query = "", selected = null, document = null, documentError = null, notice = null)
        }
    }

    fun changeTopicGroup(group: TopicGroup) {
        documentJob?.cancel()
        _state.update {
            it.copy(
                topicGroup = group,
                query = "",
                selected = null,
                document = null,
                documentLoading = false,
                documentError = null,
                notice = null,
            )
        }
    }

    fun changeQuery(query: String) {
        _state.update { it.copy(query = query) }
    }

    fun selectEntry(entry: LibraryEntry) {
        documentJob?.cancel()
        _state.update {
            it.copy(selected = entry, query = "", document = null, documentLoading = true, documentError = null, notice = null)
        }
        documentJob = viewModelScope.launch {
            try {
                val document = repository.loadDocument(entry)
                _state.update { it.copy(document = document, documentLoading = false) }
            } catch (error: Throwable) {
                _state.update {
                    it.copy(
                        documentLoading = false,
                        documentError = "Материал недоступен офлайн. Подключитесь к сети или скачайте всю библиотеку. ${userMessage(error)}",
                    )
                }
            }
        }
    }

    fun closeReader() {
        documentJob?.cancel()
        _state.update { it.copy(selected = null, document = null, documentLoading = false, documentError = null) }
    }

    fun refresh() {
        if (_state.value.syncing) return
        _state.update { it.copy(syncing = true, error = null, notice = null, progressDone = 0, progressTotal = 0) }
        viewModelScope.launch {
            try {
                val manifest = repository.refreshMetadata()
                val selected = _state.value.selected?.let { current -> manifest.findEntry(current.path) }
                _state.update {
                    it.copy(
                        manifest = manifest,
                        selected = selected,
                        offlineReady = repository.isOfflineReady(manifest),
                        syncing = false,
                        notice = "Каталог обновлён",
                    )
                }
                selected?.let(::selectEntry)
            } catch (error: Throwable) {
                _state.update { it.copy(syncing = false, error = userMessage(error)) }
            }
        }
    }

    fun downloadAll() {
        if (_state.value.syncing) return
        _state.update { it.copy(syncing = true, error = null, notice = null, progressDone = 0, progressTotal = 0) }
        viewModelScope.launch {
            try {
                val manifest = repository.downloadAllLatest { done, total ->
                    _state.update { it.copy(progressDone = done, progressTotal = total) }
                }
                val selected = _state.value.selected?.let { current -> manifest.findEntry(current.path) }
                _state.update {
                    it.copy(
                        manifest = manifest,
                        selected = selected,
                        offlineReady = true,
                        syncing = false,
                        notice = "Библиотека сохранена для чтения без сети",
                    )
                }
                selected?.let(::selectEntry)
            } catch (error: Throwable) {
                _state.update { it.copy(syncing = false, error = "Синхронизация остановлена: ${userMessage(error)}") }
            }
        }
    }

    fun showSettings() = _state.update { it.copy(showSettings = true, settingsError = null) }
    fun hideSettings() = _state.update { it.copy(showSettings = false, settingsError = null) }

    fun saveBaseUrl(value: String) {
        try {
            repository.setBaseUrl(value)
            _state.update { it.copy(baseUrl = repository.baseUrl(), showSettings = false, settingsError = null) }
            refresh()
        } catch (error: IllegalArgumentException) {
            _state.update { it.copy(settingsError = error.message) }
        }
    }

    fun dismissMessages() = _state.update { it.copy(error = null, notice = null) }

    private fun userMessage(error: Throwable): String = when (error) {
        is IOException -> error.message ?: "Ошибка сети или локального хранилища"
        else -> "Неожиданная ошибка: ${error.message ?: error.javaClass.simpleName}"
    }

    override fun onCleared() {
        connectivity.unregisterNetworkCallback(networkCallback)
        super.onCleared()
    }
}
