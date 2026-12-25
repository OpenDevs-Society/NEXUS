import { RELEASES_URL } from "./site-constants.mjs";

export const ga = {
  "title": "NEXUS — Do bhaile cliste, bainistithe ar do líonra féin",
  "ogImageAlt": "Éiceachóras baile cliste NEXUS ar dheasc agus ar fhón póca",
  "description": "Rialaigh gléasanna cliste ó aip amháin. Téann orduithe díreach chucu thar líonra an tí. Saor in aisce ar Windows, macOS, Linux agus Android.",
  "nav": [
    [
      "#features",
      "Gnéithe"
    ],
    [
      "#how",
      "Conas a oibríonn sé"
    ],
    [
      "#integrations",
      "Comhtháthú"
    ],
    [
      "#pricing",
      "Praghsanna"
    ],
    [
      "#downloads",
      "Íoslódáil"
    ],
    [
      "#faq",
      "Ceisteanna Coitianta"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Baile cliste áitiúil-ar-thábhacht",
    "h1a": "Do bhaile.",
    "h1b": "Chiúin faoi do smacht.",
    "lead": "Soilse, teas, cuirtíní agus braiteoirí in aon aip amháin. Téann orduithe díreach chuig na gléasanna thar líonra an tí: go tapa agus gan idirlíon.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "An leagan is déanaí",
    "shotAlt": "Comhéadan NEXUS agus lárionad rialaithe",
    "trust": [
      "Gléasanna saor in aisce, gan teorainn",
      "Ní gá scamall chun rialú",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Tapa, simplí agus agatsa.",
    "lead": "Gach staid ghléas, méadar cumhachta, agus radharc uathoibrithe ag rith go díreach ar fud do líonra áitiúil gan spleáchais scamall seachtrach.",
    "items": [
      [
        "zap",
        "Uathoibrithe Freagracha",
        "Déanann cásanna a spreagann am agus luí na gréine an fheidhmiú go díreach ar do chríochfort áitiúil — ag leanúint ar aghaidh go muiníneach sa chúlra ar dheasc."
      ],
      [
        "gauge",
        "Léamha Fuinnimh Beo",
        "Léigh tomhas watt agus tomhas cumhachta i bhfíor-am go díreach ó phluais agus lascanna cliste tacaithe ar do líonra áitiúil."
      ],
      [
        "wifi",
        "Luas Líonra Áitiúil",
        "Téann an t-ordú díreach chuig an ngléas, ní tríd an idirlíon. Tapáil agus tarlaíonn sé."
      ],
      [
        "lock",
        "Príobháideachas De réir Dearaidh",
        "Ní fhágann orduithe do theach. Coinníonn cuntas do scáileáin mar a chéile, agus ní fheiceann úsáideoirí eile an t-ábhar."
      ],
      [
        "sparkles",
        "Intleacht NÉACS AI",
        "Tá orduithe baile cliste áitiúla láithreach agus saor go deo. Soláthraíonn cúntóir AI scamall roghnach moltaí cliste aon uair is gá duit treoir."
      ],
      [
        "layers",
        "Oibríonn le go leor brandaí",
        "Ceanglaíonn brandaí tacaithe go díreach. Má úsáideann tú Home Assistant, is féidir gléasanna eile a chur leis tríd."
      ]
    ]
  },
  "how": {
    "heading": "Ó íoslódáil go nascáilte i soicindí.",
    "steps": [
      [
        "1",
        "Suiteáil & oscail",
        "Íoslódáil an suiteálaí dúchais do do ardán (Windows, Linux, nó Android). Ansin síniú isteach — teastaíonn cuntas chun NEXUS a úsáid, agus cóipeálann sé socrú trasna do scáileáin freisin."
      ],
      [
        "2",
        "Cuir do ghléasanna leis",
        "Roghnaigh do bhranda, scanáil an líonra áitiúil nó cuir isteach IP. Labhraíonn brandaí le ceanglóir díreach a bprótacal féin — gan scamall soláthraithe sa bhealach sin."
      ],
      [
        "3",
        "Baineann taitneamh as do theach beo",
        "Radharcanna, uathoibrithe sceidilithe agus léamha cumhachta fíor — rialú comhbheith ar fud ríomhaire deisce agus soghluaiste."
      ]
    ]
  },
  "integrations": {
    "heading": "Oibríonn sé leis na rudaí atá agat cheana féin.",
    "lead": "Saor in aisce, prótacail áitiúla ar dtús. Oibríonn aon rud gan nascóir díreach fós tríd an droichead Home Assistant.",
    "groups": [
      [
        "Ar ríomhaire agus ar fhón",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Droichead Philips Hue",
          "Home Assistant"
        ]
      ],
      [
        "Líonra áitiúil, gan cuntas ná eochair — aip deisce",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (modh DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Rud éigin ar iarraidh? Iarraidh nascóir",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Saor in úsáid. NEXUS+ má theastaíonn uait níos mó",
    "lead": "",
    "currencyNote": "Praghsanna i USD",
    "plans": [
      {
        "name": "Saor in aisce",
        "price": "$0",
        "period": "forever",
        "features": [
          "Gléasanna agus seomraí neamhtheoranta ar gach prótacal áitiúil tacaíochta",
          "Oibríonn sa bhaile fiú gan idirlíon",
          "30 orduithe AI NEXUS laethúla & gníomhartha gléas",
          "Uathrialacha áitiúla sceidealta & radhairc saincheaptha",
          "Sábháil cuntas ilghléas (seomraí, gléasanna, radhairc)",
          "100% príobháideach: gan rianú, gan bailiú sonraí"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "inar mí",
        "badge": "An ceann is coitianta",
        "features": [
          "Gach rud sa leibhéal Saor in Aisce, móide:",
          "2,000 freagra NEXUS AI sa mhí in ionad 30 sa lá",
          "Iarr ar NEXUS AI radhairc a shocrú agus freagra a thabhairt i dteanga shimplí",
          "Cuntas amháin, bailí ar gach gléas NEXUS",
          "Triail saor in aisce — 3 lá go míosúil, 7 lá go bliantúil; cealú ag deireadh an téarma"
        ],
        "cta": {
          "label": "Tosaigh do thriail saor in aisce",
          "monthlyLabel": "Tosaigh triail saor in aisce 3 lá",
          "yearlyLabel": "Tosaigh triail saor in aisce 7 lá",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Teaghlach",
        "price": "Saor in Aisce",
        "period": "don teaghlach iomlán",
        "badge": "An baile iomlán",
        "features": [
          "Baill teaghlaigh le rochtain bunaithe ar ról — gan teorainn ar líon na mball",
          "Róil úinéara, ball, agus aoi",
          "Rialú in aghaidh an bhall, cuireadh, agus ceadanna socruithe",
          "Comhtháthú radharcanna agus uathoibrithe thar do ghléasanna sínithe isteach féin",
          "Gníomhach ar fud na heacstaiméire uile (deisce agus soghluaiste)",
          "Go hiomlán saor in aisce le do theach"
        ],
        "cta": {
          "label": "Tosaigh le Theaghlach",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Cealaigh am ar bith ó Bhilleáil san aip nó ó do chuntas ar an suíomh seo. Tógann an cealú éifeacht ag deireadh na tréimhse reatha."
  },
  "downloads": {
    "heading": "Dúchasach ar gach deisce. Ag baint taitneamh as ar do ghuthán sa bhaile.",
    "lead": "Tá gach rud saor in aisce. Roghnaigh an leagan do do ghléas.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64-giotán",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian agus Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · APK sínithe",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Leagan",
    "sizeLabel": "Méid",
    "webCard": {
      "title": "Cuntas amháin, trasna do chóras uile",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Íoslódáil NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "D’fhéadfadh Windows agus Mac rabhadh a thabhairt faoi “forbróir anaithnid”, mar níl teastas sínithe íoctha againn fós. Íoslódáil ón suíomh seo amháin."
  },
  "faq": {
    "heading": "Na ceisteanna tábhachtacha, freagartha.",
    "items": [
      [
        "An oibríonn mo theach gan idirlíon?",
        "Oibríonn. Leanann soilse, radhairc agus tascanna sceidealta ar líonra an tí. Níl idirlíon de dhíth ach do shioncronú an chuntais agus don IS."
      ],
      [
        "An bhfuil orm NEXUS a shuiteáil, nó an rith sé sa bhrabhsálaí?",
        "Ní mór é a shuiteáil: clár do Windows, macOS agus Linux, nó aip do Android. Níl leagan brabhsálaí ann."
      ],
      [
        "Cad a chuir an plean NEXUS+ leis?",
        "Rialú baile cliste riachtanach—gléasanna gan teorainn, seomraí, uathoibrithe as líne, agus painéil áitiúla—saor in aisce. Cuimsíonn NEXUS+ gach rud atá i Saor, NEXUS AI do radhairc agus ceisteanna i dteanga shimplí, 2,000 freagra in aghaidh na míosa, naisc chun cinn le haghaidh gléasanna Home Assistant a chur leis, agus cuntas amháin ar gach gléas, le triail 3 lá sa mhí nó 7 lá sa bhliain. Leanann orduithe gléas ag rith go háitiúil. Tá róil bhaile san áireamh le do bhaile gan aon chostas breise."
      ],
      [
        "Cén cuntas a bhaineann mo shíntiús NEXUS+ leis?",
        "An seoladh ríomhphoist a úsáidtear ag seiceáil amach. Sín isteach ar an suíomh seo nó sa aip sula n-íoctar tú: osclaítear an seiceáil amach ansin le ríomhphost do chuntais líonta isteach, agus léirítear an síntiús ar gach gléas a shíníonn tú isteach air. Ní féidir NEXUS+ a cheannach gan cuntas. Má íocann tú le ríomhphost difriúil, stóráiltear an síntiús faoi r-phost sin agus ní thaispeánfar é ar do chuntas go dtí go síníonn tú isteach leis."
      ],
      [
        "Cén fheiste agus cén córas comhshaoil atá tacaithe?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue agus Home Assistant; ar ríomhaire freisin TP-Link Kasa, Yeelight, WiZ agus Wake-on-LAN. Ceanglaíonn gléasanna Matter agus Zigbee trí Home Assistant. Níor triaileadh gach samhail."
      ],
      [
        "Conas a chomhtháthaítear ceamaraí slándála agus braiteoirí?",
        "Is féidir le braiteoirí gluaisne agus dorais tacaithe fógraí a sheoladh. Níl amharc beo ceamara ann fós."
      ],
      [
        "An féidir liom NEXUS+ a chealú am ar bith?",
        "Sea, go hiomlán gan stró le díospóid ar bith. Is féidir leat cealú le cliceáil amháin am ar bith: ó shocruithe Cuntas & Billeála sa aip, trí ár suíomh Gréasáin, nó go díreach ón nasc ordaithe i dtiomsú éilimh ríomhphoist billeála. Fanann do sochair préimhe gníomhach go dtí deireadh do chuardach billeála le neamhní aon táillí sa todhchaí."
      ],
      [
        "An féidir liom mo bhaile a rialú nuair atá mé ar shiúl?",
        "Ní go díreach: oibríonn NEXUS ar líonra an tí. Chun nascadh ón taobh amuigh tá VPN de dhíth. Ná hoscail gléasanna go díreach don idirlíon riamh."
      ],
      [
        "An bhfuil leagan iPhone ann?",
        "Níl aip san App Store. Teastaíonn Mac agus eolas teicniúil chun í a shuiteáil ar iPhone tú féin, agus níor triaileadh é fós."
      ],
      [
        "An bhfuil cuntar de dhíth orm? Cad a tharlóidh má tá an freastalaí síos?",
        "Is gá, cuntas ríomhphoist saor in aisce. Má bhíonn ár bhfreastalaí síos, leanann gléasanna sa bhaile; ní stopann ach sioncronú, Teaghlach agus IS."
      ],
      [
        "An féidir liom mo shocruithe a chúltaca agus iad a aistriú go gléas eile?",
        "Is féidir. Sábháil cóip chúltaca sna Socruithe agus lódáil ar an ngléas eile í. Níl pasfhocail na ngléasanna sa chomhad, mar sin iontráil arís iad."
      ],
      [
        "Cén fáth a rabhraíonn Windows liom nuair a rithim an cód suiteála?",
        "Níl teastas sínithe íoctha againn fós, mar sin d’fhéadfadh Windows “foilsitheoir anaithnid” a thaispeáint. Íoslódáil ón suíomh seo amháin."
      ]
    ]
  },
  "about": {
    "title": "Maidir le NEXUS",
    "lead": "Ardán cliste baile neamhspleách, áitiúil-ar-an-bhunscoil deartha le haghaidh luas, príobháideachas iomlán, agus úinéireacht fhíor ar dhéantús crua-earraí. Trí labhairt go díreach le do ghléasanna thar do líonra baile féin, cuireann NEXUS deireadh le ghlasanna scamall go deo.",
    "manifesto": {
      "heading": "Cén Fáth Ar Thógamar NEXUS",
      "text": "Rinne tionscal tí cliste na linne nua casadh mícheart. Chuir éiceachórais phróifísiúnacha úinéirí tí faoi shíntiúsanna éigeantacha, moille atá ag brath ar an scamall, agus rianú teirmlinseach ionsaitheach. Nuair a théann do nasc idirlín síos, níor cheart don lasc sa seomra suí stopadh ag obair. Thógamar NEXUS mar creideann muid gurb é do theach do dhídean: is leat féin do phlean urláir, staid do cheamaraí, agus do ghnáthaimh laethúla teaghlaigh atá go docht ar do dhéantús crua-earraí féin."
    },
    "pillars": [
      {
        "title": "Ráschuid Áitiúil-Céad",
        "desc": "Téann orduithe díreach chuig an ngléas. Ní fhanann tú le freastalaí i bhfad uait."
      },
      {
        "title": "Príobháideacht Dúthrachtach",
        "desc": "Ní dhíoltar do nósanna ná ní úsáidtear iad d’fhógraí. Fanann orduithe sa bhaile; ní choinníonn an cuntas ach a bhfuil gá leis chun na scáileáin a mheaitseáil."
      },
      {
        "title": "Gan Bannaí Díoltóra",
        "desc": "Prótacail áitiúla oscailte ar dtús: freagraíonn Shelly, Philips Hue, ESPHome, Tasmota agus WLED don NEXUS go díreach, agus ceanglaíonn aon rud eile trí do fhreastalaí Home Assistant féin in ionad scamall díoltóra."
      },
      {
        "title": "Oscailte agus macánta",
        "desc": "Tá bainistíocht bhunúsach bhaile cliste go hiomlán saor in aisce agus gan teorainn go deo. Is é NEXUS+ plean NEXUS AI agus cabhraíonn sé le húsáid na scamall sin a chlúdach."
      }
    ],
    "architecture": {
      "heading": "Innealtóireacht le haghaidh Iontaobhais",
      "lead": "Coinníonn NEXUS inneall éadrom deisce i do bharra córas ionas go leanann sceidil agus rialacha braiteora ag luacháil fad is atá do ríomhaire ar siúl, agus osclaíonn an aip soghluaiste go díreach ar an líonra áitiúil céanna.",
      "items": [
        {
          "icon": "layers",
          "title": "Deisce",
          "desc": "Fanann an clár Windows, macOS agus Linux ar siúl sa chúlra agus déanann tascanna sceidealta. Níl leagan Mac sínithe agus d’fhéadfadh rabhadh teacht."
        },
        {
          "icon": "wifi",
          "title": "Fón",
          "desc": "Taispeánann an aip Android na gléasanna céanna sa teach. Níl aip iPhone san App Store."
        },
        {
          "icon": "lock",
          "title": "Cuntas",
          "desc": "Teastaíonn cuntas ionas go mbeidh seomraí, gléasanna agus radharcanna ag teacht le chéile ar gach scáileán. Ní théann ordúanna gléas lasmuigh de do líonra baile."
        }
      ]
    },
    "linksTitle": "Nascanna praiticiúla"
  },
  "footer": {
    "tagline": "Bainistigh do theach ó áit amháin. Téann orduithe díreach chuig na gléasanna thar líonra an tí.",
    "product": "Táirge",
    "productLinks": [
      [
        "Gnéithe",
        "#features"
      ],
      [
        "Praghsanna",
        "#pricing"
      ],
      [
        "Íoslódáil",
        "#downloads"
      ],
      [
        "CCF",
        "#faq"
      ],
      [
        "Maidir",
        "/about"
      ]
    ],
    "account": "Custaiméir & Tacaíocht",
    "accountLinks": [
      [
        "Déan Teagmháil & Tacaíocht Theicniúil",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Nótaí Eisiúna & Pobal",
        RELEASES_URL
      ],
      [
        "Íoslódáil Aipeanna",
        "#downloads"
      ]
    ],
    "legal": "Dlí",
    "legalLinks": [
      [
        "Príobháideachas",
        "/privacy"
      ],
      [
        "Téarmaí",
        "/terms"
      ],
      [
        "Aisíocaíochtaí",
        "/refund"
      ],
      [
        "Síniú cód",
        "/code-signing"
      ],
      [
        "Cuir le chéile",
        "/contribute"
      ]
    ],
    "rights": "Gach cearta ar cosaint.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
