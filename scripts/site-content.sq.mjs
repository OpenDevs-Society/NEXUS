import { RELEASES_URL } from "./site-constants.mjs";

export const sq = {
  "title": "NEXUS — Shtëpia juaj inteligjente, menaxhuar në rrjetin tuaj vetjak",
  "ogImageAlt": "Ekosistemi i shtëpisë inteligjente NEXUS në desktop dhe celular",
  "description": "Kontrolloni pajisjet inteligjente nga një aplikacion. Komandat shkojnë drejt te pajisjet përmes rrjetit të shtëpisë. Falas për Windows, macOS, Linux dhe Android.",
  "nav": [
    [
      "#features",
      "Karakteristikat"
    ],
    [
      "#how",
      "Si funksionon"
    ],
    [
      "#integrations",
      "Integrimet"
    ],
    [
      "#pricing",
      "Çmimet"
    ],
    [
      "#downloads",
      "Shkarko"
    ],
    [
      "#faq",
      "Shtëpi inteligjente kryesisht lokale"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Shtëpia juaj.",
    "h1a": "Nën tuaj kontroll në heshtje.",
    "h1b": "Në heshtje nën kontrollin tuaj.",
    "lead": "Dritat, klima, perdet dhe sensorët në një aplikacion. Komandat shkojnë drejt te pajisjet përmes rrjetit të shtëpisë: shpejt dhe pa internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Versioni më i fundit",
    "shotAlt": "Ndërfaqja dhe qendra e kontrollit NEXUS",
    "trust": [
      "Pajisje falas, të pakufizuara",
      "Për kontroll nuk kërkohet cloud",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "E shpejtë, e thjeshtë dhe e juaja.",
    "lead": "Gjendja e çdo pajisjeje, metrika e fuqisë, dhe skema e automatizuar funksionon direkt përmes rrjetit tuaj lokal pa varësi nga cloud-i i jashtëm.",
    "items": [
      [
        "zap",
        "Automatizime të përgjegjshme",
        "Skenarët e shkaktuar nga koha dhe perëndimi i diellit ekzekutohen drejtpërdrejt në harduerin tuaj lokal — duke vazhduar në mënyrë të besueshme në sfond në desktop."
      ],
      [
        "gauge",
        "Lexime të Energjisë në Kohë Reale",
        "Lexoni wattazhin dhe konsumimin e energjisë në kohë reale direkt nga prizat dhe çelësat e zgjuar të mbështetur në rrjetin tuaj lokal."
      ],
      [
        "wifi",
        "Shpejtësia e Rrjetit Lokal",
        "Komanda shkon drejt te pajisja, jo përmes internetit. Prekni dhe ndodh."
      ],
      [
        "lock",
        "Privatësia sipas Dizajnit",
        "Komandat nuk dalin nga shtëpia. Llogaria i mban ekranet njësoj dhe përdoruesit e tjerë nuk e shohin përmbajtjen."
      ],
      [
        "sparkles",
        "Inteligjenca NEXUS AI",
        "Komandat lokale të shtëpisë inteligjente janë të menjëhershme dhe falas përgjithmonë. Asistenti opsional i AI në cloud ofron sugjerime inteligjente sa herë që keni nevojë për udhëzime."
      ],
      [
        "layers",
        "Punon me shumë marka",
        "Markat e mbështetura lidhen drejtpërdrejt. Nëse përdorni Home Assistant, përmes tij mund të shtoni pajisje të tjera."
      ]
    ]
  },
  "how": {
    "heading": "Nga shkarkimi deri te lidhja në minuta.",
    "steps": [
      [
        "1",
        "Instalo & hap",
        "Shkarko instaluesin vendas për platformën tënde (Windows, Linux, ose Android). Pastaj identifiko veten — kërkohet një llogari për të përdorur NEXUS, dhe gjithashtu sinkronizon konfigurimin në të gjitha ekranet tuaja."
      ],
      [
        "2",
        "Shto pajisjet tuaja",
        "Zgjidh markën tënde, skano rrjetin lokal ose fut një IP. Markat me një lidhës të drejtpërdrejtë përdorin protokollin e tyre — nuk ka cloud të furnizuesit në këtë rrugë."
      ],
      [
        "3",
        "Shijo shtëpinë tënde",
        "Skena, automatizime të planifikuara dhe leximet reale të energjisë — kontroll i unifikuar në desktop dhe celular."
      ]
    ]
  },
  "integrations": {
    "heading": "Funksionon me atë që tashmë ke.",
    "lead": "Së pari protokollet lokale falas. Çfarëdo pa një lidhës direkt funksionon ende përmes urës Home Assistant.",
    "groups": [
      [
        "Në kompjuter dhe telefon",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Ura Philips Hue",
          "Home Assistant"
        ]
      ],
      [
        "Rrjeti lokal, pa llogari apo çelës — aplikacion desktop",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (modalitet DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Diçka mungon? Kërko një lidhës",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Falas për përdorim. NEXUS+ kur dëshiron më shumë",
    "lead": "",
    "currencyNote": "Çmimet në USD",
    "plans": [
      {
        "name": "Falas",
        "price": "$0",
        "period": "forever",
        "features": [
          "Pajisje dhe dhoma të pakufizuara në të gjitha protokollet lokale të mbështetura",
          "Punon në shtëpi edhe pa internet",
          "30 komanda dhe veprime ditore NEXUS AI për pajisje",
          "Automatizime lokale të planifikuara & skena të personalizuara",
          "Sinkronizim llogarie me shumë pajisje (dhoma, pajisje, skena)",
          "100% privat: pa ndjekje, pa mbledhje të të dhënave"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "çdo muaj",
        "badge": "Më e popullarizuar",
        "features": [
          "Gjithçka në niveli Falas, plus:",
          "2,000 përgjigje NEXUS AI në muaj në vend të 30 në ditë",
          "Kërko NEXUS AI të vendosë skena dhe të përgjigjet në gjuhë të thjeshtë",
          "Një llogari, e vlefshme në çdo pajisje NEXUS",
          "Prova falas — 3 ditë mujore, 7 ditë vjetore; anulo në fund të periudhës"
        ],
        "cta": {
          "label": "Filloni provën tuaj falas",
          "monthlyLabel": "Filloni provën falas 3-ditore",
          "yearlyLabel": "Filloni provën falas 7-ditore",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Familjar",
        "price": "Falas",
        "period": "për të gjithë familjen",
        "badge": "E gjithë shtëpia",
        "features": [
          "Anëtarët e shtëpisë me qasje bazuar në role — pa kufi anëtarësh",
          "Rrole pronari, anëtari dhe mysafiri",
          "Kontroll për çdo anëtar, ftesa dhe lejet e cilësimeve",
          "Skena dhe automatizime sinkronizohen në pajisjet tuaja ku jeni kyçur",
          "Aktive në të gjithë ekosistemin (desktop dhe mobil)",
          "Plotësisht falas me shtëpinë tuaj"
        ],
        "cta": {
          "label": "Filloni me Familjen",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Anuloni në çdo kohë nga Blerjet në aplikacion ose nga llogaria juaj në këtë faqe. Anulimi hyn në fuqi në fund të periudhës aktuale."
  },
  "downloads": {
    "heading": "Originare në çdo desktop. Në shtëpi në telefonin tuaj.",
    "lead": "Gjithçka është falas. Zgjidhni versionin për pajisjen tuaj.",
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
        "Debian dhe Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · APK e nënshkruar",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versioni",
    "sizeLabel": "Madhësia",
    "webCard": {
      "title": "Një llogari, në të gjithë ekosistemin tuaj",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Shkarkoni NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows dhe Mac mund të paralajmërojnë për “zhvillues të panjohur”, sepse ende nuk kemi certifikatë nënshkrimi me pagesë. Shkarkoni vetëm nga ky sajt."
  },
  "faq": {
    "heading": "Pyetjet e rëndësishme, të përgjigjura.",
    "items": [
      [
        "A punon shtëpia ime pa internet?",
        "Po. Dritat, skenat dhe detyrat e planifikuara vazhdojnë në rrjetin e shtëpisë. Vetëm sinkronizimi i llogarisë dhe AI kërkojnë internet."
      ],
      [
        "A duhet të instaloj NEXUS, apo funksionon në shfletues?",
        "Duhet instaluar: program për Windows, macOS dhe Linux, ose aplikacion për Android. Nuk ka version për shfletues."
      ],
      [
        "Çfarë shton plani NEXUS+?",
        "Kontrolli thelbësor i shtëpisë inteligjente—pajisje të pakufizuara, dhoma, automatizime offline dhe panele lokale—është falas. NEXUS+ përfshin gjithçka që ka Free, NEXUS AI për skena dhe pyetje në gjuhë të thjeshtë, 2,000 përgjigje në muaj, lidhje të avancuara për të shtuar pajisje Home Assistant, dhe një llogari në çdo pajisje, me një provë mujore prej 3 ditësh ose një provë vjetore prej 7 ditësh. Komandat e pajisjeve ende funksionojnë lokalisht. Roli i anëtarëve të shtëpisë përfshihet me shtëpinë tuaj pa kosto shtesë."
      ],
      [
        "Cilës llogarie i përket abonimi im NEXUS+?",
        "Adresa e emailit e përdorur gjatë pagesës. Identifikohu në këtë faqje ose në aplikacion para se të paguash: faqja e pagesës pastaj hapet me emailin e llogarisë tënd të plotësuar, dhe abonimi shfaqet në çdo pajisje ku identifikohesh. NEXUS+ nuk mund të blihet pa një llogari. Nëse paguan me një email tjetër, abonimi ruhet nën atë email dhe nuk do të shfaqet në llogarinë tënde deri sa të identifikohesh me të."
      ],
      [
        "Cilat pajisje dhe ekosisteme mbështeten?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue dhe Home Assistant; në kompjuter edhe TP-Link Kasa, Yeelight, WiZ dhe Wake-on-LAN. Pajisjet Matter dhe Zigbee lidhen përmes Home Assistant. Jo çdo model është provuar."
      ],
      [
        "Si integrohen kamerat e sigurisë dhe sensorët?",
        "Sensorët e lëvizjes dhe të derës që mbështeten mund të dërgojnë njoftime. Pamje e drejtpërdrejtë nga kamerat ende nuk ka."
      ],
      [
        "A mund të anuloj NEXUS+ në çdo kohë?",
        "Po, krejtësisht pa telashe dhe pa angazhime. Mund të anuloni me një klikim në çdo kohë: nga cilësimet e Llogarisë & Pagesave në aplikacion, përmes faqes tonë të internetit, ose direkt nga lidhja e porosisë në faturën tuaj me email. Përfitimet tuaja premium mbeten aktive deri në fund të ciklit tuaj të faturimit pa asnjë pagesë të ardhshme. A mund ta kontrolloj shtëpinë time kur jam larg?"
      ],
      [
        "A mund ta kontrolloj shtëpinë kur jam larg?",
        "Jo drejtpërdrejt: NEXUS punon në rrjetin e shtëpisë. Nga jashtë ju duhet një VPN. Mos i hapni kurrë pajisjet drejt internetit."
      ],
      [
        "A ka një version për iPhone?",
        "Nuk ka aplikacion në App Store. Ta instaloni vetë në iPhone kërkon një Mac dhe njohuri teknike, dhe kjo ende nuk është provuar."
      ],
      [
        "A më nevojitet një llogari? Çfarë ndodh nëse shërbimi është ndërprerë?",
        "Po, një llogari falas me email. Nëse serveri ynë bie, pajisjet vazhdojnë në shtëpi; ndalen vetëm sinkronizimi, Familja dhe AI."
      ],
      [
        "A mund të bëj një kopje rezervë të cilësimeve të mia dhe t’i transferoj në një pajisje tjetër?",
        "Po. Ruani një skedar rezervë te Cilësimet dhe ngarkojeni në pajisjen tjetër. Fjalëkalimet e pajisjeve nuk janë në skedar, ndaj shkruajini sërish."
      ],
      [
        "Pse më paralajmëron Windows kur ekzekutoj instaluesin?",
        "Ende nuk kemi certifikatë nënshkrimi me pagesë, prandaj Windows mund të shfaqë “botues i panjohur”. Shkarkoni vetëm nga ky sajt."
      ]
    ]
  },
  "about": {
    "title": "Rreth NEXUS",
    "lead": "Një platformë e pavarur për shtëpi të mençura, e fokusuar fillimisht në vend dhe e dizajnuar për shpejtësi, privatësi absolute dhe pronësi të vërtetë të pajisjeve. Duke komunikuar drejtpërdrejt me pajisjet tuaja përmes rrjetit tuaj të brendshëm, NEXUS eliminon përgjithmonë varësinë nga cloud-i.",
    "manifesto": {
      "heading": "Pse Ndërtuam NEXUS",
      "text": "Shumë produkte smart home ndalojnë pa internet, kërkojnë abonim dhe dërgojnë të dhënat e shtëpisë te serverët e tyre. Ndezja e një drite nuk duhet të kërkojë internet. E krijuam NEXUS që kontrolli dhe të dhënat të mbeten tuajat."
    },
    "pillars": [
      {
        "title": "Shpejtësia e Parë Lokale",
        "desc": "Komandat shkojnë drejt te pajisja. Nuk prisni një server larg."
      },
      {
        "title": "Privatësi Pa Kompromise",
        "desc": "Zakonet tuaja nuk shiten dhe nuk përdoren për reklama. Komandat qëndrojnë në shtëpi; llogaria ruan vetëm atë që duhet për ekrane njësoj."
      },
      {
        "title": "Pa Bllokim nga Ofruesi",
        "desc": "Protokollet lokale të hapura së pari: Shelly, Philips Hue, ESPHome, Tasmota dhe WLED përgjigjen drejtpërdrejt NEXUS-it, dhe çdo gjë tjetër bashkohet përmes serverit tuaj të Home Assistant në vend të një cloud-i të ofruesit."
      },
      {
        "title": "E hapur dhe e ndershme",
        "desc": "Menaxhimi themelor i shtëpisë inteligjente është plotësisht falas dhe i pakufizuar përgjithmonë. NEXUS+ është plani NEXUS AI dhe ndihmon në mbulimin e përdorimit të atij cloud-i."
      }
    ],
    "architecture": {
      "heading": "Projektuar për Besueshmëri",
      "lead": "NEXUS mban një motor të lehtë desktopi në shiritin e sistemit tuaj në mënyrë që oraret dhe rregullat e sensorëve të vazhdojnë të ekzaminohen ndërsa kompjuteri juaj është i ndezur, dhe aplikacioni mobil hapet direkt në të njëjtin rrjet lokal.",
      "items": [
        {
          "icon": "layers",
          "title": "Desktop",
          "desc": "Programi për Windows, macOS dhe Linux rri hapur në sfond dhe kryen detyrat e planifikuara. Versioni për Mac nuk është i nënshkruar dhe mund të shfaqë paralajmërim."
        },
        {
          "icon": "wifi",
          "title": "Telefon",
          "desc": "Aplikacioni Android tregon të njëjtat pajisje në shtëpi. Nuk ka aplikacion iPhone në App Store."
        },
        {
          "icon": "lock",
          "title": "Llogaria",
          "desc": "Kërkohet një llogari në mënyrë që dhomat, pajisjet dhe skenat të përputhen në çdo ekran. Komandat e pajisjeve nuk largohen nga rrjeti juaj i shtëpisë."
        }
      ]
    },
    "linksTitle": "Lidhje praktike"
  },
  "footer": {
    "tagline": "Menaxhoni shtëpinë nga një vend. Komandat shkojnë drejt te pajisjet përmes rrjetit të shtëpisë.",
    "product": "Produkti",
    "productLinks": [
      [
        "Veçori",
        "#features"
      ],
      [
        "Çmimet",
        "#pricing"
      ],
      [
        "Shkarko",
        "#downloads"
      ],
      [
        "Pyetje të Shpeshta",
        "#faq"
      ],
      [
        "Rreth",
        "/about"
      ]
    ],
    "account": "Klienti & Mbështetja",
    "accountLinks": [
      [
        "Kontakt & Mbështetje Teknike",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Shënime Për Lirimin & Komuniteti",
        RELEASES_URL
      ],
      [
        "Shkarkoni Aplikacionet",
        "#downloads"
      ]
    ],
    "legal": "Ligjor",
    "legalLinks": [
      [
        "Privatësi",
        "/privacy"
      ],
      [
        "Kushtet",
        "/terms"
      ],
      [
        "Rimbursime",
        "/refund"
      ],
      [
        "Nënshkrimi i Kodit",
        "/code-signing"
      ],
      [
        "Kontribuoni",
        "/contribute"
      ]
    ],
    "rights": "Të gjitha të drejtat e rezervuara.",
    "langSwitchLabel": "Turqisht",
    "langSwitchHref": "/tr/"
  }
};
