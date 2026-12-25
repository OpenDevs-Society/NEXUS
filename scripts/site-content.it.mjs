import { RELEASES_URL } from "./site-constants.mjs";

export const it = {
  "title": "NEXUS — La tua casa intelligente, gestita sulla tua rete",
  "ogImageAlt": "Ecosistema per la casa intelligente NEXUS su desktop e mobile",
  "description": "Controlla i tuoi dispositivi intelligenti da un’unica app. I comandi vanno direttamente ai dispositivi tramite la rete di casa. Gratis per Windows, macOS, Linux e Android.",
  "nav": [
    [
      "#features",
      "Caratteristiche"
    ],
    [
      "#how",
      "Come funziona"
    ],
    [
      "#integrations",
      "Integrazioni"
    ],
    [
      "#pricing",
      "Prezzi"
    ],
    [
      "#downloads",
      "Scarica"
    ],
    [
      "#faq",
      "FAQ"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Casa intelligente che privilegia la localizzazione",
    "h1a": "La tua casa.",
    "h1b": "Silenziosamente sotto il tuo controllo.",
    "lead": "Luci, clima, tende e sensori in un’unica app. I comandi vanno direttamente ai dispositivi tramite la rete di casa: veloci e senza bisogno di internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Ultima versione",
    "shotAlt": "Interfaccia e centro di controllo NEXUS",
    "trust": [
      "Dispositivi gratuiti e illimitati",
      "Nessun cloud necessario per il controllo",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Veloce, semplice e tuo.",
    "lead": "Ogni stato del dispositivo, metrica di potenza e scena automatizzata funziona direttamente sulla tua rete locale senza dipendenze dal cloud esterno.",
    "items": [
      [
        "zap",
        "Automazioni reattive",
        "Gli scenari attivati da orario o tramonto vengono eseguiti direttamente sul tuo hardware locale — continuando in modo affidabile in background sul desktop."
      ],
      [
        "gauge",
        "Letture Energetiche in Tempo Reale",
        "Leggi l'assorbimento di wattaggio e il consumo energetico in tempo reale direttamente dalle prese e dagli interruttori intelligenti supportati sulla tua rete locale."
      ],
      [
        "wifi",
        "Velocità della Rete Locale",
        "Il comando va direttamente al dispositivo, senza passare da internet. Tocchi e succede."
      ],
      [
        "lock",
        "Privacy by Design",
        "I comandi non escono da casa. Un account mantiene uguali i tuoi schermi e gli altri utenti non possono vederne il contenuto."
      ],
      [
        "sparkles",
        "Intelligenza artificiale NEXUS",
        "I comandi locali della casa intelligente sono istantanei e gratuiti per sempre. L'assistente AI opzionale nel cloud fornisce suggerimenti intelligenti ogni volta che hai bisogno di guida."
      ],
      [
        "layers",
        "Funziona con molte marche",
        "Le marche supportate si collegano direttamente. Se usi Home Assistant, puoi aggiungere altri dispositivi tramite esso."
      ]
    ]
  },
  "how": {
    "heading": "Da scaricare a connesso in pochi minuti.",
    "steps": [
      [
        "1",
        "Installa e apri",
        "Scarica l'installer nativo per la tua piattaforma (Windows, Linux o Android). Quindi accedi — è necessario un account per usare NEXUS, e sincronizza anche le impostazioni tra i tuoi schermi."
      ],
      [
        "2",
        "Aggiungi i tuoi dispositivi",
        "Scegli il tuo marchio, scansiona la rete locale o inserisci un IP. I marchi con un connettore diretto parlano il proprio protocollo — nessun cloud del fornitore in questo percorso."
      ],
      [
        "3",
        "Vivi la tua casa",
        "Scene, automazioni programmate e letture energetiche reali — controllo unificato tra desktop e mobile."
      ]
    ]
  },
  "integrations": {
    "heading": "Funziona con ciò che hai già.",
    "lead": "Protocolli locali gratuiti prima di tutto. Qualsiasi cosa senza un connettore diretto funziona ancora tramite il bridge di Home Assistant.",
    "groups": [
      [
        "Su computer e telefono",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Bridge Philips Hue",
          "Home Assistant"
        ]
      ],
      [
        "Rete locale, senza account o chiave — app desktop",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (modalità DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Manca qualcosa? Richiedi un connettore",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Gratuito da usare. NEXUS+ quando vuoi di più",
    "lead": "",
    "currencyNote": "Prezzi in USD",
    "plans": [
      {
        "name": "Gratuito",
        "price": "$0",
        "period": "forever",
        "features": [
          "Dispositivi e stanze illimitati su tutti i protocolli locali supportati",
          "Funziona in casa anche senza internet",
          "30 comandi NEXUS AI e azioni sui dispositivi al giorno",
          "Automazioni locali pianificate e scene personalizzate",
          "Sincronizzazione account multi-dispositivo (stanze, dispositivi, scene)",
          "100% privato: nessun tracciamento, nessuna raccolta dati"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "al mese",
        "badge": "Più popolare",
        "features": [
          "Tutto nel livello Free, più:",
          "2.000 risposte NEXUS AI al mese invece di 30 al giorno",
          "Chiedi a NEXUS AI di impostare scene e rispondere in linguaggio semplice",
          "Un account, valido su ogni dispositivo NEXUS",
          "Prova gratuita — 3 giorni mensile, 7 giorni annuale; annulla alla fine del periodo"
        ],
        "cta": {
          "label": "Inizia la tua prova gratuita",
          "monthlyLabel": "Inizia la prova gratuita di 3 giorni",
          "yearlyLabel": "Inizia la prova gratuita di 7 giorni",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Famiglia",
        "price": "Gratis",
        "period": "per tutta la famiglia",
        "badge": "Casa intera",
        "features": [
          "Membri della famiglia con accesso basato sui ruoli — nessun limite di membri",
          "Ruoli di proprietario, membro e ospite",
          "Controllo per singolo membro, inviti e permessi delle impostazioni",
          "Scene e automazioni sincronizzate tra i dispositivi sui quali sei autenticato",
          "Attivo in tutto l'ecosistema (desktop e mobile)",
          "Completamente gratuito con la tua casa"
        ],
        "cta": {
          "label": "Inizia con Famiglia",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Annulla in qualsiasi momento dalla pagina Fatturazione nell'app o dal tuo account su questo sito. L'annullamento avrà effetto alla fine del periodo in corso."
  },
  "downloads": {
    "heading": "Nativo su ogni desktop. Come a casa sul tuo telefono.",
    "lead": "È tutto gratis. Scegli la versione per il tuo dispositivo.",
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
        "Debian e Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · APK firmato",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versione",
    "sizeLabel": "Dimensione",
    "webCard": {
      "title": "Un account, in tutto il tuo ecosistema",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Scarica NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows e Mac possono segnalare uno “sviluppatore sconosciuto” perché non abbiamo ancora un certificato di firma a pagamento. Scarica solo da questo sito."
  },
  "faq": {
    "heading": "Le domande importanti, risposte.",
    "items": [
      [
        "La mia casa funziona senza internet?",
        "Sì. Luci, scene e attività programmate continuano a funzionare sulla rete di casa. Solo la sincronizzazione dell’account e l’IA richiedono internet."
      ],
      [
        "Devo installare NEXUS o funziona nel browser?",
        "Va installato: un programma per Windows, macOS e Linux, oppure un’app per Android. Non esiste una versione per browser."
      ],
      [
        "Cosa aggiunge il piano NEXUS+?",
        "Il controllo essenziale della casa intelligente—dispositivi illimitati, stanze, automazioni offline e dashboard locali—è gratuito. NEXUS+ include tutto ciò che offre il piano Free, NEXUS AI per scene e domande in linguaggio naturale, 2.000 risposte al mese, connessioni avanzate per aggiungere dispositivi Home Assistant e un account su ogni dispositivo, con una prova di 3 giorni mensile o 7 giorni annuale. I comandi dei dispositivi continuano a funzionare localmente. I ruoli del nucleo familiare sono inclusi con la tua casa senza costi aggiuntivi."
      ],
      [
        "A quale account appartiene il mio abbonamento NEXUS+?",
        "L'indirizzo email utilizzato al momento del pagamento. Accedi a questo sito o all'app prima di pagare: il checkout si apre con l'email del tuo account già compilata e l'abbonamento appare su tutti i dispositivi su cui accedi. NEXUS+ non può essere acquistato senza un account. Se paghi con un'email diversa, l'abbonamento viene memorizzato sotto quell'email e non apparirà sul tuo account fino a quando non effettuerai l'accesso con essa."
      ],
      [
        "Quali dispositivi ed ecosistemi sono supportati?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue e Home Assistant; al computer anche TP-Link Kasa, Yeelight, WiZ e Wake-on-LAN. I dispositivi Matter e Zigbee si collegano tramite Home Assistant. Non tutti i modelli sono stati provati."
      ],
      [
        "Come vengono integrati telecamere di sicurezza e sensori?",
        "I sensori di movimento e di porta supportati possono inviare notifiche. La visione dal vivo delle telecamere non c’è ancora."
      ],
      [
        "Posso annullare NEXUS+ in qualsiasi momento?",
        "Sì, completamente senza problemi e senza alcun impegno. Puoi cancellare con un solo clic in qualsiasi momento: dalle impostazioni Account e Fatturazione nell'app, attraverso il nostro sito web o direttamente dal link dell'ordine nella tua ricevuta via email. I tuoi benefici premium rimangono attivi fino alla fine del ciclo di fatturazione senza alcun addebito futuro. Posso controllare la mia casa quando sono via?"
      ],
      [
        "Posso controllare la casa quando sono fuori?",
        "Non direttamente: NEXUS funziona sulla rete di casa. Per collegarti da fuori serve una VPN. Non aprire mai i dispositivi direttamente a internet."
      ],
      [
        "Esiste una versione per iPhone?",
        "Non c’è un’app nell’App Store. Installarla da soli su iPhone richiede un Mac e competenze tecniche, e non è ancora stato provato."
      ],
      [
        "Ho bisogno di un account? Cosa succede se il server è inattivo?",
        "Sì, un account email gratuito. Se il nostro server è fermo, i dispositivi continuano a funzionare in casa; si fermano solo sincronizzazione, Famiglia e IA."
      ],
      [
        "Posso eseguire il backup delle mie impostazioni e trasferirle su un altro dispositivo?",
        "Sì. Salva un file di backup nelle Impostazioni e caricalo sull’altro dispositivo. Le password dei dispositivi non sono nel file, quindi le reinserisci."
      ],
      [
        "Perché Windows mi avvisa quando eseguo il programma di installazione?",
        "Non abbiamo ancora un certificato di firma a pagamento, quindi Windows può mostrare “autore sconosciuto”. Scarica solo da questo sito."
      ]
    ]
  },
  "about": {
    "title": "Informazioni su NEXUS",
    "lead": "Una piattaforma per la casa intelligente indipendente, focalizzata prima sul locale, progettata per la velocità, la privacy assoluta e la vera proprietà dell'hardware. Parlando direttamente con i tuoi dispositivi attraverso la tua rete domestica, NEXUS elimina per sempre il vincolo al cloud.",
    "manifesto": {
      "heading": "Perché Abbiamo Creato NEXUS",
      "text": "Molti prodotti smart home si fermano senza internet, chiedono un abbonamento e inviano dati di casa ai propri server. Accendere una luce non dovrebbe richiedere internet. Abbiamo creato NEXUS perché controllo e dati restino a te."
    },
    "pillars": [
      {
        "title": "Velocità Local-First",
        "desc": "I comandi vanno direttamente al dispositivo. Non aspetti un server lontano."
      },
      {
        "title": "Privacy Intransigente",
        "desc": "Le tue abitudini non vengono vendute né usate per la pubblicità. I comandi restano in casa; l’account conserva solo ciò che serve ad allineare gli schermi."
      },
      {
        "title": "Nessun Blocco del Fornitore",
        "desc": "Protocolli locali aperti prima: Shelly, Philips Hue, ESPHome, Tasmota e WLED rispondono direttamente a NEXUS, e tutto il resto si collega tramite il tuo server Home Assistant invece di un cloud del fornitore."
      },
      {
        "title": "Aperto e onesto",
        "desc": "La gestione principale della casa intelligente è completamente gratuita e illimitata per sempre. NEXUS+ è il piano NEXUS AI e aiuta a coprire l'utilizzo del cloud."
      }
    ],
    "architecture": {
      "heading": "Progettato per l'affidabilità",
      "lead": "NEXUS mantiene un motore desktop leggero nella tray del sistema in modo che gli orari e le regole dei sensori vengano valutati mentre il computer è acceso, e l'app mobile si apre direttamente sulla stessa rete locale.",
      "items": [
        {
          "icon": "layers",
          "title": "Desktop",
          "desc": "Il programma per Windows, macOS e Linux resta aperto in background ed esegue le attività programmate. La versione Mac non è firmata e può mostrare un avviso."
        },
        {
          "icon": "wifi",
          "title": "Telefono",
          "desc": "L’app Android mostra gli stessi dispositivi di casa. Non c’è un’app per iPhone nell’App Store."
        },
        {
          "icon": "lock",
          "title": "Account",
          "desc": "È necessario un account affinché stanze, dispositivi e scenari corrispondano su ogni schermo. I comandi dei dispositivi non lasciano la tua rete domestica."
        }
      ]
    },
    "linksTitle": "Link pratici"
  },
  "footer": {
    "tagline": "Gestisci la casa da un solo posto. I comandi vanno direttamente ai dispositivi tramite la rete di casa.",
    "product": "Prodotto",
    "productLinks": [
      [
        "Funzionalità",
        "#features"
      ],
      [
        "Prezzi",
        "#pricing"
      ],
      [
        "Download",
        "#downloads"
      ],
      [
        "FAQ",
        "#faq"
      ],
      [
        "Informazioni",
        "/about"
      ]
    ],
    "account": "Assistenza clienti",
    "accountLinks": [
      [
        "Contatti e Supporto Tecnico",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Note di Rilascio e Comunità",
        RELEASES_URL
      ],
      [
        "Scarica App",
        "#downloads"
      ]
    ],
    "legal": "Legale",
    "legalLinks": [
      [
        "Privacy",
        "/privacy"
      ],
      [
        "Termini",
        "/terms"
      ],
      [
        "Rimborsi",
        "/refund"
      ],
      [
        "Firma del Codice",
        "/code-signing"
      ],
      [
        "Contribuisci",
        "/contribute"
      ]
    ],
    "rights": "Tutti i diritti riservati.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
