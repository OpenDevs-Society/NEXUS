import { RELEASES_URL } from "./site-constants.mjs";

export const ca = {
  "title": "NEXUS — La teva llar intel·ligent, gestionada a la teva pròpia xarxa",
  "ogImageAlt": "L'ecosistema de llar intel·ligent NEXUS a l'ordinador i al mòbil",
  "description": "Controla els dispositius intel·ligents des d’una sola app. Les ordres hi van directament per la xarxa de casa. Gratis per a Windows, macOS, Linux i Android.",
  "nav": [
    [
      "#features",
      "Funcions"
    ],
    [
      "#how",
      "Com funciona"
    ],
    [
      "#integrations",
      "Integracions"
    ],
    [
      "#pricing",
      "Preus"
    ],
    [
      "#downloads",
      "Descàrrega"
    ],
    [
      "#faq",
      "Preguntes freqüents"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Llar intel·ligent local primer",
    "h1a": "La teva llar.",
    "h1b": "Sota el teu control, en silenci.",
    "lead": "Llums, clima, cortines i sensors en una sola app. Les ordres van directes als dispositius per la xarxa de casa: ràpid i sense internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Darrera versió",
    "shotAlt": "Interfície i centre de control de NEXUS",
    "trust": [
      "Gratuït, dispositius il·limitats",
      "Cap núvol necessari per al control",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Ràpid, senzill i teu.",
    "lead": "Cada estat de dispositiu, mesura d'energia i escena automatitzada s'executa directament a la teva xarxa local, sense dependències de núvols externs.",
    "items": [
      [
        "zap",
        "Automatitzacions àgils",
        "Els escenaris activats per hora o per posta de sol s'executen directament al teu maquinari local i continuen de forma fiable en segon pla a l'ordinador."
      ],
      [
        "gauge",
        "Lectures d'energia en directe",
        "Llegeix en temps real els watts i el consum directament dels endolls i interruptors intel·ligents compatibles de la teva xarxa local."
      ],
      [
        "wifi",
        "Velocitat de xarxa local",
        "L’ordre va directa al dispositiu, sense passar per internet. Toques i passa."
      ],
      [
        "lock",
        "Privadesa des del disseny",
        "Les ordres no surten de casa. Un compte manté les pantalles iguals i els altres usuaris no en poden veure el contingut."
      ],
      [
        "sparkles",
        "Intel·ligència NEXUS AI",
        "Les ordres locals de la llar intel·ligent són instantànies i gratuïtes per sempre. L'assistent d'IA al núvol, opcional, t'ofereix suggeriments intel·ligents quan necessites orientació."
      ],
      [
        "layers",
        "Funciona amb moltes marques",
        "Les marques compatibles es connecten directament. Si fas servir Home Assistant, hi pots afegir altres dispositius."
      ]
    ]
  },
  "how": {
    "heading": "De la descàrrega a la connexió en pocs minuts.",
    "steps": [
      [
        "1",
        "Instal·la i obre",
        "Descarrega l'instal·lador natiu per a la teva plataforma (Windows, Linux o Android). Després inicia la sessió: cal un compte per utilitzar NEXUS, i també sincronitza la configuració entre les teves pantalles."
      ],
      [
        "2",
        "Afegeix els teus dispositius",
        "Tria la teva marca, escaneja la xarxa local o introdueix una IP. Les marques amb connector directe parlen el seu propi protocol, sense cap núvol del fabricant pel mig."
      ],
      [
        "3",
        "Viu la teva llar",
        "Escenes, automatitzacions programades i lectures d'energia reals: control unificat a l'ordinador i al mòbil."
      ]
    ]
  },
  "integrations": {
    "heading": "Funciona amb el que ja tens.",
    "lead": "Primer, protocols locals i gratuïts. Tot allò que no té connector directe continua funcionant a través del pont de Home Assistant.",
    "groups": [
      [
        "A l’ordinador i al mòbil",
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
        "Xarxa local, sense compte ni clau — aplicació d'escriptori",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (mode DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Et falta alguna cosa? Sol·licita un connector",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Gratuït. NEXUS+ quan en vulguis més",
    "lead": "",
    "currencyNote": "Preus en USD",
    "plans": [
      {
        "name": "Gratuït",
        "price": "$0",
        "period": "per sempre",
        "features": [
          "Dispositius i estances il·limitats amb tots els protocols locals compatibles",
          "Funciona a casa fins i tot sense internet",
          "30 ordres i accions de dispositius diàries amb NEXUS AI",
          "Automatitzacions locals programades i escenes personalitzades",
          "Sincronització del compte entre dispositius (estances, dispositius, escenes)",
          "100% privat: sense seguiment ni recollida de dades"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "al mes",
        "badge": "El més popular",
        "features": [
          "Tot el del nivell Free, i a més:",
          "2.000 respostes de NEXUS AI al mes en lloc de 30 al dia",
          "Demana a NEXUS AI que configuri escenes i et respongui en llenguatge natural",
          "Un sol compte, vàlid a tots els dispositius NEXUS",
          "Prova gratuïta: 3 dies amb el pla mensual, 7 amb l'anual; cancel·la quan acabi el període"
        ],
        "cta": {
          "label": "Comença la prova gratuïta",
          "monthlyLabel": "Comença la prova gratuïta de 3 dies",
          "yearlyLabel": "Comença la prova gratuïta de 7 dies",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Família",
        "price": "Gratuït",
        "period": "per a tota la família",
        "badge": "Tota la llar",
        "features": [
          "Membres de la llar amb accés segons el seu rol, sense límit de membres",
          "Rols de propietari, membre i convidat",
          "Permisos de control, invitació i configuració per a cada membre",
          "Les escenes i automatitzacions se sincronitzen entre els teus propis dispositius amb la sessió iniciada",
          "Actiu a tot l'ecosistema (ordinador i mòbil)",
          "Totalment gratuït amb la teva llar"
        ],
        "cta": {
          "label": "Comença amb Family",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Cancel·la quan vulguis des de Facturació a l'aplicació o des del teu compte en aquest lloc. La cancel·lació té efecte al final del període en curs."
  },
  "downloads": {
    "heading": "Natiu a cada ordinador. A casa al teu mòbil.",
    "lead": "Tot és gratuït. Tria la versió per al teu dispositiu.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64 bits",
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
        "Android 8.0+ · APK signat",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versió",
    "sizeLabel": "Mida",
    "webCard": {
      "title": "Un sol compte, a tot el teu ecosistema",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Descarrega NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows i Mac poden avisar d’un «desenvolupador desconegut» perquè encara no tenim un certificat de signatura de pagament. Baixa només des d’aquest lloc."
  },
  "faq": {
    "heading": "Les preguntes importants, amb resposta.",
    "items": [
      [
        "La meva casa funciona sense internet?",
        "Sí. Llums, escenes i tasques programades continuen funcionant a la xarxa de casa. Només la sincronització del compte i la IA necessiten internet."
      ],
      [
        "Cal instal·lar NEXUS o funciona al navegador?",
        "Cal instal·lar-lo: un programa per a Windows, macOS i Linux, o una app per a Android. No hi ha versió de navegador."
      ],
      [
        "Què afegeix el pla NEXUS+?",
        "El control essencial de la llar intel·ligent (dispositius i estances il·limitats, automatitzacions sense connexió i panells locals) és gratuït. NEXUS+ inclou tot el de Free, NEXUS AI per a escenes i preguntes en llenguatge natural, 2.000 respostes al mes, connexions avançades per afegir dispositius de Home Assistant i un compte a cada dispositiu, amb una prova de 3 dies al pla mensual o de 7 dies a l'anual. Les ordres als dispositius continuen executant-se en local. Els rols de la llar s'inclouen amb la teva llar sense cap cost addicional."
      ],
      [
        "A quin compte pertany la meva subscripció a NEXUS+?",
        "A l'adreça de correu electrònic utilitzada en el pagament. Inicia la sessió en aquest lloc o a l'aplicació abans de pagar: el pagament s'obre amb el correu del teu compte ja emplenat i la subscripció apareix a tots els dispositius on iniciïs la sessió. NEXUS+ no es pot comprar sense un compte. Si pagues amb un altre correu, la subscripció es desa sota aquest correu i no apareixerà al teu compte fins que hi iniciïs la sessió."
      ],
      [
        "Quins dispositius i ecosistemes són compatibles?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue i Home Assistant; a l’ordinador també TP-Link Kasa, Yeelight, WiZ i Wake-on-LAN. Els dispositius Matter i Zigbee es connecten amb Home Assistant. No s’han provat tots els models."
      ],
      [
        "Com s'integren les càmeres de seguretat i els sensors?",
        "Els sensors de moviment i de porta compatibles poden enviar avisos. Encara no hi ha visió en directe de càmeres."
      ],
      [
        "Puc cancel·lar NEXUS+ quan vulgui?",
        "Sí, sense complicacions i sense compromisos. Pots cancel·lar amb un sol clic en qualsevol moment: des de la configuració de Compte i facturació de l'aplicació, a través del nostre lloc web o directament des de l'enllaç de la comanda que hi ha al rebut de facturació enviat per correu. Els avantatges premium continuen actius fins al final del cicle de facturació, sense cap càrrec futur."
      ],
      [
        "Puc controlar la llar quan sóc fora?",
        "No directament: NEXUS funciona a la xarxa de casa. Per connectar-te des de fora cal una VPN. No obris mai els dispositius directament a internet."
      ],
      [
        "Hi ha una versió per a iPhone?",
        "No hi ha app a l’App Store. Instal·lar-la tu mateix a l’iPhone requereix un Mac i coneixements tècnics, i encara no s’ha provat."
      ],
      [
        "Necessito un compte? Què passa si el servidor no funciona?",
        "Sí, un compte de correu gratuït. Si el nostre servidor falla, els dispositius continuen funcionant a casa; només s’aturen la sincronització, Família i la IA."
      ],
      [
        "Puc fer una còpia de seguretat de la configuració i passar-la a un altre dispositiu?",
        "Sí. Desa una còpia de seguretat a Configuració i carrega-la a l’altre dispositiu. Les contrasenyes dels dispositius no hi són, les tornes a escriure."
      ],
      [
        "Per què Windows m'avisa quan executo l'instal·lador?",
        "Encara no tenim un certificat de signatura de pagament, per això Windows pot mostrar «editor desconegut». Baixa només des d’aquest lloc."
      ]
    ]
  },
  "about": {
    "title": "Sobre NEXUS",
    "lead": "Una plataforma de llar intel·ligent independent i «local primer», pensada per a la velocitat, la privadesa absoluta i la veritable propietat del maquinari. En parlar directament amb els teus dispositius per la teva pròpia xarxa domèstica, NEXUS elimina per sempre la dependència d'un núvol.",
    "manifesto": {
      "heading": "Per què hem creat NEXUS",
      "text": "Molts productes domòtics deixen de funcionar sense internet, demanen subscripció i envien dades de casa als seus servidors. Encendre un llum no hauria de necessitar internet. Vam crear NEXUS perquè el control i les dades siguin teus."
    },
    "pillars": [
      {
        "title": "Velocitat local primer",
        "desc": "Les ordres van directes al dispositiu. No esperes cap servidor llunyà."
      },
      {
        "title": "Privadesa sense concessions",
        "desc": "Els teus hàbits no es venen ni s’usen per a publicitat. Les ordres es queden a casa; el compte només guarda el necessari perquè les pantalles coincideixin."
      },
      {
        "title": "Sense dependència de fabricants",
        "desc": "Primer, protocols locals oberts: Shelly, Philips Hue, ESPHome, Tasmota i WLED responen directament a NEXUS, i tota la resta s'hi afegeix a través del teu propi servidor Home Assistant en lloc d'un núvol de fabricant."
      },
      {
        "title": "Obert i honest",
        "desc": "La gestió bàsica de la llar intel·ligent és totalment gratuïta i il·limitada per sempre. NEXUS+ és el pla de NEXUS AI i ajuda a cobrir aquest ús del núvol."
      }
    ],
    "architecture": {
      "heading": "Dissenyat per ser fiable",
      "lead": "NEXUS manté un motor d'escriptori lleuger a la safata del sistema perquè els horaris i les regles de sensors continuïn avaluant-se mentre l'ordinador és encès, i l'aplicació mòbil s'obre directament sobre la mateixa xarxa local.",
      "items": [
        {
          "icon": "layers",
          "title": "Escriptori",
          "desc": "El programa per a Windows, macOS i Linux queda obert en segon pla i fa les tasques programades. La versió de Mac no està signada i pot mostrar un avís."
        },
        {
          "icon": "wifi",
          "title": "Mòbil",
          "desc": "L’app d’Android mostra els mateixos dispositius de casa. No hi ha app per a iPhone a l’App Store."
        },
        {
          "icon": "lock",
          "title": "Compte",
          "desc": "Cal un compte perquè les estances, els dispositius i les escenes coincideixin a cada pantalla. Les ordres als dispositius no surten de la teva xarxa domèstica."
        }
      ]
    },
    "linksTitle": "Enllaços útils"
  },
  "footer": {
    "tagline": "Gestiona la casa des d’un sol lloc. Les ordres van directes als dispositius per la xarxa de casa.",
    "product": "Producte",
    "productLinks": [
      [
        "Funcions",
        "#features"
      ],
      [
        "Preus",
        "#pricing"
      ],
      [
        "Descàrrega",
        "#downloads"
      ],
      [
        "Preguntes freqüents",
        "#faq"
      ],
      [
        "Sobre nosaltres",
        "/about"
      ]
    ],
    "account": "Clients i assistència",
    "accountLinks": [
      [
        "Contacte i assistència tècnica",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Notes de versió i comunitat",
        RELEASES_URL
      ],
      [
        "Descarrega les aplicacions",
        "#downloads"
      ]
    ],
    "legal": "Legal",
    "legalLinks": [
      [
        "Privadesa",
        "/privacy"
      ],
      [
        "Condicions",
        "/terms"
      ],
      [
        "Reemborsaments",
        "/refund"
      ],
      [
        "Signatura de codi",
        "/code-signing"
      ],
      [
        "Contribueix",
        "/contribute"
      ]
    ],
    "rights": "Tots els drets reservats.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
