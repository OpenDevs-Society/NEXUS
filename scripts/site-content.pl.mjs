import { RELEASES_URL } from "./site-constants.mjs";

export const pl = {
  "title": "NEXUS — Twój inteligentny dom, zarządzany w Twojej własnej sieci",
  "ogImageAlt": "Ekosystem inteligentnego domu NEXUS na komputerach i urządzeniach mobilnych",
  "description": "Steruj inteligentnymi urządzeniami w jednej aplikacji. Polecenia idą prosto do urządzeń przez sieć domową. Za darmo na Windows, macOS, Linux i Android.",
  "nav": [
    [
      "#features",
      "Funkcje"
    ],
    [
      "#how",
      "Jak to działa"
    ],
    [
      "#integrations",
      "Integracje"
    ],
    [
      "#pricing",
      "Cennik"
    ],
    [
      "#downloads",
      "Pobierz"
    ],
    [
      "#faq",
      "FAQ"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Inteligentny dom oparty na lokalnej sieci",
    "h1a": "Twój dom.",
    "h1b": "Cicho pod Twoją kontrolą.",
    "lead": "Światła, klimat, zasłony i czujniki w jednej aplikacji. Polecenia idą prosto do urządzeń przez sieć domową: szybko i bez internetu.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Najnowsza wersja",
    "shotAlt": "Interfejs NEXUS i centrum kontrolne",
    "trust": [
      "Bezpłatne, nieograniczone urządzenia",
      "Do kontroli nie jest potrzebna chmura",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Szybko, prosto i po Twojemu.",
    "lead": "Każdy stan urządzenia, wskaźnik zużycia energii i zautomatyzowana scena działa bezpośrednio w Twojej lokalnej sieci bez zależności od zewnętrznej chmury.",
    "items": [
      [
        "zap",
        "Reaktywne automatyzacje",
        "Scenariusze wyzwalane czasem i zachodem słońca wykonują się bezpośrednio na Twoim lokalnym sprzęcie — kontynuując niezawodnie w tle na komputerze stacjonarnym."
      ],
      [
        "gauge",
        "Odczyty energii na żywo",
        "Odczytuj w czasie rzeczywistym moc i zużycie energii bezpośrednio z obsługiwanych inteligentnych gniazdek i wyłączników w swojej lokalnej sieci."
      ],
      [
        "wifi",
        "Szybkość sieci lokalnej",
        "Polecenie idzie prosto do urządzenia, bez internetu po drodze. Dotykasz i działa."
      ],
      [
        "lock",
        "Prywatność wbudowana w projekt",
        "Polecenia nie opuszczają domu. Konto utrzymuje te same dane na ekranach, a inni użytkownicy ich nie widzą."
      ],
      [
        "sparkles",
        "Inteligencja AI NEXUS",
        "Lokalne polecenia smart home są natychmiastowe i zawsze darmowe. Opcjonalny asystent AI w chmurze zapewnia inteligentne sugestie zawsze, gdy potrzebujesz wskazówek."
      ],
      [
        "layers",
        "Działa z wieloma markami",
        "Obsługiwane marki łączą się bezpośrednio. Jeśli używasz Home Assistant, możesz przez niego dodać inne urządzenia."
      ]
    ]
  },
  "how": {
    "heading": "Od pobrania do połączenia w kilka minut.",
    "steps": [
      [
        "1",
        "Zainstaluj i otwórz",
        "Pobierz rodzimy instalator dla swojej platformy (Windows, Linux lub Android). Następnie zaloguj się — konto jest wymagane do korzystania z NEXUS, a także synchronizuje ustawienia między twoimi ekranami."
      ],
      [
        "2",
        "Dodaj swoje urządzenia",
        "Wybierz swoją markę, zeskanuj lokalną sieć lub wprowadź adres IP. Marki z bezpośrednim łącznikiem używają własnego protokołu — bez chmury dostawcy na tej ścieżce."
      ],
      [
        "3",
        "Ciesz się swoim domem",
        "Sceny, zaplanowane automatyzacje i rzeczywiste odczyty energii — zunifikowana kontrola na komputerze i urządzeniach mobilnych."
      ]
    ]
  },
  "integrations": {
    "heading": "Działa z tym, co już masz.",
    "lead": "Najpierw darmowe protokoły lokalne. Wszystko, co nie ma bezpośredniego łącznika, nadal działa przez mostek Home Assistant.",
    "groups": [
      [
        "Na komputerze i telefonie",
        [
          "Shelly Gen1 i Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Mostek Philips Hue",
          "Home Assistant"
        ]
      ],
      [
        "Lokalna sieć, bez konta lub klucza — aplikacja na komputer",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (tryb DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Brakuje czegoś? Poproś o łącznik",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Bezpłatne w użyciu. NEXUS+, gdy chcesz więcej",
    "lead": "",
    "currencyNote": "Ceny w USD",
    "plans": [
      {
        "name": "Darmowe",
        "price": "$0",
        "period": "forever",
        "features": [
          "Nieograniczona liczba urządzeń i pokoi w każdym obsługiwanym lokalnym protokole",
          "Działa w domu nawet bez internetu",
          "30 codziennych poleceń NEXUS AI i działań urządzeń",
          "Zaplanowane lokalne automatyzacje i niestandardowe sceny",
          "Synchronizacja konta między wieloma urządzeniami (pokoje, urządzenia, sceny)",
          "100% prywatne: brak śledzenia, brak zbierania danych"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "za miesiąc",
        "badge": "Najbardziej popularne",
        "features": [
          "Wszystko z darmowego planu, plus:",
          "2 000 odpowiedzi NEXUS AI miesięcznie zamiast 30 dziennie",
          "Poproś NEXUS AI o ustawienie scen i odpowiedzi w prostym języku",
          "Jedno konto, ważne na każdym urządzeniu NEXUS",
          "Bezpłatna wersja próbna — 3 dni miesięcznie, 7 dni rocznie; anuluj po zakończeniu okresu"
        ],
        "cta": {
          "label": "Rozpocznij bezpłatną wersję próbną",
          "monthlyLabel": "Rozpocznij 3-dniową bezpłatną wersję próbną",
          "yearlyLabel": "Rozpocznij 7-dniową bezpłatną wersję próbną",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Rodzina",
        "price": "Darmowy",
        "period": "dla całej rodziny",
        "badge": "Cały dom",
        "features": [
          "Członkowie gospodarstwa domowego z dostępem opartym na rolach — brak limitu członków",
          "Role właściciela, członka i gościa",
          "Kontrola, zapraszanie i uprawnienia ustawień dla każdego członka",
          "Sceny i automatyzacje synchronizują się na wszystkich urządzeniach, na których jesteś zalogowany",
          "Aktywne w całym ekosystemie (komputer i urządzenia mobilne)",
          "Całkowicie darmowe w Twoim domu"
        ],
        "cta": {
          "label": "Zacznij od Rodziny",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Anuluj w dowolnym momencie w Ustawieniach płatności w aplikacji lub na swoim koncie na tej stronie. Anulowanie wchodzi w życie na koniec bieżącego okresu."
  },
  "downloads": {
    "heading": "Natychmiastowo na każdym komputerze. W domu na Twoim telefonie.",
    "lead": "Wszystko jest darmowe. Wybierz wersję dla swojego urządzenia.",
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
        "Debian i Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · podpisany APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Wersja",
    "sizeLabel": "Rozmiar",
    "webCard": {
      "title": "Jedno konto, w całym Twoim ekosystemie",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Pobierz NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows i Mac mogą ostrzegać o „nieznanym deweloperze”, bo nie mamy jeszcze płatnego certyfikatu podpisu. Pobieraj tylko z tej strony."
  },
  "faq": {
    "heading": "Ważne pytania, odpowiedzi.",
    "items": [
      [
        "Czy mój dom działa bez internetu?",
        "Tak. Światła, sceny i zaplanowane zadania nadal działają w sieci domowej. Internetu wymagają tylko synchronizacja konta i AI."
      ],
      [
        "Czy muszę instalować NEXUS, czy działa on w przeglądarce?",
        "Trzeba zainstalować: program na Windows, macOS i Linux albo aplikację na Androida. Wersji w przeglądarce nie ma."
      ],
      [
        "Co dodaje plan NEXUS+?",
        "Podstawowa kontrola inteligentnego domu — nieograniczona liczba urządzeń, pokoi, automatyzacji offline i lokalnych pulpitów — jest bezpłatna. NEXUS+ zawiera wszystko w wersji Free, NEXUS AI do scen i pytań w języku naturalnym, 2000 odpowiedzi miesięcznie, zaawansowane połączenia do dodawania urządzeń Home Assistant oraz jedno konto na każdym urządzeniu, z 3-dniową wersją próbną miesięczną lub 7-dniową wersją próbną roczną. Polecenia urządzeń nadal działają lokalnie. Role w gospodarstwie domowym są wliczone w cenę Twojego domu bez dodatkowych kosztów."
      ],
      [
        "Do którego konta należy moje subskrypcja NEXUS+?",
        "Adres e-mail użyty przy finalizacji zakupu. Zaloguj się na tej stronie lub w aplikacji przed dokonaniem płatności: wtedy ekran finalizacji zakupu otwiera się z wypełnionym adresem e-mail twojego konta, a subskrypcja pojawia się na każdym urządzeniu, na którym się zalogujesz. NEXUS+ nie można kupić bez konta. Jeśli zapłacisz innym adresem e-mail, subskrypcja zostanie przypisana do tego adresu i nie pojawi się na twoim koncie, dopóki się nim nie zalogujesz."
      ],
      [
        "Które urządzenia i ekosystemy są obsługiwane?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue i Home Assistant; na komputerze także TP-Link Kasa, Yeelight, WiZ i Wake-on-LAN. Urządzenia Matter i Zigbee łączą się przez Home Assistant. Nie każdy model był testowany."
      ],
      [
        "Jak zintegrowane są kamery bezpieczeństwa i czujniki?",
        "Obsługiwane czujniki ruchu i drzwi mogą wysyłać powiadomienia. Podglądu z kamer na żywo jeszcze nie ma."
      ],
      [
        "Czy mogę anulować NEXUS+ w dowolnym momencie?",
        "Tak, całkowicie bezproblemowo, bez żadnych zobowiązań. Możesz anulować jednym kliknięciem w dowolnym momencie: z ustawień Konta i Rozliczeń w aplikacji, przez naszą stronę internetową lub bezpośrednio z linku zamówienia w wiadomości e-mail z potwierdzeniem płatności. Twoje korzyści premium pozostają aktywne do końca cyklu rozliczeniowego bez żadnych przyszłych opłat."
      ],
      [
        "Czy mogę sterować moim domem, gdy mnie nie ma?",
        "Nie bezpośrednio: NEXUS działa w sieci domowej. Aby połączyć się z zewnątrz, potrzebujesz VPN. Nigdy nie wystawiaj urządzeń prosto do internetu."
      ],
      [
        "Czy istnieje wersja na iPhone?",
        "W App Store nie ma aplikacji. Samodzielna instalacja na iPhonie wymaga Maca i wiedzy technicznej i nie została jeszcze sprawdzona."
      ],
      [
        "Czy potrzebuję konta? Co się stanie, jeśli serwer będzie niedostępny?",
        "Tak, darmowe konto e-mail. Gdy nasz serwer nie działa, urządzenia nadal działają w domu; wstrzymują się tylko synchronizacja, Rodzina i AI."
      ],
      [
        "Czy mogę zrobić kopię zapasową moich ustawień i przenieść je na inne urządzenie? Tak. Ustawienia mają sekcję kopii zapasowej, w której możesz wyeksportować swoje ustawienia i automatyzacje do pliku JSON i zaimportować go na innym urządzeniu lub po ponownej instalacji. Hasła, tokeny i lokalne klucze są usuwane z listy sparowanych urządzeń w pliku, więc należy je ponownie wprowadzić po przywróceniu. Zachowaj plik kopii zapasowej w tajemnicy. Czy mogę wyeksportować moje dane energetyczne?",
        "Tak. Zapisz plik kopii w Ustawieniach i wczytaj go na drugim urządzeniu. Haseł urządzeń nie ma w pliku, więc wpiszesz je ponownie."
      ],
      [
        "Dlaczego Windows ostrzega mnie podczas uruchamiania instalatora?",
        "Nie mamy jeszcze płatnego certyfikatu podpisu, więc Windows może pokazać „nieznany wydawca”. Pobieraj tylko z tej strony."
      ]
    ]
  },
  "about": {
    "title": "O NEXUS",
    "lead": "Niezależna, lokalna platforma inteligentnego domu zaprojektowana z myślą o szybkości, całkowitej prywatności i prawdziwej własności sprzętu. Dzięki komunikacji bezpośrednio z Twoimi urządzeniami przez własną sieć domową, NEXUS na zawsze eliminuje uzależnienie od chmury.",
    "manifesto": {
      "heading": "Dlaczego stworzyliśmy NEXUS",
      "text": "Wiele produktów smart home przestaje działać bez internetu, wymaga abonamentu i wysyła dane o domu na własne serwery. Zapalenie światła nie powinno wymagać internetu. Stworzyliśmy NEXUS, by kontrola i dane zostały u Ciebie."
    },
    "pillars": [
      {
        "title": "Lokalnie-przede wszystkim szybkość",
        "desc": "Polecenia idą prosto do urządzenia. Nie czekasz na daleki serwer."
      },
      {
        "title": "Bezkompromisowa prywatność",
        "desc": "Twoje nawyki nie są sprzedawane ani używane w reklamach. Polecenia zostają w domu; konto przechowuje tylko to, co potrzebne do zgodności ekranów."
      },
      {
        "title": "Brak uzależnienia od dostawcy",
        "desc": "Najpierw otwarte lokalne protokoły: Shelly, Philips Hue, ESPHome, Tasmota i WLED odpowiadają bezpośrednio na NEXUS, a wszystko inne łączy się przez twój własny serwer Home Assistant zamiast chmury dostawcy."
      },
      {
        "title": "Otwarcie i uczciwie",
        "desc": "Podstawowe zarządzanie inteligentnym domem jest całkowicie darmowe i nieograniczone na zawsze. NEXUS+ to plan NEXUS AI i pomaga pokryć koszty korzystania z chmury."
      }
    ],
    "architecture": {
      "heading": "Zaprojektowane dla niezawodności",
      "lead": "NEXUS utrzymuje lekkie silnik desktopowy w zasobniku systemowym, dzięki czemu harmonogramy i reguły czujników są nadal oceniane, gdy komputer jest włączony, a aplikacja mobilna otwiera się bezpośrednio w tej samej sieci lokalnej.",
      "items": [
        {
          "icon": "layers",
          "title": "Desktop",
          "desc": "Program na Windows, macOS i Linux działa w tle i wykonuje zaplanowane zadania. Wersja na Maca nie jest podpisana i może wyświetlić ostrzeżenie."
        },
        {
          "icon": "wifi",
          "title": "Telefon",
          "desc": "Aplikacja na Androida pokazuje te same urządzenia w domu. Nie ma aplikacji na iPhone w App Store."
        },
        {
          "icon": "lock",
          "title": "Konto",
          "desc": "Wymagane jest konto, aby pokoje, urządzenia i sceny były zgodne na każdym ekranie. Polecenia urządzeń nie opuszczają twojej sieci domowej."
        }
      ]
    },
    "linksTitle": "Praktyczne linki"
  },
  "footer": {
    "tagline": "Zarządzaj domem z jednego miejsca. Polecenia idą prosto do urządzeń przez sieć domową.",
    "product": "Produkt",
    "productLinks": [
      [
        "Funkcje",
        "#features"
      ],
      [
        "Cennik",
        "#pricing"
      ],
      [
        "Pobierz",
        "#downloads"
      ],
      [
        "FAQ",
        "#faq"
      ],
      [
        "O nas",
        "/about"
      ]
    ],
    "account": "Obsługa klienta & Wsparcie",
    "accountLinks": [
      [
        "Kontakt i wsparcie techniczne",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Notatki o wydaniu i społeczność",
        RELEASES_URL
      ],
      [
        "Pobierz aplikacje",
        "#downloads"
      ]
    ],
    "legal": "Prawo",
    "legalLinks": [
      [
        "Prywatność",
        "/privacy"
      ],
      [
        "Warunki",
        "/terms"
      ],
      [
        "Zwroty",
        "/refund"
      ],
      [
        "Podpisywanie kodu",
        "/code-signing"
      ],
      [
        "Współtwórz",
        "/contribute"
      ]
    ],
    "rights": "Wszelkie prawa zastrzeżone.",
    "langSwitchLabel": "Turecki",
    "langSwitchHref": "/tr/"
  }
};
