import { RELEASES_URL } from "./site-constants.mjs";

export const ptBR = {
  "title": "NEXUS — Sua casa inteligente, gerenciada na sua própria rede",
  "ogImageAlt": "Ecossistema de casa inteligente NEXUS no computador e no celular",
  "description": "Controle seus aparelhos inteligentes em um só app. Os comandos vão direto para eles pela rede de casa. Grátis para Windows, macOS, Linux e Android.",
  "nav": [
    [
      "#features",
      "Recursos"
    ],
    [
      "#how",
      "Como funciona"
    ],
    [
      "#integrations",
      "Integrações"
    ],
    [
      "#pricing",
      "Preços"
    ],
    [
      "#downloads",
      "Baixar"
    ],
    [
      "#faq",
      "Perguntas frequentes"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Casa inteligente com foco local",
    "h1a": "Sua casa.",
    "h1b": "Com você no controle, em silêncio.",
    "lead": "Luzes, clima, cortinas e sensores em um só app. Os comandos vão direto para os aparelhos pela rede de casa: rápidos e sem precisar de internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Última versão",
    "shotAlt": "Interface e central de controle do NEXUS",
    "trust": [
      "Grátis, dispositivos ilimitados",
      "Sem nuvem para controlar",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Rápido, simples e seu.",
    "lead": "Cada estado de dispositivo, cada medição de energia e cada cena automática rodam diretamente pela sua rede local, sem depender de nuvens externas.",
    "items": [
      [
        "zap",
        "Automações responsivas",
        "Cenários disparados por horário e pôr do sol são executados direto no seu hardware local — e seguem rodando de forma confiável em segundo plano no computador."
      ],
      [
        "gauge",
        "Leituras de energia em tempo real",
        "Leia a potência e o consumo de energia em tempo real direto de tomadas e interruptores inteligentes compatíveis na sua rede local."
      ],
      [
        "wifi",
        "Velocidade de rede local",
        "Seu comando vai direto ao aparelho, sem passar pela internet. Tocou, aconteceu."
      ],
      [
        "lock",
        "Privacidade desde o projeto",
        "Os comandos não saem da sua casa. Uma conta mantém suas telas iguais, e outros usuários não veem o que há nela."
      ],
      [
        "sparkles",
        "Inteligência NEXUS AI",
        "Os comandos locais da casa inteligente são instantâneos e grátis para sempre. O assistente de IA opcional na nuvem dá sugestões inteligentes sempre que você precisar de orientação."
      ],
      [
        "layers",
        "Funciona com várias marcas",
        "As marcas compatíveis conectam direto. Se você usa o Home Assistant, pode adicionar outros aparelhos por ele."
      ]
    ]
  },
  "how": {
    "heading": "Do download à conexão em minutos.",
    "steps": [
      [
        "1",
        "Instale e abra",
        "Baixe o instalador nativo para a sua plataforma (Windows, Linux ou Android). Depois, entre na sua conta — ela é necessária para usar o NEXUS e também sincroniza a configuração entre as suas telas."
      ],
      [
        "2",
        "Adicione seus dispositivos",
        "Escolha a marca, escaneie a rede local ou digite um IP. As marcas com conector direto falam o próprio protocolo — sem nuvem do fabricante nesse caminho."
      ],
      [
        "3",
        "Viva a sua casa",
        "Cenas, automações agendadas e leituras reais de energia — controle unificado entre computador e celular."
      ]
    ]
  },
  "integrations": {
    "heading": "Funciona com o que você já tem.",
    "lead": "Primeiro os protocolos locais e gratuitos. O que não tem conector direto continua funcionando pela ponte do Home Assistant.",
    "groups": [
      [
        "No computador e no celular",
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
        "Rede local, sem conta nem chave — app para computador",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (modo DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Faltou algo? Peça um conector",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Grátis para usar. NEXUS+ quando você quiser mais",
    "lead": "",
    "currencyNote": "Preços em USD",
    "plans": [
      {
        "name": "Grátis",
        "price": "$0",
        "period": "para sempre",
        "features": [
          "Dispositivos e cômodos ilimitados em todos os protocolos locais compatíveis",
          "Funciona em casa mesmo sem internet",
          "30 comandos e ações de dispositivo por dia no NEXUS AI",
          "Automações locais agendadas e cenas personalizadas",
          "Sincronização da conta entre vários dispositivos (cômodos, dispositivos, cenas)",
          "100% privado: sem rastreamento, sem coleta de dados"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "por mês",
        "badge": "Mais popular",
        "features": [
          "Tudo do plano Grátis, mais:",
          "2.000 respostas do NEXUS AI por mês em vez de 30 por dia",
          "Peça ao NEXUS AI para definir cenas e responder em linguagem simples",
          "Uma conta, válida em todos os dispositivos NEXUS",
          "Teste grátis — 3 dias no mensal, 7 dias no anual; cancele ao fim do período"
        ],
        "cta": {
          "label": "Comece seu teste grátis",
          "monthlyLabel": "Começar teste grátis de 3 dias",
          "yearlyLabel": "Começar teste grátis de 7 dias",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Família",
        "price": "Grátis",
        "period": "para a família toda",
        "badge": "Casa inteira",
        "features": [
          "Membros da casa com acesso por função — sem limite de membros",
          "Funções de proprietário, membro e convidado",
          "Permissões de controle, convite e configurações por membro",
          "Cenas e automações sincronizadas entre os seus próprios dispositivos conectados",
          "Ativo em todo o ecossistema (computador e celular)",
          "Totalmente grátis junto com a sua casa"
        ],
        "cta": {
          "label": "Comece com a Família",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Cancele quando quiser em Cobrança no app ou pela sua conta neste site. O cancelamento vale a partir do fim do período atual."
  },
  "downloads": {
    "heading": "Nativo em todo computador. À vontade no celular.",
    "lead": "Tudo é grátis. Escolha a versão para o seu aparelho.",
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
        "Android 8.0+ · APK assinado",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versão",
    "sizeLabel": "Tamanho",
    "webCard": {
      "title": "Uma conta, em todo o seu ecossistema",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Baixar o NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows e Mac podem avisar sobre “desenvolvedor desconhecido”, pois ainda não temos um certificado de assinatura pago. Baixe apenas deste site."
  },
  "faq": {
    "heading": "As perguntas importantes, respondidas.",
    "items": [
      [
        "Minha casa funciona sem internet?",
        "Sim. Luzes, cenas e tarefas agendadas continuam funcionando na rede de casa. Só a sincronização da conta e a IA precisam de internet."
      ],
      [
        "Preciso instalar o NEXUS ou ele roda no navegador?",
        "É preciso instalar: um programa para Windows, macOS e Linux, ou um app para Android. Não há versão no navegador."
      ],
      [
        "O que o plano NEXUS+ acrescenta?",
        "O controle essencial da casa inteligente — dispositivos e cômodos ilimitados, automações offline e painéis locais — é grátis. O NEXUS+ inclui tudo do plano Grátis, o NEXUS AI para cenas e perguntas em linguagem simples, 2.000 respostas por mês, conexões avançadas para adicionar dispositivos do Home Assistant e uma conta em todos os dispositivos, com teste de 3 dias no mensal ou de 7 dias no anual. Os comandos dos dispositivos continuam rodando localmente. As funções da casa estão incluídas sem custo extra."
      ],
      [
        "A qual conta pertence a minha assinatura NEXUS+?",
        "Ao e-mail usado no checkout. Entre neste site ou no app antes de pagar: o checkout abre então com o e-mail da sua conta já preenchido, e a assinatura aparece em todos os dispositivos em que você entrar. O NEXUS+ não pode ser comprado sem uma conta. Se você pagar com outro e-mail, a assinatura fica guardada nesse e-mail e não aparecerá na sua conta até que você entre com ele."
      ],
      [
        "Quais dispositivos e ecossistemas são compatíveis?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue e Home Assistant; no computador também TP-Link Kasa, Yeelight, WiZ e Wake-on-LAN. Aparelhos Matter e Zigbee conectam pelo Home Assistant. Nem todos os modelos foram testados."
      ],
      [
        "Como as câmeras de segurança e os sensores são integrados?",
        "Sensores de movimento e de porta compatíveis podem enviar notificações. Ainda não há imagem de câmera ao vivo."
      ],
      [
        "Posso cancelar o NEXUS+ a qualquer momento?",
        "Sim, sem complicação e sem compromisso. Você pode cancelar com um único clique a qualquer momento: nas configurações de Conta e cobrança do app, pelo nosso site ou direto pelo link do pedido no recibo enviado por e-mail. Seus benefícios premium continuam ativos até o fim do ciclo de cobrança, sem novas cobranças."
      ],
      [
        "Posso controlar minha casa quando estou fora?",
        "Não diretamente: o NEXUS funciona na rede de casa. Para conectar de fora é preciso uma VPN. Nunca abra seus aparelhos direto para a internet."
      ],
      [
        "Existe uma versão para iPhone?",
        "Não há app na App Store. Instalar por conta própria no iPhone exige um Mac e conhecimento técnico, e isso ainda não foi testado."
      ],
      [
        "Preciso de uma conta? O que acontece se o servidor ficar fora do ar?",
        "Sim, uma conta de e-mail grátis. Se nosso servidor cair, seus aparelhos continuam funcionando em casa; só param a sincronização, a Família e a IA."
      ],
      [
        "Posso fazer backup das minhas configurações e levá-las para outro dispositivo?",
        "Sim. Salve um arquivo de backup em Ajustes e carregue no outro aparelho. As senhas dos aparelhos não vão no arquivo, então você digita de novo."
      ],
      [
        "Por que o Windows me avisa ao executar o instalador?",
        "Ainda não temos um certificado de assinatura pago, por isso o Windows pode mostrar “editor desconhecido”. Baixe apenas deste site."
      ]
    ]
  },
  "about": {
    "title": "Sobre o NEXUS",
    "lead": "Uma plataforma de casa inteligente independente e com foco local, projetada para velocidade, privacidade absoluta e posse real do hardware. Ao conversar diretamente com os seus dispositivos pela sua própria rede doméstica, o NEXUS acaba de vez com a dependência de uma nuvem.",
    "manifesto": {
      "heading": "Por que criamos o NEXUS",
      "text": "Muitos produtos de casa inteligente param sem internet, cobram assinatura e enviam dados da sua casa para servidores próprios. Acender uma luz não deveria precisar de internet. Criamos o NEXUS para que o controle e os dados fiquem com você."
    },
    "pillars": [
      {
        "title": "Velocidade com foco local",
        "desc": "Os comandos vão direto ao aparelho. Você não espera um servidor distante."
      },
      {
        "title": "Privacidade sem concessões",
        "desc": "Seus hábitos não são vendidos nem usados em anúncios. Os comandos ficam em casa; a conta guarda só o necessário para suas telas ficarem iguais."
      },
      {
        "title": "Sem dependência de fornecedor",
        "desc": "Primeiro os protocolos locais abertos: Shelly, Philips Hue, ESPHome, Tasmota e WLED respondem diretamente ao NEXUS, e todo o resto entra pelo seu próprio servidor Home Assistant em vez de uma nuvem de fabricante."
      },
      {
        "title": "Aberto e honesto",
        "desc": "O gerenciamento essencial da casa inteligente é totalmente grátis e ilimitado para sempre. O NEXUS+ é o plano do NEXUS AI e ajuda a cobrir esse uso da nuvem."
      }
    ],
    "architecture": {
      "heading": "Projetado para a confiabilidade",
      "lead": "O NEXUS mantém um mecanismo leve para computador na bandeja do sistema, para que agendamentos e regras de sensores continuem sendo avaliados enquanto o computador estiver ligado, e o app para celular abre direto na mesma rede local.",
      "items": [
        {
          "icon": "layers",
          "title": "Computador",
          "desc": "O programa para Windows, macOS e Linux fica aberto em segundo plano e faz as tarefas agendadas. A versão para Mac não é assinada e pode mostrar um aviso."
        },
        {
          "icon": "wifi",
          "title": "Celular",
          "desc": "O app Android mostra os mesmos aparelhos da sua casa. Não há app para iPhone na App Store."
        },
        {
          "icon": "lock",
          "title": "Conta",
          "desc": "Uma conta é necessária para que cômodos, dispositivos e cenas sejam os mesmos em todas as telas. Os comandos dos dispositivos não saem da sua rede doméstica."
        }
      ]
    },
    "linksTitle": "Links úteis"
  },
  "footer": {
    "tagline": "Controle sua casa em um só lugar. Os comandos vão direto aos aparelhos pela rede de casa.",
    "product": "Produto",
    "productLinks": [
      [
        "Recursos",
        "#features"
      ],
      [
        "Preços",
        "#pricing"
      ],
      [
        "Baixar",
        "#downloads"
      ],
      [
        "Perguntas frequentes",
        "#faq"
      ],
      [
        "Sobre",
        "/about"
      ]
    ],
    "account": "Clientes e suporte",
    "accountLinks": [
      [
        "Contato e suporte técnico",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Notas de versão e comunidade",
        RELEASES_URL
      ],
      [
        "Baixar os apps",
        "#downloads"
      ]
    ],
    "legal": "Jurídico",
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
        "Assinatura de código",
        "/code-signing"
      ],
      [
        "Contribuir",
        "/contribute"
      ]
    ],
    "rights": "Todos os direitos reservados.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
