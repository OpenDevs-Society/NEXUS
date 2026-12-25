// Masaüstü uygulamasının içindeyken "masaüstü uygulamasını kullan" ekranı anlamsız: Ayarlar'a dön.
    if (window.nexusDesktop || location.protocol === "nexus:") location.replace("nexus-settings.html");
