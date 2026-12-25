import { RELEASES_URL } from "./site-constants.mjs";

export const fi = {
  "title": "NEXUS — Älykoti, jota hallitset omassa verkossasi",
  "ogImageAlt": "NEXUS-älykotiekosysteemi työpöydällä ja mobiilissa",
  "description": "Ohjaa älylaitteita yhdellä sovelluksella. Komennot menevät suoraan laitteille kotiverkossa. Ilmainen Windowsille, macOS:lle, Linuxille ja Androidille.",
  "nav": [
    [
      "#features",
      "Ominaisuudet"
    ],
    [
      "#how",
      "Kuinka se toimii"
    ],
    [
      "#integrations",
      "Integraatiot"
    ],
    [
      "#pricing",
      "Hinnoittelu"
    ],
    [
      "#downloads",
      "Lataa"
    ],
    [
      "#faq",
      "UKK"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Paikallinen älykoti",
    "h1a": "Kotisi.",
    "h1b": "Hiljaisesti hallinnassasi.",
    "lead": "Valot, ilmastointi, verhot ja anturit yhdessä sovelluksessa. Komennot menevät suoraan laitteille kotiverkossa: nopeasti ja ilman internetiä.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Uusin versio",
    "shotAlt": "NEXUS-käyttöliittymä ja ohjauskeskus",
    "trust": [
      "Ilmaiset, rajattomat laitteet",
      "Hallintaan ei tarvita pilveä",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Nopea, yksinkertainen ja sinun.",
    "lead": "Jokainen laitteen tila, tehomittaus ja automatisoitu kohtaus toimii suoraan paikallisessa verkossasi ilman ulkoisia pilvipalveluita.",
    "items": [
      [
        "zap",
        "Reagoivat automaatiot",
        "Aika- ja auringonlaskun laukaisemat skenaariot suoritetaan suoraan paikallisella laitteistollasi — ne jatkuvat luotettavasti taustalla työpöydällä."
      ],
      [
        "gauge",
        "Reaaliaikaiset energiankulutuksen lukemat",
        "Lue reaaliaikainen teho ja energiankulutus suoraan tuetuista älypistorasioista ja -kytkimistä paikallisessa verkossasi."
      ],
      [
        "wifi",
        "Paikallisverkon nopeus",
        "Komento menee suoraan laitteelle, ei internetin kautta. Napauta, niin se tapahtuu."
      ],
      [
        "lock",
        "Tietosuoja suunnittelussa",
        "Komennot eivät lähde kotoasi. Tili pitää näytöt samanlaisina, eivätkä muut käyttäjät näe sen sisältöä."
      ],
      [
        "sparkles",
        "NEXUS AI -äly",
        "Paikalliset älykodin komennot ovat välittömiä ja ilmaisia ikuisesti. Valinnainen pilvi-AI-avustaja tarjoaa älykkäitä ehdotuksia aina kun tarvitset ohjausta."
      ],
      [
        "layers",
        "Toimii monen merkin kanssa",
        "Tuetut merkit yhdistyvät suoraan. Jos käytät Home Assistantia, voit lisätä sen kautta muita laitteita."
      ]
    ]
  },
  "how": {
    "heading": "Latauksesta yhteyteen minuuteissa.",
    "steps": [
      [
        "1",
        "Asenna ja avaa",
        "Lataa oma asennusohjelma alustallesi (Windows, Linux tai Android). Kirjaudu sitten sisään — tili tarvitaan NEXUSin käyttöön, ja se myös synkronoi asetukset laitteidesi välillä."
      ],
      [
        "2",
        "Lisää laitteesi",
        "Valitse merkki, skannaa paikallinen verkko tai syötä IP-osoite. Merkit, joilla on suora liitin, käyttävät omaa protokollaa — polussa ei ole valmistajan pilveä."
      ],
      [
        "3",
        "Elä kotiasi",
        "Skenejä, aikataulutettuja automaatioita ja todellisia energiankulutuksia — yhtenäinen hallinta tietokoneella ja mobiilissa."
      ]
    ]
  },
  "integrations": {
    "heading": "Toimii jo omistamiesi laitteiden kanssa.",
    "lead": "Ilmaiset, paikalliset protokollat ensin. Kaikki, joilla ei ole suoraa liitintä, toimivat silti Home Assistant -sillan kautta.",
    "groups": [
      [
        "Tietokoneella ja puhelimella",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Philips Hue -silta",
          "Home Assistant"
        ]
      ],
      [
        "Paikallisverkko, ei tiliä tai avainta — työpöytäsovellus",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY-tila)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Jokin puuttuu? Pyydä liitin",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Ilmainen käyttää. NEXUS+, kun haluat enemmän",
    "lead": "",
    "currencyNote": "Hinnat USD",
    "plans": [
      {
        "name": "Ilmainen",
        "price": "$0",
        "period": "forever",
        "features": [
          "Rajoittamattomasti laitteita ja huoneita kaikilla tuetuilla paikallisilla protokollilla",
          "Toimii kotona ilman internetiäkin",
          "30 NEXUS AI -komentoa ja laite-toimintoa päivässä",
          "Aikataulutetut paikalliset automaatiot ja mukautetut kohtaukset",
          "Usean laitteen tilien synkronointi (huoneet, laitteet, kohtaukset)",
          "100 % yksityinen: ei seurantaa, ei tietojen keruuta"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "kuukaudessa",
        "badge": "Suosituin",
        "features": [
          "Kaikki ilmaisessa tasossa, plus:",
          "2 000 NEXUS AI -vastausta kuukaudessa päivittäisen 30 sijaan",
          "Pyydä NEXUS AI:ta asettamaan kohtauksia ja vastaamaan selkokielellä",
          "Yksi tili, voimassa kaikissa NEXUS-laitteissa",
          "Ilmainen kokeilu — 3 päivää kuukausitilauksessa, 7 päivää vuositilauksessa; peruuta kauden lopussa"
        ],
        "cta": {
          "label": "Aloita ilmainen kokeilu",
          "monthlyLabel": "Aloita 3 päivän ilmainen kokeilu",
          "yearlyLabel": "Aloita 7 päivän ilmainen kokeilu",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Perhe",
        "price": "Ilmainen",
        "period": "koko perheelle",
        "badge": "Koko koti",
        "features": [
          "Kotitalouden jäsenet roolipohjaisilla käyttöoikeuksilla — ei jäsentarrajua",
          "Omistaja-, jäsen- ja vierasroolit",
          "Jäsennäkohtainen hallinta, kutsu- ja asetusoikeudet",
          "Kaukokytkennät ja automaatiot synkronoituvat omilla kirjautuneilla laitteillasi",
          "Aktiivinen koko ekosysteemissä (työpöytä ja mobiili)",
          "Täysin ilmainen kodillesi"
        ],
        "cta": {
          "label": "Aloita Perheestä",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Peruuta milloin tahansa sovelluksen Laskutus-osiossa tai tilisi kautta tällä sivustolla. Peruuttaminen astuu voimaan nykyisen jakson lopussa."
  },
  "downloads": {
    "heading": "Natiivisti kaikilla työpöydillä. Kotoa puhelimellasi.",
    "lead": "Kaikki on ilmaista. Valitse laitteellesi sopiva versio.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64-bittinen",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian ja Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · allekirjoitettu APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versio",
    "sizeLabel": "Koko",
    "webCard": {
      "title": "Yksi tili, koko ekosysteemisi kattava",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Lataa NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows ja Mac voivat varoittaa ”tuntemattomasta kehittäjästä”, koska meillä ei vielä ole maksullista allekirjoitusvarmennetta. Lataa vain tältä sivustolta."
  },
  "faq": {
    "heading": "Tärkeät kysymykset, vastattu.",
    "items": [
      [
        "Toimiiko kotini ilman internetiä?",
        "Kyllä. Valot, tilanteet ja ajastetut tehtävät toimivat edelleen kotiverkossa. Internetiä tarvitsevat vain tilin synkronointi ja tekoäly."
      ],
      [
        "Pitääkö minun asentaa NEXUS vai toimiiko se selaimessa?",
        "Se asennetaan: ohjelma Windowsille, macOS:lle ja Linuxille tai sovellus Androidille. Selainversiota ei ole."
      ],
      [
        "Mitä NEXUS+ -suunnitelma lisää?",
        "Perus älykodin ohjaus—rajoittamattomat laitteet, huoneet, offline-automatiikat ja paikalliset kojelaudat—on ilmainen. NEXUS+ sisältää kaiken, mitä Free-versio sisältää, NEXUS AI:n kohtauksia ja kysymyksiä varten selkokielellä, 2 000 vastausta kuukaudessa, edistyneet yhteydet Home Assistant -laitteiden lisäämiseen ja yhden tilin jokaisessa laitteessa, 3 päivän kuukausi- tai 7 päivän vuosikokeilulla. Laitteiden komennot toimivat edelleen paikallisesti. Kotitalouden roolit sisältyvät kotiisi ilman lisäkustannuksia."
      ],
      [
        "Mihin tiliin NEXUS+-tilaukseni kuuluu?",
        "Sähköpostiosoite, jota käytettiin kassalla. Kirjaudu sisään tällä sivustolla tai sovelluksessa ennen maksamista: kassa avautuu silloin täytetyllä tilisi sähköpostiosoitteella ja tilaus näkyy jokaisella laitteella, jolle kirjaudut sisään. NEXUS+:ia ei voi ostaa ilman tiliä. Jos maksat eri sähköpostilla, tilaus tallennetaan kyseisen sähköpostin alle, eikä se näy tililläsi ennen kuin kirjaudut siihen sähköpostiin."
      ],
      [
        "Mitkä laitteet ja ekosysteemit ovat tuettuja?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue ja Home Assistant; tietokoneella myös TP-Link Kasa, Yeelight, WiZ ja Wake-on-LAN. Matter- ja Zigbee-laitteet yhdistyvät Home Assistantin kautta. Kaikkia malleja ei ole kokeiltu."
      ],
      [
        "Miten turvakamerat ja anturit integroidaan?",
        "Tuetut liike- ja oviaisturit voivat lähettää ilmoituksia. Kameroiden suoraa kuvaa ei vielä ole."
      ],
      [
        "Voinko peruuttaa NEXUS+-palvelun milloin tahansa?",
        "Kyllä, täysin vaivaton eikä sitoumuksia. Voit peruuttaa yhdellä napsautuksella milloin tahansa: sovelluksen Tilin ja maksujen asetuksista, verkkosivustomme kautta tai suoraan tilauslinkistä maksukuittisi sähköpostissa. Premium-edut pysyvät voimassa laskutusjakson loppuun asti ilman tulevia maksuja. Voinko hallita kotiani ollessani poissa?"
      ],
      [
        "Voinko hallita kotiani, kun olen poissa?",
        "Ei suoraan: NEXUS toimii kotiverkossa. Ulkoa yhdistämiseen tarvitaan VPN. Älä koskaan avaa laitteita suoraan internetiin."
      ],
      [
        "Onko olemassa iPhone-versiota?",
        "App Storessa ei ole sovellusta. Itse asentaminen iPhoneen vaatii Macin ja teknistä osaamista, eikä sitä ole vielä kokeiltu."
      ],
      [
        "Tarvitsenko tilin? Mitä tapahtuu, jos palvelin on poissa käytöstä?",
        "Kyllä, ilmainen sähköpostitili. Jos palvelimemme on alhaalla, laitteet toimivat kotona; vain synkronointi, Perhe ja tekoäly keskeytyvät."
      ],
      [
        "Voinko varmuuskopioida asetukseni ja siirtää ne toiseen laitteeseen?",
        "Kyllä. Tallenna varmuuskopio Asetuksissa ja lataa se toiseen laitteeseen. Laitteiden salasanat eivät ole tiedostossa, joten annat ne uudelleen."
      ],
      [
        "Miksi Windows varoittaa minua, kun suoritan asennusohjelman?",
        "Meillä ei vielä ole maksullista allekirjoitusvarmennetta, joten Windows voi näyttää ”tuntematon julkaisija”. Lataa vain tältä sivustolta."
      ]
    ]
  },
  "about": {
    "title": "Tietoja NEXUSista",
    "lead": "Itsenäinen, paikalliseen käyttöön ensisijaisesti suunniteltu älykoti-alusta, joka on suunniteltu nopeuteen, täydelliseen yksityisyyteen ja todelliseen laitteiston omistukseen. Keskustelemalla suoraan laitteidesi kanssa oman kotiverkkosi kautta, NEXUS poistaa pilvirajoitukset lopullisesti. Miksi rakensimme NEXUSin",
    "manifesto": {
      "heading": "Miksi rakensimme NEXUSin",
      "text": "Monet älykodin tuotteet lakkaavat toimimasta ilman internetiä, vaativat tilauksen ja lähettävät tietoja kodistasi omille palvelimilleen. Valon sytyttämiseen ei pitäisi tarvita internetiä. Teimme NEXUSin, jotta ohjaus ja tiedot pysyvät sinulla."
    },
    "pillars": [
      {
        "title": "Paikallinen-Ensin Nopeus",
        "desc": "Komennot menevät suoraan laitteelle. Et odota kaukaista palvelinta."
      },
      {
        "title": "Kompromissiton yksityisyys",
        "desc": "Tapojasi ei myydä eikä käytetä mainontaan. Komennot pysyvät kotona; tili säilyttää vain sen, mitä näyttöjen yhtenäisyys vaatii."
      },
      {
        "title": "Ei toimittajapotkupulmia",
        "desc": "Avoimet paikalliset protokollat ensin: Shelly, Philips Hue, ESPHome, Tasmota ja WLED vastaavat suoraan NEXUSille, ja kaikki muu liittyy oman Home Assistant -palvelimesi kautta sen sijaan, että käyttäisit toimittajan pilveä."
      },
      {
        "title": "Avoin ja rehellinen",
        "desc": "Ydinsmart-kodin hallinta on täysin ilmaista ja rajatonta ikuisesti. NEXUS+ on NEXUS AI -suunnitelma ja auttaa kattamaan tuon pilvikäytön."
      }
    ],
    "architecture": {
      "heading": "Suunniteltu luotettavuutta varten",
      "lead": "NEXUS pitää kevyen työpöytämoottorin järjestelmäkuvakkeen joukossa, jotta aikataulut ja anturisäännöt arvioituvat, kun tietokoneesi on päällä, ja mobiilisovellus avautuu suoraan samalle paikallisverkolle.",
      "items": [
        {
          "icon": "layers",
          "title": "Työpöytä",
          "desc": "Windows-, macOS- ja Linux-ohjelma pysyy taustalla ja hoitaa ajastetut tehtävät. Mac-versiota ei ole allekirjoitettu, joten se voi näyttää varoituksen."
        },
        {
          "icon": "wifi",
          "title": "Puhelin",
          "desc": "Android-sovellus näyttää samat kodin laitteet. App Storessa ei ole iPhone-sovellusta."
        },
        {
          "icon": "lock",
          "title": "Tili",
          "desc": "Tili vaaditaan, jotta huoneet, laitteet ja kohtaukset ovat samoja kaikilla näytöillä. Laitteen komennot eivät poistu kotiverkostasi."
        }
      ]
    },
    "linksTitle": "Käytännön linkkejä"
  },
  "footer": {
    "tagline": "Hallitse kotia yhdestä paikasta. Komennot menevät suoraan laitteille kotiverkossa.",
    "product": "Tuote",
    "productLinks": [
      [
        "Ominaisuudet",
        "#features"
      ],
      [
        "Hinnoittelu",
        "#pricing"
      ],
      [
        "Lataa",
        "#downloads"
      ],
      [
        "UKK",
        "#faq"
      ],
      [
        "Tietoa",
        "/about"
      ]
    ],
    "account": "Asiakas & Tuki",
    "accountLinks": [
      [
        "Yhteystiedot & Tekninen tuki",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Julkaisumuistiot & Yhteisö",
        RELEASES_URL
      ],
      [
        "Lataa sovelluksia",
        "#downloads"
      ]
    ],
    "legal": "Oikeudelliset tiedot",
    "legalLinks": [
      [
        "Tietosuoja",
        "/privacy"
      ],
      [
        "Ehdot",
        "/terms"
      ],
      [
        "Hyvitykset",
        "/refund"
      ],
      [
        "Koodin allekirjoitus",
        "/code-signing"
      ],
      [
        "Osallistu",
        "/contribute"
      ]
    ],
    "rights": "Kaikki oikeudet pidätetään.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
