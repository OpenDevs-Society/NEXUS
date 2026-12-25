import { RELEASES_URL } from "./site-constants.mjs";

export const gl = {
  "title": "NEXUS — A túa casa intelixente, xestionada na túa propia rede",
  "ogImageAlt": "Ecosistema de casa intelixente NEXUS en escritorio e móbil",
  "description": "Controla os dispositivos intelixentes desde unha soa app. As ordes van directas a eles pola rede da casa. Gratis para Windows, macOS, Linux e Android.",
  "nav": [
    [
      "#features",
      "Funcións"
    ],
    [
      "#how",
      "Como funciona"
    ],
    [
      "#integrations",
      "Integracións"
    ],
    [
      "#pricing",
      "Prezos"
    ],
    [
      "#downloads",
      "Descarga"
    ],
    [
      "#faq",
      "Preguntas frecuentes"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Casa intelixente, primeiro o local",
    "h1a": "A túa casa.",
    "h1b": "Baixo o teu control, en silencio.",
    "lead": "Luces, clima, cortinas e sensores nunha soa app. As ordes van directas aos dispositivos pola rede da casa: rápido e sen internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Última versión",
    "shotAlt": "Interface e centro de control de NEXUS",
    "trust": [
      "Gratis, dispositivos ilimitados",
      "Non necesita a nube para o control",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Rápido, sinxelo e teu.",
    "lead": "Cada estado de dispositivo, métrica de consumo e escena automatizada funciona directamente pola túa rede local, sen depender de nubes externas.",
    "items": [
      [
        "zap",
        "Automatizacións áxiles",
        "Os escenarios activados por hora ou polo solpor execútanse directamente no teu hardware local — e seguen funcionando de forma fiable en segundo plano no escritorio."
      ],
      [
        "gauge",
        "Lecturas de enerxía en directo",
        "Le a potencia en vatios e o consumo en tempo real directamente de enchufes e interruptores intelixentes compatibles da túa rede local."
      ],
      [
        "wifi",
        "Velocidade de rede local",
        "A orde vai directa ao dispositivo, sen pasar por internet. Tocas e ocorre."
      ],
      [
        "lock",
        "Privacidade desde o deseño",
        "As ordes non saen da casa. Unha conta mantén as pantallas iguais e outros usuarios non poden ver o seu contido."
      ],
      [
        "sparkles",
        "Intelixencia NEXUS AI",
        "As ordes locais da casa intelixente son instantáneas e gratuítas para sempre. O asistente de IA na nube, opcional, ofrece suxestións intelixentes cando precises orientación."
      ],
      [
        "layers",
        "Funciona con moitas marcas",
        "As marcas compatibles conéctanse directamente. Se usas Home Assistant, podes engadir outros dispositivos a través del."
      ]
    ]
  },
  "how": {
    "heading": "Da descarga á conexión en minutos.",
    "steps": [
      [
        "1",
        "Instala e abre",
        "Descarga o instalador nativo para a túa plataforma (Windows, Linux ou Android). Despois inicia sesión — para usar NEXUS fai falta unha conta, que ademais sincroniza a configuración nas túas pantallas."
      ],
      [
        "2",
        "Engade os teus dispositivos",
        "Escolle a túa marca, analiza a rede local ou introduce unha IP. As marcas con conector directo falan o seu propio protocolo — sen a nube do fabricante nese camiño."
      ],
      [
        "3",
        "Vive a túa casa",
        "Escenas, automatizacións programadas e lecturas reais de enerxía — control unificado en escritorio e móbil."
      ]
    ]
  },
  "integrations": {
    "heading": "Funciona co que xa tes.",
    "lead": "Primeiro protocolos locais e gratuítos. Todo o que non teña conector directo segue funcionando a través da ponte de Home Assistant.",
    "groups": [
      [
        "No ordenador e no móbil",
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
        "Rede local, sen conta nin chave — aplicación de escritorio",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (modo DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Falta algo? Solicita un conector",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Gratis para usar. NEXUS+ cando queiras máis",
    "lead": "",
    "currencyNote": "Prezos en USD",
    "plans": [
      {
        "name": "Gratuíto",
        "price": "$0",
        "period": "para sempre",
        "features": [
          "Dispositivos e estancias ilimitados en todos os protocolos locais compatibles",
          "Funciona na casa mesmo sen internet",
          "30 ordes e accións de dispositivo diarias con NEXUS AI",
          "Automatizacións locais programadas e escenas personalizadas",
          "Sincronización da conta en varios dispositivos (estancias, dispositivos, escenas)",
          "100 % privado: sen rastrexo, sen recollida de datos"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "ao mes",
        "badge": "Máis popular",
        "features": [
          "Todo o do plan Free, e ademais:",
          "2.000 respostas de NEXUS AI ao mes en lugar de 30 ao día",
          "Pídelle a NEXUS AI que configure escenas e responda en linguaxe natural",
          "Unha conta, válida en todos os dispositivos NEXUS",
          "Proba gratuíta — 3 días no mensual, 7 días no anual; cancela ao final do período"
        ],
        "cta": {
          "label": "Comeza a túa proba gratuíta",
          "monthlyLabel": "Comeza a proba gratuíta de 3 días",
          "yearlyLabel": "Comeza a proba gratuíta de 7 días",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Familia",
        "price": "Gratuíto",
        "period": "para toda a familia",
        "badge": "Toda a casa",
        "features": [
          "Membros do fogar con acceso baseado en roles — sen límite de membros",
          "Roles de propietario, membro e convidado",
          "Permisos de control, convite e axustes por membro",
          "As escenas e automatizacións sincronízanse entre os teus dispositivos con sesión iniciada",
          "Activo en todo o ecosistema (escritorio e móbil)",
          "Totalmente gratuíto coa túa casa"
        ],
        "cta": {
          "label": "Comeza con Family",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Cancela cando queiras desde Facturación na aplicación ou desde a túa conta neste sitio. A cancelación ten efecto ao final do período actual."
  },
  "downloads": {
    "heading": "Nativo en cada escritorio. Como na casa no teu móbil.",
    "lead": "Todo é gratis. Escolle a versión para o teu dispositivo.",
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
        "Debian e Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · APK asinado",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versión",
    "sizeLabel": "Tamaño",
    "webCard": {
      "title": "Unha conta, en todo o teu ecosistema",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Descarga NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows e Mac poden avisar dun «desenvolvedor descoñecido» porque aínda non temos un certificado de sinatura de pago. Descarga só desde este sitio."
  },
  "faq": {
    "heading": "As preguntas importantes, respondidas.",
    "items": [
      [
        "A miña casa funciona sen internet?",
        "Si. Luces, escenas e tarefas programadas seguen funcionando na rede da casa. Só a sincronización da conta e a IA precisan internet."
      ],
      [
        "Teño que instalar NEXUS ou funciona no navegador?",
        "Hai que instalalo: un programa para Windows, macOS e Linux, ou unha app para Android. Non hai versión de navegador."
      ],
      [
        "Que engade o plan NEXUS+?",
        "O control esencial da casa intelixente —dispositivos e estancias ilimitados, automatizacións sen conexión e paneis locais— é gratuíto. NEXUS+ inclúe todo o de Free, NEXUS AI para escenas e preguntas en linguaxe natural, 2.000 respostas ao mes, conexións avanzadas para engadir dispositivos de Home Assistant e unha conta en cada dispositivo, cunha proba de 3 días no mensual ou de 7 días no anual. As ordes aos dispositivos seguen executándose en local. Os roles do fogar están incluídos coa túa casa sen custo adicional."
      ],
      [
        "A que conta pertence a miña subscrición NEXUS+?",
        "Ao enderezo de correo usado no pagamento. Inicia sesión neste sitio ou na aplicación antes de pagar: o pagamento abrirase entón co correo da túa conta xa cuberto, e a subscrición aparecerá en cada dispositivo no que inicies sesión. NEXUS+ non se pode mercar sen conta. Se pagas con outro correo, a subscrición gárdase baixo ese correo e non aparecerá na túa conta ata que inicies sesión con el."
      ],
      [
        "Que dispositivos e ecosistemas son compatibles?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue e Home Assistant; no ordenador tamén TP-Link Kasa, Yeelight, WiZ e Wake-on-LAN. Os dispositivos Matter e Zigbee conéctanse mediante Home Assistant. Non se probaron todos os modelos."
      ],
      [
        "Como se integran as cámaras de seguridade e os sensores?",
        "Os sensores de movemento e de porta compatibles poden enviar avisos. Aínda non hai imaxe de cámara en directo."
      ],
      [
        "Podo cancelar NEXUS+ en calquera momento?",
        "Si, sen complicacións e sen compromisos. Podes cancelar cun só clic en calquera momento: desde os axustes de Conta e facturación da aplicación, a través do noso sitio web ou directamente desde a ligazón do pedido no recibo de facturación enviado por correo. Os teus beneficios premium seguen activos ata o final do ciclo de facturación, sen cobros futuros."
      ],
      [
        "Podo controlar a miña casa cando estou fóra?",
        "Non directamente: NEXUS funciona na rede da casa. Para conectarte desde fóra precisas unha VPN. Non abras nunca os dispositivos directamente a internet."
      ],
      [
        "Hai versión para iPhone?",
        "Non hai app na App Store. Instalala ti mesmo no iPhone require un Mac e coñecementos técnicos, e aínda non se probou."
      ],
      [
        "Necesito unha conta? Que pasa se o servidor está caído?",
        "Si, unha conta de correo gratuíta. Se o noso servidor falla, os dispositivos seguen funcionando na casa; só paran a sincronización, Familia e a IA."
      ],
      [
        "Podo facer unha copia de seguridade dos meus axustes e movela a outro dispositivo?",
        "Si. Garda unha copia de seguridade en Axustes e cárgaa no outro dispositivo. Os contrasinais dos dispositivos non van no ficheiro, así que os escribes de novo."
      ],
      [
        "Por que me avisa Windows ao executar o instalador?",
        "Aínda non temos un certificado de sinatura de pago, por iso Windows pode amosar «editor descoñecido». Descarga só desde este sitio."
      ]
    ]
  },
  "about": {
    "title": "Sobre NEXUS",
    "lead": "Unha plataforma de casa intelixente independente, que prioriza o local, deseñada para a velocidade, a privacidade absoluta e a verdadeira propiedade do hardware. Ao falar directamente cos teus dispositivos pola túa rede doméstica, NEXUS elimina para sempre a dependencia da nube.",
    "manifesto": {
      "heading": "Por que construímos NEXUS",
      "text": "Moitos produtos domóticos deixan de funcionar sen internet, piden subscrición e envían datos da casa aos seus servidores. Acender unha luz non debería precisar internet. Creamos NEXUS para que o control e os datos sigan sendo teus."
    },
    "pillars": [
      {
        "title": "Velocidade, primeiro o local",
        "desc": "As ordes van directas ao dispositivo. Non agardas por un servidor afastado."
      },
      {
        "title": "Privacidade sen concesións",
        "desc": "Os teus hábitos non se venden nin se usan para publicidade. As ordes quedan na casa; a conta só garda o necesario para que as pantallas coincidan."
      },
      {
        "title": "Sen dependencia de fabricante",
        "desc": "Primeiro protocolos locais abertos: Shelly, Philips Hue, ESPHome, Tasmota e WLED responden directamente a NEXUS, e todo o demais únese a través do teu propio servidor Home Assistant en lugar dunha nube de fabricante."
      },
      {
        "title": "Aberto e honesto",
        "desc": "A xestión básica da casa intelixente é totalmente gratuíta e ilimitada para sempre. NEXUS+ é o plan de NEXUS AI e axuda a cubrir ese uso da nube."
      }
    ],
    "architecture": {
      "heading": "Deseñado para a fiabilidade",
      "lead": "NEXUS mantén un motor de escritorio lixeiro na bandexa do sistema para que os horarios e as regras dos sensores se sigan avaliando mentres o ordenador está acendido, e a aplicación móbil ábrese directamente sobre a mesma rede local.",
      "items": [
        {
          "icon": "layers",
          "title": "Escritorio",
          "desc": "O programa para Windows, macOS e Linux segue aberto en segundo plano e fai as tarefas programadas. A versión de Mac non está asinada e pode amosar un aviso."
        },
        {
          "icon": "wifi",
          "title": "Móbil",
          "desc": "A app de Android amosa os mesmos dispositivos da casa. Non hai app para iPhone na App Store."
        },
        {
          "icon": "lock",
          "title": "Conta",
          "desc": "Fai falta unha conta para que estancias, dispositivos e escenas coincidan en cada pantalla. As ordes aos dispositivos non saen da túa rede doméstica."
        }
      ]
    },
    "linksTitle": "Ligazóns útiles"
  },
  "footer": {
    "tagline": "Xestiona a casa desde un só lugar. As ordes van directas aos dispositivos pola rede da casa.",
    "product": "Produto",
    "productLinks": [
      [
        "Funcións",
        "#features"
      ],
      [
        "Prezos",
        "#pricing"
      ],
      [
        "Descarga",
        "#downloads"
      ],
      [
        "Preguntas frecuentes",
        "#faq"
      ],
      [
        "Sobre nós",
        "/about"
      ]
    ],
    "account": "Clientes e soporte",
    "accountLinks": [
      [
        "Contacto e soporte técnico",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Notas de versión e comunidade",
        RELEASES_URL
      ],
      [
        "Descarga as aplicacións",
        "#downloads"
      ]
    ],
    "legal": "Legal",
    "legalLinks": [
      [
        "Privacidade",
        "/privacy"
      ],
      [
        "Termos",
        "/terms"
      ],
      [
        "Reembolsos",
        "/refund"
      ],
      [
        "Sinatura de código",
        "/code-signing"
      ],
      [
        "Contribúe",
        "/contribute"
      ]
    ],
    "rights": "Todos os dereitos reservados.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
