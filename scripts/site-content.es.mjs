import { RELEASES_URL } from "./site-constants.mjs";

export const es = {
  "title": "NEXUS — Tu hogar inteligente, gestionado en tu propia red",
  "ogImageAlt": "Ecosistema de hogar inteligente NEXUS en escritorio y móvil",
  "description": "Controla tus dispositivos inteligentes desde una sola app. Las órdenes van directas a ellos por tu red de casa. Gratis para Windows, macOS, Linux y Android.",
  "nav": [
    [
      "#features",
      "Características"
    ],
    [
      "#how",
      "Cómo funciona"
    ],
    [
      "#integrations",
      "Integraciones"
    ],
    [
      "#pricing",
      "Precios"
    ],
    [
      "#downloads",
      "Descargar"
    ],
    [
      "#faq",
      "Preguntas frecuentes"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Hogar inteligente local primero",
    "h1a": "Tu hogar.",
    "h1b": "Silenciosamente bajo tu control.",
    "lead": "Luces, clima, cortinas y sensores en una sola app. Las órdenes van directas a tus dispositivos por tu red de casa: rápidas y sin necesidad de internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Última versión",
    "shotAlt": "Interfaz NEXUS y centro de control",
    "trust": [
      "Dispositivos ilimitados y gratuitos",
      "No se requiere la nube para el control",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Rápido, sencillo y tuyo.",
    "lead": "Cada estado de dispositivo, métrica de energía y escena automatizada funciona directamente a través de tu red local sin dependencias externas de la nube.",
    "items": [
      [
        "zap",
        "Automatizaciones receptivas",
        "Los escenarios activados por tiempo y puesta de sol se ejecutan directamente en su hardware local, continuando de manera confiable en segundo plano en el escritorio."
      ],
      [
        "gauge",
        "Lecturas de Energía en Vivo",
        "Lea el consumo de vatios y energía en tiempo real directamente desde los enchufes y interruptores inteligentes compatibles en su red local."
      ],
      [
        "wifi",
        "Velocidad de la Red Local",
        "Tu orden va directa al dispositivo, sin pasar por internet. Tocas y ocurre."
      ],
      [
        "lock",
        "Privacidad por Diseño",
        "Las órdenes a tus dispositivos no salen de casa. Una cuenta mantiene tus pantallas iguales y otros usuarios no pueden ver su contenido."
      ],
      [
        "sparkles",
        "Inteligencia AI de NEXUS",
        "Los comandos locales de hogar inteligente son instantáneos y gratuitos para siempre. El asistente de AI en la nube opcional proporciona sugerencias inteligentes cada vez que necesites orientación."
      ],
      [
        "layers",
        "Funciona con muchas marcas",
        "Las marcas compatibles se conectan directamente. Si usas Home Assistant, puedes añadir otros dispositivos a través de él."
      ]
    ]
  },
  "how": {
    "heading": "De la descarga a estar conectado en minutos.",
    "steps": [
      [
        "1",
        "Instalar y abrir",
        "Descarga el instalador nativo para tu plataforma (Windows, Linux o Android). Luego inicia sesión: se requiere una cuenta para usar NEXUS, y también sincroniza la configuración entre tus pantallas."
      ],
      [
        "2",
        "Agrega tus dispositivos",
        "Elige tu marca, escanea la red local o ingresa una IP. Las marcas con un conector directo usan su propio protocolo — sin nube del proveedor en ese camino."
      ],
      [
        "3",
        "Vive tu hogar",
        "Escenas, automatizaciones programadas y lecturas reales de energía — control unificado en escritorio y móvil."
      ]
    ]
  },
  "integrations": {
    "heading": "Funciona con lo que ya tienes.",
    "lead": "Protocolos locales y gratuitos primero. Todo lo que no tenga un conector directo todavía funciona a través del puente de Home Assistant.",
    "groups": [
      [
        "En ordenador y móvil",
        [
          "Shelly Gen1 y Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Puente Philips Hue",
          "Home Assistant"
        ]
      ],
      [
        "Red local, sin cuenta ni clave — aplicación de escritorio",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (modo DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "¿Falta algo? Solicita un conector",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Gratis para usar. NEXUS+ cuando quieras más",
    "lead": "",
    "currencyNote": "Precios en USD",
    "plans": [
      {
        "name": "Gratis",
        "price": "$0",
        "period": "forever",
        "features": [
          "Dispositivos y habitaciones ilimitados en todos los protocolos locales soportados",
          "Funciona en casa incluso sin internet",
          "30 comandos diarios de NEXUS AI y acciones de dispositivos",
          "Automatizaciones locales programadas y escenas personalizadas",
          "Sincronización de cuentas de múltiples dispositivos (habitaciones, dispositivos, escenas)",
          "100% privado: sin seguimiento, sin recolección de datos"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "por mes",
        "badge": "Más popular",
        "features": [
          "Todo lo del nivel gratuito, más:",
          "2,000 respuestas de NEXUS AI al mes en lugar de 30 al día",
          "Pide a NEXUS AI que configure escenas y responda en lenguaje sencillo",
          "Una cuenta, válida en todos los dispositivos NEXUS",
          "Prueba gratuita — 3 días mensual, 7 días anual; cancela al final del periodo"
        ],
        "cta": {
          "label": "Comienza tu prueba gratuita",
          "monthlyLabel": "Comienza la prueba gratuita de 3 días",
          "yearlyLabel": "Comienza la prueba gratuita de 7 días",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Familiar",
        "price": "Gratis",
        "period": "para toda la familia",
        "badge": "Toda la casa",
        "features": [
          "Miembros del hogar con acceso basado en roles — sin límite de miembros",
          "Roles de propietario, miembro e invitado",
          "Control, invitación y permisos de configuración por miembro",
          "Las escenas y automatizaciones se sincronizan en todos tus dispositivos con sesión iniciada",
          "Activo en todo el ecosistema (escritorio y móvil)",
          "Completamente gratis con tu hogar"
        ],
        "cta": {
          "label": "Comienza con Familia",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Cancela en cualquier momento desde Facturación en la aplicación o desde tu cuenta en este sitio. La cancelación entra en vigor al final del período actual."
  },
  "downloads": {
    "heading": "Nativo en todos los escritorios. En casa en tu teléfono.",
    "lead": "Todo es gratis. Elige la versión para tu dispositivo.",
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
        "Debian y Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · APK firmado",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versión",
    "sizeLabel": "Tamaño",
    "webCard": {
      "title": "Una cuenta, en todo tu ecosistema",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Descargar NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows y Mac pueden avisar de un «desarrollador desconocido» porque aún no tenemos un certificado de firma de pago. Descarga solo desde este sitio."
  },
  "faq": {
    "heading": "Las preguntas importantes, respondidas.",
    "items": [
      [
        "¿Mi casa funciona sin internet?",
        "Sí. Tus luces, escenas y tareas programadas siguen funcionando en tu red de casa. Solo la sincronización de la cuenta y la IA necesitan internet."
      ],
      [
        "¿Necesito instalar NEXUS o funciona en el navegador?",
        "Se instala: un programa para Windows, macOS y Linux, o una app para Android. No hay versión para navegador."
      ],
      [
        "¿Qué agrega el plan NEXUS+?",
        "El control esencial del hogar inteligente—dispositivos ilimitados, habitaciones, automatizaciones sin conexión y paneles locales—es gratis. NEXUS+ incluye todo en la versión Gratis, NEXUS AI para escenas y preguntas en lenguaje natural, 2,000 respuestas al mes, conexiones avanzadas para agregar dispositivos de Home Assistant, y una cuenta en cada dispositivo, con una prueba de 3 días mensual o 7 días anual. Los comandos de los dispositivos aún se ejecutan localmente. Los roles del hogar están incluidos con tu hogar sin costo adicional."
      ],
      [
        "¿A qué cuenta pertenece mi suscripción NEXUS+?",
        "La dirección de correo electrónico utilizada en la caja. Inicia sesión en este sitio o en la aplicación antes de pagar: la caja se abrirá con el correo electrónico de tu cuenta completado, y la suscripción aparecerá en todos los dispositivos en los que inicies sesión. NEXUS+ no se puede comprar sin una cuenta. Si pagas con un correo electrónico diferente, la suscripción se almacenará bajo ese correo y no aparecerá en tu cuenta hasta que inicies sesión con él."
      ],
      [
        "¿Qué dispositivos y ecosistemas son compatibles?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue y Home Assistant; en ordenador también TP-Link Kasa, Yeelight, WiZ y Wake-on-LAN. Los dispositivos Matter y Zigbee se conectan mediante Home Assistant. No se han probado todos los modelos."
      ],
      [
        "¿Cómo se integran las cámaras de seguridad y los sensores?",
        "Los sensores de movimiento y de puerta compatibles pueden enviar avisos. Todavía no hay vista de cámara en directo."
      ],
      [
        "¿Puedo cancelar NEXUS+ en cualquier momento?",
        "Sí, completamente sin complicaciones y sin compromisos. Puedes cancelar con un solo clic en cualquier momento: desde la configuración de Cuenta y Facturación en la aplicación, a través de nuestro sitio web, o directamente desde el enlace del pedido en tu recibo de correo electrónico de facturación. Tus beneficios premium permanecen activos hasta el final de tu ciclo de facturación sin cargos futuros. ¿Puedo controlar mi hogar cuando estoy fuera?"
      ],
      [
        "¿Puedo controlar mi casa cuando estoy fuera?",
        "No directamente: NEXUS funciona en tu red de casa. Para conectarte desde fuera necesitas una VPN. Nunca abras tus dispositivos directamente a internet."
      ],
      [
        "¿Hay una versión para iPhone?",
        "No hay app en la App Store. Instalarla tú mismo en un iPhone requiere un Mac y conocimientos técnicos, y aún no se ha probado."
      ],
      [
        "¿Necesito una cuenta? ¿Qué pasa si el servidor está caído?",
        "Sí, una cuenta de correo gratuita. Si nuestro servidor falla, tus dispositivos siguen funcionando en casa; solo se pausan la sincronización, Familia y la IA."
      ],
      [
        "¿Puedo hacer una copia de seguridad de mis configuraciones y trasladarlas a otro dispositivo? Sí. Configuraciones tiene una sección de copia de seguridad donde puedes exportar tus configuraciones y automatizaciones a un archivo JSON e importarlo en otro dispositivo o después de una reinstalación. Las contraseñas, tokens y claves locales se eliminan de la lista de dispositivos emparejados en el archivo, así que vuelve a ingresarlos después de restaurar. Mantén el archivo de copia de seguridad privado. ¿Puedo exportar mis datos de energía?",
        "Sí. Guarda una copia de seguridad en Ajustes y cárgala en el otro dispositivo. Las contraseñas de los dispositivos no van en el archivo, así que las escribes de nuevo."
      ],
      [
        "¿Por qué Windows me advierte cuando ejecuto el instalador?",
        "Aún no tenemos un certificado de firma de pago, por eso Windows puede decir «editor desconocido». Descarga solo desde este sitio."
      ]
    ]
  },
  "about": {
    "title": "Acerca de NEXUS",
    "lead": "Una plataforma de hogar inteligente independiente, con prioridad local, diseñada para la velocidad, la privacidad absoluta y la verdadera propiedad del hardware. Al comunicarse directamente con tus dispositivos a través de tu propia red doméstica, NEXUS elimina para siempre la dependencia de la nube.",
    "manifesto": {
      "heading": "Por qué construimos NEXUS",
      "text": "Muchos productos domóticos dejan de funcionar sin internet, piden suscripción y envían datos de tu casa a sus servidores. Encender una luz no debería necesitar internet. Creamos NEXUS para que el control de tu casa y sus datos sigan siendo tuyos."
    },
    "pillars": [
      {
        "title": "Velocidad Local-Primero",
        "desc": "Las órdenes van directas a tu dispositivo. No esperas a un servidor lejano."
      },
      {
        "title": "Privacidad Intransigente",
        "desc": "Tus hábitos no se venden ni se usan para publicidad. Las órdenes se quedan en casa; tu cuenta guarda solo lo necesario para que tus pantallas coincidan."
      },
      {
        "title": "Sin Dependencia de Proveedores",
        "desc": "Protocolos locales abiertos primero: Shelly, Philips Hue, ESPHome, Tasmota y WLED responden directamente a NEXUS, y cualquier otra cosa se une a través de tu propio servidor de Home Assistant en lugar de una nube de proveedor."
      },
      {
        "title": "Abierto y honesto",
        "desc": "La gestión central de hogar inteligente es completamente gratuita e ilimitada para siempre. NEXUS+ es el plan NEXUS AI y ayuda a cubrir ese uso de la nube."
      }
    ],
    "architecture": {
      "heading": "Diseñado para la Fiabilidad",
      "lead": "NEXUS mantiene un motor ligero de escritorio en la bandeja del sistema, de modo que los horarios y las reglas de los sensores continúan evaluándose mientras tu computadora esté encendida, y la aplicación móvil se abre directamente en la misma red local.",
      "items": [
        {
          "icon": "layers",
          "title": "Escritorio",
          "desc": "El programa para Windows, macOS y Linux sigue abierto en segundo plano y hace las tareas programadas. La versión de Mac no está firmada y puede mostrar un aviso."
        },
        {
          "icon": "wifi",
          "title": "Teléfono",
          "desc": "La app de Android muestra los mismos dispositivos de tu casa. No hay app para iPhone en la App Store."
        },
        {
          "icon": "lock",
          "title": "Cuenta",
          "desc": "Se requiere una cuenta para que las habitaciones, dispositivos y escenas coincidan en cada pantalla. Los comandos del dispositivo no salen de tu red doméstica."
        }
      ]
    },
    "linksTitle": "Enlaces prácticos"
  },
  "footer": {
    "tagline": "Controla tu hogar desde un solo lugar. Las órdenes van directas a tus dispositivos por tu red de casa.",
    "product": "Producto",
    "productLinks": [
      [
        "Funciones",
        "#features"
      ],
      [
        "Precios",
        "#pricing"
      ],
      [
        "Descargar",
        "#downloads"
      ],
      [
        "Preguntas frecuentes",
        "#faq"
      ],
      [
        "Acerca de",
        "/about"
      ]
    ],
    "account": "Cliente y Soporte",
    "accountLinks": [
      [
        "Contacto y Soporte Técnico",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Notas de la Versión y Comunidad",
        RELEASES_URL
      ],
      [
        "Descargar Aplicaciones",
        "#downloads"
      ]
    ],
    "legal": "Legal",
    "legalLinks": [
      [
        "Privacidad",
        "/privacy"
      ],
      [
        "Términos",
        "/terms"
      ],
      [
        "Reembolsos",
        "/refund"
      ],
      [
        "Firma de Código",
        "/code-signing"
      ],
      [
        "Contribuir",
        "/contribute"
      ]
    ],
    "rights": "Todos los derechos reservados.",
    "langSwitchLabel": "Turco",
    "langSwitchHref": "/tr/"
  }
};
