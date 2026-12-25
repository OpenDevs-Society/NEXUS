import { RELEASES_URL } from "./site-constants.mjs";

export const lt = {
  "title": "NEXUS — jūsų išmanieji namai, valdomi jūsų pačių tinkle",
  "ogImageAlt": "NEXUS išmaniųjų namų ekosistema kompiuteryje ir telefone",
  "description": "Valdykite išmaniuosius įrenginius viena programėle. Komandos eina tiesiai į juos per namų tinklą. Nemokama Windows, macOS, Linux ir Android.",
  "nav": [
    [
      "#features",
      "Funkcijos"
    ],
    [
      "#how",
      "Kaip tai veikia"
    ],
    [
      "#integrations",
      "Integracijos"
    ],
    [
      "#pricing",
      "Kainos"
    ],
    [
      "#downloads",
      "Atsisiųsti"
    ],
    [
      "#faq",
      "DUK"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Išmanieji namai pirmiausia vietiniame tinkle",
    "h1a": "Jūsų namai.",
    "h1b": "Ramiai jūsų rankose.",
    "lead": "Šviesos, klimatas, užuolaidos ir jutikliai vienoje programėlėje. Komandos eina tiesiai į įrenginius per namų tinklą: greitai ir be interneto.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Naujausia versija",
    "shotAlt": "NEXUS sąsaja ir valdymo centras",
    "trust": [
      "Nemokamai, neribotas įrenginių skaičius",
      "Valdymui debesies nereikia",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Greita, paprasta ir jūsų rankose.",
    "lead": "Kiekvienas įrenginio būsenos pokytis, galios rodiklis ir automatizuota scena vykdoma tiesiogiai jūsų vietiniame tinkle, nepriklausant nuo išorinių debesų.",
    "items": [
      [
        "zap",
        "Greitai reaguojančios automatizacijos",
        "Pagal laiką ir saulėlydį paleidžiami scenarijai vykdomi tiesiogiai jūsų vietinėje įrangoje — kompiuteryje jie patikimai veikia fone."
      ],
      [
        "gauge",
        "Energijos rodmenys realiuoju laiku",
        "Skaitykite momentinę galią ir suvartojimą tiesiai iš palaikomų išmaniųjų kištukų ir jungiklių savo vietiniame tinkle."
      ],
      [
        "wifi",
        "Vietinio tinklo greitis",
        "Komanda eina tiesiai į įrenginį, ne per internetą. Paliečiate ir įvyksta."
      ],
      [
        "lock",
        "Privatumas nuo pat pradžių",
        "Komandos nepalieka namų. Paskyra išlaiko ekranus vienodus, o kiti naudotojai jos turinio nemato."
      ],
      [
        "sparkles",
        "NEXUS AI intelektas",
        "Vietinės išmaniųjų namų komandos vykdomos akimirksniu ir visada nemokamai. Pasirenkamas debesies DI asistentas pateikia protingų patarimų, kai tik jų prireikia."
      ],
      [
        "layers",
        "Veikia su daugeliu gamintojų",
        "Palaikomi gamintojai jungiasi tiesiogiai. Jei naudojate Home Assistant, per jį galite pridėti kitų įrenginių."
      ]
    ]
  },
  "how": {
    "heading": "Nuo atsisiuntimo iki sujungimo per kelias minutes.",
    "steps": [
      [
        "1",
        "Įdiekite ir atidarykite",
        "Atsisiųskite savo platformai skirtą diegimo programą (Windows, Linux ar Android). Tada prisijunkite — NEXUS naudoti reikia paskyros, o ji taip pat sinchronizuoja sąranką tarp jūsų ekranų."
      ],
      [
        "2",
        "Pridėkite įrenginius",
        "Pasirinkite gamintoją, ieškokite vietiniame tinkle arba įveskite IP adresą. Gamintojai su tiesioginiu jungtuku naudoja savo protokolą — be gamintojo debesies šiame kelyje."
      ],
      [
        "3",
        "Gyvenkite savo namais",
        "Scenos, suplanuotos automatizacijos ir tikri energijos rodmenys — vieningas valdymas kompiuteryje ir telefone."
      ]
    ]
  },
  "integrations": {
    "heading": "Veikia su tuo, ką jau turite.",
    "lead": "Pirmiausia nemokami vietiniai protokolai. Viskas, kam nėra tiesioginio jungtuko, vis tiek veikia per Home Assistant tiltą.",
    "groups": [
      [
        "Kompiuteryje ir telefone",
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
        "Vietinis tinklas, be paskyros ir rakto — kompiuterio programa",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY režimas)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Ko nors trūksta? Paprašykite jungtuko",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Naudokite nemokamai. NEXUS+, kai norite daugiau",
    "lead": "",
    "currencyNote": "Kainos USD",
    "plans": [
      {
        "name": "Nemokamas",
        "price": "$0",
        "period": "visam laikui",
        "features": [
          "Neribotas įrenginių ir kambarių skaičius visuose palaikomuose vietiniuose protokoluose",
          "Namuose veikia ir be interneto",
          "30 NEXUS AI komandų ir įrenginių veiksmų per dieną",
          "Suplanuotos vietinės automatizacijos ir pritaikytos scenos",
          "Paskyros sinchronizavimas tarp kelių įrenginių (kambariai, įrenginiai, scenos)",
          "100 % privatu: jokio sekimo, jokio duomenų rinkimo"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "per mėnesį",
        "badge": "Populiariausias",
        "features": [
          "Viskas, kas yra Free plane, ir dar:",
          "2 000 NEXUS AI atsakymų per mėnesį vietoje 30 per dieną",
          "Paprašykite NEXUS AI nustatyti scenas ir atsakyti paprasta kalba",
          "Viena paskyra, galiojanti visuose NEXUS įrenginiuose",
          "Nemokamas bandomasis laikotarpis — 3 dienos mėnesiniam, 7 dienos metiniam planui; atsisakyti galima laikotarpio pabaigoje"
        ],
        "cta": {
          "label": "Pradėti nemokamą bandymą",
          "monthlyLabel": "Pradėti 3 dienų nemokamą bandymą",
          "yearlyLabel": "Pradėti 7 dienų nemokamą bandymą",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Šeimos",
        "price": "Nemokamai",
        "period": "visai šeimai",
        "badge": "Visi namai",
        "features": [
          "Namų ūkio nariai su rolėmis pagrįsta prieiga — narių skaičius neribojamas",
          "Savininko, nario ir svečio rolės",
          "Kiekvieno nario valdymo, kvietimų ir nustatymų teisės",
          "Scenos ir automatizacijos sinchronizuojamos tarp jūsų prisijungusių įrenginių",
          "Veikia visoje ekosistemoje (kompiuteryje ir telefone)",
          "Visiškai nemokama kartu su jūsų namais"
        ],
        "cta": {
          "label": "Pradėti su Family",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Atsisakyti galite bet kada skiltyje Atsiskaitymas programoje arba savo paskyroje šioje svetainėje. Atsisakymas įsigalioja einamojo laikotarpio pabaigoje."
  },
  "downloads": {
    "heading": "Savaiminė programa kiekvienam kompiuteriui. Patogi ir telefone.",
    "lead": "Viskas nemokama. Pasirinkite savo įrenginiui skirtą versiją.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64 bitų",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian ir Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · pasirašytas APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versija",
    "sizeLabel": "Dydis",
    "webCard": {
      "title": "Viena paskyra visoje ekosistemoje",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Atsisiųsti NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows ir Mac gali įspėti apie „nežinomą kūrėją“, nes dar neturime mokamo pasirašymo sertifikato. Atsisiųskite tik iš šios svetainės."
  },
  "faq": {
    "heading": "Svarbūs klausimai — atsakymai.",
    "items": [
      [
        "Ar mano namai veikia be interneto?",
        "Taip. Šviesos, scenos ir suplanuotos užduotys toliau veikia namų tinkle. Interneto reikia tik paskyros sinchronizavimui ir DI."
      ],
      [
        "Ar NEXUS reikia įdiegti, ar ji veikia naršyklėje?",
        "Reikia įdiegti: programą Windows, macOS ir Linux arba programėlę Android. Naršyklės versijos nėra."
      ],
      [
        "Ką prideda NEXUS+ planas?",
        "Pagrindinis išmaniųjų namų valdymas — neribotas įrenginių ir kambarių skaičius, neprisijungus veikiančios automatizacijos ir vietinės informacijos skydeliai — nemokamas. NEXUS+ apima viską, kas yra Free plane, taip pat NEXUS AI scenoms ir klausimams paprasta kalba, 2 000 atsakymų per mėnesį, išplėstinius ryšius Home Assistant įrenginiams pridėti ir vieną paskyrą visuose įrenginiuose, su 3 dienų bandomuoju laikotarpiu mėnesiniam arba 7 dienų — metiniam planui. Įrenginių komandos vis tiek vykdomos vietoje. Namų ūkio rolės įtrauktos į jūsų namus be papildomo mokesčio."
      ],
      [
        "Kuriai paskyrai priklauso mano NEXUS+ prenumerata?",
        "El. pašto adresui, naudotam atsiskaitant. Prieš mokėdami prisijunkite šioje svetainėje arba programoje: tada atsiskaitymas atsidaro su jūsų paskyros el. paštu, o prenumerata rodoma kiekviename įrenginyje, kuriame prisijungiate. NEXUS+ negalima įsigyti be paskyros. Jei sumokėsite naudodami kitą el. paštą, prenumerata bus saugoma pagal tą el. paštą ir jūsų paskyroje neatsiras, kol neprisijungsite su juo."
      ],
      [
        "Kokie įrenginiai ir ekosistemos palaikomi?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue ir Home Assistant; kompiuteryje dar TP-Link Kasa, Yeelight, WiZ ir Wake-on-LAN. Matter ir Zigbee įrenginiai jungiasi per Home Assistant. Išbandyti ne visi modeliai."
      ],
      [
        "Kaip integruojamos apsaugos kameros ir jutikliai?",
        "Palaikomi judesio ir durų jutikliai gali siųsti pranešimus. Tiesioginio kamerų vaizdo dar nėra."
      ],
      [
        "Ar galiu bet kada atsisakyti NEXUS+?",
        "Taip, be vargo ir be įsipareigojimų. Atsisakyti galite vienu paspaudimu bet kada: programos nustatymuose Paskyra ir atsiskaitymas, per mūsų svetainę arba tiesiai iš užsakymo nuorodos savo atsiskaitymo el. laiško kvite. Jūsų premium privalumai lieka aktyvūs iki atsiskaitymo ciklo pabaigos, o ateityje jokių mokesčių nebus."
      ],
      [
        "Ar galiu valdyti namus, kai manęs nėra?",
        "Tiesiogiai ne: NEXUS veikia namų tinkle. Jungiantis iš išorės reikia VPN. Niekada neatverkite įrenginių tiesiai į internetą."
      ],
      [
        "Ar yra iPhone versija?",
        "App Store programėlės nėra. Norint patiems įdiegti į iPhone, reikia Mac ir techninių žinių, ir tai dar neišbandyta."
      ],
      [
        "Ar man reikia paskyros? Kas nutinka, jei serveris neveikia?",
        "Taip, nemokamos el. pašto paskyros. Jei mūsų serveris neveikia, įrenginiai namuose veikia toliau; sustoja tik sinchronizavimas, Šeima ir DI."
      ],
      [
        "Ar galiu sukurti nustatymų atsarginę kopiją ir perkelti į kitą įrenginį?",
        "Taip. Nustatymuose išsaugokite atsarginę kopiją ir įkelkite ją kitame įrenginyje. Įrenginių slaptažodžių faile nėra, juos įveskite iš naujo."
      ],
      [
        "Kodėl Windows įspėja mane paleidžiant diegimo programą?",
        "Dar neturime mokamo pasirašymo sertifikato, todėl Windows gali rodyti „nežinomas leidėjas“. Atsisiųskite tik iš šios svetainės."
      ]
    ]
  },
  "about": {
    "title": "Apie NEXUS",
    "lead": "Nepriklausoma, vietinio tinklo principu veikianti išmaniųjų namų platforma, sukurta greičiui, absoliučiam privatumui ir tikrai nuosavybei savo įrangai. Kalbėdama su jūsų įrenginiais tiesiogiai jūsų namų tinkle, NEXUS visiems laikams panaikina priklausomybę nuo debesies.",
    "manifesto": {
      "heading": "Kodėl sukūrėme NEXUS",
      "text": "Daug išmanių gaminių be interneto neveikia, reikalauja prenumeratos ir siunčia namų duomenis į savo serverius. Šviesai įjungti interneto neturėtų reikėti. NEXUS sukūrėme, kad valdymas ir duomenys liktų jums."
    },
    "pillars": [
      {
        "title": "Vietinio tinklo greitis",
        "desc": "Komandos eina tiesiai į įrenginį. Nereikia laukti tolimo serverio."
      },
      {
        "title": "Privatumas be kompromisų",
        "desc": "Jūsų įpročiai neparduodami ir nenaudojami reklamai. Komandos lieka namuose; paskyroje saugoma tik tai, ko reikia vienodiems ekranams."
      },
      {
        "title": "Jokios priklausomybės nuo gamintojo",
        "desc": "Pirmiausia atviri vietiniai protokolai: Shelly, Philips Hue, ESPHome, Tasmota ir WLED atsako NEXUS tiesiogiai, o viskas kita jungiasi per jūsų pačių Home Assistant serverį, o ne per gamintojo debesį."
      },
      {
        "title": "Atvira ir sąžininga",
        "desc": "Pagrindinis išmaniųjų namų valdymas visiškai nemokamas ir neribotas visam laikui. NEXUS+ yra NEXUS AI planas, padedantis padengti tą debesies naudojimą."
      }
    ],
    "architecture": {
      "heading": "Sukurta patikimumui",
      "lead": "NEXUS sistemos juostoje laiko lengvą kompiuterio variklį, kad tvarkaraščiai ir jutiklių taisyklės būtų vertinamos, kol kompiuteris įjungtas, o mobilioji programa atsidaro tiesiai tame pačiame vietiniame tinkle.",
      "items": [
        {
          "icon": "layers",
          "title": "Kompiuteris",
          "desc": "Windows, macOS ir Linux programa veikia fone ir atlieka suplanuotas užduotis. Mac versija nepasirašyta ir gali rodyti įspėjimą."
        },
        {
          "icon": "wifi",
          "title": "Telefonas",
          "desc": "Android programėlė rodo tuos pačius namų įrenginius. App Store nėra iPhone programėlės."
        },
        {
          "icon": "lock",
          "title": "Paskyra",
          "desc": "Paskyra reikalinga, kad kambariai, įrenginiai ir scenos sutaptų visuose ekranuose. Įrenginių komandos nepalieka jūsų namų tinklo."
        }
      ]
    },
    "linksTitle": "Naudingos nuorodos"
  },
  "footer": {
    "tagline": "Tvarkykite namus iš vienos vietos. Komandos eina tiesiai į įrenginius per namų tinklą.",
    "product": "Produktas",
    "productLinks": [
      [
        "Funkcijos",
        "#features"
      ],
      [
        "Kainos",
        "#pricing"
      ],
      [
        "Atsisiųsti",
        "#downloads"
      ],
      [
        "DUK",
        "#faq"
      ],
      [
        "Apie",
        "/about"
      ]
    ],
    "account": "Klientams ir pagalba",
    "accountLinks": [
      [
        "Kontaktai ir techninė pagalba",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Leidimų pastabos ir bendruomenė",
        RELEASES_URL
      ],
      [
        "Atsisiųsti programas",
        "#downloads"
      ]
    ],
    "legal": "Teisinė informacija",
    "legalLinks": [
      [
        "Privatumas",
        "/privacy"
      ],
      [
        "Sąlygos",
        "/terms"
      ],
      [
        "Grąžinimai",
        "/refund"
      ],
      [
        "Kodo pasirašymas",
        "/code-signing"
      ],
      [
        "Prisidėkite",
        "/contribute"
      ]
    ],
    "rights": "Visos teisės saugomos.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
