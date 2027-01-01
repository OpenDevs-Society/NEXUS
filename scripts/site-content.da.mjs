import { RELEASES_URL } from "./site-constants.mjs";

export const da = {
  "title": "NEXUS — Dit smarte hjem, styret på dit eget netværk",
  "ogImageAlt": "NEXUS-økosystemet til det smarte hjem på computer og mobil",
  "description": "Styr dine smarte enheder fra én app. Kommandoer går direkte til dem via hjemmenetværket. Gratis til Windows, macOS, Linux og Android.",
  "nav": [
    [
      "#features",
      "Funktioner"
    ],
    [
      "#how",
      "Sådan virker det"
    ],
    [
      "#integrations",
      "Integrationer"
    ],
    [
      "#pricing",
      "Priser"
    ],
    [
      "#downloads",
      "Download"
    ],
    [
      "#faq",
      "Ofte stillede spørgsmål"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Smart hjem, lokalt først",
    "h1a": "Dit hjem.",
    "h1b": "Stille og roligt under din kontrol.",
    "lead": "Lys, klima, gardiner og sensorer i én app. Kommandoer går direkte til enhederne via hjemmenetværket: hurtigt og uden internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android · iOS",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Seneste version",
    "shotAlt": "NEXUS-brugerflade og kontrolcenter",
    "trust": [
      "Gratis, ubegrænset antal enheder",
      "Ingen sky nødvendig til styring",
      "Windows · macOS · Linux · Android · iOS"
    ]
  },
  "features": {
    "heading": "Hurtigt, enkelt og dit.",
    "lead": "Hver enhedstilstand, hver strømmåling og hver automatiseret scene kører direkte på dit lokale netværk uden afhængighed af en ekstern sky.",
    "items": [
      [
        "zap",
        "Hurtige automatiseringer",
        "Scenarier udløst af tid eller solnedgang kører direkte på din lokale hardware — og fortsætter pålideligt i baggrunden på computeren."
      ],
      [
        "gauge",
        "Energimålinger i realtid",
        "Aflæs det aktuelle watt-forbrug og strømforbrug direkte fra understøttede smarte stikkontakter og kontakter på dit lokale netværk."
      ],
      [
        "wifi",
        "Hastighed som på et lokalt netværk",
        "Kommandoen går direkte til enheden, ikke via internettet. Tryk, så sker det."
      ],
      [
        "lock",
        "Privatliv fra start",
        "Kommandoer forlader ikke hjemmet. En konto holder dine skærme ens, og andre brugere kan ikke se indholdet."
      ],
      [
        "sparkles",
        "NEXUS AI-intelligens",
        "Lokale kommandoer til det smarte hjem er øjeblikkelige og gratis for altid. Den valgfri AI-assistent i skyen giver kloge forslag, når du har brug for vejledning."
      ],
      [
        "layers",
        "Virker med mange mærker",
        "Understøttede mærker forbinder direkte. Bruger du Home Assistant, kan du tilføje flere enheder gennem det."
      ]
    ]
  },
  "how": {
    "heading": "Fra download til forbundet på få minutter.",
    "steps": [
      [
        "1",
        "Installér og åbn",
        "Download det native installationsprogram til din platform (Windows, macOS, Linux eller Android). Log derefter ind — du skal have en konto for at bruge NEXUS, og den synkroniserer også din opsætning på tværs af dine skærme."
      ],
      [
        "2",
        "Tilføj dine enheder",
        "Vælg dit mærke, scan det lokale netværk eller indtast en IP-adresse. Mærker med en direkte konnektor taler deres egen protokol — ingen producentsky på vejen."
      ],
      [
        "3",
        "Lev dit hjem",
        "Scener, planlagte automatiseringer og ægte energimålinger — samlet styring på tværs af computer og mobil."
      ]
    ]
  },
  "integrations": {
    "heading": "Virker med det, du allerede har.",
    "lead": "Gratis, lokale protokoller først. Alt uden en direkte konnektor virker stadig via Home Assistant-broen.",
    "groups": [
      [
        "På computer og telefon",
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
        "Lokalt netværk, uden konto eller nøgle — computerprogram",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY-tilstand)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Mangler der noget? Anmod om en konnektor",
    "moreHref": { contactCategory: "Connector Request" }
  },
  "pricing": {
    "heading": "Gratis at bruge. NEXUS+, når du vil have mere",
    "lead": "",
    "currencyNote": "Priser i USD",
    "plans": [
      {
        "name": "Gratis",
        "price": "$0",
        "period": "for altid",
        "features": [
          "Ubegrænset antal enheder og rum på tværs af alle understøttede lokale protokoller",
          "Virker derhjemme, også uden internet",
          "30 daglige NEXUS AI-kommandoer og enhedshandlinger",
          "Planlagte lokale automatiseringer og egne scener",
          "Kontosynkronisering på tværs af enheder (rum, enheder, scener)",
          "100 % privat: ingen sporing, ingen dataindsamling"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android · iOS",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "pr. måned",
        "badge": "Mest populær",
        "features": [
          "Alt i Free-niveauet, plus:",
          "2.000 NEXUS AI-svar om måneden i stedet for 30 om dagen",
          "Bed NEXUS AI om at oprette scener og svare på almindeligt sprog",
          "Én konto, gyldig på alle NEXUS-enheder",
          "Gratis prøveperiode — 3 dage ved månedlig, 7 dage ved årlig betaling; opsig ved periodens udløb"
        ],
        "cta": {
          "label": "Start din gratis prøveperiode",
          "monthlyLabel": "Start 3 dages gratis prøveperiode",
          "yearlyLabel": "Start 7 dages gratis prøveperiode",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Familie",
        "price": "Gratis",
        "period": "til hele familien",
        "badge": "Hele hjemmet",
        "features": [
          "Husstandsmedlemmer med rollebaseret adgang — ingen grænse for antal medlemmer",
          "Roller som ejer, medlem og gæst",
          "Rettigheder til styring, invitation og indstillinger for hvert medlem",
          "Scener og automatiseringer synkroniseres på tværs af dine egne indloggede enheder",
          "Aktiv på tværs af hele økosystemet (computer og mobil)",
          "Helt gratis sammen med dit hjem"
        ],
        "cta": {
          "label": "Kom i gang med Family",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Opsig når som helst under Fakturering i appen eller fra din konto på dette websted. Opsigelsen træder i kraft ved udgangen af den igangværende periode."
  },
  "downloads": {
    "heading": "Native på alle computere. Hjemme på din telefon.",
    "lead": "Alt er gratis. Vælg versionen til din enhed.",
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
        "macos",
        "apple",
        "macOS",
        "Intel · Apple Silicon",
        "NEXUS-mac.dmg",
        ".dmg"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "x64 · ARM64",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · signeret APK",
        "NEXUS-Android.apk",
        ".apk"
      ],
      [
        "ios",
        "smartphone",
        "iOS",
        "Kræver signering",
        "NEXUS-ios-unsigned.ipa",
        ".ipa"
      ]
    ],
    "versionLabel": "Version",
    "sizeLabel": "Størrelse",
    "webCard": {
      "title": "Én konto på tværs af hele dit økosystem",
      "desc": "Der kræves en konto, så rum, enheder og scener stemmer overens på alle skærme. Enhedskommandoer forlader ikke dit hjemmenetværk.",
      "cta": {
        "label": "Download NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Direkte downloads til Windows og macOS er ikke digitalt signerede. Brug Microsoft Store i Windows."
  },
  "faq": {
    "heading": "De vigtige spørgsmål, besvaret.",
    "items": [
      [
        "Virker hjemmet uden internet?",
        "Ja. Lys, scener og planlagte opgaver fortsætter på hjemmenetværket. Kun kontosynkronisering og AI kræver internet."
      ],
      [
        "Skal jeg installere NEXUS, eller kører det i browseren?",
        "Du installerer det: et program til Windows, macOS og Linux eller en app til Android / iOS. Der er ingen browserversion."
      ],
      [
        "Hvad tilføjer NEXUS+-planen?",
        "2.000 NEXUS AI-svar om måneden i stedet for 30 om dagen. Gratis prøveperiode — 3 dage ved månedlig, 7 dage ved årlig betaling; opsig ved periodens udløb."
      ],
      [
        "Hvilken konto hører mit NEXUS+-abonnement til?",
        "Den e-mailadresse, der blev brugt ved betalingen. Log ind på dette websted eller i appen, før du betaler: betalingen åbner så med din kontos e-mail udfyldt, og abonnementet vises på alle enheder, du logger ind på. NEXUS+ kan ikke købes uden en konto. Hvis du betaler med en anden e-mail, gemmes abonnementet under den e-mail og vises ikke på din konto, før du logger ind med den."
      ],
      [
        "Hvilke enheder og økosystemer understøttes?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue og Home Assistant; på computer også TP-Link Kasa, Yeelight, WiZ og Wake-on-LAN. Matter- og Zigbee-enheder forbinder via Home Assistant. Ikke alle modeller er afprøvet."
      ],
      [
        "Hvordan integreres overvågningskameraer og sensorer?",
        "Understøttede bevægelses- og dørsensorer kan sende notifikationer. Der er endnu ikke livebillede fra kameraer."
      ],
      [
        "Kan jeg opsige NEXUS+ når som helst?",
        "Ja, helt problemfrit og uden binding. Du kan opsige med ét klik når som helst: fra indstillingerne Konto og fakturering i appen, via vores websted eller direkte fra ordrelinket i din faktureringskvittering på e-mail. Dine premiumfordele forbliver aktive til udgangen af din faktureringsperiode uden fremtidige betalinger."
      ],
      [
        "Kan jeg styre mit hjem, når jeg er væk?",
        "Ikke direkte: NEXUS virker på hjemmenetværket. Udefra kræver det en VPN. Åbn aldrig enhederne direkte mod internettet."
      ],
      [
        "Findes der en iPhone-version?",
        "Hent IPA-filen. Brug Sideloadly på Mac eller Windows til at signere den med din Apple-konto og installere den på din iPhone."
      ],
      [
        "Har jeg brug for en konto?",
        "Der kræves en konto, så rum, enheder og scener stemmer overens på alle skærme. Enhedskommandoer forlader ikke dit hjemmenetværk."
      ],
      [
        "Kan jeg tage backup af mine indstillinger og flytte dem til en anden enhed?",
        "Ja. Gem en sikkerhedskopi i Indstillinger og indlæs den på den anden enhed. Enhedernes adgangskoder er ikke i filen, så du skriver dem igen."
      ],
      [
        "Hvorfor advarer Windows mig, når jeg kører installationsprogrammet?",
        "Direkte downloads til Windows og macOS er ikke digitalt signerede. Brug Microsoft Store i Windows."
      ]
    ]
  },
  "about": {
    "title": "Om NEXUS",
    "lead": "Styr dine smarte enheder fra én app. Kommandoer går direkte til dem via hjemmenetværket. Gratis til Windows, macOS, Linux og Android.",
    "manifesto": {
      "heading": "Hvorfor vi byggede NEXUS",
      "text": "Mange smarte produkter holder op med at virke uden internet, kræver abonnement og sender oplysninger om dit hjem til egne servere. At tænde lys bør ikke kræve internet. Vi lavede NEXUS, så styringen og oplysningerne bliver hos dig."
    },
    "pillars": [
      {
        "title": "Lokal hastighed",
        "desc": "Kommandoer går direkte til enheden. Du venter ikke på en fjern server."
      },
      {
        "title": "Privatliv uden kompromis",
        "desc": "Dine vaner sælges ikke og bruges ikke til reklamer. Kommandoer bliver hjemme; kontoen gemmer kun det, der skal til for ens skærme."
      },
      {
        "title": "Ingen leverandørbinding",
        "desc": "Åbne lokale protokoller først: Shelly, Philips Hue, ESPHome, Tasmota og WLED svarer direkte til NEXUS, og alt andet tilsluttes via din egen Home Assistant-server i stedet for en producentsky."
      },
      {
        "title": "Åbent og ærligt",
        "desc": "Gratis · Ubegrænset antal enheder og rum på tværs af alle understøttede lokale protokoller · Home Assistant (LAN). NEXUS+ · 2.000 NEXUS AI-svar om måneden i stedet for 30 om dagen."
      }
    ],
    "architecture": {
      "heading": "Bygget til pålidelighed",
      "lead": "NEXUS holder en let computermotor i din systembakke, så tidsplaner og sensorregler bliver ved med at blive evalueret, mens din computer er tændt, og mobilappen åbner direkte på det samme lokale netværk.",
      "items": [
        {
          "icon": "layers",
          "title": "Computer",
          "desc": "Programmet til Windows, macOS og Linux kører i baggrunden og udfører planlagte opgaver. Mac-versionen er usigneret og kan vise en advarsel."
        },
        {
          "icon": "wifi",
          "title": "Telefon",
          "desc": "Hent IPA-filen. Brug Sideloadly på Mac eller Windows til at signere den med din Apple-konto og installere den på din iPhone."
        },
        {
          "icon": "lock",
          "title": "Konto",
          "desc": "Der kræves en konto, så rum, enheder og scener stemmer overens på alle skærme. Enhedskommandoer forlader ikke dit hjemmenetværk."
        }
      ]
    },
    "linksTitle": "Praktiske links"
  },
  "footer": {
    "tagline": "Styr hjemmet fra ét sted. Kommandoer går direkte til enhederne via hjemmenetværket.",
    "product": "Produkt",
    "productLinks": [
      [
        "Funktioner",
        "#features"
      ],
      [
        "Priser",
        "#pricing"
      ],
      [
        "Download",
        "#downloads"
      ],
      [
        "Ofte stillede spørgsmål",
        "#faq"
      ],
      [
        "Om os",
        "/about"
      ]
    ],
    "account": "Kunder og support",
    "accountLinks": [
      [
        "Kontakt og teknisk support",
        { contactCategory: "Technical Support" }
      ],
      [
        "Udgivelsesnoter og fællesskab",
        RELEASES_URL
      ],
      [
        "Download apps",
        "#downloads"
      ]
    ],
    "legal": "Juridisk",
    "legalLinks": [
      [
        "Privatliv",
        "/privacy"
      ],
      [
        "Vilkår",
        "/terms"
      ],
      [
        "Refusioner",
        "/refund"
      ],
      [
        "Kodesignering",
        "/code-signing"
      ],
      [
        "Bidrag",
        "/contribute"
      ]
    ],
    "rights": "Alle rettigheder forbeholdes.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
