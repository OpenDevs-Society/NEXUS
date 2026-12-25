import { RELEASES_URL } from "./site-constants.mjs";

export const nl = {
  "title": "NEXUS — Je slimme huis, beheerd op je eigen netwerk",
  "ogImageAlt": "NEXUS smarthome-ecosysteem op desktop en mobiel",
  "description": "Bedien je slimme apparaten met één app. Opdrachten gaan via je thuisnetwerk rechtstreeks naar de apparaten. Gratis voor Windows, macOS, Linux en Android.",
  "nav": [
    [
      "#features",
      "Functies"
    ],
    [
      "#how",
      "Zo werkt het"
    ],
    [
      "#integrations",
      "Integraties"
    ],
    [
      "#pricing",
      "Prijzen"
    ],
    [
      "#downloads",
      "Downloaden"
    ],
    [
      "#faq",
      "Veelgestelde vragen"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Lokaal-eerst smarthome",
    "h1a": "Jouw huis.",
    "h1b": "Rustig onder jouw controle.",
    "lead": "Lampen, klimaat, gordijnen en sensoren in één app. Opdrachten gaan via je thuisnetwerk rechtstreeks naar de apparaten: snel en zonder internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Nieuwste versie",
    "shotAlt": "NEXUS-interface en bedieningscentrum",
    "trust": [
      "Gratis, onbeperkt aantal apparaten",
      "Geen cloud nodig voor bediening",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Snel, eenvoudig en van jou.",
    "lead": "Elke apparaatstatus, elke stroomwaarde en elke geautomatiseerde scène draait rechtstreeks over je lokale netwerk, zonder afhankelijkheid van externe clouds.",
    "items": [
      [
        "zap",
        "Responsieve automatiseringen",
        "Scenario's die op tijd of bij zonsondergang starten, worden direct op je lokale hardware uitgevoerd — en draaien op de desktop betrouwbaar door op de achtergrond."
      ],
      [
        "gauge",
        "Live energiemetingen",
        "Lees het actuele vermogen en het stroomverbruik in realtime rechtstreeks af van ondersteunde slimme stekkers en schakelaars op je lokale netwerk."
      ],
      [
        "wifi",
        "Snelheid van het lokale netwerk",
        "Je opdracht gaat rechtstreeks naar het apparaat, niet via internet. Tik en het gebeurt."
      ],
      [
        "lock",
        "Privacy door ontwerp",
        "Opdrachten verlaten je huis niet. Een account houdt je schermen gelijk en andere gebruikers kunnen er niet in kijken."
      ],
      [
        "sparkles",
        "NEXUS AI-intelligentie",
        "Lokale smarthome-opdrachten zijn direct en voor altijd gratis. De optionele cloud-AI-assistent geeft slimme suggesties wanneer je hulp kunt gebruiken."
      ],
      [
        "layers",
        "Werkt met veel merken",
        "Ondersteunde merken verbinden rechtstreeks. Gebruik je Home Assistant, dan kun je daarmee andere apparaten toevoegen."
      ]
    ]
  },
  "how": {
    "heading": "Van download tot verbonden in enkele minuten.",
    "steps": [
      [
        "1",
        "Installeren en openen",
        "Download het native installatieprogramma voor jouw platform (Windows, Linux of Android). Log daarna in — voor NEXUS is een account nodig, en daarmee synchroniseer je ook je configuratie tussen je schermen."
      ],
      [
        "2",
        "Voeg je apparaten toe",
        "Kies je merk, scan het lokale netwerk of voer een IP-adres in. Merken met een directe connector spreken hun eigen protocol — geen cloud van de fabrikant op dat pad."
      ],
      [
        "3",
        "Beleef je huis",
        "Scènes, geplande automatiseringen en echte energiemetingen — geïntegreerde bediening op desktop en mobiel."
      ]
    ]
  },
  "integrations": {
    "heading": "Werkt met wat je al hebt.",
    "lead": "Gratis, lokale protocollen eerst. Alles zonder directe connector werkt nog steeds via de Home Assistant-brug.",
    "groups": [
      [
        "Op computer en telefoon",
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
        "Lokaal netwerk, zonder account of sleutel — desktop-app",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY-modus)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Mis je iets? Vraag een connector aan",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Gratis te gebruiken. NEXUS+ als je meer wilt",
    "lead": "",
    "currencyNote": "Prijzen in USD",
    "plans": [
      {
        "name": "Gratis",
        "price": "$0",
        "period": "voor altijd",
        "features": [
          "Onbeperkt aantal apparaten en kamers via elk ondersteund lokaal protocol",
          "Werkt thuis ook zonder internet",
          "30 NEXUS AI-opdrachten en apparaatacties per dag",
          "Geplande lokale automatiseringen en eigen scènes",
          "Accountsynchronisatie tussen meerdere apparaten (kamers, apparaten, scènes)",
          "100% privé: geen tracking, geen dataverzameling"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "per maand",
        "badge": "Meest gekozen",
        "features": [
          "Alles uit het gratis niveau, plus:",
          "2.000 NEXUS AI-antwoorden per maand in plaats van 30 per dag",
          "Laat NEXUS AI scènes instellen en in gewone taal antwoorden",
          "Eén account, geldig op elk NEXUS-apparaat",
          "Gratis proefperiode — 3 dagen bij maandelijks, 7 dagen bij jaarlijks; opzeggen aan het einde van de periode"
        ],
        "cta": {
          "label": "Start je gratis proefperiode",
          "monthlyLabel": "Start gratis proefperiode van 3 dagen",
          "yearlyLabel": "Start gratis proefperiode van 7 dagen",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Gezin",
        "price": "Gratis",
        "period": "voor het hele gezin",
        "badge": "Het hele huis",
        "features": [
          "Huishoudleden met rolgebaseerde toegang — geen limiet op het aantal leden",
          "Rollen voor eigenaar, lid en gast",
          "Rechten per lid voor bediening, uitnodigingen en instellingen",
          "Scènes en automatiseringen synchroniseren tussen je eigen ingelogde apparaten",
          "Actief in het hele ecosysteem (desktop en mobiel)",
          "Helemaal gratis bij je huis"
        ],
        "cta": {
          "label": "Begin met Gezin",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Zeg op elk moment op via Facturering in de app of via je account op deze site. De opzegging gaat in aan het einde van de lopende periode."
  },
  "downloads": {
    "heading": "Native op elke desktop. Thuis op je telefoon.",
    "lead": "Alles is gratis. Kies de versie voor jouw apparaat.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64-bit",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian en Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · ondertekende APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versie",
    "sizeLabel": "Grootte",
    "webCard": {
      "title": "Eén account, voor je hele ecosysteem",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "NEXUS downloaden",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows en Mac kunnen waarschuwen voor een “onbekende ontwikkelaar”, omdat we nog geen betaald ondertekeningscertificaat hebben. Download alleen van deze site."
  },
  "faq": {
    "heading": "De belangrijke vragen, beantwoord.",
    "items": [
      [
        "Werkt mijn huis zonder internet?",
        "Ja. Lampen, scènes en geplande taken blijven werken op je thuisnetwerk. Alleen het synchroniseren van je account en de AI hebben internet nodig."
      ],
      [
        "Moet ik NEXUS installeren, of draait het in de browser?",
        "Je installeert het: een programma voor Windows, macOS en Linux, of een app voor Android. Er is geen browserversie."
      ],
      [
        "Wat voegt het NEXUS+-abonnement toe?",
        "Essentiële smarthome-bediening — onbeperkt aantal apparaten, kamers, offline automatiseringen en lokale dashboards — is gratis. NEXUS+ omvat alles uit Gratis, NEXUS AI voor scènes en vragen in gewone taal, 2.000 antwoorden per maand, geavanceerde verbindingen om Home Assistant-apparaten toe te voegen en één account op elk apparaat, met een proefperiode van 3 dagen bij maandelijks of 7 dagen bij jaarlijks. Apparaatopdrachten draaien nog steeds lokaal. Huishoudrollen zijn zonder extra kosten bij je huis inbegrepen."
      ],
      [
        "Bij welk account hoort mijn NEXUS+-abonnement?",
        "Bij het e-mailadres dat bij het afrekenen is gebruikt. Log in op deze site of in de app voordat je betaalt: de checkout opent dan met het e-mailadres van je account al ingevuld, en het abonnement verschijnt op elk apparaat waarop je inlogt. NEXUS+ kan niet zonder account worden gekocht. Als je met een ander e-mailadres betaalt, wordt het abonnement onder dat adres opgeslagen en verschijnt het pas op je account als je met dat adres inlogt."
      ],
      [
        "Welke apparaten en ecosystemen worden ondersteund?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue en Home Assistant; op de computer ook TP-Link Kasa, Yeelight, WiZ en Wake-on-LAN. Matter- en Zigbee-apparaten verbinden via Home Assistant. Niet elk model is getest."
      ],
      [
        "Hoe worden beveiligingscamera's en sensoren geïntegreerd?",
        "Ondersteunde bewegings- en deursensoren kunnen meldingen sturen. Live camerabeeld is er nog niet."
      ],
      [
        "Kan ik NEXUS+ op elk moment opzeggen?",
        "Ja, volkomen zonder gedoe en zonder verplichtingen. Je kunt op elk moment met één klik opzeggen: via de instellingen voor Account en facturering in de app, via onze website of rechtstreeks via de orderlink in je factureringsmail. Je premium-voordelen blijven actief tot het einde van je factureringsperiode en er volgen geen nieuwe afschrijvingen."
      ],
      [
        "Kan ik mijn huis bedienen als ik weg ben?",
        "Niet rechtstreeks: NEXUS werkt op je thuisnetwerk. Voor toegang van buitenaf heb je een VPN nodig. Zet je apparaten nooit rechtstreeks open naar internet."
      ],
      [
        "Is er een iPhone-versie?",
        "Er is geen app in de App Store. Zelf installeren op een iPhone vraagt een Mac en technische kennis, en dit is nog niet getest."
      ],
      [
        "Heb ik een account nodig? Wat gebeurt er als de server onbereikbaar is?",
        "Ja, een gratis e-mailaccount. Ligt onze server plat, dan blijven je apparaten thuis werken; alleen synchroniseren, Familie en AI pauzeren."
      ],
      [
        "Kan ik een back-up van mijn instellingen maken en die naar een ander apparaat verplaatsen?",
        "Ja. Bewaar in Instellingen een back-upbestand en laad het op het andere apparaat. Apparaatwachtwoorden staan er niet in, die voer je opnieuw in."
      ],
      [
        "Waarom waarschuwt Windows me als ik het installatieprogramma uitvoer?",
        "We hebben nog geen betaald ondertekeningscertificaat, dus Windows kan “onbekende uitgever” melden. Download alleen van deze site."
      ]
    ]
  },
  "about": {
    "title": "Over NEXUS",
    "lead": "Een onafhankelijk, lokaal-eerst smarthome-platform, ontworpen voor snelheid, absolute privacy en echt eigendom van je hardware. Door rechtstreeks met je apparaten te praten via je eigen thuisnetwerk, maakt NEXUS voorgoed een einde aan cloud-lock-in.",
    "manifesto": {
      "heading": "Waarom we NEXUS hebben gebouwd",
      "text": "Veel slimme producten stoppen zonder internet, vragen een abonnement en sturen gegevens over je huis naar eigen servers. Voor een lamp hoort geen internet nodig te zijn. We maakten NEXUS zodat bediening en gegevens bij jou blijven."
    },
    "pillars": [
      {
        "title": "Lokaal-eerst snelheid",
        "desc": "Opdrachten gaan rechtstreeks naar je apparaat. Je wacht niet op een server ver weg."
      },
      {
        "title": "Compromisloze privacy",
        "desc": "Je gewoontes worden niet verkocht of voor reclame gebruikt. Opdrachten blijven thuis; je account bewaart alleen wat nodig is om je schermen gelijk te houden."
      },
      {
        "title": "Geen vendor lock-in",
        "desc": "Open lokale protocollen eerst: Shelly, Philips Hue, ESPHome, Tasmota en WLED antwoorden NEXUS rechtstreeks, en al het andere sluit aan via je eigen Home Assistant-server in plaats van via een cloud van de fabrikant."
      },
      {
        "title": "Open en eerlijk",
        "desc": "Het kernbeheer van je smarthome is voor altijd volledig gratis en onbeperkt. NEXUS+ is het NEXUS AI-abonnement en helpt dat cloudgebruik te dekken."
      }
    ],
    "architecture": {
      "heading": "Ontworpen voor betrouwbaarheid",
      "lead": "NEXUS houdt een lichtgewicht desktopengine in je systeemvak, zodat schema's en sensorregels blijven worden beoordeeld zolang je computer aanstaat, en de mobiele app opent direct op hetzelfde lokale netwerk.",
      "items": [
        {
          "icon": "layers",
          "title": "Desktop",
          "desc": "Het programma voor Windows, macOS en Linux blijft op de achtergrond open en voert geplande taken uit. De Mac-versie is niet ondertekend en kan een waarschuwing tonen."
        },
        {
          "icon": "wifi",
          "title": "Telefoon",
          "desc": "De Android-app toont dezelfde apparaten in je huis. Er is geen iPhone-app in de App Store."
        },
        {
          "icon": "lock",
          "title": "Account",
          "desc": "Een account is vereist zodat kamers, apparaten en scènes op elk scherm overeenkomen. Apparaatopdrachten verlaten je thuisnetwerk niet."
        }
      ]
    },
    "linksTitle": "Handige links"
  },
  "footer": {
    "tagline": "Bedien je huis vanaf één plek. Opdrachten gaan via je thuisnetwerk rechtstreeks naar de apparaten.",
    "product": "Product",
    "productLinks": [
      [
        "Functies",
        "#features"
      ],
      [
        "Prijzen",
        "#pricing"
      ],
      [
        "Downloaden",
        "#downloads"
      ],
      [
        "Veelgestelde vragen",
        "#faq"
      ],
      [
        "Over ons",
        "/about"
      ]
    ],
    "account": "Klant en ondersteuning",
    "accountLinks": [
      [
        "Contact en technische ondersteuning",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Release-notities en community",
        RELEASES_URL
      ],
      [
        "Apps downloaden",
        "#downloads"
      ]
    ],
    "legal": "Juridisch",
    "legalLinks": [
      [
        "Privacy",
        "/privacy"
      ],
      [
        "Voorwaarden",
        "/terms"
      ],
      [
        "Terugbetalingen",
        "/refund"
      ],
      [
        "Codeondertekening",
        "/code-signing"
      ],
      [
        "Bijdragen",
        "/contribute"
      ]
    ],
    "rights": "Alle rechten voorbehouden.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
