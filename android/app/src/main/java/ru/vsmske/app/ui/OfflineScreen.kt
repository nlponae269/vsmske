package ru.vsmske.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CloudOff
import androidx.compose.material.icons.rounded.WifiOff
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp

/**
 * Вошли, но без интернета профиль не загрузить (и на телефоне нет его копии): ждём сеть — приложение откроется само.
 * (3.17: игры, калькулятор, таймер и жребий убраны по просьбе владельца, поэтому экран теперь просто «Нет интернета».)
 */
@Composable
fun OfflineScreen() {
    val cs = MaterialTheme.colorScheme
    Column(Modifier.fillMaxSize().statusBarsPadding().padding(32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        Box(Modifier.size(96.dp).clip(CookieShape).background(cs.secondaryContainer), contentAlignment = Alignment.Center) {
            Icon(Icons.Rounded.CloudOff, null, Modifier.size(44.dp), tint = cs.onSecondaryContainer)
        }
        Text("Нет интернета", style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(top = 16.dp))
        Text("Лента, чаты и музыка загрузятся, когда появится сеть — приложение откроется само.",
            style = MaterialTheme.typography.bodyMedium, color = cs.onSurfaceVariant, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 8.dp))
        ExpressiveLoader(modifier = Modifier.padding(top = 24.dp))
    }
}

/** Плашка над нижней панелью, когда пропала сеть внутри приложения */
@Composable
fun OfflineStrip(modifier: Modifier = Modifier) {
    val cs = MaterialTheme.colorScheme
    Row(modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(cs.inverseSurface).padding(horizontal = 14.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically) {
        Icon(Icons.Rounded.WifiOff, null, Modifier.size(18.dp), tint = cs.inverseOnSurface)
        Text("  Нет интернета — показано сохранённое", style = MaterialTheme.typography.bodySmall, color = cs.inverseOnSurface, modifier = Modifier.weight(1f))
    }
}
