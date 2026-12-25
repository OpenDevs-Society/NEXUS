import { RELEASES_URL } from "./site-constants.mjs";

export const cs = {
  "title": "NEXUS — Váš chytrý domov, spravovaný ve vaší vlastní síti",
  "ogImageAlt": "Ekosystém chytré domácnosti NEXUS na počítači a v mobilu",
  "description": "Ovládejte chytrá zařízení z jedné aplikace. Příkazy jdou přímo do zařízení přes domácí síť. Zdarma pro Windows, macOS, Linux a Android.",
  "nav": [
    [
      "#features",
      "Funkce"
    ],
    [
      "#how",
      "Jak to funguje"
    ],
    [
      "#integrations",
      "Integrace"
    ],
    [
      "#pricing",
      "Ceník"
    ],
    [
      "#downloads",
      "Stažení"
    ],
    [
      "#faq",
      "Časté dotazy"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Chytrá domácnost nejdřív lokálně",
    "h1a": "Váš domov.",
    "h1b": "Nenápadně pod vaší kontrolou.",
    "lead": "Světla, klima, závěsy a senzory v jedné aplikaci. Příkazy jdou přímo do zařízení přes domácí síť: rychle a bez internetu.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Nejnovější verze",
    "shotAlt": "Rozhraní a ovládací centrum NEXUS",
    "trust": [
      "Zdarma, neomezený počet zařízení",
      "Ovládání nevyžaduje cloud",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Rychlé, jednoduché a vaše.",
    "lead": "Každý stav zařízení, údaj o spotřebě i automatizovaná scéna běží přímo ve vaší místní síti, bez závislosti na externím cloudu.",
    "items": [
      [
        "zap",
        "Pohotové automatizace",
        "Scénáře spouštěné časem nebo západem slunce se provádějí přímo na vašem lokálním hardwaru a na počítači spolehlivě běží na pozadí."
      ],
      [
        "gauge",
        "Údaje o energii živě",
        "Čtěte okamžitý příkon a spotřebu přímo z podporovaných chytrých zásuvek a spínačů ve své místní síti."
      ],
      [
        "wifi",
        "Rychlost místní sítě",
        "Příkaz jde rovnou do zařízení, ne přes internet. Klepnete a stane se."
      ],
      [
        "lock",
        "Soukromí už od návrhu",
        "Příkazy neopouštějí váš domov. Účet udržuje obrazovky stejné a ostatní uživatelé do něj nevidí."
      ],
      [
        "sparkles",
        "Inteligence NEXUS AI",
        "Lokální příkazy chytré domácnosti jsou okamžité a navždy zdarma. Volitelný cloudový asistent s umělou inteligencí nabízí chytré návrhy, kdykoli potřebujete poradit."
      ],
      [
        "layers",
        "Funguje s mnoha značkami",
        "Podporované značky se připojí přímo. Používáte-li Home Assistant, můžete přes něj přidat další zařízení."
      ]
    ]
  },
  "how": {
    "heading": "Od stažení k připojení za pár minut.",
    "steps": [
      [
        "1",
        "Nainstalujte a otevřete",
        "Stáhněte si nativní instalátor pro svou platformu (Windows, Linux nebo Android). Poté se přihlaste — k používání NEXUS je potřeba účet, který zároveň synchronizuje nastavení mezi vašimi obrazovkami."
      ],
      [
        "2",
        "Přidejte svá zařízení",
        "Vyberte značku, prohledejte místní síť nebo zadejte IP adresu. Značky s přímým konektorem mluví svým vlastním protokolem — bez cloudu výrobce na této cestě."
      ],
      [
        "3",
        "Žijte svůj domov",
        "Scény, plánované automatizace a skutečné údaje o spotřebě energie — jednotné ovládání na počítači i v mobilu."
      ]
    ]
  },
  "integrations": {
    "heading": "Funguje s tím, co už máte.",
    "lead": "Nejdřív bezplatné lokální protokoly. Cokoli bez přímého konektoru stále funguje přes most Home Assistant.",
    "groups": [
      [
        "Na počítači i telefonu",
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
        "Místní síť, bez účtu a klíče — desktopová aplikace",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (režim DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Něco chybí? Požádejte o konektor",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Zdarma k použití. NEXUS+, když chcete víc",
    "lead": "",
    "currencyNote": "Ceny v USD",
    "plans": [
      {
        "name": "Zdarma",
        "price": "$0",
        "period": "navždy",
        "features": [
          "Neomezený počet zařízení a místností napříč všemi podporovanými lokálními protokoly",
          "Funguje doma i bez internetu",
          "30 denních příkazů a akcí zařízení s NEXUS AI",
          "Plánované lokální automatizace a vlastní scény",
          "Synchronizace účtu mezi zařízeními (místnosti, zařízení, scény)",
          "100% soukromí: žádné sledování ani sbírání dat"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "měsíčně",
        "badge": "Nejoblíbenější",
        "features": [
          "Vše z úrovně Free a navíc:",
          "2 000 odpovědí NEXUS AI měsíčně místo 30 denně",
          "Požádejte NEXUS AI o nastavení scén a odpovědi běžným jazykem",
          "Jeden účet platný na každém zařízení NEXUS",
          "Zkušební doba zdarma — 3 dny u měsíčního, 7 dní u ročního plánu; zrušení ke konci období"
        ],
        "cta": {
          "label": "Začněte zkušební dobu zdarma",
          "monthlyLabel": "Začít 3denní zkušební dobu zdarma",
          "yearlyLabel": "Začít 7denní zkušební dobu zdarma",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Rodina",
        "price": "Zdarma",
        "period": "pro celou rodinu",
        "badge": "Celý domov",
        "features": [
          "Členové domácnosti s přístupem podle rolí — bez omezení počtu členů",
          "Role vlastníka, člena a hosta",
          "Oprávnění k ovládání, pozvánkám a nastavení pro každého člena",
          "Scény a automatizace se synchronizují mezi vašimi vlastními přihlášenými zařízeními",
          "Aktivní v celém ekosystému (počítač i mobil)",
          "Zcela zdarma k vašemu domovu"
        ],
        "cta": {
          "label": "Začněte s Family",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Zrušit můžete kdykoli v části Fakturace v aplikaci nebo ve svém účtu na tomto webu. Zrušení nabývá účinnosti na konci aktuálního období."
  },
  "downloads": {
    "heading": "Nativně na každém počítači. Jako doma v mobilu.",
    "lead": "Všechno je zdarma. Vyberte verzi pro své zařízení.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64bitový",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian a Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · podepsané APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Verze",
    "sizeLabel": "Velikost",
    "webCard": {
      "title": "Jeden účet pro celý váš ekosystém",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Stáhnout NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows a Mac mohou upozornit na „neznámého vývojáře“, protože zatím nemáme placený podpisový certifikát. Stahujte jen z tohoto webu."
  },
  "faq": {
    "heading": "Důležité otázky, jasné odpovědi.",
    "items": [
      [
        "Funguje můj domov bez internetu?",
        "Ano. Světla, scény a naplánované úkoly fungují v domácí síti dál. Internet potřebuje jen synchronizace účtu a AI."
      ],
      [
        "Musím NEXUS instalovat, nebo běží v prohlížeči?",
        "Je potřeba instalace: program pro Windows, macOS a Linux, nebo aplikace pro Android. Verze v prohlížeči není."
      ],
      [
        "Co přináší plán NEXUS+?",
        "Základní ovládání chytré domácnosti — neomezený počet zařízení, místností, offline automatizace a lokální přehledy — je zdarma. NEXUS+ zahrnuje vše z Free, NEXUS AI pro scény a otázky běžným jazykem, 2 000 odpovědí měsíčně, pokročilá připojení pro přidávání zařízení z Home Assistant a jeden účet na každém zařízení, se zkušební dobou 3 dny u měsíčního nebo 7 dní u ročního plánu. Příkazy zařízením se stále provádějí lokálně. Role v domácnosti jsou součástí vašeho domova bez příplatku."
      ],
      [
        "Ke kterému účtu patří moje předplatné NEXUS+?",
        "K e-mailové adrese použité při platbě. Před platbou se přihlaste na tomto webu nebo v aplikaci: platba se pak otevře s předvyplněným e-mailem vašeho účtu a předplatné se zobrazí na každém zařízení, na kterém se přihlásíte. NEXUS+ nelze koupit bez účtu. Pokud zaplatíte jiným e-mailem, předplatné se uloží pod tímto e-mailem a ve vašem účtu se neobjeví, dokud se pod ním nepřihlásíte."
      ],
      [
        "Která zařízení a ekosystémy jsou podporovány?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue a Home Assistant; na počítači také TP-Link Kasa, Yeelight, WiZ a Wake-on-LAN. Zařízení Matter a Zigbee se připojují přes Home Assistant. Ne každý model byl vyzkoušen."
      ],
      [
        "Jak se integrují bezpečnostní kamery a senzory?",
        "Podporované pohybové a dveřní senzory mohou posílat upozornění. Živý obraz z kamer zatím není."
      ],
      [
        "Mohu NEXUS+ kdykoli zrušit?",
        "Ano, zcela bez potíží a bez závazků. Zrušit můžete jedním kliknutím kdykoli: v nastavení Účet a fakturace v aplikaci, přes náš web nebo přímo z odkazu na objednávku v e-mailové účtence. Prémiové výhody zůstávají aktivní do konce fakturačního cyklu a žádné další platby už se nestrhávají."
      ],
      [
        "Mohu ovládat domov, když jsem pryč?",
        "Přímo ne: NEXUS funguje v domácí síti. Pro připojení zvenčí potřebujete VPN. Nikdy nevystavujte zařízení přímo do internetu."
      ],
      [
        "Existuje verze pro iPhone?",
        "V App Store aplikace není. Vlastní instalace na iPhone vyžaduje Mac a technické znalosti a zatím nebyla vyzkoušena."
      ],
      [
        "Potřebuji účet? Co když server nefunguje?",
        "Ano, bezplatný e-mailový účet. Když náš server nefunguje, zařízení doma běží dál; pozastaví se jen synchronizace, Rodina a AI."
      ],
      [
        "Mohu zálohovat nastavení a přenést je na jiné zařízení?",
        "Ano. V Nastavení uložte záložní soubor a načtěte ho na druhém zařízení. Hesla zařízení v souboru nejsou, zadáte je znovu."
      ],
      [
        "Proč mě Windows při spuštění instalátoru varuje?",
        "Zatím nemáme placený podpisový certifikát, proto může Windows hlásit „neznámý vydavatel“. Stahujte jen z tohoto webu."
      ]
    ]
  },
  "about": {
    "title": "O NEXUS",
    "lead": "Nezávislá chytrá domácnost s principem „nejdřív lokálně“, navržená pro rychlost, absolutní soukromí a skutečné vlastnictví hardwaru. Tím, že mluví přímo s vašimi zařízeními přes vaši domácí síť, NEXUS navždy odstraňuje závislost na cloudu.",
    "manifesto": {
      "heading": "Proč jsme vytvořili NEXUS",
      "text": "Mnoho chytrých výrobků bez internetu nefunguje, chce předplatné a posílá údaje o domácnosti na své servery. Rozsvítit světlo by internet vyžadovat nemělo. NEXUS jsme vytvořili, aby ovládání i údaje zůstaly u vás."
    },
    "pillars": [
      {
        "title": "Rychlost nejdřív lokálně",
        "desc": "Příkazy jdou rovnou do zařízení. Nečekáte na vzdálený server."
      },
      {
        "title": "Soukromí bez kompromisů",
        "desc": "Vaše zvyky neprodáváme ani nepoužíváme pro reklamu. Příkazy zůstávají doma; v účtu je jen to, co sjednocuje vaše obrazovky."
      },
      {
        "title": "Bez závislosti na výrobci",
        "desc": "Nejdřív otevřené lokální protokoly: Shelly, Philips Hue, ESPHome, Tasmota a WLED odpovídají NEXUS přímo a vše ostatní se připojuje přes váš vlastní server Home Assistant místo cloudu výrobce."
      },
      {
        "title": "Otevřeně a poctivě",
        "desc": "Základní správa chytré domácnosti je navždy zcela zdarma a bez omezení. NEXUS+ je plán NEXUS AI a pomáhá pokrýt toto využití cloudu."
      }
    ],
    "architecture": {
      "heading": "Navrženo pro spolehlivost",
      "lead": "NEXUS drží lehký desktopový modul v oznamovací oblasti, aby se plány a pravidla senzorů vyhodnocovaly, dokud je počítač zapnutý, a mobilní aplikace se otevírá přímo nad stejnou místní sítí.",
      "items": [
        {
          "icon": "layers",
          "title": "Počítač",
          "desc": "Program pro Windows, macOS a Linux běží na pozadí a plní naplánované úkoly. Verze pro Mac není podepsaná a může zobrazit varování."
        },
        {
          "icon": "wifi",
          "title": "Telefon",
          "desc": "Aplikace pro Android ukazuje stejná zařízení doma. Aplikace pro iPhone v App Store není."
        },
        {
          "icon": "lock",
          "title": "Účet",
          "desc": "Účet je potřeba, aby místnosti, zařízení a scény odpovídaly na každé obrazovce. Příkazy zařízením neopouštějí vaši domácí síť."
        }
      ]
    },
    "linksTitle": "Užitečné odkazy"
  },
  "footer": {
    "tagline": "Ovládejte domácnost z jednoho místa. Příkazy jdou přímo do zařízení přes domácí síť.",
    "product": "Produkt",
    "productLinks": [
      [
        "Funkce",
        "#features"
      ],
      [
        "Ceník",
        "#pricing"
      ],
      [
        "Stažení",
        "#downloads"
      ],
      [
        "Časté dotazy",
        "#faq"
      ],
      [
        "O nás",
        "/about"
      ]
    ],
    "account": "Zákazníci a podpora",
    "accountLinks": [
      [
        "Kontakt a technická podpora",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Poznámky k vydání a komunita",
        RELEASES_URL
      ],
      [
        "Stáhnout aplikace",
        "#downloads"
      ]
    ],
    "legal": "Právní informace",
    "legalLinks": [
      [
        "Soukromí",
        "/privacy"
      ],
      [
        "Podmínky",
        "/terms"
      ],
      [
        "Vrácení peněz",
        "/refund"
      ],
      [
        "Podepisování kódu",
        "/code-signing"
      ],
      [
        "Přispějte",
        "/contribute"
      ]
    ],
    "rights": "Všechna práva vyhrazena.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
