import { RELEASES_URL } from "./site-constants.mjs";

export const de = {
  "title": "NEXUS — Dein Smart Home, verwaltet in deinem eigenen Netzwerk",
  "ogImageAlt": "Das NEXUS-Smart-Home-Ökosystem auf Desktop und Smartphone",
  "description": "Steuere deine Smart-Home-Geräte mit einer App. Befehle gehen über dein Heimnetz direkt an die Geräte. Kostenlos für Windows, macOS, Linux und Android.",
  "nav": [
    [
      "#features",
      "Funktionen"
    ],
    [
      "#how",
      "So funktioniert’s"
    ],
    [
      "#integrations",
      "Integrationen"
    ],
    [
      "#pricing",
      "Preise"
    ],
    [
      "#downloads",
      "Download"
    ],
    [
      "#faq",
      "FAQ"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Smart Home, das zu Hause läuft",
    "h1a": "Dein Zuhause.",
    "h1b": "Ganz leise in deiner Hand.",
    "lead": "Licht, Klima, Vorhänge und Sensoren in einer App. Befehle gehen über dein Heimnetz direkt an die Geräte: schnell und ohne Internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Neueste Version",
    "shotAlt": "NEXUS-Oberfläche und Kontrollzentrum",
    "trust": [
      "Kostenlos, unbegrenzt viele Geräte",
      "Keine Cloud für die Steuerung nötig",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Schnell, einfach und in deiner Hand.",
    "lead": "Jeder Gerätezustand, jeder Leistungswert und jede automatisierte Szene läuft direkt in deinem lokalen Netzwerk, ohne Abhängigkeit von einer externen Cloud.",
    "items": [
      [
        "zap",
        "Reaktionsschnelle Automatisierungen",
        "Zeit- und sonnenuntergangsgesteuerte Szenarien laufen direkt auf deiner lokalen Hardware — und werden auf dem Desktop zuverlässig im Hintergrund weiter ausgeführt."
      ],
      [
        "gauge",
        "Energiewerte live",
        "Lies Leistung in Watt und Stromverbrauch in Echtzeit direkt von unterstützten smarten Steckdosen und Schaltern in deinem lokalen Netzwerk ab."
      ],
      [
        "wifi",
        "Tempo des lokalen Netzwerks",
        "Dein Befehl geht direkt zum Gerät, ohne Umweg über das Internet. Antippen, und es passiert."
      ],
      [
        "lock",
        "Datenschutz von Grund auf",
        "Gerätebefehle verlassen dein Zuhause nicht. Ein Konto hält deine Bildschirme gleich, und andere Nutzer können nicht hineinsehen."
      ],
      [
        "sparkles",
        "NEXUS-AI-Intelligenz",
        "Lokale Smart-Home-Befehle sind sofort verfügbar und für immer kostenlos. Der optionale Cloud-KI-Assistent liefert clevere Vorschläge, wann immer du Hilfe brauchst."
      ],
      [
        "layers",
        "Funktioniert mit vielen Marken",
        "Unterstützte Marken verbinden sich direkt. Wenn du Home Assistant nutzt, kannst du weitere Geräte darüber hinzufügen."
      ]
    ]
  },
  "how": {
    "heading": "Vom Download zur Verbindung in wenigen Minuten.",
    "steps": [
      [
        "1",
        "Installieren & öffnen",
        "Lade das native Installationsprogramm für deine Plattform herunter (Windows, Linux oder Android). Melde dich dann an — für NEXUS ist ein Konto erforderlich, und es synchronisiert deine Einrichtung außerdem auf allen deinen Bildschirmen."
      ],
      [
        "2",
        "Geräte hinzufügen",
        "Wähle deine Marke, durchsuche das lokale Netzwerk oder gib eine IP-Adresse ein. Marken mit direktem Konnektor sprechen ihr eigenes Protokoll — ohne Herstellerwolke auf diesem Weg."
      ],
      [
        "3",
        "Dein Zuhause erleben",
        "Szenen, geplante Automatisierungen und echte Energiewerte — einheitliche Steuerung auf Desktop und Smartphone."
      ]
    ]
  },
  "integrations": {
    "heading": "Funktioniert mit dem, was du schon hast.",
    "lead": "Zuerst kostenlose, lokale Protokolle. Alles ohne direkten Konnektor funktioniert weiterhin über die Home-Assistant-Bridge.",
    "groups": [
      [
        "Auf Computer und Handy",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Philips Hue bridge",
          "Home Assistant"
        ]
      ],
      [
        "Lokales Netzwerk, ohne Konto oder Schlüssel — Desktop-App",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY-Modus)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Fehlt etwas? Konnektor anfragen",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Kostenlos nutzbar. NEXUS+, wenn du mehr willst",
    "lead": "",
    "currencyNote": "Preise in USD",
    "plans": [
      {
        "name": "Kostenlos",
        "price": "$0",
        "period": "für immer",
        "features": [
          "Unbegrenzt viele Geräte und Räume über alle unterstützten lokalen Protokolle",
          "Funktioniert zu Hause auch ohne Internet",
          "30 NEXUS-AI-Befehle und Geräteaktionen pro Tag",
          "Geplante lokale Automatisierungen und eigene Szenen",
          "Kontosynchronisierung über mehrere Geräte (Räume, Geräte, Szenen)",
          "100 % privat: kein Tracking, kein Datensammeln"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "pro Monat",
        "badge": "Am beliebtesten",
        "features": [
          "Alles aus dem Free-Tarif, plus:",
          "2.000 NEXUS-AI-Antworten im Monat statt 30 am Tag",
          "Bitte NEXUS AI, Szenen einzurichten und in einfacher Sprache zu antworten",
          "Ein Konto, gültig auf jedem NEXUS-Gerät",
          "Kostenlose Testphase — 3 Tage bei monatlicher, 7 Tage bei jährlicher Zahlung; Kündigung zum Periodenende"
        ],
        "cta": {
          "label": "Kostenlose Testphase starten",
          "monthlyLabel": "3 Tage kostenlos testen",
          "yearlyLabel": "7 Tage kostenlos testen",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Familie",
        "price": "Kostenlos",
        "period": "für die ganze Familie",
        "badge": "Ganzes Zuhause",
        "features": [
          "Haushaltsmitglieder mit rollenbasiertem Zugriff — ohne Obergrenze",
          "Rollen für Eigentümer, Mitglied und Gast",
          "Berechtigungen für Steuerung, Einladungen und Einstellungen pro Mitglied",
          "Szenen und Automatisierungen werden zwischen deinen eigenen angemeldeten Geräten synchronisiert",
          "Aktiv im gesamten Ökosystem (Desktop und Smartphone)",
          "Völlig kostenlos zu deinem Zuhause dazu"
        ],
        "cta": {
          "label": "Mit Family starten",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Jederzeit kündbar unter Abrechnung in der App oder über dein Konto auf dieser Website. Die Kündigung wird zum Ende des laufenden Zeitraums wirksam."
  },
  "downloads": {
    "heading": "Nativ auf jedem Desktop. Zu Hause auf dem Smartphone.",
    "lead": "Alles ist kostenlos. Wähle die passende Version für dein Gerät.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64 Bit",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian und Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · signierte APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Version",
    "sizeLabel": "Größe",
    "webCard": {
      "title": "Ein Konto für dein gesamtes Ökosystem",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "NEXUS herunterladen",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows und Mac können vor einem „unbekannten Entwickler“ warnen, weil wir noch kein bezahltes Signaturzertifikat haben. Lade nur von dieser Seite herunter."
  },
  "faq": {
    "heading": "Die wichtigen Fragen, beantwortet.",
    "items": [
      [
        "Funktioniert mein Zuhause auch ohne Internet?",
        "Ja. Licht, Szenen und geplante Aufgaben laufen in deinem Heimnetz weiter. Nur der Kontoabgleich und die KI brauchen Internet."
      ],
      [
        "Muss ich NEXUS installieren, oder läuft es im Browser?",
        "Du installierst es: ein Programm für Windows, macOS und Linux oder eine App für Android. Eine Browser-Version gibt es nicht."
      ],
      [
        "Was bringt der NEXUS+-Tarif zusätzlich?",
        "Die grundlegende Smart-Home-Steuerung — unbegrenzt viele Geräte und Räume, Offline-Automatisierungen und lokale Dashboards — ist kostenlos. NEXUS+ umfasst alles aus Free, NEXUS AI für Szenen und Fragen in einfacher Sprache, 2.000 Antworten im Monat, erweiterte Verbindungen zum Hinzufügen von Home-Assistant-Geräten und ein Konto auf jedem Gerät, mit einer Testphase von 3 Tagen bei monatlicher oder 7 Tagen bei jährlicher Zahlung. Gerätebefehle laufen weiterhin lokal. Haushaltsrollen sind ohne Aufpreis in deinem Zuhause enthalten."
      ],
      [
        "Zu welchem Konto gehört mein NEXUS+-Abonnement?",
        "Zu der E-Mail-Adresse, die beim Bezahlen verwendet wurde. Melde dich vor der Zahlung auf dieser Website oder in der App an: Der Checkout öffnet sich dann mit der E-Mail-Adresse deines Kontos, und das Abonnement erscheint auf jedem Gerät, auf dem du dich anmeldest. NEXUS+ kann nicht ohne Konto gekauft werden. Wenn du mit einer anderen E-Mail-Adresse bezahlst, wird das Abonnement unter dieser Adresse gespeichert und erscheint erst in deinem Konto, wenn du dich damit anmeldest."
      ],
      [
        "Welche Geräte und Ökosysteme werden unterstützt?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue und Home Assistant; am Computer auch TP-Link Kasa, Yeelight, WiZ und Wake-on-LAN. Matter- und Zigbee-Geräte verbinden sich über Home Assistant. Nicht jedes Modell wurde getestet."
      ],
      [
        "Wie werden Sicherheitskameras und Sensoren eingebunden?",
        "Unterstützte Bewegungs- und Türsensoren können Benachrichtigungen senden. Ein Live-Kamerabild gibt es noch nicht."
      ],
      [
        "Kann ich NEXUS+ jederzeit kündigen?",
        "Ja, völlig unkompliziert und ohne Bindung. Du kannst jederzeit mit einem Klick kündigen: in den Einstellungen unter Konto & Abrechnung in der App, über unsere Website oder direkt über den Bestelllink in deiner Rechnungsbestätigung per E-Mail. Deine Premium-Vorteile bleiben bis zum Ende deines Abrechnungszeitraums aktiv, ohne weitere Abbuchungen."
      ],
      [
        "Kann ich mein Zuhause von unterwegs steuern?",
        "Nicht direkt: NEXUS arbeitet in deinem Heimnetz. Für den Zugriff von außen brauchst du ein VPN. Öffne deine Geräte nie direkt zum Internet."
      ],
      [
        "Gibt es eine iPhone-Version?",
        "Im App Store gibt es keine App. Selbst auf dem iPhone installieren erfordert einen Mac und technisches Wissen und wurde noch nicht erprobt."
      ],
      [
        "Brauche ich ein Konto? Was passiert, wenn der Server nicht erreichbar ist?",
        "Ja, ein kostenloses E-Mail-Konto. Fällt unser Server aus, laufen deine Geräte zu Hause weiter; nur Abgleich, Familie und KI pausieren."
      ],
      [
        "Kann ich meine Einstellungen sichern und auf ein anderes Gerät übertragen?",
        "Ja. Speichere in den Einstellungen eine Sicherungsdatei und lade sie auf dem anderen Gerät. Gerätepasswörter stehen nicht darin, du gibst sie neu ein."
      ],
      [
        "Warum warnt mich Windows, wenn ich das Installationsprogramm starte?",
        "Wir haben noch kein bezahltes Signaturzertifikat, deshalb kann Windows „unbekannter Herausgeber“ anzeigen. Lade nur von dieser Seite herunter."
      ]
    ]
  },
  "about": {
    "title": "Über NEXUS",
    "lead": "Eine unabhängige Local-first-Smart-Home-Plattform für Tempo, absolute Privatsphäre und echtes Hardware-Eigentum. Indem NEXUS über dein eigenes Heimnetzwerk direkt mit deinen Geräten spricht, beseitigt es die Cloud-Abhängigkeit für immer.",
    "manifesto": {
      "heading": "Warum wir NEXUS gebaut haben",
      "text": "Viele Smart-Home-Produkte fallen ohne Internet aus, verlangen ein Abo und schicken Daten über dein Zuhause an eigene Server. Um ein Licht einzuschalten, sollte man kein Internet brauchen. Wir haben NEXUS gebaut, damit Steuerung und Daten bei dir bleiben."
    },
    "pillars": [
      {
        "title": "Local-first-Tempo",
        "desc": "Befehle gehen direkt an dein Gerät. Du wartest nicht auf einen weit entfernten Server."
      },
      {
        "title": "Datenschutz ohne Kompromisse",
        "desc": "Deine Gewohnheiten werden nicht verkauft oder für Werbung genutzt. Gerätebefehle bleiben zu Hause; im Konto liegt nur, was deine Bildschirme gleich hält."
      },
      {
        "title": "Keine Herstellerbindung",
        "desc": "Zuerst offene lokale Protokolle: Shelly, Philips Hue, ESPHome, Tasmota und WLED antworten NEXUS direkt, und alles andere wird über deinen eigenen Home-Assistant-Server statt über eine Herstellerwolke eingebunden."
      },
      {
        "title": "Offen und ehrlich",
        "desc": "Die grundlegende Smart-Home-Verwaltung ist für immer vollständig kostenlos und unbegrenzt. NEXUS+ ist der NEXUS-AI-Tarif und hilft, diese Cloud-Nutzung zu decken."
      }
    ],
    "architecture": {
      "heading": "Für Zuverlässigkeit entwickelt",
      "lead": "NEXUS hält eine schlanke Desktop-Engine im Infobereich, damit Zeitpläne und Sensorregeln weiter ausgewertet werden, solange dein Computer läuft, und die mobile App öffnet sich direkt auf demselben lokalen Netzwerk.",
      "items": [
        {
          "icon": "layers",
          "title": "Desktop",
          "desc": "Das Programm für Windows, macOS und Linux bleibt im Hintergrund geöffnet und erledigt geplante Aufgaben. Die Mac-Version ist nicht signiert und kann eine Warnung zeigen."
        },
        {
          "icon": "wifi",
          "title": "Smartphone",
          "desc": "Die Android-App zeigt dieselben Geräte in deinem Zuhause. Für das iPhone gibt es keine App im App Store."
        },
        {
          "icon": "lock",
          "title": "Konto",
          "desc": "Ein Konto ist erforderlich, damit Räume, Geräte und Szenen auf jedem Bildschirm übereinstimmen. Gerätebefehle verlassen dein Heimnetzwerk nicht."
        }
      ]
    },
    "linksTitle": "Nützliche Links"
  },
  "footer": {
    "tagline": "Steuere dein Zuhause von einem Ort aus. Befehle gehen über dein Heimnetz direkt an die Geräte.",
    "product": "Produkt",
    "productLinks": [
      [
        "Funktionen",
        "#features"
      ],
      [
        "Preise",
        "#pricing"
      ],
      [
        "Download",
        "#downloads"
      ],
      [
        "FAQ",
        "#faq"
      ],
      [
        "Über uns",
        "/about"
      ]
    ],
    "account": "Kunden & Support",
    "accountLinks": [
      [
        "Kontakt & technischer Support",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Versionshinweise & Community",
        RELEASES_URL
      ],
      [
        "Apps herunterladen",
        "#downloads"
      ]
    ],
    "legal": "Rechtliches",
    "legalLinks": [
      [
        "Datenschutz",
        "/privacy"
      ],
      [
        "Nutzungsbedingungen",
        "/terms"
      ],
      [
        "Rückerstattungen",
        "/refund"
      ],
      [
        "Codesignierung",
        "/code-signing"
      ],
      [
        "Mitwirken",
        "/contribute"
      ]
    ],
    "rights": "Alle Rechte vorbehalten.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
