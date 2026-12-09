package org.cryptolib.reader

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.lifecycle.viewmodel.compose.viewModel
import org.cryptolib.reader.ui.LibraryApp
import org.cryptolib.reader.ui.MainViewModel
import org.cryptolib.reader.ui.theme.CryptoLibTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            CryptoLibTheme {
                val model: MainViewModel = viewModel()
                LibraryApp(model)
            }
        }
    }
}
