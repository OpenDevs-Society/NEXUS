import { RELEASES_URL } from "./site-constants.mjs";

export const sv = {
  "title": "NEXUS — Ditt smarta hem, styrt på ditt eget nätverk",
  "ogImageAlt": "NEXUS ekosystem för smarta hem på dator och mobil",
  "description": "Styr dina smarta enheter från en app. Kommandon går direkt till dem via hemnätverket. Gratis för Windows, macOS, Linux och Android.",
  "nav": [
    [
      "#features",
      "Funktioner"
    ],
    [
      "#how",
      "Så fungerar det"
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
      "Ladda ner"
    ],
    [
      "#faq",
      "Vanliga frågor"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Smart hem, lokalt först",
    "h1a": "Ditt hem.",
    "h1b": "Tyst under din kontroll.",
    "lead": "Lampor, klimat, gardiner och sensorer i en app. Kommandon går direkt till enheterna via hemnätverket: snabbt och utan internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android · iOS",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Senaste version",
    "shotAlt": "NEXUS gränssnitt och kontrollcenter",
    "trust": [
      "Gratis, obegränsat antal enheter",
      "Ingen molntjänst krävs för styrning",
      "Windows · macOS · Linux · Android · iOS"
    ]
  },
  "features": {
    "heading": "Snabbt, enkelt och ditt.",
    "lead": "Varje enhetsstatus, strömmätning och automatiserad scen körs direkt över ditt lokala nätverk, utan beroende av externa molntjänster.",
    "items": [
      [
        "zap",
        "Snabba automationer",
        "Scenarier som utlöses av tid eller solnedgång körs direkt på din lokala hårdvara — och fortsätter pålitligt i bakgrunden på datorn."
      ],
      [
        "gauge",
        "Energiavläsning i realtid",
        "Läs av effekt och strömförbrukning i realtid direkt från smarta uttag och strömbrytare som stöds på ditt lokala nätverk."
      ],
      [
        "wifi",
        "Lokal nätverkshastighet",
        "Kommandot går direkt till enheten, inte via internet. Tryck så händer det."
      ],
      [
        "lock",
        "Integritet från grunden",
        "Kommandon lämnar aldrig hemmet. Ett konto håller skärmarna lika, och andra användare kan inte se innehållet."
      ],
      [
        "sparkles",
        "NEXUS AI-intelligens",
        "Lokala kommandon för smarta hem är omedelbara och gratis för alltid. Den valfria AI-assistenten i molnet ger smarta förslag när du behöver vägledning."
      ],
      [
        "layers",
        "Fungerar med många märken",
        "Märken som stöds ansluter direkt. Använder du Home Assistant kan du lägga till fler enheter via det."
      ]
    ]
  },
  "how": {
    "heading": "Från nedladdning till uppkopplad på några minuter.",
    "steps": [
      [
        "1",
        "Installera och öppna",
        "Ladda ner det inbyggda installationsprogrammet för din plattform (Windows, macOS, Linux eller Android). Logga sedan in — ett konto krävs för att använda NEXUS, och det synkroniserar även din installation mellan dina skärmar."
      ],
      [
        "2",
        "Lägg till dina enheter",
        "Välj märke, skanna det lokala nätverket eller ange en IP-adress. Märken med direkt anslutning talar sitt eget protokoll — ingen tillverkarmoln på den vägen."
      ],
      [
        "3",
        "Lev i ditt hem",
        "Scener, schemalagda automationer och verkliga energiavläsningar — enhetlig styrning på dator och mobil."
      ]
    ]
  },
  "integrations": {
    "heading": "Fungerar med det du redan har.",
    "lead": "Gratis, lokala protokoll först. Allt som saknar direkt anslutning fungerar ändå via Home Assistant-bryggan.",
    "groups": [
      [
        "På dator och telefon",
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
        "Lokalt nätverk, inget konto eller nyckel — skrivbordsappen",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY-läge)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Saknas något? Begär en anslutning",
    "moreHref": { contactCategory: "Connector Request" }
  },
  "pricing": {
    "heading": "Gratis att använda. NEXUS+ när du vill ha mer",
    "lead": "",
    "currencyNote": "Priser i USD",
    "plans": [
      {
        "name": "Gratis",
        "price": "$0",
        "period": "för alltid",
        "features": [
          "Obegränsat antal enheter och rum över alla lokala protokoll som stöds",
          "Fungerar hemma även utan internet",
          "30 dagliga NEXUS AI-kommandon och enhetsåtgärder",
          "Schemalagda lokala automationer och egna scener",
          "Kontosynkronisering mellan flera enheter (rum, enheter, scener)",
          "100 % privat: ingen spårning, ingen datainsamling"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android · iOS",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "per månad",
        "badge": "Mest populär",
        "features": [
          "Allt i gratisnivån, plus:",
          "2 000 NEXUS AI-svar i månaden i stället för 30 om dagen",
          "Be NEXUS AI ställa in scener och svara på vanligt språk",
          "Ett konto, giltigt på alla NEXUS-enheter",
          "Gratis provperiod — 3 dagar månadsvis, 7 dagar årsvis; avsluta vid periodens slut"
        ],
        "cta": {
          "label": "Starta din gratis provperiod",
          "monthlyLabel": "Starta 3 dagars gratis provperiod",
          "yearlyLabel": "Starta 7 dagars gratis provperiod",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Familj",
        "price": "Gratis",
        "period": "för hela familjen",
        "badge": "Hela hemmet",
        "features": [
          "Hushållsmedlemmar med rollbaserad åtkomst — ingen gräns för antal medlemmar",
          "Roller som ägare, medlem och gäst",
          "Behörigheter per medlem för styrning, inbjudningar och inställningar",
          "Scener och automationer synkroniseras mellan dina egna inloggade enheter",
          "Aktivt i hela ekosystemet (dator och mobil)",
          "Helt gratis med ditt hem"
        ],
        "cta": {
          "label": "Börja med Familj",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Avsluta när som helst under Fakturering i appen eller från ditt konto på den här webbplatsen. Uppsägningen börjar gälla vid slutet av den pågående perioden."
  },
  "downloads": {
    "heading": "Inbyggt på varje dator. Hemma på din telefon.",
    "lead": "Allt är gratis. Välj versionen för din enhet.",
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
        "Android 8.0+ · signerad APK",
        "NEXUS-Android.apk",
        ".apk"
      ],
      [
        "ios",
        "smartphone",
        "iOS",
        "Kräver signering",
        "NEXUS-ios-unsigned.ipa",
        ".ipa"
      ]
    ],
    "versionLabel": "Version",
    "sizeLabel": "Storlek",
    "webCard": {
      "title": "Ett konto, i hela ditt ekosystem",
      "desc": "Ett konto krävs så att rum, enheter och scener stämmer överens på varje skärm. Enhetskommandon lämnar inte ditt hemmanätverk.",
      "cta": {
        "label": "Ladda ner NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Direktnedladdningar för Windows och macOS saknar digital signatur. Använd Microsoft Store i Windows."
  },
  "faq": {
    "heading": "De viktiga frågorna, besvarade.",
    "items": [
      [
        "Fungerar hemmet utan internet?",
        "Ja. Lampor, scener och schemalagda uppgifter fortsätter i hemnätverket. Bara kontosynkningen och AI behöver internet."
      ],
      [
        "Måste jag installera NEXUS, eller körs det i webbläsaren?",
        "Du installerar det: ett program för Windows, macOS och Linux eller en app för Android / iOS. Det finns ingen webbversion."
      ],
      [
        "Vad tillför NEXUS+-abonnemanget?",
        "2 000 NEXUS AI-svar i månaden i stället för 30 om dagen. Gratis provperiod — 3 dagar månadsvis, 7 dagar årsvis; avsluta vid periodens slut."
      ],
      [
        "Vilket konto tillhör mitt NEXUS+-abonnemang?",
        "E-postadressen som användes vid betalningen. Logga in på den här webbplatsen eller i appen innan du betalar: kassan öppnas då med ditt kontos e-postadress ifylld, och abonnemanget visas på varje enhet du loggar in på. NEXUS+ kan inte köpas utan konto. Om du betalar med en annan e-postadress sparas abonnemanget under den adressen och visas inte på ditt konto förrän du loggar in med den."
      ],
      [
        "Vilka enheter och ekosystem stöds?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue och Home Assistant; på dator även TP-Link Kasa, Yeelight, WiZ och Wake-on-LAN. Matter- och Zigbee-enheter ansluter via Home Assistant. Alla modeller är inte testade."
      ],
      [
        "Hur integreras säkerhetskameror och sensorer?",
        "Rörelse- och dörrsensorer som stöds kan skicka aviseringar. Livebild från kameror finns inte än."
      ],
      [
        "Kan jag avsluta NEXUS+ när som helst?",
        "Ja, helt smidigt och utan bindningstid. Du kan avsluta med ett enda klick när som helst: från inställningarna Konto och fakturering i appen, via vår webbplats eller direkt från orderlänken i kvittot i ditt faktureringsmejl. Dina premiumförmåner är aktiva till slutet av faktureringsperioden, utan fler debiteringar."
      ],
      [
        "Kan jag styra mitt hem när jag är borta?",
        "Inte direkt: NEXUS fungerar i hemnätverket. För att ansluta utifrån behöver du en VPN. Öppna aldrig enheterna direkt mot internet."
      ],
      [
        "Finns det en iPhone-version?",
        "Hämta IPA-filen. Använd Sideloadly på Mac eller Windows för att signera den med ditt Apple-konto och installera den på din iPhone."
      ],
      [
        "Behöver jag ett konto?",
        "Ett konto krävs så att rum, enheter och scener stämmer överens på varje skärm. Enhetskommandon lämnar inte ditt hemmanätverk."
      ],
      [
        "Kan jag säkerhetskopiera mina inställningar och flytta dem till en annan enhet?",
        "Ja. Spara en säkerhetskopia i Inställningar och läs in den på den andra enheten. Enheternas lösenord finns inte i filen, så du anger dem igen."
      ],
      [
        "Varför varnar Windows mig när jag kör installationsprogrammet?",
        "Direktnedladdningar för Windows och macOS saknar digital signatur. Använd Microsoft Store i Windows."
      ]
    ]
  },
  "about": {
    "title": "Om NEXUS",
    "lead": "Styr dina smarta enheter från en app. Kommandon går direkt till dem via hemnätverket. Gratis för Windows, macOS, Linux och Android.",
    "manifesto": {
      "heading": "Därför byggde vi NEXUS",
      "text": "Många smarta produkter slutar fungera utan internet, kräver abonnemang och skickar uppgifter om hemmet till egna servrar. Att tända en lampa borde inte kräva internet. Vi byggde NEXUS så att styrningen och uppgifterna stannar hos dig."
    },
    "pillars": [
      {
        "title": "Lokal hastighet",
        "desc": "Kommandon går direkt till enheten. Du väntar inte på en server långt borta."
      },
      {
        "title": "Kompromisslös integritet",
        "desc": "Dina vanor säljs inte och används inte för reklam. Kommandon stannar hemma; kontot sparar bara det som behövs för att skärmarna ska matcha."
      },
      {
        "title": "Ingen inlåsning hos tillverkare",
        "desc": "Öppna lokala protokoll först: Shelly, Philips Hue, ESPHome, Tasmota och WLED svarar NEXUS direkt, och allt annat ansluts via din egen Home Assistant-server i stället för ett tillverkarmoln."
      },
      {
        "title": "Öppet och ärligt",
        "desc": "Gratis · Obegränsat antal enheter och rum över alla lokala protokoll som stöds · Home Assistant (LAN). NEXUS+ · 2 000 NEXUS AI-svar i månaden i stället för 30 om dagen."
      }
    ],
    "architecture": {
      "heading": "Byggt för tillförlitlighet",
      "lead": "NEXUS håller en lätt skrivbordsmotor i ditt systemfält så att scheman och sensorregler fortsätter utvärderas medan datorn är på, och mobilappen öppnas direkt på samma lokala nätverk.",
      "items": [
        {
          "icon": "layers",
          "title": "Dator",
          "desc": "Programmet för Windows, macOS och Linux körs i bakgrunden och utför schemalagda uppgifter. Mac-versionen är osignerad och kan visa en varning."
        },
        {
          "icon": "wifi",
          "title": "Telefon",
          "desc": "Hämta IPA-filen. Använd Sideloadly på Mac eller Windows för att signera den med ditt Apple-konto och installera den på din iPhone."
        },
        {
          "icon": "lock",
          "title": "Konto",
          "desc": "Ett konto krävs så att rum, enheter och scener stämmer överens på varje skärm. Enhetskommandon lämnar inte ditt hemmanätverk."
        }
      ]
    },
    "linksTitle": "Praktiska länkar"
  },
  "footer": {
    "tagline": "Sköt hemmet från ett ställe. Kommandon går direkt till enheterna via hemnätverket.",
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
        "Ladda ner",
        "#downloads"
      ],
      [
        "Vanliga frågor",
        "#faq"
      ],
      [
        "Om oss",
        "/about"
      ]
    ],
    "account": "Kund och support",
    "accountLinks": [
      [
        "Kontakt och teknisk support",
        { contactCategory: "Technical Support" }
      ],
      [
        "Versionsinformation och community",
        RELEASES_URL
      ],
      [
        "Ladda ner apparna",
        "#downloads"
      ]
    ],
    "legal": "Juridik",
    "legalLinks": [
      [
        "Integritet",
        "/privacy"
      ],
      [
        "Villkor",
        "/terms"
      ],
      [
        "Återbetalningar",
        "/refund"
      ],
      [
        "Kodsignering",
        "/code-signing"
      ],
      [
        "Bidra",
        "/contribute"
      ]
    ],
    "rights": "Alla rättigheter förbehållna.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
