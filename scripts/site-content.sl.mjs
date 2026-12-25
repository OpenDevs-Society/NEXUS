import { RELEASES_URL } from "./site-constants.mjs";

export const sl = {
  "title": "NEXUS — Vaš pametni dom, upravljan v vašem lastnem omrežju",
  "ogImageAlt": "NEXUS ekosistem pametnega doma na namizju in mobilnih napravah",
  "description": "Upravljajte pametne naprave iz ene aplikacije. Ukazi gredo naravnost do naprav po domačem omrežju. Brezplačno za Windows, macOS, Linux in Android.",
  "nav": [
    [
      "#features",
      "Značilnosti"
    ],
    [
      "#how",
      "Kako deluje"
    ],
    [
      "#integrations",
      "Integracije"
    ],
    [
      "#pricing",
      "Cenik"
    ],
    [
      "#downloads",
      "Prenesi"
    ],
    [
      "#faq",
      "Pogosta vprašanja"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Pametni dom, ki teče doma",
    "h1a": "Vaš dom.",
    "h1b": "Tiho pod vašo kontrolo.",
    "lead": "Luči, klima, zavese in senzorji v eni aplikaciji. Ukazi gredo naravnost do naprav po domačem omrežju: hitro in brez interneta.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Najnovejša različica",
    "shotAlt": "Vmesnik in kontrolni center NEXUS",
    "trust": [
      "Brezplačno, neomejeno število naprav",
      "Za nadzor ni potreben oblak",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Hitro, preprosto in vaše.",
    "lead": "Vsako stanje naprave, meritev porabe in avtomatiziran prizor deluje neposredno po vašem lokalnem omrežju brez odvisnosti od zunanjega oblaka.",
    "items": [
      [
        "zap",
        "Odzivne avtomatizacije",
        "Scenariji, sproženi po času in sončnem zahodu, se izvajajo neposredno na vaši lokalni strojni opremi — zanesljivo nadaljujejo v ozadju na namizju."
      ],
      [
        "gauge",
        "Sporočila o porabi energije v živo",
        "Preberite trenutno moč in porabo energije neposredno iz podprtih pametnih vtičnic in stikal na vaši lokalni mreži."
      ],
      [
        "wifi",
        "Hitrost lokalnega omrežja",
        "Ukaz gre naravnost do naprave, ne prek interneta. Tapnete in se zgodi."
      ],
      [
        "lock",
        "Zasebnost po zasnovi",
        "Ukazi ne zapustijo doma. Račun ohranja zaslone enake, drugi uporabniki pa vsebine ne vidijo."
      ],
      [
        "sparkles",
        "NEXUS AI Inteligenca",
        "Lokalni ukazi pametnega doma so takojšnji in vedno brezplačni. Izbirni oblačni AI asistent nudi pametne predloge kadarkoli potrebujete pomoč."
      ],
      [
        "layers",
        "Deluje z veliko znamkami",
        "Podprte znamke se povežejo neposredno. Če uporabljate Home Assistant, lahko prek njega dodate druge naprave."
      ]
    ]
  },
  "how": {
    "heading": "Od prenosa do povezave v nekaj minutah.",
    "steps": [
      [
        "1",
        "Namesti in odpri",
        "Prenesite lasten namestitveni program za vašo platformo (Windows, Linux ali Android). Nato se prijavite — za uporabo NEXUS-a je potreben račun, ki prav tako sinhronizira nastavitve med vašo zasloni."
      ],
      [
        "2",
        "Dodajte svoje naprave",
        "Izberite svojo blagovno znamko, preglejte lokalno omrežje ali vnesite IP. Blagovne znamke z neposrednim priključkom uporabljajo svoj protokol — brez oblaka proizvajalca v tej poti."
      ],
      [
        "3",
        "Uživajte v svojem domu",
        "Scene, načrtovane avtomatizacije in dejanske meritve energije — združeno upravljanje na namizju in mobilnih napravah."
      ]
    ]
  },
  "integrations": {
    "heading": "Deluje z obstoječo opremo.",
    "lead": "Brezplačno, najprej lokalni protokoli. Vse, kar nima neposredne povezave, še vedno deluje preko Home Assistant mostu.",
    "groups": [
      [
        "Na računalniku in telefonu",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Philips Hue most",
          "Home Assistant"
        ]
      ],
      [
        "Lokalno omrežje, brez računa ali ključa — namizna aplikacija",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY način)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Nekaj manjka? Zahtevajte konektor",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Brezplačno za uporabo. NEXUS+, ko želite več",
    "lead": "",
    "currencyNote": "Cene v USD",
    "plans": [
      {
        "name": "Brezplačno",
        "price": "$0",
        "period": "forever",
        "features": [
          "Neomejeno število naprav in sob preko vseh podprtih lokalnih protokolov",
          "Doma deluje tudi brez interneta",
          "30 dnevnih ukazov NEXUS AI in akcij naprav",
          "Načrtovane lokalne avtomatizacije in po meri ustvarjene scene",
          "Sinhronizacija računov med več napravami (sobe, naprave, scene)",
          "100 % zasebno: brez sledenja, brez zbiranja podatkov"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "na mesec",
        "badge": "Najbolj priljubljeno",
        "features": [
          "Vse v brezplačnem paketu, plus:",
          "2.000 NEXUS AI odgovorov na mesec namesto 30 na dan",
          "Prosite NEXUS AI, naj nastavi scene in odgovarja v navadnem jeziku",
          "En račun, veljaven na vsaki NEXUS napravi",
          "Brezplačna preizkusna različica — 3 dni mesečno, 7 dni letno; preklic ob koncu obdobja"
        ],
        "cta": {
          "label": "Začnite brezplačno preizkusno različico",
          "monthlyLabel": "Začnite 3-dnevno brezplačno preizkusno različico",
          "yearlyLabel": "Začnite 7-dnevno brezplačno preizkusno različico",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Družina",
        "price": "Brezplačno",
        "period": "za celotno družino",
        "badge": "Celoten dom",
        "features": [
          "Člani gospodinjstva z dostopom na podlagi vlog — brez omejitve števila članov",
          "Vloge lastnika, člana in gosta",
          "Nadzor, povabila in dovoljenja za nastavitve po posameznem članu",
          "Sinhronizacija prizorov in avtomatizacij med vašimi lastnimi prijavljenimi napravami",
          "Aktivno v celotnem ekosistemu (namizje in mobilno)",
          "Popolnoma brezplačno z vašim domom"
        ],
        "cta": {
          "label": "Začnite z Družino",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Kadarkoli prekličete v razdelku »Plačevanje« v aplikaciji ali prek svojega računa na tej strani. Prekinitev začne veljati ob koncu trenutnega obdobja."
  },
  "downloads": {
    "heading": "Nativno na vsakem namizju. Doma na vašem telefonu.",
    "lead": "Vse je brezplačno. Izberite različico za svojo napravo.",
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
        "Debian in Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · podpisana APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Različica",
    "sizeLabel": "Velikost",
    "webCard": {
      "title": "En račun, v celotnem ekosistemu",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Prenesite NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows in Mac lahko opozorita na „neznanega razvijalca“, ker še nimamo plačljivega potrdila za podpisovanje. Prenašajte samo s te strani."
  },
  "faq": {
    "heading": "Pomembna vprašanja, odgovori.",
    "items": [
      [
        "Ali dom deluje brez interneta?",
        "Da. Luči, prizori in načrtovana opravila še naprej delujejo v domačem omrežju. Internet potrebujeta le sinhronizacija računa in umetna inteligenca."
      ],
      [
        "Ali moram NEXUS namestiti ali deluje v brskalniku?",
        "Treba je namestiti: program za Windows, macOS in Linux ali aplikacijo za Android. Različice za brskalnik ni."
      ],
      [
        "Kaj dodaja načrt NEXUS+?",
        "Osnovno upravljanje pametnega doma—neomejeno naprav, sob, avtomatizacij brez povezave in lokalnih nadzornih plošč—je brezplačno. NEXUS+ vključuje vse v brezplačni različici, NEXUS AI za prizore in vprašanja v naravnem jeziku, 2.000 odgovorov na mesec, napredne povezave za dodajanje naprav Home Assistant in en račun na vsaki napravi, z 3-dnevno mesečno ali 7-dnevno letno preizkusno različico. Ukazi za naprave se še vedno izvajajo lokalno. Družinske vloge so vključene z vašim domom brez dodatnih stroškov."
      ],
      [
        "Kateremu računu pripada moja naročnina NEXUS+?",
        "E-poštni naslov, uporabljen ob odjavi. Prijavite se na tej strani ali v aplikaciji, preden plačate: odjava se nato odpre z izpolnjenim e-poštnim naslovom vašega računa, naročnina pa se prikaže na vsaki napravi, na katero se prijavite. NEXUS+ ni mogoče kupiti brez računa. Če plačate z drugim e-poštnim naslovom, se naročnina shrani pod tem e-poštnim naslovom in se ne bo prikazala na vašem računu, dokler se z njim ne prijavite."
      ],
      [
        "Katere naprave in ekosistemi so podprti?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue in Home Assistant; na računalniku tudi TP-Link Kasa, Yeelight, WiZ in Wake-on-LAN. Naprave Matter in Zigbee se povežejo prek Home Assistanta. Niso preizkušeni vsi modeli."
      ],
      [
        "Kako so vključene varnostne kamere in senzorji?",
        "Podprti senzorji gibanja in vrat lahko pošiljajo obvestila. Prenosa s kamer v živo še ni."
      ],
      [
        "Ali lahko kadar koli prekličem NEXUS+",
        "Da, popolnoma brez težav in brez kakršnih koli obveznosti. Preklic lahko izvedete z enim klikom kadarkoli: v nastavitvah Račun in obračun v aplikaciji, preko naše spletne strani ali neposredno preko povezave za naročilo v prejemku obračuna po e-pošti. Vaše premium koristi ostanejo aktivne do konca vašega obračunskega obdobja brez prihodnjih stroškov."
      ],
      [
        "Ali lahko nadzorujem svoj dom, ko sem odsoten?",
        "Ne neposredno: NEXUS deluje v domačem omrežju. Za dostop od zunaj potrebujete VPN. Naprav nikoli ne izpostavljajte neposredno internetu."
      ],
      [
        "Ali obstaja različica za iPhone?",
        "V App Store ni aplikacije. Samostojna namestitev na iPhone zahteva Mac in tehnično znanje ter še ni preizkušena."
      ],
      [
        "Ali potrebujem račun? Kaj se zgodi, če strežnik ne deluje?",
        "Da, brezplačen e-poštni račun. Če naš strežnik ne deluje, naprave doma delujejo naprej; ustavijo se le sinhronizacija, Družina in umetna inteligenca."
      ],
      [
        "Ali lahko varnostno kopiram svoje nastavitve in jih prenesem na drugo napravo? Da. Nastavitve imajo razdelek za varnostno kopiranje, kjer lahko izvozite svoje nastavitve in avtomatizacije v datoteko JSON in jo uvozite na drugo napravo ali po ponovni namestitvi. Gesla, žetoni in lokalni ključi so odstranjeni s seznama povezanih naprav v datoteki, zato jih po obnovitvi znova vnesite. Datoteko varnostne kopije obdržite zasebno. Ali lahko izvozim svoje podatke o energiji?",
        "Da. V Nastavitvah shranite varnostno datoteko in jo naložite na drugi napravi. Gesel naprav ni v datoteki, zato jih vnesete znova."
      ],
      [
        "Zakaj me Windows opozori, ko zaženem namestitveni program?",
        "Plačljivega potrdila za podpisovanje še nimamo, zato lahko Windows pokaže „neznan izdajatelj“. Prenašajte samo s te strani."
      ]
    ]
  },
  "about": {
    "title": "O NEXUS",
    "lead": "Neodvisna, lokalno usmerjena platforma za pametni dom, zasnovana za hitrost, popolno zasebnost in pravo lastništvo strojne opreme. S tem, da neposredno komunicira z vašimi napravami preko lastnega domačega omrežja, NEXUS za vedno odpravi zaklepanje v oblak.",
    "manifesto": {
      "heading": "Zakaj smo ustvarili NEXUS",
      "text": "Številni pametni izdelki brez interneta ne delujejo, zahtevajo naročnino in pošiljajo podatke o domu na svoje strežnike. Za prižig luči internet ne bi smel biti potreben. NEXUS smo naredili, da nadzor in podatki ostanejo vam."
    },
    "pillars": [
      {
        "title": "Prednost lokalne hitrosti",
        "desc": "Ukazi gredo naravnost do naprave. Ne čakate na oddaljen strežnik."
      },
      {
        "title": "Nepopustljiva zasebnost",
        "desc": "Vaših navad ne prodajamo in ne uporabljamo za oglase. Ukazi ostanejo doma; račun hrani le, kar je potrebno za enake zaslone."
      },
      {
        "title": "Brez zaklepanja pri ponudniku",
        "desc": "Najprej odprti lokalni protokoli: Shelly, Philips Hue, ESPHome, Tasmota in WLED se neposredno povežejo z NEXUS-om, vse ostalo pa se poveže prek vaše lastne Home Assistant strežnika namesto oblačne storitve ponudnika."
      },
      {
        "title": "Odprto in pošteno",
        "desc": "Osnovno upravljanje pametnega doma je popolnoma brezplačno in neomejeno za vedno. NEXUS+ je NEXUS AI načrt in pomaga pokriti uporabo oblaka."
      }
    ],
    "architecture": {
      "heading": "Inženirsko zasnovano za zanesljivost",
      "lead": "NEXUS ohranja lahkotni namizni motor v vaši sistemski vrstici, tako da se urniki in pravila senzorjev še naprej izvajajo, medtem ko je vaš računalnik vklopljen, mobilna aplikacija pa se odpre neposredno v isto lokalno omrežje.",
      "items": [
        {
          "icon": "layers",
          "title": "Namizje",
          "desc": "Program za Windows, macOS in Linux teče v ozadju in opravlja načrtovana opravila. Različica za Mac ni podpisana in lahko pokaže opozorilo."
        },
        {
          "icon": "wifi",
          "title": "Telefon",
          "desc": "Aplikacija za Android prikazuje iste naprave v domu. V App Store ni aplikacije za iPhone."
        },
        {
          "icon": "lock",
          "title": "Račun",
          "desc": "Račun je potreben, da se sobe, naprave in scene ujemajo na vsakem zaslonu. Ukazi za naprave ne zapuščajo vašega domačega omrežja."
        }
      ]
    },
    "linksTitle": "Praktične povezave"
  },
  "footer": {
    "tagline": "Upravljajte dom z enega mesta. Ukazi gredo naravnost do naprav po domačem omrežju.",
    "product": "Izdelek",
    "productLinks": [
      [
        "Funkcije",
        "#features"
      ],
      [
        "Cenik",
        "#pricing"
      ],
      [
        "Prenos",
        "#downloads"
      ],
      [
        "Pogosto zastavljena vprašanja",
        "#faq"
      ],
      [
        "O nas",
        "/about"
      ]
    ],
    "account": "Stranke in podpora",
    "accountLinks": [
      [
        "Kontakt & Tehnična podpora",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Opombe ob izdaji & Skupnost",
        RELEASES_URL
      ],
      [
        "Prenesi aplikacije",
        "#downloads"
      ]
    ],
    "legal": "Pravno",
    "legalLinks": [
      [
        "Zasebnost",
        "/privacy"
      ],
      [
        "Pogoji",
        "/terms"
      ],
      [
        "Vračila",
        "/refund"
      ],
      [
        "Podpisovanje kode",
        "/code-signing"
      ],
      [
        "Prispevaj",
        "/contribute"
      ]
    ],
    "rights": "Vse pravice pridržane.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
