import { RELEASES_URL } from "./site-constants.mjs";

export const eu = {
  "title": "NEXUS — Zure etxe adimenduna, zure sarean kudeatua",
  "ogImageAlt": "NEXUS etxe adimenaren ekosistema mahaigainean eta mugikorrean",
  "description": "Kontrolatu gailu adimendunak aplikazio bakarretik. Aginduak zuzenean iristen dira etxeko sarearen bidez. Doan Windows, macOS, Linux eta Android sistemetan.",
  "nav": [
    [
      "#features",
      "Ezaugarriak"
    ],
    [
      "#how",
      "Nola funtzionatzen du"
    ],
    [
      "#integrations",
      "Integrazioak"
    ],
    [
      "#pricing",
      "Prezioak"
    ],
    [
      "#downloads",
      "Deskargatu"
    ],
    [
      "#faq",
      "Ohiko galderak"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Tokiko-lehenengo etxe adimenduna",
    "h1a": "Zure etxea.",
    "h1b": "Isilean zure kontrolpean.",
    "lead": "Argiak, klima, errezelak eta sentsoreak aplikazio bakarrean. Aginduak zuzenean gailuetara doaz etxeko sarearen bidez: azkar eta internetik gabe.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Azken bertsioa",
    "shotAlt": "NEXUS interfazea eta kontrol-zentroa",
    "trust": [
      "Doakoa, gailu mugagabeak",
      "Kontrolerako ez da hodeirik behar",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Azkarra, erraza eta zurea.",
    "lead": "Gailu bakoitzaren egoera, energia-neurketa eta eszena automatizatu bakoitza zuzenean zure tokiko sarean exekutatzen da, kanpoko hodei-mendekotasunik gabe.",
    "items": [
      [
        "zap",
        "Automatizazio azkarrak",
        "Ordu- eta ilunabar-eszenatokiak zuzenean zure tokiko hardwarean exekutatzen dira — mahaigainean atzeko planoan fidagarritasunez jarraitzen dute."
      ],
      [
        "gauge",
        "Energia-irakurketak zuzenean",
        "Irakurri denbora errealeko watioak eta energia-kontsumoa zuzenean zure tokiko sareko entxufe eta etengailu adimendun bateragarrietatik."
      ],
      [
        "wifi",
        "Tokiko sarearen abiadura",
        "Agindua zuzenean gailura doa, internetetik pasatu gabe. Ukitu eta egin da."
      ],
      [
        "lock",
        "Pribatutasuna diseinutik",
        "Aginduak ez dira etxetik ateratzen. Kontuak pantailak berdin mantentzen ditu, eta beste erabiltzaileek ezin dute edukia ikusi."
      ],
      [
        "sparkles",
        "NEXUS AI adimena",
        "Etxe adimenaren tokiko komandoak berehalakoak dira eta betiko doakoak. Hodeiko AI laguntzaile aukerazkoak iradokizun adimentsuak ematen ditu gidaritza behar duzunean."
      ],
      [
        "layers",
        "Marka askorekin dabil",
        "Onartutako markak zuzenean konektatzen dira. Home Assistant erabiltzen baduzu, haren bidez beste gailu batzuk gehi ditzakezu."
      ]
    ]
  },
  "how": {
    "heading": "Deskargatik konektatzera minutuetan.",
    "steps": [
      [
        "1",
        "Instalatu eta ireki",
        "Deskargatu zure plataformarako instalatzaile natiboa (Windows, Linux edo Android). Gero hasi saioa — NEXUS erabiltzeko kontu bat behar da, eta konfigurazioa zure pantailen artean sinkronizatzen ere du."
      ],
      [
        "2",
        "Gehitu zure gailuak",
        "Aukeratu zure marka, eskaneatu tokiko sarea edo sartu IP bat. Konektore zuzena duten markek beren protokoloa erabiltzen dute — bide horretan ez dago fabrikatzailearen hodeirik."
      ],
      [
        "3",
        "Bizi zure etxea",
        "Eszenak, programatutako automatizazioak eta benetako energia-irakurketak — kontrol bateratua mahaigainean eta mugikorrean."
      ]
    ]
  },
  "integrations": {
    "heading": "Dagoeneko duzunarekin funtzionatzen du.",
    "lead": "Doako tokiko protokoloak lehenik. Konektore zuzenik ez duen guztiak Home Assistant zubiaren bidez funtzionatzen du oraindik.",
    "groups": [
      [
        "Ordenagailuan eta mugikorrean",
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
        "Tokiko sarea, konturik edo gakorik gabe — mahaigaineko aplikazioa",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY modua)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Zerbait falta da? Eskatu konektore bat",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Erabiltzeko doakoa. NEXUS+ gehiago nahi duzunean",
    "lead": "",
    "currencyNote": "Prezioak USDtan",
    "plans": [
      {
        "name": "Doakoa",
        "price": "$0",
        "period": "betiko",
        "features": [
          "Gailu eta gela mugagabeak onartutako tokiko protokolo guztietan",
          "Etxean internetik gabe ere badabil",
          "Egunean 30 NEXUS AI komando eta gailu-ekintza",
          "Programatutako tokiko automatizazioak eta eszena pertsonalizatuak",
          "Gailu anitzeko kontu-sinkronizazioa (gelak, gailuak, eszenak)",
          "% 100 pribatua: jarraipenik eta datu-bilketarik ez"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "hilean",
        "badge": "Ospetsuena",
        "features": [
          "Free mailako guztia, eta gainera:",
          "Hilean 2.000 NEXUS AI erantzun, egunean 30en ordez",
          "Eskatu NEXUS AIri eszenak ezartzeko eta hizkuntza arruntean erantzuteko",
          "Kontu bakarra, NEXUS gailu guztietan baliozkoa",
          "Doako proba — 3 egun hilabetekoan, 7 egun urtekoan; bertan behera utzi aldiaren amaieran"
        ],
        "cta": {
          "label": "Hasi doako proba",
          "monthlyLabel": "Hasi 3 eguneko doako proba",
          "yearlyLabel": "Hasi 7 eguneko doako proba",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Familia",
        "price": "Doakoa",
        "period": "familia osoarentzat",
        "badge": "Etxe osoa",
        "features": [
          "Etxeko kideak rol bidezko sarbidearekin — kide-mugarik gabe",
          "Jabe, kide eta gonbidatu rolak",
          "Kide bakoitzaren kontrol, gonbidapen eta ezarpen baimenak",
          "Eszenak eta automatizazioak zure saioa hasita duten gailuen artean sinkronizatzen dira",
          "Ekosistema osoan aktiboa (mahaigaina eta mugikorra)",
          "Guztiz doakoa zure etxearekin batera"
        ],
        "cta": {
          "label": "Hasi Familyrekin",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Utzi edozein unetan aplikazioko Fakturaziotik edo gune honetako zure kontutik. Bertan behera uztea uneko aldiaren amaieran gauzatzen da."
  },
  "downloads": {
    "heading": "Natiboa mahaigain guztietan. Etxean zure telefonoan.",
    "lead": "Dena doakoa da. Aukeratu zure gailurako bertsioa.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64 biteko",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian eta Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · APK sinatua",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Bertsioa",
    "sizeLabel": "Tamaina",
    "webCard": {
      "title": "Kontu bakarra, zure ekosistema osoan",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Deskargatu NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows eta Mac-ek „garatzaile ezezaguna“ dela ohartaraz dezakete, oraindik ez baitugu ordainpeko sinadura-ziurtagiririk. Deskargatu gune honetatik bakarrik."
  },
  "faq": {
    "heading": "Galdera garrantzitsuak, erantzunda.",
    "items": [
      [
        "Nire etxea internetik gabe dabil?",
        "Bai. Argiak, eszenak eta programatutako lanak etxeko sarean dabiltza oraindik. Kontuaren sinkronizazioak eta AAk bakarrik behar dute internet."
      ],
      [
        "NEXUS instalatu behar al dut, ala nabigatzailean exekutatzen da?",
        "Instalatu egin behar da: programa bat Windows, macOS eta Linuxerako, edo aplikazio bat Androiderako. Ez dago nabigatzaileko bertsiorik."
      ],
      [
        "Zer gehitzen du NEXUS+ planak?",
        "Etxe adimenaren oinarrizko kontrola —gailu eta gela mugagabeak, lineaz kanpoko automatizazioak eta tokiko aginte-panelak— doakoa da. NEXUS+ak Free mailako guztia dakar, NEXUS AI eszenetarako eta galderetarako hizkuntza arruntean, hilean 2.000 erantzun, Home Assistant gailuak gehitzeko konexio aurreratuak eta kontu bakarra gailu guztietan, hilabeteko 3 eguneko edo urteko 7 eguneko probarekin. Gailuen komandoak tokian exekutatzen dira oraindik. Etxeko rolak zure etxearekin batera datoz, kosturik gabe."
      ],
      [
        "Zein kontuk du nire NEXUS+ harpidetza?",
        "Ordainketan erabilitako helbide elektronikoak. Hasi saioa gune honetan edo aplikazioan ordaindu aurretik: orduan ordainketa zure kontuaren helbide elektronikoarekin beteta irekitzen da, eta harpidetza saioa hasten duzun gailu guztietan agertzen da. NEXUS+ ezin da kontu gabe erosi. Beste helbide elektroniko batekin ordaintzen baduzu, harpidetza helbide horren pean gordetzen da eta ez da zure kontuan agertuko harekin saioa hasi arte."
      ],
      [
        "Zein gailu eta ekosistema onartzen dira?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue eta Home Assistant; ordenagailuan TP-Link Kasa, Yeelight, WiZ eta Wake-on-LAN ere bai. Matter eta Zigbee gailuak Home Assistant bidez konektatzen dira. Ez dira eredu guztiak probatu."
      ],
      [
        "Nola integratzen dira segurtasun-kamerak eta sentsoreak?",
        "Onartutako mugimendu- eta ate-sentsoreek jakinarazpenak bidal ditzakete. Oraindik ez dago kameren zuzeneko irudirik."
      ],
      [
        "NEXUS+ edozein unetan bertan behera utz dezaket?",
        "Bai, guztiz arazorik gabe eta konpromisorik gabe. Klik batekin utz dezakezu edozein unetan: aplikazioko Kontua eta faktura ezarpenetatik, gure webgunetik edo zuzenean fakturaren posta elektronikoko agiriko eskaera-estekatik. Zure premium onurak fakturazio-zikloaren amaierara arte aktibo egoten dira, etorkizuneko kargurik gabe."
      ],
      [
        "Nire etxea kontrola dezaket kanpoan nagoenean?",
        "Zuzenean ez: NEXUS etxeko sarean dabil. Kanpotik konektatzeko VPN bat behar duzu. Inoiz ez ireki gailuak zuzenean internetera."
      ],
      [
        "iPhonerako bertsiorik badago?",
        "App Store-n ez dago aplikaziorik. iPhonean zeuk instalatzeko Mac bat eta ezagutza teknikoa behar dira, eta oraindik ez da probatu."
      ],
      [
        "Konturik behar al dut? Zer gertatzen da zerbitzaria erori bada?",
        "Bai, doako posta-kontu bat. Gure zerbitzaria eroriz gero, etxeko gailuek funtzionatzen jarraitzen dute; sinkronizazioa, Familia eta AA bakarrik gelditzen dira."
      ],
      [
        "Nire ezarpenen babeskopia egin eta beste gailu batera eraman al dezaket?",
        "Bai. Ezarpenetan gorde babeskopia eta kargatu beste gailuan. Gailuen pasahitzak ez daude fitxategian, berriro idatzi behar dira."
      ],
      [
        "Zergatik ohartarazten dit Windowsek instalatzailea exekutatzean?",
        "Oraindik ez dugu ordainpeko sinadura-ziurtagiririk; horregatik Windows-ek „argitaratzaile ezezaguna“ erakuts dezake. Deskargatu gune honetatik bakarrik."
      ]
    ]
  },
  "about": {
    "title": "NEXUS-i buruz",
    "lead": "Plataforma independentea, tokiko-lehenengo etxe adimenduna, abiadura, pribatutasun absolutua eta benetako hardware-jabetzarako diseinatua. Zure gailuekin zuzenean zure etxeko sarean hitz eginez, NEXUS-ek betiko ezabatzen du hodeiaren mendekotasuna.",
    "manifesto": {
      "heading": "Zergatik eraiki dugun NEXUS",
      "text": "Etxe adimenduneko produktu asko internetik gabe gelditzen dira, harpidetza eskatzen dute eta etxeko datuak beren zerbitzarietara bidaltzen dituzte. Argi bat pizteko ez luke internetik behar. NEXUS egin dugu kontrola eta datuak zurekin gera daitezen."
    },
    "pillars": [
      {
        "title": "Tokiko-lehenengo abiadura",
        "desc": "Aginduak zuzenean gailura doaz. Ez duzu urruneko zerbitzaririk itxaron behar."
      },
      {
        "title": "Pribatutasun konpromisorik gabea",
        "desc": "Zure ohiturak ez dira saltzen ez publizitaterako erabiltzen. Aginduak etxean geratzen dira; kontuak pantailak bat etortzeko behar dena baino ez du gordetzen."
      },
      {
        "title": "Fabrikatzailearen mendekotasunik ez",
        "desc": "Protokolo lokal irekiak lehenik: Shelly, Philips Hue, ESPHome, Tasmota eta WLEDk zuzenean erantzuten diote NEXUS-i, eta beste guztia zure Home Assistant zerbitzariaren bidez batzen da fabrikatzailearen hodei baten ordez."
      },
      {
        "title": "Irekia eta zintzoa",
        "desc": "Etxe adimenaren oinarrizko kudeaketa guztiz doakoa eta mugagabea da betiko. NEXUS+ NEXUS AI plana da eta hodeiko erabilera hori estaltzen laguntzen du."
      }
    ],
    "architecture": {
      "heading": "Fidagarritasunerako eraikia",
      "lead": "NEXUS-ek mahaigaineko motor arina mantentzen du zure sistemaren erretiluan, ordutegiak eta sentsore-arauak ebaluatzen jarrai dezaten ordenagailua piztuta dagoen bitartean, eta mugikorreko aplikazioa zuzenean tokiko sare beraren gainean irekitzen da.",
      "items": [
        {
          "icon": "layers",
          "title": "Mahaigaina",
          "desc": "Windows, macOS eta Linux programa atzeko planoan dabil eta programatutako lanak egiten ditu. Mac bertsioa sinatu gabe dago eta abisua ager daiteke."
        },
        {
          "icon": "wifi",
          "title": "Telefonoa",
          "desc": "Android aplikazioak etxeko gailu berberak erakusten ditu. App Store-n ez dago iPhone aplikaziorik."
        },
        {
          "icon": "lock",
          "title": "Kontua",
          "desc": "Kontu bat behar da gelak, gailuak eta eszenak pantaila guztietan bat etor daitezen. Gailuen komandoak ez dira zure etxeko saretik ateratzen."
        }
      ]
    },
    "linksTitle": "Esteka praktikoak"
  },
  "footer": {
    "tagline": "Kudeatu etxea leku bakar batetik. Aginduak zuzenean gailuetara doaz etxeko sarearen bidez.",
    "product": "Produktua",
    "productLinks": [
      [
        "Ezaugarriak",
        "#features"
      ],
      [
        "Prezioak",
        "#pricing"
      ],
      [
        "Deskargatu",
        "#downloads"
      ],
      [
        "Ohiko galderak",
        "#faq"
      ],
      [
        "Honi buruz",
        "/about"
      ]
    ],
    "account": "Bezeroak eta laguntza",
    "accountLinks": [
      [
        "Harremana eta laguntza teknikoa",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Bertsio-oharrak eta komunitatea",
        RELEASES_URL
      ],
      [
        "Deskargatu aplikazioak",
        "#downloads"
      ]
    ],
    "legal": "Lege-informazioa",
    "legalLinks": [
      [
        "Pribatutasuna",
        "/privacy"
      ],
      [
        "Baldintzak",
        "/terms"
      ],
      [
        "Itzulketak",
        "/refund"
      ],
      [
        "Kode-sinadura",
        "/code-signing"
      ],
      [
        "Lagundu",
        "/contribute"
      ]
    ],
    "rights": "Eskubide guztiak erreserbatuta.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
