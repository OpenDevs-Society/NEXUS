import { RELEASES_URL } from "./site-constants.mjs";

export const hr = {
  "title": "NEXUS — Vaš pametni dom, upravljan na vašoj vlastitoj mreži",
  "ogImageAlt": "NEXUS ekosustav pametnog doma na računalu i mobitelu",
  "description": "Upravljajte pametnim uređajima iz jedne aplikacije. Naredbe idu ravno do uređaja preko kućne mreže. Besplatno za Windows, macOS, Linux i Android.",
  "nav": [
    [
      "#features",
      "Značajke"
    ],
    [
      "#how",
      "Kako radi"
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
      "Česta pitanja"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Pametni dom, prvo lokalno",
    "h1a": "Vaš dom.",
    "h1b": "Tiho pod vašom kontrolom.",
    "lead": "Svjetla, klima, zavjese i senzori u jednoj aplikaciji. Naredbe idu ravno do uređaja preko kućne mreže: brzo i bez interneta.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Najnovija verzija",
    "shotAlt": "NEXUS sučelje i kontrolni centar",
    "trust": [
      "Besplatno, neograničen broj uređaja",
      "Za upravljanje nije potreban oblak",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Brzo, jednostavno i vaše.",
    "lead": "Svako stanje uređaja, mjerenje potrošnje i automatizirana scena rade izravno preko vaše lokalne mreže, bez ovisnosti o vanjskom oblaku.",
    "items": [
      [
        "zap",
        "Brze automatizacije",
        "Scenariji pokrenuti vremenom ili zalaskom sunca izvršavaju se izravno na vašem lokalnom hardveru — i pouzdano nastavljaju raditi u pozadini na računalu."
      ],
      [
        "gauge",
        "Očitanja energije uživo",
        "Čitajte snagu u vatima i potrošnju u stvarnom vremenu izravno s podržanih pametnih utičnica i prekidača na vašoj lokalnoj mreži."
      ],
      [
        "wifi",
        "Brzina lokalne mreže",
        "Naredba ide ravno do uređaja, ne preko interneta. Dodirnete i gotovo."
      ],
      [
        "lock",
        "Privatnost u temeljima",
        "Naredbe ne napuštaju dom. Račun drži zaslone istima, a drugi korisnici ne vide njegov sadržaj."
      ],
      [
        "sparkles",
        "NEXUS AI inteligencija",
        "Lokalne naredbe pametnog doma su trenutne i zauvijek besplatne. Izborni AI asistent u oblaku nudi pametne prijedloge kad god vam zatreba pomoć."
      ],
      [
        "layers",
        "Radi s mnogim markama",
        "Podržane marke povezuju se izravno. Ako koristite Home Assistant, preko njega možete dodati druge uređaje."
      ]
    ]
  },
  "how": {
    "heading": "Od preuzimanja do povezanosti za nekoliko minuta.",
    "steps": [
      [
        "1",
        "Instalirajte i otvorite",
        "Preuzmite izvorni instalacijski program za svoju platformu (Windows, Linux ili Android). Zatim se prijavite — za korištenje NEXUS-a potreban je račun, a on i usklađuje postavke na svim vašim zaslonima."
      ],
      [
        "2",
        "Dodajte svoje uređaje",
        "Odaberite marku, skenirajte lokalnu mrežu ili unesite IP adresu. Marke s izravnim konektorom koriste vlastiti protokol — bez oblaka proizvođača na tom putu."
      ],
      [
        "3",
        "Živite svoj dom",
        "Scene, zakazane automatizacije i stvarna očitanja energije — objedinjeno upravljanje na računalu i mobitelu."
      ]
    ]
  },
  "integrations": {
    "heading": "Radi s onim što već imate.",
    "lead": "Prvo besplatni, lokalni protokoli. Sve bez izravnog konektora i dalje radi preko Home Assistant mosta.",
    "groups": [
      [
        "Na računalu i telefonu",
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
        "Lokalna mreža, bez računa ili ključa — desktop aplikacija",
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
        "period": "zauvijek",
        "features": [
          "Neograničen broj uređaja i soba preko svakog podržanog lokalnog protokola",
          "Radi kod kuće i bez interneta",
          "30 dnevnih NEXUS AI naredbi i radnji na uređajima",
          "Zakazane lokalne automatizacije i vlastite scene",
          "Sinkronizacija računa na više uređaja (sobe, uređaji, scene)",
          "100% privatno: bez praćenja, bez prikupljanja podataka"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "mjesečno",
        "badge": "Najpopularnije",
        "features": [
          "Sve iz besplatnog paketa, plus:",
          "2.000 NEXUS AI odgovora mjesečno umjesto 30 dnevno",
          "Zatražite od NEXUS AI-ja da postavi scene i odgovara običnim jezikom",
          "Jedan račun, vrijedi na svakom NEXUS uređaju",
          "Besplatno probno razdoblje — 3 dana mjesečno, 7 dana godišnje; otkazivanje na kraju razdoblja"
        ],
        "cta": {
          "label": "Započnite besplatno probno razdoblje",
          "monthlyLabel": "Započnite 3-dnevno besplatno probno razdoblje",
          "yearlyLabel": "Započnite 7-dnevno besplatno probno razdoblje",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Obitelj",
        "price": "Besplatno",
        "period": "za cijelu obitelj",
        "badge": "Cijeli dom",
        "features": [
          "Članovi kućanstva s pristupom prema ulogama — bez ograničenja broja članova",
          "Uloge vlasnika, člana i gosta",
          "Dopuštenja za upravljanje, pozivanje i postavke po članu",
          "Scene i automatizacije sinkroniziraju se između vaših prijavljenih uređaja",
          "Aktivno u cijelom ekosustavu (računalo i mobitel)",
          "Potpuno besplatno uz vaš dom"
        ],
        "cta": {
          "label": "Započnite s Family",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Otkažite bilo kada u odjeljku Naplata u aplikaciji ili s vašeg računa na ovoj stranici. Otkazivanje stupa na snagu na kraju tekućeg razdoblja."
  },
  "downloads": {
    "heading": "Izvorno na svakom računalu. Kao kod kuće na mobitelu.",
    "lead": "Sve je besplatno. Odaberite verziju za svoj uređaj.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64-bitni",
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
      "title": "Jedan račun, u cijelom vašem ekosustavu",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Preuzmite NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows i Mac mogu upozoriti na „nepoznatog razvojnog programera“ jer još nemamo plaćeni certifikat za potpisivanje. Preuzimajte samo s ove stranice."
  },
  "faq": {
    "heading": "Važna pitanja, s odgovorima.",
    "items": [
      [
        "Radi li moj dom bez interneta?",
        "Da. Svjetla, scene i zakazani zadaci nastavljaju raditi na kućnoj mreži. Internet treba samo za sinkronizaciju računa i umjetnu inteligenciju."
      ],
      [
        "Moram li instalirati NEXUS ili radi u pregledniku?",
        "Treba instalirati: program za Windows, macOS i Linux ili aplikaciju za Android. Nema verzije za preglednik."
      ],
      [
        "Što NEXUS+ paket dodaje?",
        "Osnovno upravljanje pametnim domom — neograničen broj uređaja, soba, offline automatizacije i lokalne nadzorne ploče — besplatno je. NEXUS+ uključuje sve iz besplatnog paketa, NEXUS AI za scene i pitanja običnim jezikom, 2.000 odgovora mjesečno, napredne veze za dodavanje Home Assistant uređaja i jedan račun na svakom uređaju, uz 3-dnevno probno razdoblje za mjesečni ili 7-dnevno za godišnji paket. Naredbe uređajima i dalje se izvršavaju lokalno. Uloge u kućanstvu uključene su uz vaš dom bez dodatnog troška."
      ],
      [
        "Kojem računu pripada moja NEXUS+ pretplata?",
        "E-mail adresi korištenoj pri plaćanju. Prijavite se na ovoj stranici ili u aplikaciji prije plaćanja: plaćanje će se tada otvoriti s već ispunjenom e-mail adresom vašeg računa, a pretplata će se prikazati na svakom uređaju na koji se prijavite. NEXUS+ ne može se kupiti bez računa. Ako platite drugom e-mail adresom, pretplata se pohranjuje pod tom adresom i neće se pojaviti na vašem računu dok se ne prijavite njome."
      ],
      [
        "Koji su uređaji i ekosustavi podržani?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue i Home Assistant; na računalu i TP-Link Kasa, Yeelight, WiZ i Wake-on-LAN. Matter i Zigbee uređaji povezuju se preko Home Assistanta. Nisu isprobani svi modeli."
      ],
      [
        "Kako su integrirane sigurnosne kamere i senzori?",
        "Podržani senzori pokreta i vrata mogu slati obavijesti. Prijenosa s kamera uživo još nema."
      ],
      [
        "Mogu li otkazati NEXUS+ bilo kada?",
        "Da, potpuno bez muke i bez obveza. Možete otkazati jednim klikom bilo kada: u postavkama Račun i naplata u aplikaciji, preko naše web stranice ili izravno iz poveznice na narudžbu u potvrdi o naplati poslanoj e-poštom. Vaše premium pogodnosti ostaju aktivne do kraja obračunskog razdoblja, bez budućih naplata."
      ],
      [
        "Mogu li upravljati domom kad sam odsutan?",
        "Ne izravno: NEXUS radi na kućnoj mreži. Za pristup izvana treba VPN. Nikada ne otvarajte uređaje izravno prema internetu."
      ],
      [
        "Postoji li verzija za iPhone?",
        "U App Storeu nema aplikacije. Samostalna instalacija na iPhone traži Mac i tehničko znanje i još nije isprobana."
      ],
      [
        "Trebam li račun? Što ako poslužitelj ne radi?",
        "Da, besplatan račun e-pošte. Ako naš poslužitelj ne radi, uređaji kod kuće nastavljaju; pauziraju se samo sinkronizacija, Obitelj i umjetna inteligencija."
      ],
      [
        "Mogu li napraviti sigurnosnu kopiju postavki i prenijeti ih na drugi uređaj?",
        "Da. U Postavkama spremite sigurnosnu kopiju i učitajte je na drugom uređaju. Lozinke uređaja nisu u datoteci pa ih unesite ponovno."
      ],
      [
        "Zašto me Windows upozorava kad pokrenem instalacijski program?",
        "Još nemamo plaćeni certifikat za potpisivanje, pa Windows može prikazati „nepoznati izdavač“. Preuzimajte samo s ove stranice."
      ]
    ]
  },
  "about": {
    "title": "O NEXUS-u",
    "lead": "Neovisna platforma pametnog doma koja prije svega radi lokalno, dizajnirana za brzinu, apsolutnu privatnost i istinsko vlasništvo nad hardverom. Razgovarajući izravno s vašim uređajima preko vaše kućne mreže, NEXUS zauvijek uklanja zaključavanje u oblak.",
    "manifesto": {
      "heading": "Zašto smo izgradili NEXUS",
      "text": "Mnogi pametni proizvodi stanu bez interneta, traže pretplatu i šalju podatke o domu na svoje poslužitelje. Za paljenje svjetla ne bi trebao trebati internet. Napravili smo NEXUS da upravljanje i podaci ostanu vama."
    },
    "pillars": [
      {
        "title": "Lokalna brzina na prvom mjestu",
        "desc": "Naredbe idu ravno do uređaja. Ne čekate udaljeni poslužitelj."
      },
      {
        "title": "Beskompromisna privatnost",
        "desc": "Vaše se navike ne prodaju i ne koriste za oglase. Naredbe ostaju kod kuće; račun čuva samo ono što treba za jednake zaslone."
      },
      {
        "title": "Bez zaključavanja kod proizvođača",
        "desc": "Prvo otvoreni lokalni protokoli: Shelly, Philips Hue, ESPHome, Tasmota i WLED odgovaraju NEXUS-u izravno, a sve ostalo uključuje se preko vašeg vlastitog Home Assistant poslužitelja umjesto oblaka proizvođača."
      },
      {
        "title": "Otvoreno i pošteno",
        "desc": "Osnovno upravljanje pametnim domom potpuno je besplatno i zauvijek neograničeno. NEXUS+ je NEXUS AI paket i pomaže pokriti troškove korištenja tog oblaka."
      }
    ],
    "architecture": {
      "heading": "Izgrađen za pouzdanost",
      "lead": "NEXUS drži laganu desktop jezgru u programskoj traci sustava kako bi se rasporedi i pravila senzora nastavili procjenjivati dok je vaše računalo uključeno, a mobilna aplikacija otvara se izravno na istoj lokalnoj mreži.",
      "items": [
        {
          "icon": "layers",
          "title": "Računalo",
          "desc": "Program za Windows, macOS i Linux radi u pozadini i izvršava zakazane zadatke. Verzija za Mac nije potpisana i može prikazati upozorenje."
        },
        {
          "icon": "wifi",
          "title": "Mobitel",
          "desc": "Android aplikacija prikazuje iste uređaje u domu. U App Storeu nema aplikacije za iPhone."
        },
        {
          "icon": "lock",
          "title": "Račun",
          "desc": "Račun je potreban kako bi se sobe, uređaji i scene podudarali na svakom zaslonu. Naredbe uređajima ne napuštaju vašu kućnu mrežu."
        }
      ]
    },
    "linksTitle": "Korisne poveznice"
  },
  "footer": {
    "tagline": "Upravljajte domom s jednog mjesta. Naredbe idu ravno do uređaja preko kućne mreže.",
    "product": "Proizvod",
    "productLinks": [
      [
        "Značajke",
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
        "Česta pitanja",
        "#faq"
      ],
      [
        "O nama",
        "/about"
      ]
    ],
    "account": "Korisnici i podrška",
    "accountLinks": [
      [
        "Kontakt i tehnička podrška",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Napomene o izdanju i zajednica",
        RELEASES_URL
      ],
      [
        "Preuzmite aplikacije",
        "#downloads"
      ]
    ],
    "legal": "Pravne informacije",
    "legalLinks": [
      [
        "Privatnost",
        "/privacy"
      ],
      [
        "Uvjeti",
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
        "Doprinesite",
        "/contribute"
      ]
    ],
    "rights": "Sva prava pridržana.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
