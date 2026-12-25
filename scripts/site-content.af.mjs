import { RELEASES_URL } from "./site-constants.mjs";

export const af = {
  "title": "NEXUS — Jou slimhuis, bestuur op jou eie netwerk",
  "ogImageAlt": "NEXUS-slimhuis-ekosisteem op rekenaar en foon",
  "description": "Beheer slimtoestelle uit een app. Opdragte gaan regstreeks na die toestelle oor die huisnetwerk. Gratis vir Windows, macOS, Linux en Android.",
  "nav": [
    [
      "#features",
      "Kenmerke"
    ],
    [
      "#how",
      "Hoe dit werk"
    ],
    [
      "#integrations",
      "Integrasies"
    ],
    [
      "#pricing",
      "Pryse"
    ],
    [
      "#downloads",
      "Laai af"
    ],
    [
      "#faq",
      "Gereelde vrae"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Plaaslik-eerste slimhuis",
    "h1a": "Jou huis.",
    "h1b": "Stilweg onder jou beheer.",
    "lead": "Ligte, klimaat, gordyne en sensors in een app. Opdragte gaan regstreeks na die toestelle oor die huisnetwerk: vinnig en sonder internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Nuutste weergawe",
    "shotAlt": "NEXUS-koppelvlak en beheersentrum",
    "trust": [
      "Gratis, onbeperkte toestelle",
      "Geen wolk nodig vir beheer nie",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Vinnig, eenvoudig en joune.",
    "lead": "Elke toestelstatus, kragmeting en outomatiese toneel loop direk oor jou plaaslike netwerk, sonder eksterne wolkafhanklikhede.",
    "items": [
      [
        "zap",
        "Vinnige outomatiserings",
        "Tyd- en sonsondergang-geaktiveerde scenario's loop direk op jou plaaslike hardeware — en gaan betroubaar op die agtergrond voort op die rekenaar."
      ],
      [
        "gauge",
        "Lewendige energiemetings",
        "Lees intydse watt en kragverbruik direk van ondersteunde slim-proppe en skakelaars op jou plaaslike netwerk."
      ],
      [
        "wifi",
        "Plaaslike netwerkspoed",
        "Jou opdrag gaan regstreeks na die toestel, nie deur die internet nie. Tik en dit gebeur."
      ],
      [
        "lock",
        "Privaatheid by ontwerp",
        "Opdragte verlaat nie jou huis nie. ’n Rekening hou jou skerms dieselfde, en ander gebruikers kan nie sien wat daarin is nie."
      ],
      [
        "sparkles",
        "NEXUS AI-intelligensie",
        "Plaaslike slimhuis-opdragte is onmiddellik en vir ewig gratis. 'n Opsionele wolk-KI-assistent bied slim voorstelle wanneer jy leiding nodig het."
      ],
      [
        "layers",
        "Werk met baie handelsmerke",
        "Ondersteunde handelsmerke koppel regstreeks. Gebruik jy Home Assistant, kan jy ander toestelle daardeur byvoeg."
      ]
    ]
  },
  "how": {
    "heading": "Van aflaai tot gekoppel in minute.",
    "steps": [
      [
        "1",
        "Installeer en maak oop",
        "Laai die inheemse installeerder vir jou platform af (Windows, Linux of Android). Meld dan aan — 'n rekening is nodig om NEXUS te gebruik, en dit sinkroniseer ook die opstelling oor jou skerms."
      ],
      [
        "2",
        "Voeg jou toestelle by",
        "Kies jou handelsmerk, skandeer die plaaslike netwerk of voer 'n IP in. Handelsmerke met 'n direkte koppelaar praat hul eie protokol — geen verkoperwolk in daardie pad nie."
      ],
      [
        "3",
        "Leef jou huis",
        "Tonele, geskeduleerde outomatiserings en regte energiemetings — verenigde beheer oor rekenaar en foon."
      ]
    ]
  },
  "integrations": {
    "heading": "Werk met wat jy reeds het.",
    "lead": "Gratis, plaaslike protokolle eerste. Enigiets sonder 'n direkte koppelaar werk steeds deur die Home Assistant-brug.",
    "groups": [
      [
        "Op rekenaar en foon",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Philips Hue-brug",
          "Home Assistant"
        ]
      ],
      [
        "Plaaslike netwerk, geen rekening of sleutel nodig nie — rekenaartoepassing",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY-modus)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Ontbreek iets? Versoek 'n koppelaar",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Gratis om te gebruik. NEXUS+ wanneer jy meer wil hê",
    "lead": "",
    "currencyNote": "Pryse in USD",
    "plans": [
      {
        "name": "Gratis",
        "price": "$0",
        "period": "vir ewig",
        "features": [
          "Onbeperkte toestelle en kamers oor elke ondersteunde plaaslike protokol",
          "Werk tuis selfs sonder internet",
          "30 daaglikse NEXUS AI-opdragte en toestelhandelinge",
          "Geskeduleerde plaaslike outomatiserings en pasgemaakte tonele",
          "Multi-toestel-rekeningsinkronisering (kamers, toestelle, tonele)",
          "100% privaat: geen opsporing, geen data-insameling nie"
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
        "badge": "Gewildste",
        "features": [
          "Alles in die Free-vlak, plus:",
          "2 000 NEXUS AI-antwoorde per maand in plaas van 30 per dag",
          "Vra NEXUS AI om tonele te stel en in gewone taal te antwoord",
          "Een rekening, geldig op elke NEXUS-toestel",
          "Gratis proeftydperk — 3 dae maandeliks, 7 dae jaarliks; kanselleer aan die einde van die tydperk"
        ],
        "cta": {
          "label": "Begin jou gratis proeftydperk",
          "monthlyLabel": "Begin 3-dae gratis proeftydperk",
          "yearlyLabel": "Begin 7-dae gratis proeftydperk",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Gesin",
        "price": "Gratis",
        "period": "vir die hele gesin",
        "badge": "Hele huis",
        "features": [
          "Huishoudelede met rolgebaseerde toegang — geen limiet op lede nie",
          "Eienaar-, lid- en gasrolle",
          "Beheer-, nooi- en instellingsregte per lid",
          "Tonele en outomatiserings sinkroniseer oor jou eie aangemelde toestelle",
          "Aktief oor die hele ekosisteem (rekenaar en foon)",
          "Heeltemal gratis saam met jou huis"
        ],
        "cta": {
          "label": "Begin met Family",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Kanselleer enige tyd onder Billing in die toepassing of vanaf jou rekening op hierdie webwerf. Kansellasie tree aan die einde van die huidige tydperk in werking."
  },
  "downloads": {
    "heading": "Inheems op elke rekenaar. Tuis op jou foon.",
    "lead": "Alles is gratis. Kies die weergawe vir jou toestel.",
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
        "Android 8.0+ · onderteken APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Weergawe",
    "sizeLabel": "Grootte",
    "webCard": {
      "title": "Een rekening, oor jou hele ekosisteem",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Laai NEXUS af",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows en Mac kan waarsku oor ’n “onbekende ontwikkelaar”, omdat ons nog nie ’n betaalde ondertekeningsertifikaat het nie. Laai net van hierdie werf af."
  },
  "faq": {
    "heading": "Die belangrike vrae, beantwoord.",
    "items": [
      [
        "Werk my huis sonder internet?",
        "Ja. Ligte, tonele en geskeduleerde take werk aan op die huisnetwerk. Net rekeningsinkronisering en KI het internet nodig."
      ],
      [
        "Moet ek NEXUS installeer, of loop dit in die blaaier?",
        "Jy moet dit installeer: ’n program vir Windows, macOS en Linux, of ’n app vir Android. Daar is geen blaaierweergawe nie."
      ],
      [
        "Wat voeg die NEXUS+-plan by?",
        "Noodsaaklike slimhuisbeheer — onbeperkte toestelle, kamers, vanlyn-outomatiserings en plaaslike paneelborde — is gratis. NEXUS+ sluit alles in Free in, NEXUS AI vir tonele en vrae in gewone taal, 2 000 antwoorde per maand, gevorderde koppelings om Home Assistant-toestelle by te voeg, en een rekening op elke toestel, met 'n 3-dae maandelikse of 7-dae jaarlikse proeftydperk. Toestelopdragte loop steeds plaaslik. Huishoudelike rolle is sonder ekstra koste by jou huis ingesluit."
      ],
      [
        "Aan watter rekening behoort my NEXUS+-intekening?",
        "Die e-posadres wat by afrekening gebruik is. Meld aan op hierdie webwerf of in die toepassing voordat jy betaal: afrekening maak dan oop met jou rekening se e-pos reeds ingevul, en die intekening verskyn op elke toestel waarop jy aanmeld. NEXUS+ kan nie sonder 'n rekening gekoop word nie. As jy met 'n ander e-pos betaal, word die intekening onder daardie e-pos gestoor en sal dit nie op jou rekening verskyn totdat jy daarmee aanmeld nie."
      ],
      [
        "Watter toestelle en ekosisteme word ondersteun?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue en Home Assistant; op rekenaar ook TP-Link Kasa, Yeelight, WiZ en Wake-on-LAN. Matter- en Zigbee-toestelle koppel deur Home Assistant. Nie elke model is getoets nie."
      ],
      [
        "Hoe word sekuriteitskameras en sensors geïntegreer?",
        "Ondersteunde bewegings- en deursensors kan kennisgewings stuur. Regstreekse kamerabeeld is nog nie beskikbaar nie."
      ],
      [
        "Kan ek NEXUS+ enige tyd kanselleer?",
        "Ja, heeltemal moeitevry en sonder verbintenisse. Jy kan met 'n enkele klik enige tyd kanselleer: vanaf die Account & Billing-instellings in die toepassing, deur ons webwerf, of direk vanaf die bestelskakel in jou faktureringsontvangs-e-pos. Jou premium-voordele bly aktief tot die einde van jou faktureringsiklus, sonder toekomstige heffings."
      ],
      [
        "Kan ek my huis beheer wanneer ek weg is?",
        "Nie regstreeks nie: NEXUS werk op jou huisnetwerk. Van buite het jy ’n VPN nodig. Moet nooit toestelle regstreeks na die internet oopmaak nie."
      ],
      [
        "Is daar 'n iPhone-weergawe?",
        "Daar is geen app in die App Store nie. Om dit self op ’n iPhone te installeer, vereis ’n Mac en tegniese kennis, en dit is nog nie probeer nie."
      ],
      [
        "Het ek 'n rekening nodig? Wat gebeur as die bediener af is?",
        "Ja, ’n gratis e-posrekening. As ons bediener af is, werk jou toestelle tuis aan; net sinkronisering, Familie en KI wag."
      ],
      [
        "Kan ek my instellings rugsteun en na 'n ander toestel skuif?",
        "Ja. Stoor ’n rugsteunlêer in Instellings en laai dit op die ander toestel. Toestelwagwoorde is nie in die lêer nie, so tik hulle weer in."
      ],
      [
        "Hoekom waarsku Windows my wanneer ek die installeerder laat loop?",
        "Ons het nog nie ’n betaalde ondertekeningsertifikaat nie, so Windows kan “onbekende uitgewer” wys. Laai net van hierdie werf af."
      ]
    ]
  },
  "about": {
    "title": "Oor NEXUS",
    "lead": "'n Onafhanklike, plaaslik-eerste slimhuisplatform ontwerp vir spoed, absolute privaatheid en ware hardeware-eienaarskap. Deur direk oor jou eie tuisnetwerk met jou toestelle te praat, skakel NEXUS wolk-afhanklikheid vir altyd uit.",
    "manifesto": {
      "heading": "Hoekom ons NEXUS gebou het",
      "text": "Baie slimhuisprodukte hou op sonder internet, vra ’n intekening en stuur inligting oor jou huis na hul eie bedieners. Om ’n lig aan te skakel, behoort nie internet te vereis nie. Ons het NEXUS gemaak sodat beheer en inligting by jou bly."
    },
    "pillars": [
      {
        "title": "Plaaslik-eerste spoed",
        "desc": "Opdragte gaan regstreeks na die toestel. Jy wag nie vir ’n verre bediener nie."
      },
      {
        "title": "Kompromislose privaatheid",
        "desc": "Jou gewoontes word nie verkoop of vir advertensies gebruik nie. Opdragte bly tuis; die rekening hou net wat nodig is om skerms te laat ooreenstem."
      },
      {
        "title": "Geen verkoper-vassluiting nie",
        "desc": "Oop plaaslike protokolle eerste: Shelly, Philips Hue, ESPHome, Tasmota en WLED antwoord NEXUS direk, en alles anders sluit aan deur jou eie Home Assistant-bediener in plaas van 'n verkoperwolk."
      },
      {
        "title": "Oop en eerlik",
        "desc": "Kern-slimhuisbestuur is heeltemal gratis en vir ewig onbeperk. NEXUS+ is die NEXUS AI-plan en help om daardie wolkgebruik te dek."
      }
    ],
    "architecture": {
      "heading": "Ontwerp vir betroubaarheid",
      "lead": "NEXUS hou 'n liggewig-rekenaarenjin in jou stelselbalk sodat skedules en sensorreëls bly evalueer terwyl jou rekenaar aan is, en die mobiele toepassing maak direk op dieselfde plaaslike netwerk oop.",
      "items": [
        {
          "icon": "layers",
          "title": "Rekenaar",
          "desc": "Die program vir Windows, macOS en Linux bly in die agtergrond oop en doen geskeduleerde take. Die Mac-weergawe is nie onderteken nie en kan ’n waarskuwing wys."
        },
        {
          "icon": "wifi",
          "title": "Foon",
          "desc": "Die Android-app wys dieselfde toestelle in jou huis. Daar is geen iPhone-app in die App Store nie."
        },
        {
          "icon": "lock",
          "title": "Rekening",
          "desc": "'n Rekening is nodig sodat kamers, toestelle en tonele op elke skerm ooreenstem. Toestelopdragte verlaat nie jou tuisnetwerk nie."
        }
      ]
    },
    "linksTitle": "Praktiese skakels"
  },
  "footer": {
    "tagline": "Bestuur jou huis van een plek. Opdragte gaan regstreeks na die toestelle oor die huisnetwerk.",
    "product": "Produk",
    "productLinks": [
      [
        "Kenmerke",
        "#features"
      ],
      [
        "Pryse",
        "#pricing"
      ],
      [
        "Laai af",
        "#downloads"
      ],
      [
        "Gereelde vrae",
        "#faq"
      ],
      [
        "Oor",
        "/about"
      ]
    ],
    "account": "Kliënte en ondersteuning",
    "accountLinks": [
      [
        "Kontak en tegniese ondersteuning",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Vrystellingsnotas en gemeenskap",
        RELEASES_URL
      ],
      [
        "Laai toepassings af",
        "#downloads"
      ]
    ],
    "legal": "Regsinligting",
    "legalLinks": [
      [
        "Privaatheid",
        "/privacy"
      ],
      [
        "Bepalings",
        "/terms"
      ],
      [
        "Terugbetalings",
        "/refund"
      ],
      [
        "Kodeondertekening",
        "/code-signing"
      ],
      [
        "Dra by",
        "/contribute"
      ]
    ],
    "rights": "Alle regte voorbehou.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
