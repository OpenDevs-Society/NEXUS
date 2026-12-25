import { RELEASES_URL } from "./site-constants.mjs";

export const nb = {
  "title": "NEXUS — Det smarte hjemmet ditt, styrt på ditt eget nettverk",
  "ogImageAlt": "NEXUS smarthjem-økosystem på datamaskin og mobil",
  "description": "Styr smarte enheter fra én app. Kommandoer går rett til dem via hjemmenettverket. Gratis for Windows, macOS, Linux og Android.",
  "nav": [
    [
      "#features",
      "Funksjoner"
    ],
    [
      "#how",
      "Slik fungerer det"
    ],
    [
      "#integrations",
      "Integrasjoner"
    ],
    [
      "#pricing",
      "Priser"
    ],
    [
      "#downloads",
      "Last ned"
    ],
    [
      "#faq",
      "Vanlige spørsmål"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Smarthjem med lokal kontroll først",
    "h1a": "Hjemmet ditt.",
    "h1b": "Stille under din kontroll.",
    "lead": "Lys, klima, gardiner og sensorer i én app. Kommandoer går rett til enhetene via hjemmenettverket: raskt og uten internett.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Siste versjon",
    "shotAlt": "NEXUS-grensesnitt og kontrollsenter",
    "trust": [
      "Gratis, ubegrenset antall enheter",
      "Ingen sky nødvendig for styring",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Raskt, enkelt og ditt.",
    "lead": "Hver enhetstilstand, strømmåling og automatisk scene kjører direkte over ditt lokale nettverk, uten avhengighet av eksterne skytjenester.",
    "items": [
      [
        "zap",
        "Responsive automatiseringer",
        "Scenarioer utløst av klokkeslett og solnedgang kjøres direkte på din lokale maskinvare — og fortsetter pålitelig i bakgrunnen på skrivebordet."
      ],
      [
        "gauge",
        "Energimålinger i sanntid",
        "Les av effekt og strømforbruk i sanntid direkte fra støttede smartkontakter og brytere på ditt lokale nettverk."
      ],
      [
        "wifi",
        "Hastighet på lokalnettet",
        "Kommandoen går rett til enheten, ikke via internett. Trykk, så skjer det."
      ],
      [
        "lock",
        "Personvern fra grunnen av",
        "Kommandoer forlater ikke hjemmet. En konto holder skjermene like, og andre brukere kan ikke se innholdet."
      ],
      [
        "sparkles",
        "NEXUS AI-intelligens",
        "Lokale smarthjem-kommandoer er umiddelbare og gratis for alltid. Den valgfrie AI-assistenten i skyen gir smarte forslag når du trenger veiledning."
      ],
      [
        "layers",
        "Virker med mange merker",
        "Støttede merker kobles til direkte. Bruker du Home Assistant, kan du legge til flere enheter gjennom det."
      ]
    ]
  },
  "how": {
    "heading": "Fra nedlasting til tilkoblet på få minutter.",
    "steps": [
      [
        "1",
        "Installer og åpne",
        "Last ned det innebygde installasjonsprogrammet for plattformen din (Windows, Linux eller Android). Logg deretter inn — du trenger en konto for å bruke NEXUS, og den synkroniserer også oppsettet på tvers av skjermene dine."
      ],
      [
        "2",
        "Legg til enhetene dine",
        "Velg merke, skann det lokale nettverket eller skriv inn en IP-adresse. Merker med direkte kobling snakker sin egen protokoll — ingen produsentsky på den veien."
      ],
      [
        "3",
        "Lev hjemmet ditt",
        "Scener, tidsstyrte automatiseringer og ekte energimålinger — samlet styring på tvers av skrivebord og mobil."
      ]
    ]
  },
  "integrations": {
    "heading": "Fungerer med det du allerede har.",
    "lead": "Gratis, lokale protokoller først. Alt som mangler en direkte kobling fungerer likevel via Home Assistant-broen.",
    "groups": [
      [
        "På datamaskin og telefon",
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
        "Lokalt nettverk, uten konto eller nøkkel — skrivebordsappen",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY-modus)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Mangler det noe? Be om en kobling",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Gratis å bruke. NEXUS+ når du vil ha mer",
    "lead": "",
    "currencyNote": "Priser i USD",
    "plans": [
      {
        "name": "Gratis",
        "price": "$0",
        "period": "for alltid",
        "features": [
          "Ubegrenset antall enheter og rom på tvers av alle støttede lokale protokoller",
          "Virker hjemme selv uten internett",
          "30 daglige NEXUS AI-kommandoer og enhetshandlinger",
          "Tidsstyrte lokale automatiseringer og egendefinerte scener",
          "Kontosynkronisering mellom flere enheter (rom, enheter, scener)",
          "100 % privat: ingen sporing, ingen datainnhøsting"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "per måned",
        "badge": "Mest populær",
        "features": [
          "Alt i Gratis-planen, pluss:",
          "2 000 NEXUS AI-svar i måneden i stedet for 30 om dagen",
          "Be NEXUS AI om å sette scener og svare på vanlig språk",
          "Én konto, gyldig på alle NEXUS-enheter",
          "Gratis prøveperiode — 3 dager månedlig, 7 dager årlig; si opp ved periodens slutt"
        ],
        "cta": {
          "label": "Start gratis prøveperiode",
          "monthlyLabel": "Start 3 dagers gratis prøveperiode",
          "yearlyLabel": "Start 7 dagers gratis prøveperiode",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Familie",
        "price": "Gratis",
        "period": "for hele familien",
        "badge": "Hele hjemmet",
        "features": [
          "Husstandsmedlemmer med rollebasert tilgang — ingen grense for antall medlemmer",
          "Roller som eier, medlem og gjest",
          "Rettigheter for styring, invitasjon og innstillinger per medlem",
          "Scener og automatiseringer synkroniseres mellom dine egne innloggede enheter",
          "Aktiv i hele økosystemet (skrivebord og mobil)",
          "Helt gratis sammen med hjemmet ditt"
        ],
        "cta": {
          "label": "Kom i gang med Familie",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Si opp når som helst fra Fakturering i appen eller fra kontoen din på dette nettstedet. Oppsigelsen trer i kraft ved slutten av inneværende periode."
  },
  "downloads": {
    "heading": "Innebygd på alle datamaskiner. Hjemme på mobilen.",
    "lead": "Alt er gratis. Velg versjonen for din enhet.",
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
        "Debian og Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · signert APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versjon",
    "sizeLabel": "Størrelse",
    "webCard": {
      "title": "Én konto, i hele økosystemet ditt",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Last ned NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows og Mac kan varsle om en «ukjent utvikler», fordi vi ennå ikke har et betalt signeringssertifikat. Last bare ned fra dette nettstedet."
  },
  "faq": {
    "heading": "De viktige spørsmålene, besvart.",
    "items": [
      [
        "Virker hjemmet uten internett?",
        "Ja. Lys, scener og planlagte oppgaver fortsetter på hjemmenettverket. Bare kontosynkronisering og KI trenger internett."
      ],
      [
        "Må jeg installere NEXUS, eller kjører det i nettleseren?",
        "Du installerer det: et program for Windows, macOS og Linux eller en app for Android. Det finnes ingen nettleserversjon."
      ],
      [
        "Hva tilfører NEXUS+-abonnementet?",
        "Grunnleggende smarthjem-styring — ubegrenset antall enheter, rom, frakoblede automatiseringer og lokale dashbord — er gratis. NEXUS+ inneholder alt i Gratis, NEXUS AI for scener og spørsmål på vanlig språk, 2 000 svar i måneden, avanserte tilkoblinger for å legge til Home Assistant-enheter og én konto på alle enheter, med 3 dagers månedlig eller 7 dagers årlig prøveperiode. Enhetskommandoer kjører fortsatt lokalt. Husstandsroller er inkludert i hjemmet ditt uten ekstra kostnad."
      ],
      [
        "Hvilken konto tilhører NEXUS+-abonnementet mitt?",
        "E-postadressen som ble brukt ved betaling. Logg inn på dette nettstedet eller i appen før du betaler: betalingssiden åpnes da med kontoens e-postadresse utfylt, og abonnementet vises på alle enheter du logger inn på. NEXUS+ kan ikke kjøpes uten konto. Hvis du betaler med en annen e-postadresse, lagres abonnementet under den adressen og vises ikke på kontoen din før du logger inn med den."
      ],
      [
        "Hvilke enheter og økosystemer støttes?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue og Home Assistant; på datamaskin også TP-Link Kasa, Yeelight, WiZ og Wake-on-LAN. Matter- og Zigbee-enheter kobles til via Home Assistant. Ikke alle modeller er testet."
      ],
      [
        "Hvordan integreres overvåkingskameraer og sensorer?",
        "Støttede bevegelses- og dørsensorer kan sende varsler. Direktebilde fra kameraer finnes ikke ennå."
      ],
      [
        "Kan jeg si opp NEXUS+ når som helst?",
        "Ja, helt problemfritt og uten bindinger. Du kan si opp med ett klikk når som helst: fra Konto og fakturering i appen, via nettstedet vårt eller direkte fra ordrelenken i faktureringskvitteringen på e-post. Premium-fordelene dine forblir aktive til slutten av faktureringsperioden, uten flere belastninger."
      ],
      [
        "Kan jeg styre hjemmet mitt når jeg er borte?",
        "Ikke direkte: NEXUS virker på hjemmenettverket. Utenfra trenger du en VPN. Åpne aldri enhetene direkte mot internett."
      ],
      [
        "Finnes det en iPhone-versjon?",
        "Det finnes ingen app i App Store. Å installere selv på iPhone krever en Mac og teknisk kunnskap, og det er ikke prøvd ennå."
      ],
      [
        "Trenger jeg en konto? Hva skjer hvis serveren er nede?",
        "Ja, en gratis e-postkonto. Er serveren vår nede, virker enhetene fortsatt hjemme; bare synkronisering, Familie og KI stopper."
      ],
      [
        "Kan jeg sikkerhetskopiere innstillingene mine og flytte dem til en annen enhet?",
        "Ja. Lagre en sikkerhetskopi i Innstillinger og last den inn på den andre enheten. Enhetenes passord ligger ikke i filen, så du skriver dem inn igjen."
      ],
      [
        "Hvorfor advarer Windows meg når jeg kjører installasjonsprogrammet?",
        "Vi har ikke et betalt signeringssertifikat ennå, så Windows kan vise «ukjent utgiver». Last bare ned fra dette nettstedet."
      ]
    ]
  },
  "about": {
    "title": "Om NEXUS",
    "lead": "En uavhengig smarthjem-plattform med lokal kontroll først, laget for hastighet, absolutt personvern og ekte eierskap til maskinvaren. Ved å snakke direkte med enhetene dine over ditt eget hjemmenettverk fjerner NEXUS skybinding for godt.",
    "manifesto": {
      "heading": "Hvorfor vi bygde NEXUS",
      "text": "Mange smarte produkter slutter å virke uten internett, krever abonnement og sender opplysninger om hjemmet til egne servere. Å slå på et lys bør ikke kreve internett. Vi laget NEXUS slik at styringen og opplysningene blir hos deg."
    },
    "pillars": [
      {
        "title": "Hastighet med lokal kontroll først",
        "desc": "Kommandoer går rett til enheten. Du venter ikke på en fjern server."
      },
      {
        "title": "Kompromissløst personvern",
        "desc": "Vanene dine selges ikke og brukes ikke til reklame. Kommandoer blir hjemme; kontoen lagrer bare det som trengs for like skjermer."
      },
      {
        "title": "Ingen leverandørbinding",
        "desc": "Åpne lokale protokoller først: Shelly, Philips Hue, ESPHome, Tasmota og WLED svarer NEXUS direkte, og alt annet kobles til via din egen Home Assistant-server i stedet for en produsentsky."
      },
      {
        "title": "Åpent og ærlig",
        "desc": "Grunnleggende smarthjem-styring er helt gratis og ubegrenset for alltid. NEXUS+ er NEXUS AI-abonnementet og bidrar til å dekke den skybruken."
      }
    ],
    "architecture": {
      "heading": "Utviklet for pålitelighet",
      "lead": "NEXUS holder en lettvekts skrivebordsmotor i systemstatusfeltet slik at tidsplaner og sensorregler fortsetter å bli vurdert så lenge datamaskinen er på, og mobilappen åpner rett mot det samme lokale nettverket.",
      "items": [
        {
          "icon": "layers",
          "title": "Skrivebord",
          "desc": "Programmet for Windows, macOS og Linux kjører i bakgrunnen og utfører planlagte oppgaver. Mac-versjonen er usignert og kan vise et varsel."
        },
        {
          "icon": "wifi",
          "title": "Telefon",
          "desc": "Android-appen viser de samme enhetene i hjemmet. Det finnes ingen iPhone-app i App Store."
        },
        {
          "icon": "lock",
          "title": "Konto",
          "desc": "En konto kreves slik at rom, enheter og scener er like på hver skjerm. Enhetskommandoer forlater ikke hjemmenettverket ditt."
        }
      ]
    },
    "linksTitle": "Nyttige lenker"
  },
  "footer": {
    "tagline": "Styr hjemmet fra ett sted. Kommandoer går rett til enhetene via hjemmenettverket.",
    "product": "Produkt",
    "productLinks": [
      [
        "Funksjoner",
        "#features"
      ],
      [
        "Priser",
        "#pricing"
      ],
      [
        "Last ned",
        "#downloads"
      ],
      [
        "Vanlige spørsmål",
        "#faq"
      ],
      [
        "Om oss",
        "/about"
      ]
    ],
    "account": "Kunde og støtte",
    "accountLinks": [
      [
        "Kontakt og teknisk støtte",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Utgivelsesnotater og fellesskap",
        RELEASES_URL
      ],
      [
        "Last ned apper",
        "#downloads"
      ]
    ],
    "legal": "Juridisk",
    "legalLinks": [
      [
        "Personvern",
        "/privacy"
      ],
      [
        "Vilkår",
        "/terms"
      ],
      [
        "Refusjoner",
        "/refund"
      ],
      [
        "Kodesignering",
        "/code-signing"
      ],
      [
        "Bidra",
        "/contribute"
      ]
    ],
    "rights": "Alle rettigheter forbeholdt.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
