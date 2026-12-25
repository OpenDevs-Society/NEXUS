import { RELEASES_URL } from "./site-constants.mjs";

export const sw = {
  "title": "NEXUS — Nyumba yako janja, inayodhibitiwa kwenye mtandao wako mwenyewe",
  "ogImageAlt": "Mfumo wa nyumba janja wa NEXUS kwenye kompyuta na simu",
  "description": "Dhibiti vifaa mahiri kutoka programu moja. Amri huenda moja kwa moja kwenye vifaa kupitia mtandao wa nyumbani. Bure kwa Windows, macOS, Linux na Android.",
  "nav": [
    [
      "#features",
      "Vipengele"
    ],
    [
      "#how",
      "Jinsi inavyofanya kazi"
    ],
    [
      "#integrations",
      "Miunganisho"
    ],
    [
      "#pricing",
      "Bei"
    ],
    [
      "#downloads",
      "Pakua"
    ],
    [
      "#faq",
      "Maswali"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Nyumba janja inayotanguliza mtandao wa ndani",
    "h1a": "Nyumba yako.",
    "h1b": "Kimya kimya chini ya udhibiti wako.",
    "lead": "Taa, hewa, mapazia na vihisi katika programu moja. Amri huenda moja kwa moja kwenye vifaa kupitia mtandao wa nyumbani: haraka na bila intaneti.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Toleo jipya zaidi",
    "shotAlt": "Kiolesura na kituo cha udhibiti cha NEXUS",
    "trust": [
      "Bure, vifaa bila kikomo",
      "Hakuna wingu linalohitajika kwa udhibiti",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Haraka, rahisi na mikononi mwako.",
    "lead": "Kila hali ya kifaa, kipimo cha umeme, na onyesho la otomatiki hufanya kazi moja kwa moja kwenye mtandao wako wa ndani bila kutegemea wingu la nje.",
    "items": [
      [
        "zap",
        "Otomatiki za haraka",
        "Matukio yanayoanzishwa kwa wakati au machweo hutekelezwa moja kwa moja kwenye vifaa vyako vya ndani — na huendelea kwa uhakika chinichini kwenye kompyuta."
      ],
      [
        "gauge",
        "Usomaji wa nishati wa moja kwa moja",
        "Soma wati na matumizi ya umeme wa wakati halisi moja kwa moja kutoka kwa plagi na swichi janja zinazotumika kwenye mtandao wako wa ndani."
      ],
      [
        "wifi",
        "Kasi ya mtandao wa ndani",
        "Amri yako huenda moja kwa moja kwenye kifaa, si kupitia intaneti. Gusa na inatokea."
      ],
      [
        "lock",
        "Faragha kwa muundo",
        "Amri za vifaa hazitoki nyumbani kwako. Akaunti huweka skrini zako sawa, na watumiaji wengine hawawezi kuona yaliyomo."
      ],
      [
        "sparkles",
        "Akili ya NEXUS AI",
        "Amri za ndani za nyumba janja ni za papo hapo na bure milele. Msaidizi wa hiari wa AI wa wingu hutoa mapendekezo janja kila unapohitaji mwongozo."
      ],
      [
        "layers",
        "Inafanya kazi na chapa nyingi",
        "Chapa zinazotumika huunganishwa moja kwa moja. Ukitumia Home Assistant, unaweza kuongeza vifaa vingine kupitia hiyo."
      ]
    ]
  },
  "how": {
    "heading": "Kutoka kupakua hadi kuunganishwa kwa dakika chache.",
    "steps": [
      [
        "1",
        "Sakinisha na ufungue",
        "Pakua kisakinishi asilia cha jukwaa lako (Windows, Linux au Android). Kisha ingia — akaunti inahitajika ili kutumia NEXUS, na pia husawazisha mipangilio kwenye skrini zako zote."
      ],
      [
        "2",
        "Ongeza vifaa vyako",
        "Chagua chapa yako, changanua mtandao wa ndani au weka anwani ya IP. Chapa zenye kiunganishi cha moja kwa moja huzungumza itifaki yake yenyewe — hakuna wingu la mtengenezaji katika njia hiyo."
      ],
      [
        "3",
        "Ishi nyumba yako",
        "Maonyesho, otomatiki zilizopangwa na usomaji halisi wa nishati — udhibiti wa pamoja kwenye kompyuta na simu."
      ]
    ]
  },
  "integrations": {
    "heading": "Inafanya kazi na ulichonacho tayari.",
    "lead": "Itifaki za bure na za ndani kwanza. Kisicho na kiunganishi cha moja kwa moja bado kinafanya kazi kupitia daraja la Home Assistant.",
    "groups": [
      [
        "Kwenye kompyuta na simu",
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
        "Mtandao wa ndani, bila akaunti wala ufunguo — programu ya kompyuta",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (hali ya DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Kuna kinachokosekana? Omba kiunganishi",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Bure kutumia. NEXUS+ unapotaka zaidi",
    "lead": "",
    "currencyNote": "Bei ni kwa USD",
    "plans": [
      {
        "name": "Bure",
        "price": "$0",
        "period": "milele",
        "features": [
          "Vifaa na vyumba bila kikomo kwenye kila itifaki ya ndani inayotumika",
          "Inafanya kazi nyumbani hata bila intaneti",
          "Amri 30 za kila siku za NEXUS AI na vitendo vya vifaa",
          "Otomatiki za ndani zilizopangwa na maonyesho maalum",
          "Usawazishaji wa akaunti kwenye vifaa vingi (vyumba, vifaa, maonyesho)",
          "Faragha 100%: hakuna ufuatiliaji, hakuna ukusanyaji wa data"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "kwa mwezi",
        "badge": "Maarufu zaidi",
        "features": [
          "Kila kitu katika kiwango cha Bure, pamoja na:",
          "Majibu 2,000 ya NEXUS AI kwa mwezi badala ya 30 kwa siku",
          "Muulize NEXUS AI aweke maonyesho na ajibu kwa lugha ya kawaida",
          "Akaunti moja, inayofaa kwenye kila kifaa cha NEXUS",
          "Jaribio la bure — siku 3 kwa mwezi, siku 7 kwa mwaka; ghairi mwishoni mwa kipindi"
        ],
        "cta": {
          "label": "Anza jaribio lako la bure",
          "monthlyLabel": "Anza jaribio la bure la siku 3",
          "yearlyLabel": "Anza jaribio la bure la siku 7",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Familia",
        "price": "Bure",
        "period": "kwa familia nzima",
        "badge": "Nyumba nzima",
        "features": [
          "Wanakaya wenye ufikiaji kulingana na majukumu — hakuna kikomo cha wanachama",
          "Majukumu ya mmiliki, mwanachama na mgeni",
          "Ruhusa za udhibiti, mialiko na mipangilio kwa kila mwanachama",
          "Maonyesho na otomatiki husawazishwa kwenye vifaa vyako ulivyoingia navyo",
          "Inatumika katika mfumo mzima (kompyuta na simu)",
          "Bure kabisa pamoja na nyumba yako"
        ],
        "cta": {
          "label": "Anza na Familia",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Ghairi wakati wowote kupitia Bili ndani ya programu au kutoka kwenye akaunti yako kwenye tovuti hii. Kughairi kunaanza kutumika mwishoni mwa kipindi cha sasa."
  },
  "downloads": {
    "heading": "Asilia kwenye kila kompyuta. Nyumbani kwenye simu yako.",
    "lead": "Kila kitu ni bure. Chagua toleo la kifaa chako.",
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
        "Debian na Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · APK iliyotiwa saini",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Toleo",
    "sizeLabel": "Ukubwa",
    "webCard": {
      "title": "Akaunti moja, katika mfumo wako wote",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Pakua NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows na Mac zinaweza kuonya kuhusu “msanidi asiyejulikana” kwa sababu bado hatuna cheti cha kulipia cha kutia sahihi. Pakua kutoka tovuti hii tu."
  },
  "faq": {
    "heading": "Maswali muhimu, yamejibiwa.",
    "items": [
      [
        "Je, nyumba yangu inafanya kazi bila intaneti?",
        "Ndiyo. Taa, mandhari na kazi zilizopangwa huendelea kwenye mtandao wa nyumbani. Kusawazisha akaunti na AI pekee ndiyo huhitaji intaneti."
      ],
      [
        "Je, ninahitaji kusakinisha NEXUS, au inafanya kazi kwenye kivinjari?",
        "Ni lazima kusakinisha: programu ya Windows, macOS na Linux, au ya Android. Hakuna toleo la kivinjari."
      ],
      [
        "Mpango wa NEXUS+ unaongeza nini?",
        "Udhibiti msingi wa nyumba janja — vifaa vingi bila kikomo, vyumba, otomatiki zisizohitaji intaneti na dashibodi za ndani — ni bure. NEXUS+ inajumuisha kila kitu katika Bure, NEXUS AI kwa maonyesho na maswali kwa lugha ya kawaida, majibu 2,000 kwa mwezi, miunganisho ya hali ya juu ya kuongeza vifaa vya Home Assistant, na akaunti moja kwenye kila kifaa, pamoja na jaribio la siku 3 kwa mwezi au siku 7 kwa mwaka. Amri za vifaa bado hufanya kazi ndani. Majukumu ya kaya yamejumuishwa na nyumba yako bila gharama ya ziada."
      ],
      [
        "Usajili wangu wa NEXUS+ unahusiana na akaunti gani?",
        "Anwani ya barua pepe iliyotumika wakati wa kulipa. Ingia kwenye tovuti hii au kwenye programu kabla ya kulipa: ukurasa wa malipo kisha hufunguka ukiwa na barua pepe ya akaunti yako tayari, na usajili huonekana kwenye kila kifaa unachoingia. NEXUS+ haiwezi kununuliwa bila akaunti. Ukilipa kwa barua pepe tofauti, usajili huhifadhiwa chini ya barua pepe hiyo na hautaonekana kwenye akaunti yako hadi uingie nayo."
      ],
      [
        "Ni vifaa na mifumo gani inayotumika?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue na Home Assistant; kwenye kompyuta pia TP-Link Kasa, Yeelight, WiZ na Wake-on-LAN. Vifaa vya Matter na Zigbee huunganishwa kupitia Home Assistant. Si kila modeli imejaribiwa."
      ],
      [
        "Kamera za usalama na vihisi huunganishwaje?",
        "Vihisi vya mwendo na mlango vinavyotumika vinaweza kutuma arifa. Bado hakuna picha ya moja kwa moja ya kamera."
      ],
      [
        "Naweza kughairi NEXUS+ wakati wowote?",
        "Ndiyo, bila usumbufu wowote na bila ahadi. Unaweza kughairi kwa kubofya mara moja wakati wowote: kutoka kwenye mipangilio ya Akaunti na Bili ndani ya programu, kupitia tovuti yetu, au moja kwa moja kutoka kwenye kiungo cha agizo kilicho kwenye risiti ya barua pepe ya bili yako. Manufaa yako ya premium hubaki hai hadi mwisho wa mzunguko wako wa bili, bila malipo yoyote ya baadaye."
      ],
      [
        "Naweza kudhibiti nyumba yangu nikiwa mbali?",
        "Si moja kwa moja: NEXUS hufanya kazi kwenye mtandao wa nyumbani. Kuunganisha ukiwa nje unahitaji VPN. Usifungue kamwe vifaa moja kwa moja kwa intaneti."
      ],
      [
        "Je, kuna toleo la iPhone?",
        "Hakuna programu kwenye App Store. Kuisakinisha mwenyewe kwenye iPhone kunahitaji Mac na ujuzi wa kiufundi, na bado haijajaribiwa."
      ],
      [
        "Je, ninahitaji akaunti? Nini hutokea seva ikiwa chini?",
        "Ndiyo, akaunti ya barua pepe ya bure. Seva yetu ikiwa chini, vifaa vya nyumbani huendelea; usawazishaji, Familia na AI pekee husimama."
      ],
      [
        "Naweza kuhifadhi nakala ya mipangilio yangu na kuihamishia kifaa kingine?",
        "Ndiyo. Hifadhi faili ya nakala kwenye Mipangilio kisha ipakie kwenye kifaa kingine. Manenosiri ya vifaa hayamo kwenye faili, yaandike tena."
      ],
      [
        "Kwa nini Windows hunionya ninapoendesha kisakinishi?",
        "Bado hatuna cheti cha kulipia cha kutia sahihi, kwa hiyo Windows inaweza kuonyesha “mchapishaji asiyejulikana”. Pakua kutoka tovuti hii tu."
      ]
    ]
  },
  "about": {
    "title": "Kuhusu NEXUS",
    "lead": "Jukwaa huru la nyumba janja linalotanguliza mtandao wa ndani, lililobuniwa kwa kasi, faragha kamili na umiliki halisi wa vifaa. Kwa kuzungumza moja kwa moja na vifaa vyako kupitia mtandao wako wa nyumbani, NEXUS huondoa kabisa kufungwa na wingu.",
    "manifesto": {
      "heading": "Kwa nini tulijenga NEXUS",
      "text": "Bidhaa nyingi za nyumba mahiri huacha kufanya kazi bila intaneti, hudai usajili na hutuma taarifa za nyumba kwenye seva zao. Kuwasha taa hakupaswi kuhitaji intaneti. Tuliunda NEXUS ili udhibiti na taarifa zibaki kwako."
    },
    "pillars": [
      {
        "title": "Kasi ya ndani kwanza",
        "desc": "Amri huenda moja kwa moja kwenye kifaa. Husubiri seva iliyo mbali."
      },
      {
        "title": "Faragha bila maelewano",
        "desc": "Tabia zako haziuzwi wala kutumika kwa matangazo. Amri hubaki nyumbani; akaunti huhifadhi tu kinachohitajika ili skrini zilingane."
      },
      {
        "title": "Hakuna kufungwa na mtengenezaji",
        "desc": "Itifaki wazi za ndani kwanza: Shelly, Philips Hue, ESPHome, Tasmota na WLED hujibu NEXUS moja kwa moja, na kingine chochote huunganishwa kupitia seva yako mwenyewe ya Home Assistant badala ya wingu la mtengenezaji."
      },
      {
        "title": "Wazi na waaminifu",
        "desc": "Usimamizi msingi wa nyumba janja ni bure kabisa na bila kikomo milele. NEXUS+ ni mpango wa NEXUS AI na husaidia kugharamia matumizi hayo ya wingu."
      }
    ],
    "architecture": {
      "heading": "Imejengwa kwa uaminifu",
      "lead": "NEXUS huweka injini nyepesi ya kompyuta kwenye trei ya mfumo wako ili ratiba na sheria za vihisi ziendelee kutathminiwa kompyuta ikiwa imewashwa, na programu ya simu hufunguka moja kwa moja kwenye mtandao ule ule wa ndani.",
      "items": [
        {
          "icon": "layers",
          "title": "Kompyuta",
          "desc": "Programu ya Windows, macOS na Linux hubaki ikifanya kazi nyuma na kutekeleza kazi zilizopangwa. Toleo la Mac halina sahihi na linaweza kuonyesha onyo."
        },
        {
          "icon": "wifi",
          "title": "Simu",
          "desc": "Programu ya Android huonyesha vifaa vilevile vya nyumbani. Hakuna programu ya iPhone kwenye App Store."
        },
        {
          "icon": "lock",
          "title": "Akaunti",
          "desc": "Akaunti inahitajika ili vyumba, vifaa na maonyesho vilingane kwenye kila skrini. Amri za vifaa haziondoki kwenye mtandao wako wa nyumbani."
        }
      ]
    },
    "linksTitle": "Viungo vya msaada"
  },
  "footer": {
    "tagline": "Simamia nyumba yako kutoka sehemu moja. Amri huenda moja kwa moja kwenye vifaa kupitia mtandao wa nyumbani.",
    "product": "Bidhaa",
    "productLinks": [
      [
        "Vipengele",
        "#features"
      ],
      [
        "Bei",
        "#pricing"
      ],
      [
        "Pakua",
        "#downloads"
      ],
      [
        "Maswali",
        "#faq"
      ],
      [
        "Kuhusu",
        "/about"
      ]
    ],
    "account": "Wateja na Msaada",
    "accountLinks": [
      [
        "Mawasiliano na Msaada wa Kiufundi",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Maelezo ya Toleo na Jumuiya",
        RELEASES_URL
      ],
      [
        "Pakua Programu",
        "#downloads"
      ]
    ],
    "legal": "Kisheria",
    "legalLinks": [
      [
        "Faragha",
        "/privacy"
      ],
      [
        "Masharti",
        "/terms"
      ],
      [
        "Marejesho",
        "/refund"
      ],
      [
        "Utiaji saini wa msimbo",
        "/code-signing"
      ],
      [
        "Changia",
        "/contribute"
      ]
    ],
    "rights": "Haki zote zimehifadhiwa.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
