import { RELEASES_URL } from "./site-constants.mjs";

export const bs = {
  "title": "NEXUS — Vaš pametni dom, upravljan na vlastitoj mreži",
  "ogImageAlt": "NEXUS pametni kućni ekosistem na desktop i mobilnim uređajima",
  "description": "Upravljajte pametnim uređajima iz jedne aplikacije. Komande idu direktno do uređaja preko kućne mreže. Besplatno za Windows, macOS, Linux i Android.",
  "nav": [
    [
      "#features",
      "Karakteristike"
    ],
    [
      "#how",
      "Kako funkcioniše"
    ],
    [
      "#integrations",
      "Integracije"
    ],
    [
      "#pricing",
      "Cijene"
    ],
    [
      "#downloads",
      "Preuzimanje"
    ],
    [
      "#faq",
      "ČPP"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Pametni dom koji prvo radi lokalno",
    "h1a": "Vaš dom.",
    "h1b": "Tiho pod vašom kontrolom.",
    "lead": "Svjetla, klima, zavjese i senzori u jednoj aplikaciji. Komande idu direktno do uređaja preko kućne mreže: brzo i bez interneta.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Najnovija verzija",
    "shotAlt": "NEXUS interfejs i kontrolni centar",
    "trust": [
      "Besplatni, neograničeni uređaji",
      "Za kontrolu nije potreban oblak",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Brzo, jednostavno i vaše.",
    "lead": "Svaka status uređaja, mjera potrošnje i automatizovana scena funkcioniše direktno preko vaše lokalne mreže bez zavisnosti od vanjskog oblaka.",
    "items": [
      [
        "zap",
        "Reagirajuće automatizacije",
        "Scenariji pokretani vremenom i zalaskom sunca izvršavaju se direktno na vašem lokalnom hardveru — pouzdano nastavljaju u pozadini na desktopu."
      ],
      [
        "gauge",
        "Uživo očitanje energije",
        "Čitajte real-time snagu i potrošnju električne energije direktno sa podržanih pametnih utičnica i prekidača na vašoj lokalnoj mreži."
      ],
      [
        "wifi",
        "Brzina lokalne mreže",
        "Komanda ide pravo do uređaja, ne preko interneta. Dodirnete i gotovo."
      ],
      [
        "lock",
        "Privatnost dizajnirana od početka",
        "Komande ne napuštaju dom. Račun drži ekrane istim, a drugi korisnici ne vide njegov sadržaj."
      ],
      [
        "sparkles",
        "NEXUS AI Inteligencija",
        "Lokalne pametne kućne komande su instantne i besplatne zauvijek. Opcionalni AI pomoćnik u oblaku pruža inteligentne sugestije kad god vam je potrebna pomoć."
      ],
      [
        "layers",
        "Radi s mnogim brendovima",
        "Podržani brendovi se povezuju direktno. Ako koristite Home Assistant, preko njega možete dodati druge uređaje."
      ]
    ]
  },
  "how": {
    "heading": "Od preuzimanja do povezivanja u nekoliko minuta.",
    "steps": [
      [
        "1",
        "Instalirajte i otvorite",
        "Preuzmite izvorni instalater za vašu platformu (Windows, Linux ili Android). Zatim se prijavite — za korištenje NEXUS-a je potreban račun, koji također sinhronizuje postavke na svim vašim ekranima."
      ],
      [
        "2",
        "Dodajte svoje uređaje",
        "Odaberite svoj brend, skenirajte lokalnu mrežu ili unesite IP. Brendovi s direktnim konektorom koriste vlastiti protokol — bez cloud servisa proizvođača u tom putu."
      ],
      [
        "3",
        "Doživite svoj dom",
        "Scene, planirane automatizacije i stvarna očitanja energije — objedinjena kontrola na desktopu i mobilnom."
      ]
    ]
  },
  "integrations": {
    "heading": "Radi s onim što već imate.",
    "lead": "Besplatni, lokalni protokoli prvo. Sve što nema direktni konektor i dalje radi preko Home Assistant bridge-a.",
    "groups": [
      [
        "Na računaru i telefonu",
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
        "Lokalna mreža, bez naloga ili ključa — desktop aplikacija",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY način)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Nešto nedostaje? Zatražite konektor",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Besplatno za korištenje. NEXUS+ kad želite više",
    "lead": "",
    "currencyNote": "Cijene u USD",
    "plans": [
      {
        "name": "Besplatno",
        "price": "$0",
        "period": "forever",
        "features": [
          "Neograničen broj uređaja i soba za svaki podržani lokalni protokol",
          "Radi kod kuće i bez interneta",
          "30 dnevnih NEXUS AI komandi i akcija uređaja",
          "Planirane lokalne automatizacije i prilagođene scene",
          "Sinkronizacija naloga na više uređaja (prostorije, uređaji, scene)",
          "100% privatno: bez praćenja, bez skupljanja podataka"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "po mjesecu",
        "badge": "Najpopularnije",
        "features": [
          "Sve iz besplatnog nivoa, plus:",
          "2.000 NEXUS AI odgovora mjesečno umjesto 30 dnevno",
          "Zatražite od NEXUS AI da postavlja scene i odgovara običnim jezikom",
          "Jedan nalog, važi na svakom NEXUS uređaju",
          "Besplatna proba — 3 dana mjesečno, 7 dana godišnje; otkažite na kraju perioda"
        ],
        "cta": {
          "label": "Započnite besplatnu probu",
          "monthlyLabel": "Započnite 3-dnevnu besplatnu probu",
          "yearlyLabel": "Započnite 7-dnevnu besplatnu probu",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Porodični",
        "price": "Besplatno",
        "period": "za cijelu porodicu",
        "badge": "Cijeli dom",
        "features": [
          "Članovi domaćinstva s pristupom zasnovanim na ulogama — bez ograničenja broja članova",
          "Uloge vlasnika, člana i gosta",
          "Kontrola po članu, pozivi i dozvole za postavke",
          "Scene i automatizacije se sinkronizuju na svim vašim prijavljenim uređajima",
          "Aktivno u cijelom ekosistemu (desktop i mobilno)",
          "Potpuno besplatno uz vaš dom"
        ],
        "cta": {
          "label": "Počnite s porodicom",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Otkažite u bilo kojem trenutku putem naplate u aplikaciji ili putem vašeg naloga na ovoj stranici. Otkazivanje stupa na snagu na kraju tekućeg perioda."
  },
  "downloads": {
    "heading": "Nativno na svakom desktopu. Kod kuće na vašem telefonu.",
    "lead": "Sve je besplatno. Izaberite verziju za svoj uređaj.",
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
        "Debian i Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · potpisani APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Verzija",
    "sizeLabel": "Veličina",
    "webCard": {
      "title": "Jedan račun, kroz cijeli vaš ekosistem",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Preuzmite NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows i Mac mogu upozoriti na „nepoznatog programera“ jer još nemamo plaćeni certifikat za potpisivanje. Preuzimajte samo s ove stranice."
  },
  "faq": {
    "heading": "Važna pitanja, odgovorena.",
    "items": [
      [
        "Radi li moj dom bez interneta?",
        "Da. Svjetla, scene i zakazani zadaci nastavljaju raditi na kućnoj mreži. Internet treba samo za sinhronizaciju računa i AI."
      ],
      [
        "Da li trebam instalirati NEXUS ili on radi u pregledniku?",
        "Treba instalirati: program za Windows, macOS i Linux ili aplikaciju za Android. Nema verzije za preglednik."
      ],
      [
        "Šta NEXUS+ plan dodaje?",
        "Osnovna kontrola pametnog doma—neograničeni uređaji, sobe, offline automatizacije i lokalni kontrolni paneli—je besplatna. NEXUS+ uključuje sve što nudi besplatna verzija, NEXUS AI za scene i pitanja u običnom jeziku, 2.000 odgovora mjesečno, napredna povezivanja za dodavanje uređaja iz Home Assistanta i jedan račun na svakom uređaju, uz 3-dnevno mjesečno ili 7-dnevno godišnje probno razdoblje. Komande za uređaje i dalje se izvršavaju lokalno. Uloge u domaćinstvu su uključene s vašim domom bez dodatnih troškova."
      ],
      [
        "Koji račun pripada mojoj NEXUS+ pretplati?",
        "Email adresa korištena pri plaćanju. Prijavite se na ovom sajtu ili u aplikaciji prije nego što platite: tada se checkout otvara sa popunjenom email adresom vašeg naloga, a pretplata se prikazuje na svakom uređaju na kojem se prijavite. NEXUS+ se ne može kupiti bez naloga. Ako plaćate s drugom email adresom, pretplata se pohranjuje pod tom email adresom i neće se pojaviti na vašem nalogu dok se ne prijavite koristeći tu adresu."
      ],
      [
        "Koji uređaji i ekosistemi su podržani?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue i Home Assistant; na računaru i TP-Link Kasa, Yeelight, WiZ i Wake-on-LAN. Matter i Zigbee uređaji povezuju se preko Home Assistanta. Nisu isprobani svi modeli."
      ],
      [
        "Kako se integrišu sigurnosne kamere i senzori?",
        "Podržani senzori pokreta i vrata mogu slati obavještenja. Prijenosa s kamera uživo još nema."
      ],
      [
        "Mogu li otkazati NEXUS+ u bilo kojem trenutku?",
        "Da, potpuno bez problema i bez ikakvih obaveza. Možete otkazati jednim klikom u bilo kojem trenutku: iz postavki Računa i Naplate u aplikaciji, putem naše web stranice ili direktno putem linka za narudžbu u vašem emailu s računom. Vaše premium pogodnosti ostaju aktivne do kraja vašeg obračunskog perioda bez dodatnih budućih naplata."
      ],
      [
        "Mogu li kontrolisati svoj dom kada nisam kod kuće?",
        "Ne direktno: NEXUS radi na kućnoj mreži. Za pristup izvana treba VPN. Nikada ne otvarajte uređaje direktno prema internetu."
      ],
      [
        "Postoji li verzija za iPhone?",
        "U App Store-u nema aplikacije. Samostalna instalacija na iPhone traži Mac i tehničko znanje i još nije isprobana."
      ],
      [
        "Da li mi je potreban račun? Šta se dešava ako server ne radi?",
        "Da, besplatan e-mail račun. Ako naš server ne radi, uređaji kod kuće nastavljaju; pauziraju se samo sinhronizacija, Porodica i AI."
      ],
      [
        "Mogu li napraviti sigurnosnu kopiju svojih postavki i premjestiti ih na drugi uređaj?",
        "Da. U Postavkama sačuvajte rezervnu kopiju i učitajte je na drugom uređaju. Lozinke uređaja nisu u datoteci pa ih unesite ponovo."
      ],
      [
        "Zašto me Windows upozorava kada pokrenem instalater?",
        "Još nemamo plaćeni certifikat za potpisivanje, pa Windows može prikazati „nepoznat izdavač“. Preuzimajte samo s ove stranice."
      ]
    ]
  },
  "about": {
    "title": "O NEXUS-u",
    "lead": "Nezavisna, lokalno prioritetna platforma za pametni dom dizajnirana za brzinu, apsolutnu privatnost i pravo vlasništvo nad hardverom. Time što direktno komunicira s vašim uređajima preko vaše kućne mreže, NEXUS trajno uklanja ograničenje na oblak.",
    "manifesto": {
      "heading": "Zašto smo izgradili NEXUS",
      "text": "Mnogi pametni proizvodi stanu bez interneta, traže pretplatu i šalju podatke o domu na svoje servere. Za paljenje svjetla ne bi trebao trebati internet. Napravili smo NEXUS da upravljanje i podaci ostanu vama."
    },
    "pillars": [
      {
        "title": "Brzina prvenstveno lokalno",
        "desc": "Komande idu pravo do uređaja. Ne čekate udaljeni server."
      },
      {
        "title": "Nepokolebljiva privatnost",
        "desc": "Vaše navike se ne prodaju i ne koriste za reklame. Komande ostaju kod kuće; račun čuva samo ono što treba za iste ekrane."
      },
      {
        "title": "Bez zaključavanja kod dobavljača",
        "desc": "Prvo otvoreni lokalni protokoli: Shelly, Philips Hue, ESPHome, Tasmota i WLED odgovaraju direktno NEXUS-u, a sve ostalo se povezuje putem vlastitog Home Assistant servera umjesto putem cloud servisa dobavljača."
      },
      {
        "title": "Otvoreno i pošteno",
        "desc": "Osnovno upravljanje pametnim domom je potpuno besplatno i neograničeno zauvijek. NEXUS+ je NEXUS AI plan i pomaže pokriti tu upotrebu oblaka."
      }
    ],
    "architecture": {
      "heading": "Projektovano za pouzdanost",
      "lead": "NEXUS održava lagani desktop motor u sistemskoj traci tako da rasporedi i pravila senzora nastave s evaluacijom dok je vaše računalo uključeno, a mobilna aplikacija se otvara direktno na istu lokalnu mrežu.",
      "items": [
        {
          "icon": "layers",
          "title": "Desktop",
          "desc": "Program za Windows, macOS i Linux radi u pozadini i izvršava zakazane zadatke. Verzija za Mac nije potpisana i može prikazati upozorenje."
        },
        {
          "icon": "wifi",
          "title": "Telefon",
          "desc": "Android aplikacija prikazuje iste uređaje u domu. U App Store-u nema aplikacije za iPhone."
        },
        {
          "icon": "lock",
          "title": "Račun",
          "desc": "Račun je potreban kako bi sobe, uređaji i scene bili usklađeni na svakom ekranu. Komande uređaja ne napuštaju vašu kućnu mrežu."
        }
      ]
    },
    "linksTitle": "Praktični linkovi"
  },
  "footer": {
    "tagline": "Upravljajte domom s jednog mjesta. Komande idu direktno do uređaja preko kućne mreže.",
    "product": "Proizvod",
    "productLinks": [
      [
        "Karakteristike",
        "#features"
      ],
      [
        "Cijene",
        "#pricing"
      ],
      [
        "Preuzimanje",
        "#downloads"
      ],
      [
        "Često postavljana pitanja",
        "#faq"
      ],
      [
        "O nama",
        "/about"
      ]
    ],
    "account": "Korisnik i podrška",
    "accountLinks": [
      [
        "Kontakt i tehnička podrška",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Bilješke o izdanju i zajednica",
        RELEASES_URL
      ],
      [
        "Preuzmi aplikacije",
        "#downloads"
      ]
    ],
    "legal": "Pravno",
    "legalLinks": [
      [
        "Privatnost",
        "/privacy"
      ],
      [
        "Uslovi",
        "/terms"
      ],
      [
        "Povrati",
        "/refund"
      ],
      [
        "Potpisivanje koda",
        "/code-signing"
      ],
      [
        "Doprinesi",
        "/contribute"
      ]
    ],
    "rights": "Sva prava pridržana.",
    "langSwitchLabel": "Turski",
    "langSwitchHref": "/tr/"
  }
};
