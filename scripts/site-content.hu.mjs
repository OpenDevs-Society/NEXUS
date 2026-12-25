import { RELEASES_URL } from "./site-constants.mjs";

export const hu = {
  "title": "NEXUS — Az okosotthonod, a saját hálózatodon kezelve",
  "ogImageAlt": "A NEXUS okosotthon-ökoszisztéma asztali gépen és mobilon",
  "description": "Irányítsa okoseszközeit egyetlen alkalmazásból. A parancsok az otthoni hálózaton egyenesen az eszközökhöz mennek. Ingyenes Windows, macOS, Linux és Android rendszerre.",
  "nav": [
    [
      "#features",
      "Funkciók"
    ],
    [
      "#how",
      "Hogyan működik"
    ],
    [
      "#integrations",
      "Integrációk"
    ],
    [
      "#pricing",
      "Árak"
    ],
    [
      "#downloads",
      "Letöltés"
    ],
    [
      "#faq",
      "GYIK"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Helyi hálózatra épülő okosotthon",
    "h1a": "Az otthonod.",
    "h1b": "Csendben a kezedben.",
    "lead": "Lámpák, klíma, függönyök és érzékelők egy alkalmazásban. A parancsok az otthoni hálózaton egyenesen az eszközökhöz mennek: gyorsan, internet nélkül.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Legújabb verzió",
    "shotAlt": "A NEXUS felülete és vezérlőközpontja",
    "trust": [
      "Ingyenes, korlátlan számú eszköz",
      "A vezérléshez nincs szükség felhőre",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Gyors, egyszerű és az Öné.",
    "lead": "Minden eszközállapot, teljesítménymérés és automatizált jelenet közvetlenül a helyi hálózatodon fut, külső felhőfüggőség nélkül.",
    "items": [
      [
        "zap",
        "Gyorsan reagáló automatizálások",
        "Az idő- és naplementealapú forgatókönyvek közvetlenül a helyi hardveren futnak le — asztali gépen megbízhatóan a háttérben folytatódnak."
      ],
      [
        "gauge",
        "Élő energiaadatok",
        "Valós idejű wattértékek és fogyasztás olvasható le közvetlenül a helyi hálózatodon lévő, támogatott okoskonnektorokból és kapcsolókból."
      ],
      [
        "wifi",
        "Helyi hálózati sebesség",
        "A parancs egyenesen az eszközhöz megy, nem az interneten át. Koppint, és megtörténik."
      ],
      [
        "lock",
        "Tervezetten magánszféra-barát",
        "A parancsok nem hagyják el az otthonát. A fiók egyformán tartja a képernyőit, más felhasználók pedig nem látnak bele."
      ],
      [
        "sparkles",
        "NEXUS AI intelligencia",
        "A helyi okosotthon-parancsok azonnaliak és örökre ingyenesek. A választható felhős AI-asszisztens okos javaslatokkal segít, valahányszor útmutatásra van szükséged."
      ],
      [
        "layers",
        "Sok márkával működik",
        "A támogatott márkák közvetlenül csatlakoznak. Ha Home Assistantot használ, azon keresztül más eszközöket is hozzáadhat."
      ]
    ]
  },
  "how": {
    "heading": "A letöltéstől a csatlakozásig percek alatt.",
    "steps": [
      [
        "1",
        "Telepítés és megnyitás",
        "Töltsd le a platformodnak megfelelő natív telepítőt (Windows, Linux vagy Android). Ezután jelentkezz be — a NEXUS használatához fiók szükséges, ez szinkronizálja a beállításaidat a képernyőid között is."
      ],
      [
        "2",
        "Eszközök hozzáadása",
        "Válaszd ki a márkát, szkenneld a helyi hálózatot, vagy add meg az IP-címet. A közvetlen csatlakozóval rendelkező márkák a saját protokolljukon beszélnek — ezen az úton nincs gyártói felhő."
      ],
      [
        "3",
        "Éld az otthonod",
        "Jelenetek, ütemezett automatizálások és valódi energiaadatok — egységes vezérlés asztali gépen és mobilon."
      ]
    ]
  },
  "integrations": {
    "heading": "Együttműködik azzal, ami már megvan.",
    "lead": "Először az ingyenes, helyi protokollok. Ami nem rendelkezik közvetlen csatlakozóval, az is működik a Home Assistant hídon keresztül.",
    "groups": [
      [
        "Számítógépen és telefonon",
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
        "Helyi hálózat, fiók és kulcs nélkül — asztali alkalmazás",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY mód)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Hiányzik valami? Kérj csatlakozót",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Ingyenesen használható. NEXUS+, ha többet szeretnél",
    "lead": "",
    "currencyNote": "Az árak USD-ben értendők",
    "plans": [
      {
        "name": "Ingyenes",
        "price": "$0",
        "period": "örökre",
        "features": [
          "Korlátlan számú eszköz és szoba minden támogatott helyi protokollon",
          "Otthon internet nélkül is működik",
          "Napi 30 NEXUS AI-parancs és eszközművelet",
          "Ütemezett helyi automatizálások és egyéni jelenetek",
          "Többeszközös fiókszinkron (szobák, eszközök, jelenetek)",
          "100%-ban privát: nincs követés, nincs adatgyűjtés"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "havonta",
        "badge": "Legnépszerűbb",
        "features": [
          "Minden, ami az Ingyenes csomagban, és még:",
          "Havi 2000 NEXUS AI-válasz a napi 30 helyett",
          "Kérd meg a NEXUS AI-t jelenetek beállítására, és válaszoljon közérthető nyelven",
          "Egy fiók, amely minden NEXUS-eszközön érvényes",
          "Ingyenes próba — havi előfizetésnél 3 nap, éves előfizetésnél 7 nap; az időszak végén lemondható"
        ],
        "cta": {
          "label": "Kezdd el az ingyenes próbát",
          "monthlyLabel": "3 napos ingyenes próba indítása",
          "yearlyLabel": "7 napos ingyenes próba indítása",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Család",
        "price": "Ingyenes",
        "period": "az egész családnak",
        "badge": "Az egész otthon",
        "features": [
          "Háztartástagok szerepköralapú hozzáféréssel — tagszámkorlát nélkül",
          "Tulajdonos, tag és vendég szerepkörök",
          "Tagonkénti vezérlési, meghívási és beállítási jogosultságok",
          "A jelenetek és automatizálások szinkronban maradnak a saját bejelentkezett eszközeiden",
          "Aktív az egész ökoszisztémában (asztali gép és mobil)",
          "Teljesen ingyenes az otthonoddal"
        ],
        "cta": {
          "label": "Kezdd a Családdal",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Bármikor lemondhatod az alkalmazás Számlázás részében vagy a fiókodból ezen az oldalon. A lemondás az aktuális időszak végén lép életbe."
  },
  "downloads": {
    "heading": "Natív minden asztali gépen. Otthon van a telefonodon is.",
    "lead": "Minden ingyenes. Válassza az eszközéhez illő változatot.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64 bites",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian és Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · aláírt APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Verzió",
    "sizeLabel": "Méret",
    "webCard": {
      "title": "Egy fiók, az egész ökoszisztémádban",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "NEXUS letöltése",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "A Windows és a Mac „ismeretlen fejlesztőre” figyelmeztethet, mert még nincs fizetős aláíró tanúsítványunk. Csak erről az oldalról töltse le."
  },
  "faq": {
    "heading": "A fontos kérdések, megválaszolva.",
    "items": [
      [
        "Működik az otthonom internet nélkül?",
        "Igen. A lámpák, jelenetek és ütemezett feladatok az otthoni hálózaton tovább működnek. Internet csak a fiók szinkronizálásához és az MI-hez kell."
      ],
      [
        "Telepítenem kell a NEXUS-t, vagy fut böngészőben is?",
        "Telepíteni kell: program Windowsra, macOS-re és Linuxra, vagy alkalmazás Androidra. Böngészős változat nincs."
      ],
      [
        "Mit ad hozzá a NEXUS+ csomag?",
        "Az alapvető okosotthon-vezérlés — korlátlan eszköz, szoba, offline automatizálás és helyi irányítópultok — ingyenes. A NEXUS+ tartalmaz mindent, ami az Ingyenesben van, továbbá a NEXUS AI-t jelenetekhez és közérthető nyelvű kérdésekhez, havi 2000 választ, speciális kapcsolatokat Home Assistant eszközök hozzáadásához, és egy fiókot minden eszközön, 3 napos havi vagy 7 napos éves próbával. Az eszközparancsok továbbra is helyben futnak. A háztartási szerepkörök az otthonoddal együtt, külön költség nélkül járnak."
      ],
      [
        "Melyik fiókhoz tartozik a NEXUS+ előfizetésem?",
        "Ahhoz az e-mail-címhez, amelyet a fizetésnél használtál. Fizetés előtt jelentkezz be ezen az oldalon vagy az alkalmazásban: a fizetési oldal ekkor a fiókod e-mail-címével kitöltve nyílik meg, és az előfizetés minden eszközön megjelenik, amelyre bejelentkezel. A NEXUS+ fiók nélkül nem vásárolható meg. Ha más e-mail-címmel fizetsz, az előfizetés az adott címhez kerül, és addig nem jelenik meg a fiókodban, amíg azzal be nem jelentkezel."
      ],
      [
        "Mely eszközök és ökoszisztémák támogatottak?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue és Home Assistant; számítógépen TP-Link Kasa, Yeelight, WiZ és Wake-on-LAN is. A Matter és Zigbee eszközök Home Assistanton keresztül csatlakoznak. Nem minden modellt próbáltunk ki."
      ],
      [
        "Hogyan integrálódnak a biztonsági kamerák és érzékelők?",
        "A támogatott mozgás- és ajtóérzékelők értesítést küldhetnek. Élő kamerakép még nincs."
      ],
      [
        "Bármikor lemondhatom a NEXUS+-t?",
        "Igen, teljesen gondtalanul, kötelezettségek nélkül. Egyetlen kattintással bármikor lemondhatod: az alkalmazás Fiók és számlázás beállításaiból, a weboldalunkon keresztül, vagy közvetlenül a számlázási e-mail-visszaigazolásban található rendelési hivatkozásról. A prémium előnyök a számlázási ciklus végéig aktívak maradnak, további terhelés nélkül."
      ],
      [
        "Tudom vezérelni az otthonomat, ha távol vagyok?",
        "Közvetlenül nem: a NEXUS az otthoni hálózaton működik. Kívülről VPN szükséges. Soha ne tegye eszközeit közvetlenül elérhetővé az internetről."
      ],
      [
        "Van iPhone-os verzió?",
        "Az App Store-ban nincs alkalmazás. A saját iPhone-ra telepítéshez Mac és szakértelem kell, és ezt még nem próbáltuk ki."
      ],
      [
        "Szükségem van fiókra? Mi történik, ha a szerver nem elérhető?",
        "Igen, ingyenes e-mail fiók kell. Ha a szerverünk leáll, az eszközök otthon tovább működnek; csak a szinkronizálás, a Család és az MI szünetel."
      ],
      [
        "Menthetem a beállításaimat, és átvihetem őket másik eszközre?",
        "Igen. Mentsen biztonsági fájlt a Beállításokban, és töltse be a másik eszközön. Az eszközjelszavak nincsenek a fájlban, ezért újra be kell írni őket."
      ],
      [
        "Miért figyelmeztet a Windows a telepítő futtatásakor?",
        "Még nincs fizetős aláíró tanúsítványunk, ezért a Windows „ismeretlen közzétevőt” jelezhet. Csak erről az oldalról töltse le."
      ]
    ]
  },
  "about": {
    "title": "A NEXUS-ról",
    "lead": "Független, helyi hálózatra épülő okosotthon-platform, amelyet a sebességre, a teljes magánszférára és a valódi hardvertulajdonlásra terveztünk. Azzal, hogy a saját otthoni hálózatodon közvetlenül beszél az eszközeiddel, a NEXUS örökre megszünteti a felhőhöz kötöttséget.",
    "manifesto": {
      "heading": "Miért építettük a NEXUS-t",
      "text": "Sok okosotthon-termék internet nélkül leáll, előfizetést kér, és otthona adatait saját szervereire küldi. Egy lámpa felkapcsolásához ne kelljen internet. Azért készítettük a NEXUS-t, hogy az irányítás és az adatok Önnél maradjanak."
    },
    "pillars": [
      {
        "title": "Helyi hálózati sebesség",
        "desc": "A parancsok egyenesen az eszközhöz mennek. Nem kell távoli szerverre várni."
      },
      {
        "title": "Megalkuvás nélküli magánszféra",
        "desc": "Szokásait nem adjuk el, és nem használjuk hirdetéshez. A parancsok otthon maradnak; a fiók csak a képernyők egyezéséhez szükséges adatokat tárolja."
      },
      {
        "title": "Nincs gyártóhoz kötöttség",
        "desc": "Először a nyílt helyi protokollok: a Shelly, a Philips Hue, az ESPHome, a Tasmota és a WLED közvetlenül válaszol a NEXUS-nak, minden más pedig a saját Home Assistant szervereden keresztül csatlakozik gyártói felhő helyett."
      },
      {
        "title": "Nyílt és őszinte",
        "desc": "Az alapvető okosotthon-kezelés örökre teljesen ingyenes és korlátlan. A NEXUS+ a NEXUS AI csomagja, és segít fedezni ezt a felhőhasználatot."
      }
    ],
    "architecture": {
      "heading": "A megbízhatóságra tervezve",
      "lead": "A NEXUS egy könnyű asztali motort tart a tálcádon, hogy az ütemezések és az érzékelőszabályok kiértékelése addig folytatódjon, amíg a számítógéped be van kapcsolva, a mobilalkalmazás pedig közvetlenül ugyanarra a helyi hálózatra nyílik.",
      "items": [
        {
          "icon": "layers",
          "title": "Asztali gép",
          "desc": "A Windows, macOS és Linux program a háttérben fut, és elvégzi az ütemezett feladatokat. A Mac változat nincs aláírva, ezért figyelmeztethet."
        },
        {
          "icon": "wifi",
          "title": "Telefon",
          "desc": "Az Android alkalmazás ugyanazokat az eszközöket mutatja otthonában. iPhone alkalmazás nincs az App Store-ban."
        },
        {
          "icon": "lock",
          "title": "Fiók",
          "desc": "Fiók szükséges ahhoz, hogy a szobák, eszközök és jelenetek minden képernyőn egyezzenek. Az eszközparancsok nem hagyják el az otthoni hálózatodat."
        }
      ]
    },
    "linksTitle": "Hasznos hivatkozások"
  },
  "footer": {
    "tagline": "Kezelje otthonát egy helyről. A parancsok az otthoni hálózaton egyenesen az eszközökhöz mennek.",
    "product": "Termék",
    "productLinks": [
      [
        "Funkciók",
        "#features"
      ],
      [
        "Árak",
        "#pricing"
      ],
      [
        "Letöltés",
        "#downloads"
      ],
      [
        "GYIK",
        "#faq"
      ],
      [
        "Rólunk",
        "/about"
      ]
    ],
    "account": "Ügyfelek és támogatás",
    "accountLinks": [
      [
        "Kapcsolat és technikai támogatás",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Kiadási jegyzetek és közösség",
        RELEASES_URL
      ],
      [
        "Alkalmazások letöltése",
        "#downloads"
      ]
    ],
    "legal": "Jogi információk",
    "legalLinks": [
      [
        "Adatvédelem",
        "/privacy"
      ],
      [
        "Feltételek",
        "/terms"
      ],
      [
        "Visszatérítések",
        "/refund"
      ],
      [
        "Kódaláírás",
        "/code-signing"
      ],
      [
        "Közreműködés",
        "/contribute"
      ]
    ],
    "rights": "Minden jog fenntartva.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
