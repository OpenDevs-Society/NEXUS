package com.nexus.app;

import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final int REQUEST_LOCAL_NETWORK = 37;
    // API 37 sabiti eski compileSdk ile derlenemez; literal her SDK'da çalışır.
    private static final String PERM_LOCAL_NETWORK = "android.permission.ACCESS_LOCAL_NETWORK";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Yerel eklentiler super.onCreate()'ten ÖNCE kaydedilmeli: BridgeActivity köprüyü onCreate
        // içinde kurar; sonradan eklenen eklenti köprüye hiç girmez (Capacitor.Plugins'te görünmez).
        registerPlugin(NexusKeepAlivePlugin.class);
        registerPlugin(NexusWidgetPlugin.class);
        // SSDP LAN keşfi (window.Capacitor.Plugins.NexusLan.discover) — masaüstüyle aynı protokol.
        registerPlugin(NexusLanPlugin.class);
        // Durum/gezinme çubukları uygulama içi temaya uyar (theme.js → NexusSystemBars.apply).
        registerPlugin(NexusSystemBarsPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Android 17'de LAN; WebView fetch/CapacitorHttp ve native SSDP dahil tüm uygulama için gerekir.
        if (Build.VERSION.SDK_INT >= 37
                && checkSelfPermission(PERM_LOCAL_NETWORK) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[] { PERM_LOCAL_NETWORK }, REQUEST_LOCAL_NETWORK);
        }
        // Cihaz sırları için Keystore şifreleme köprüsü (window.NexusSecure); WebView yoksa sessizce atlanır.
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new NexusSecureStore(), "NexusSecure");
        }
    }
}
