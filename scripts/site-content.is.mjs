import { RELEASES_URL } from "./site-constants.mjs";

export const is = {
  "title": "NEXUS — Snjallheimilið þitt, stjórnað á eigin neti",
  "ogImageAlt": "NEXUS snjallheimilisumhverfi á tölvu og farsíma",
  "description": "Stjórnaðu snjalltækjum úr einu forriti. Skipanir fara beint í tækin um heimanetið. Ókeypis fyrir Windows, macOS, Linux og Android.",
  "nav": [
    [
      "#features",
      "Eiginleikar"
    ],
    [
      "#how",
      "Hvernig það virkar"
    ],
    [
      "#integrations",
      "Samþættingar"
    ],
    [
      "#pricing",
      "Verðlagning"
    ],
    [
      "#downloads",
      "Sækja"
    ],
    [
      "#faq",
      "Algengar spurningar"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Staðbundið snjallheimili",
    "h1a": "Heimilífið þitt.",
    "h1b": "Þegjandi innan stjórnar þinnar.",
    "lead": "Ljós, hitastýring, gluggatjöld og skynjarar í einu forriti. Skipanir fara beint í tækin um heimanetið: hratt og án nets.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Nýjasta útgáfa",
    "shotAlt": "NEXUS viðmót og stýringarstöð",
    "trust": [
      "Ókeypis, ótakmörkuð tæki",
      "Engin skýþjónusta nauðsynleg fyrir stýringu",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Hratt, einfalt og þitt.",
    "lead": "Hver ástand tækis, orkumæling og sjálfvirk atburðarrás keyrir beint yfir staðarnetið þitt án ytri skýjaðstoðar.",
    "items": [
      [
        "zap",
        "Tengdar sjálfvirkar stillingar",
        "Tíma- og sólarlagsbúið fyrirkomulag keyrir beint á staðbundnum búnaði þínum — heldur áfram áreiðanlega í bakgrunni á skjáborði."
      ],
      [
        "gauge",
        "Rauntíma orkunotkunarlestrar",
        "Lesðu rauntíma vött og orkunotkun beint frá studdum snjallinnstungum og rofum á staðnetinu þínu."
      ],
      [
        "wifi",
        "Staðnetshraði",
        "Skipunin fer beint í tækið, ekki um internetið. Ýttu og það gerist."
      ],
      [
        "lock",
        "Persónuvernd eftir hönnun",
        "Skipanir fara ekki út af heimilinu. Aðgangur heldur skjánum eins og aðrir notendur sjá ekki innihaldið."
      ],
      [
        "sparkles",
        "NEXUS AI Greind",
        "Staðbundnir snjallheimilisstýringar eru strax virkar og ókeypis að eilífu. Valfrjáls skýja AI aðstoðarmaður veitir snjallar tillögur hvenær sem þú þarft leiðbeiningar."
      ],
      [
        "layers",
        "Virkar með mörgum merkjum",
        "Studd merki tengjast beint. Ef þú notar Home Assistant geturðu bætt við fleiri tækjum í gegnum það."
      ]
    ]
  },
  "how": {
    "heading": "Frá niðurhali til tengingar á nokkrum mínútum.",
    "steps": [
      [
        "1",
        "Settu upp & opnaðu",
        "Sæktu innfædda uppsetningarforritið fyrir þinn vettvang (Windows, Linux eða Android). Skráðu þig síðan inn — reikningur er nauðsynlegur til að nota NEXUS, og hann samstillir líka uppsetningu yfir skjái þína."
      ],
      [
        "2",
        "Bættu við tækjunum þínum",
        "Veldu vörumerki þitt, skannaðu heimilisnetið eða sláðu inn IP. Vörumerki með beinan tengi nota sitt eigið samskiptareglur — engin skýjaþjónusta birgja á þeirri leið."
      ],
      [
        "3",
        "Lífgaðu heimilið þitt",
        "Senur, skipulagðar sjálfvirkni og raunverulegar orkugreiningar — samræmd stjórn á skjáborði og farsíma."
      ]
    ]
  },
  "integrations": {
    "heading": "Vinnur með því sem þú þegar átt.",
    "lead": "Ókeypis, staðbundin samskiptareglur fyrst. Allt sem hefur ekki beinan tengil virkar samt í gegnum Home Assistant brýrinn.",
    "groups": [
      [
        "Í tölvu og síma",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Philips Hue brýr",
          "Home Assistant"
        ]
      ],
      [
        "Staðnet, enginn reikningur eða lykill — skjáborðsforrit",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY stilling)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Eitthvað vantar? Beiðni um tengi",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Ókeypis til notkunar. NEXUS+ þegar þú vilt meira",
    "lead": "",
    "currencyNote": "Verð í USD",
    "plans": [
      {
        "name": "Ókeypis",
        "price": "$0",
        "period": "forever",
        "features": [
          "Ótakmörkuð tæki og herbergi í öllum studdum staðbundnum samskiptareglum",
          "Virkar heima þótt netið vanti",
          "30 daglegar NEXUS AI skipanir & tæki aðgerðir",
          "Skipulagðar staðbundnar sjálfvirkni og sérsniðnar senur",
          "Samstilling reikninga milli margra tækja (herbergi, tæki, senur)",
          "100% einkamál: engin rekjanleiki, engin gagnasöfnun"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "á mánuði",
        "badge": "Vinsælasta",
        "features": [
          "Allt í Ókeypis stigi, plús:",
          "2.000 NEXUS AI svör á mánuði í stað 30 á dag",
          "Biðja NEXUS AI um að stilla senur og svara á einföldu máli",
          "Einn reikningur, gildur á öllum NEXUS tækjum",
          "Ókeypis prufutími — 3 dagar mánaðarlega, 7 dagar árlega; hætta við í lok tímabils"
        ],
        "cta": {
          "label": "Byrjaðu ókeypis prufutíma",
          "monthlyLabel": "Byrjaðu 3 daga ókeypis prufutíma",
          "yearlyLabel": "Byrjaðu 7 daga ókeypis prufutíma",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Fjölskylda",
        "price": "Ókeypis",
        "period": "fyrir alla fjölskylduna",
        "badge": "Heil heimil",
        "features": [
          "Húsfélagar með hlutverkamiðaðan aðgang — engin hámarkstakmörk fyrir meðlimi",
          "Hlutverk eiganda, meðlims og gests",
          "Stjórnun á hverjum meðlim, boð og stillingarheimildir",
          "Senur og sjálfvirkni samstillt á öllum innskráðum tækjum þínum",
          "Virk um alla vistkerfið (borðtölvur og farsímar)",
          "Algjörlega ókeypis með heimili þínu"
        ],
        "cta": {
          "label": "Byrjaðu með fjölskyldu",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Hætta hvenær sem er í Reikningsyfirliti í appinu eða á reikningnum þínum á þessari síðu. Hætting tekur gildi í lok núverandi tímabils."
  },
  "downloads": {
    "heading": "Innbyggt í öllum borðtölvum. Hjá þér á símanum.",
    "lead": "Allt er ókeypis. Veldu útgáfu fyrir þitt tæki.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64-bita",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian og Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · undirritað APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Útgáfa",
    "sizeLabel": "Stærð",
    "webCard": {
      "title": "Einn reikningur, yfir allt vistkerfið þitt",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Sækja NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows og Mac geta varað við „óþekktum þróunaraðila“ þar sem við eigum ekki enn keypt undirritunarskírteini. Sæktu aðeins af þessum vef."
  },
  "faq": {
    "heading": "Mikilvæg spurning, svarað.",
    "items": [
      [
        "Virkar heimilið án nets?",
        "Já. Ljós, senur og tímasett verk halda áfram á heimanetinu. Aðeins samstilling aðgangs og gervigreind þurfa internet."
      ],
      [
        "Þarftu að setja upp NEXUS, eða keyrir það í vafranum?",
        "Það þarf að setja upp: forrit fyrir Windows, macOS og Linux eða app fyrir Android. Engin vafraútgáfa er til."
      ],
      [
        "Hvað bætir NEXUS+ áætlunin?",
        "Grunnstýring snjallheimilis—ótakmarkaðar tæki, herbergi, sjálfvirkni án nettengingar og staðbundnir skjáborð—er ókeypis. NEXUS+ inniheldur allt í Free, NEXUS AI fyrir senur og spurningar á venjulegu máli, 2.000 svör á mánuði, háþróað tengingar fyrir að bæta við Home Assistant tækjum, og eitt aðgang fyrir öll tæki, með 3 daga mánaðarlegu eða 7 daga árlegu prufu. Tækið skipanir keyra enn staðbundið. Heimilis hlutverk eru innifalin með heimilinu þínu án aukakostnaðar. Hvaða aðgangi tilheyrir NEXUS+ áskriftin mín?"
      ],
      [
        "Á hvaða reikning er NEXUS+ áskriftin mín skráð?",
        "Netfangið sem notað er við afgreiðslu. Skráðu þig inn á þessum vef eða í appinu áður en þú greiðir: afgreiðsla opnast þá með netfangið í reikningnum þínum fyllt út, og áskriftin birtist á öllum tækjum sem þú skráir þig inn á. NEXUS+ er ekki hægt að kaupa án reiknings. Ef þú greiðir með öðru netfangi, þá er áskriftin geymd undir því netfangi og mun ekki birtast á reikningnum þínum fyrr en þú skráir þig inn með því."
      ],
      [
        "Hvaða tæki og vistkerfi eru studd?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue og Home Assistant; í tölvu einnig TP-Link Kasa, Yeelight, WiZ og Wake-on-LAN. Matter- og Zigbee-tæki tengjast um Home Assistant. Ekki hafa allar gerðir verið prófaðar."
      ],
      [
        "Hvernig eru öryggismyndavélar og skynjarar samþættir?",
        "Studdir hreyfi- og hurðaskynjarar geta sent tilkynningar. Bein myndútsending úr myndavélum er ekki komin."
      ],
      [
        "Get ég hætt við NEXUS+ hvenær sem er?",
        "Já, alveg án vandræða og án skuldbindinga. Þú getur hætt áskrift með einum smelli hvenær sem er: frá stillingum notanda og greiðslu í appinu, í gegnum vefsíðuna okkar, eða beint frá pöntunartenglinum í reikningspóstinum þínum. Kostir þínir í úrvalsáskriftinni halda áfram að vera virkir til loka næsta greiðslutímabils án frekari gjalda."
      ],
      [
        "Get ég stjórnað heimilinu mínu þegar ég er fjarverandi?",
        "Ekki beint: NEXUS virkar á heimanetinu. Til að tengjast utan frá þarf VPN. Opnaðu tækin aldrei beint út á internetið."
      ],
      [
        "Er til iPhone útgáfa?",
        "Ekkert forrit er í App Store. Að setja það sjálf(ur) upp á iPhone krefst Mac og tækniþekkingar og hefur ekki verið prófað."
      ],
      [
        "Þarf ég að hafa aðgang? Hvað gerist ef netþjónninn er niðri?",
        "Já, ókeypis netfangsaðgang. Ef netþjónninn okkar liggur niðri virka tækin áfram heima; aðeins samstilling, Fjölskylda og gervigreind stöðvast."
      ],
      [
        "Get ég tekið afrit af stillingum mínum og flutt þær yfir á annan búnað?",
        "Já. Vistaðu öryggisafrit í Stillingum og hladdu því inn á hinu tækinu. Lykilorð tækja eru ekki í skránni svo þú slærð þau inn aftur."
      ],
      [
        "Hvers vegna varar Windows mig þegar ég keyri uppsetningarskrána?",
        "Við eigum ekki enn keypt undirritunarskírteini, svo Windows getur sýnt „óþekktur útgefandi“. Sæktu aðeins af þessum vef."
      ]
    ]
  },
  "about": {
    "title": "Um NEXUS",
    "lead": "Sjálfstætt, staðbundið snjallheimilisvettvangur hannaður fyrir hraða, fullkomið einkalíf og raunverulegan eignarhald á vélbúnaði. Með því að tala beint við tækin þín yfir eigið heimilisnet fjarlægir NEXUS skýja-tenginguna að eilífu.",
    "manifesto": {
      "heading": "Af hverju við byggðum NEXUS",
      "text": "Nútíma snjallheimilisiðnaðurinn fór útaf réttri braut. Lokakerfi neyddu heimilismenn í skylduskráningar, skýjaþjónustum sem valda töfum og áreiðanlega mælingatækni. Þegar nettenging þín fer niður ætti rofari í stofunni ekki að hætta að virka. Við þróuðum NEXUS vegna þess að við trúum því að heimili þitt sé skjól: gólfplön þín, stöður mynda og dagleg fjölskyldurútína þín tilheyra einungis þinni eigin vélbúnaði."
    },
    "pillars": [
      {
        "title": "Staðbundinn hraði",
        "desc": "Skipanir fara beint í tækið. Þú bíður ekki eftir fjarlægum netþjóni."
      },
      {
        "title": "Óbilandi persónuvernd",
        "desc": "Venjur þínar eru hvorki seldar né notaðar í auglýsingar. Skipanir verða heima; aðgangurinn geymir aðeins það sem þarf til að skjáirnir passi saman."
      },
      {
        "title": "Engin læsing hjá birgjum",
        "desc": "Opnaðu staðbundnar samskiptareglur fyrst: Shelly, Philips Hue, ESPHome, Tasmota og WLED svara NEXUS beint, og allt annað tengist í gegnum þinn eigin Home Assistant netþjón í stað skýja frá birgja."
      },
      {
        "title": "Opið og heiðarlegt",
        "desc": "Kjarni snjallheimilisumsjónar er algjörlega ókeypis og ótakmarkaður að eilífu. NEXUS+ er NEXUS AI áætlunin og hjálpar til við að standa undir notkun á skýinu."
      }
    ],
    "architecture": {
      "heading": "Hannað fyrir áreiðanleika",
      "lead": "NEXUS heldur léttu skrifborðsforriti í kerfistökuskjánum þínum svo tímasetningar og skynjarareglur haldi áfram að vera metnar meðan tölvan þín er kveikt, og farsímappið opnast beint á sama staðarnetinu.",
      "items": [
        {
          "icon": "layers",
          "title": "Skrifborð",
          "desc": "Forritið fyrir Windows, macOS og Linux keyrir í bakgrunni og sinnir tímasettum verkum. Mac-útgáfan er óundirrituð og getur sýnt viðvörun."
        },
        {
          "icon": "wifi",
          "title": "Sími",
          "desc": "Android-forritið sýnir sömu tæki heimilisins. Ekkert iPhone-forrit er í App Store."
        },
        {
          "icon": "lock",
          "title": "Reikningur",
          "desc": "Reikningur er nauðsynlegur svo herbergi, tæki og svið passi á öllum skjám. Tækniforritin fara ekki út af heimaneti þínu."
        }
      ]
    },
    "linksTitle": "Hagnýt tenglar"
  },
  "footer": {
    "tagline": "Stjórnaðu heimilinu frá einum stað. Skipanir fara beint í tækin um heimanetið.",
    "product": "Vara",
    "productLinks": [
      [
        "Eiginleikar",
        "#features"
      ],
      [
        "Verðlagning",
        "#pricing"
      ],
      [
        "Sækja",
        "#downloads"
      ],
      [
        "FAQ",
        "#faq"
      ],
      [
        "Um",
        "/about"
      ]
    ],
    "account": "Viðskiptavinir & Stuðningur",
    "accountLinks": [
      [
        "Hafðu samband & Tæknilegur stuðningur",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Útgáfuminningar & Samfélag",
        RELEASES_URL
      ],
      [
        "Sækja öpp",
        "#downloads"
      ]
    ],
    "legal": "Löglegt",
    "legalLinks": [
      [
        "Persónuvernd",
        "/privacy"
      ],
      [
        "Skilmálar",
        "/terms"
      ],
      [
        "Endurgreiðslur",
        "/refund"
      ],
      [
        "Kóða undirritun",
        "/code-signing"
      ],
      [
        "Leggðu til",
        "/contribute"
      ]
    ],
    "rights": "Öll réttindi áskilin.",
    "langSwitchLabel": "Tyrkneska",
    "langSwitchHref": "/tr/"
  }
};
