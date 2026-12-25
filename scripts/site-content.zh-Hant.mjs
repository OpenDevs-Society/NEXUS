import { RELEASES_URL } from "./site-constants.mjs";

export const zh_Hant = {
  "title": "NEXUS — 您的智慧家庭，自行管理於您的本地網路",
  "ogImageAlt": "NEXUS 智慧家庭生態系統，支援桌面與行動裝置",
  "description": "用一個應用程式控制智慧裝置。指令透過家中網路直接傳給裝置。Windows、macOS、Linux 與 Android 版免費。",
  "nav": [
    [
      "#features",
      "功能"
    ],
    [
      "#how",
      "運作方式"
    ],
    [
      "#integrations",
      "整合"
    ],
    [
      "#pricing",
      "價格"
    ],
    [
      "#downloads",
      "下載"
    ],
    [
      "#faq",
      "常見問題"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "以本地為先的智慧家庭",
    "h1a": "您的家。",
    "h1b": "安靜地掌控於您手中。",
    "lead": "燈光、空調、窗簾與感測器都在一個應用程式裡。指令透過家中網路直接傳給裝置，速度快，也不需要網際網路。",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "最新版本",
    "shotAlt": "NEXUS 介面與控制中心",
    "trust": [
      "免費，設備無限",
      "控制不需要雲端",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "快速、簡單，由你掌握。",
    "lead": "每個設備狀態、電力數據和自動化場景皆直接在您的本地網路中運作，無需依賴外部雲端。",
    "items": [
      [
        "zap",
        "即時自動化",
        "由時間和日落觸發的場景會直接在您的本地硬體上執行 — 在桌面上可靠地在背景持續運行。"
      ],
      [
        "gauge",
        "即時能量讀取",
        "直接從本地網路上支持的智能插座和開關讀取實時瓦特數和功耗。"
      ],
      [
        "wifi",
        "本地網路速度",
        "指令直接傳給裝置，不繞經網際網路。輕輕一點，立即執行。"
      ],
      [
        "lock",
        "隱私設計",
        "裝置指令不會離開你家。帳戶讓各個畫面保持一致，其他使用者看不到其中內容。"
      ],
      [
        "sparkles",
        "NEXUS AI 智慧",
        "本地智慧家庭指令即時執行且永遠免費。可選的雲端 AI 助手可在您需要指引時提供智慧建議。"
      ],
      [
        "layers",
        "支援多種品牌",
        "支援的品牌可直接連接。如果你使用 Home Assistant，還能透過它加入其他裝置。"
      ]
    ]
  },
  "how": {
    "heading": "從下載到連接僅需幾分鐘。",
    "steps": [
      [
        "1",
        "安裝並打開",
        "下載適用於您的平台（Windows、Linux 或 Android）的原生安裝程式。然後登入 — 使用 NEXUS 需要帳戶，且它也會同步您的設定到各個螢幕。"
      ],
      [
        "2",
        "添加您的設備",
        "選擇品牌，掃描本地網路或輸入 IP。具有直接連接器的品牌會使用自己的協議 — 這個過程中不經過供應商的雲端。"
      ],
      [
        "3",
        "體驗您的智慧家庭",
        "場景、自動化排程及實際能源讀數 — 在桌面和行動裝置間統一控制。"
      ]
    ]
  },
  "integrations": {
    "heading": "與您已有的設備相容。",
    "lead": "免費，優先使用本地協議。任何沒有直接連接器的設備仍可透過 Home Assistant 橋接器運作。",
    "groups": [
      [
        "電腦與手機通用",
        [
          "Shelly 第1代 & 第2代+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Philips Hue 橋接器",
          "Home Assistant"
        ]
      ],
      [
        "本地網路，無需帳戶或金鑰 — 桌面應用",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff（DIY 模式）",
          "喚醒網路（Wake-on-LAN）"
        ]
      ]
    ],
    "more": "有遺漏的設備嗎？可申請連接器",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "免費使用。想要更多功能可選擇 NEXUS+",
    "lead": "",
    "currencyNote": "價格以美元計算",
    "plans": [
      {
        "name": "免費",
        "price": "$0",
        "period": "forever",
        "features": [
          "在所有支援的本地協議中無限設備及房間",
          "沒有網路，在家也能用",
          "每日 30 次 NEXUS AI 指令及設備操作",
          "預定的本地自動化與自訂場景",
          "多設備帳號同步（房間、設備、場景）",
          "100% 私密：無追蹤，無資料收集"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "每月費用",
        "badge": "最受歡迎",
        "features": [
          "包含免費方案的所有功能，外加：",
          "每月 2,000 次 NEXUS AI 回覆（每日限制 30 次）",
          "可請 NEXUS AI 設定場景並以簡單語言回答",
          "一個帳號，可在所有 NEXUS 設備上使用",
          "免費試用 — 月方案 3 天，年方案 7 天；到期可取消"
        ],
        "cta": {
          "label": "開始免費試用",
          "monthlyLabel": "開始 3 天免費試用",
          "yearlyLabel": "開始 7 天免費試用",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "家庭方案",
        "price": "免費",
        "period": "適用全家使用",
        "badge": "整個家",
        "features": [
          "具有基於角色訪問的家庭成員 — 無成員上限",
          "擁有者、成員和訪客角色",
          "每個成員的控制、邀請和設置權限",
          "場景和自動化在您自己的已登入裝置間同步",
          "在整個生態系統中均可使用（桌面和移動端）",
          "與您的家庭完全免費"
        ],
        "cta": {
          "label": "從家庭開始",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "可隨時在應用程式的帳單或本網站的帳戶中取消。取消將在當前週期結束時生效。"
  },
  "downloads": {
    "heading": "每台桌面皆原生支援。手機上也能如家般使用。",
    "lead": "全部免費。請選擇適合你裝置的版本。",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64 位元",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian 和 Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · 簽名 APK",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "版本",
    "sizeLabel": "大小",
    "webCard": {
      "title": "一個帳號，貫穿您的整個生態系統",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "下載 NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "由於我們還沒有付費簽章憑證，Windows 與 Mac 可能顯示「未知開發者」。請只從本網站下載。"
  },
  "faq": {
    "heading": "重要問題，已回答。",
    "items": [
      [
        "沒有網路，我家還能用嗎？",
        "可以。燈光、情境與排程工作會繼續在家中網路上運作。只有帳戶同步與 AI 需要網際網路。"
      ],
      [
        "我需要安裝 NEXUS 嗎，還是它可以在瀏覽器中運行？",
        "需要安裝：Windows、macOS 與 Linux 有程式，Android 有應用程式。沒有網頁版。"
      ],
      [
        "NEXUS+ 計劃增加了什麼？",
        "基本智慧家庭控制——無限制的設備、房間、離線自動化和本地儀表板——是免費的。NEXUS+ 包含免費方案中的所有內容、用於場景和自然語言問題的 NEXUS AI、每月 2,000 次回覆、用於添加 Home Assistant 設備的高級連接，以及每個設備上的一個帳戶，並提供每月 3 天或每年 7 天的試用。設備命令仍然在本地運行。家庭角色包含在您的家中，無需額外費用。 我的 NEXUS+ 訂閱屬於哪個帳戶？"
      ],
      [
        "我的 NEXUS+ 訂閱屬於哪個帳號？",
        "結帳時使用的電子郵件地址。在付款前請先在此網站或應用程式中登入：結帳頁面將自動填入您帳戶的電子郵件，訂閱也會顯示在您登入的每個裝置上。沒有帳戶無法購買 NEXUS+。如果您使用不同的電子郵件付款，訂閱將會存儲在該電子郵件下，直到您使用該電子郵件登入才會出現在您的帳戶上。"
      ],
      [
        "支援哪些裝置和生態系統？",
        "支援 Shelly、Tasmota、WLED、ESPHome、Philips Hue 與 Home Assistant；電腦上另支援 TP-Link Kasa、Yeelight、WiZ 與 Wake-on-LAN。Matter 與 Zigbee 裝置透過 Home Assistant 連接。並非所有型號都測試過。"
      ],
      [
        "監控攝影機和感測器如何整合？",
        "支援的人體與門窗感測器可以傳送通知。目前還不能觀看攝影機即時畫面。"
      ],
      [
        "我可以隨時取消 NEXUS+ 嗎？",
        "是的，完全無煩惱且零承諾。您可以隨時單擊一下即可取消：可以從應用內的帳戶與付款設置、我們的網站，或直接從電子郵件收據中的訂單連結取消。您的高級權益將在帳單週期結束前保持有效，且不會有未來費用。"
      ],
      [
        "我離開家時可以控制我的家嗎？",
        "無法直接控制：NEXUS 在家中網路上運作。從外面連線需要 VPN。切勿讓裝置直接暴露在網際網路上。"
      ],
      [
        "有 iPhone 版本嗎？",
        "App Store 沒有應用程式。自行安裝到 iPhone 需要 Mac 與專業知識，而且尚未實際試過。"
      ],
      [
        "我需要帳號嗎？如果伺服器當掉會怎樣？",
        "需要，一個免費的電子郵件帳戶。若我們的伺服器故障，家中裝置照常運作；只有同步、家庭功能與 AI 暫停。"
      ],
      [
        "我可以備份我的設定並將其移至另一個裝置嗎？",
        "可以。在設定中儲存備份檔，再到另一台裝置載入。檔案不含裝置密碼，需要重新輸入。"
      ],
      [
        "為什麼我在運行安裝程式時，Windows 會發出警告？",
        "我們還沒有付費簽章憑證，因此 Windows 可能顯示「未知的發行者」。請只從本網站下載。"
      ]
    ]
  },
  "about": {
    "title": "關於 NEXUS",
    "lead": "一個獨立的、以本地為先的智能家居平台，專為速度、絕對隱私和真正的硬體擁有權而設計。透過直接在您自己的家庭網路上與您的設備通訊，NEXUS 永久消除了雲端鎖定。",
    "manifesto": {
      "heading": "我們為什麼要建立 NEXUS",
      "text": "現代智慧家庭產業走錯了方向。封閉的生態系統迫使屋主訂閱付費服務，依賴雲端造成延遲，並進行侵入性的遙測追蹤。當你的網際網路連線中斷時，你的客廳開關不應該停止運作。我們打造 NEXUS，是因為我們相信你的家就是你的避風港：你的平面圖、你的攝影機狀態以及你的日常家庭例行，應該完全存放在你自己的硬體上。"
    },
    "pillars": [
      {
        "title": "本地優先的速度",
        "desc": "指令直接傳給裝置，不必等遠方的伺服器。"
      },
      {
        "title": "絕對隱私",
        "desc": "你的生活習慣不會被販售或用於廣告。指令留在家中；帳戶只儲存讓各畫面一致所需的資料。"
      },
      {
        "title": "不綁定供應商",
        "desc": "優先開放本地協議：Shelly、Philips Hue、ESPHome、Tasmota 和 WLED 直接回應 NEXUS，其他任何裝置則透過你自己的 Home Assistant 伺服器加入，而不是透過供應商雲端。"
      },
      {
        "title": "開放、誠實",
        "desc": "核心智能家居管理完全免費且永遠無限制。NEXUS+ 是 NEXUS AI 計劃的一部分，幫助覆蓋雲端使用費用。"
      }
    ],
    "architecture": {
      "heading": "專為可靠性設計",
      "lead": "NEXUS 在您的系統托盤中保持一個輕量級桌面引擎，因此在電腦開啟時，時間表和感應器規則會持續運行，並且移動應用可以直接打開至相同的本地網絡。",
      "items": [
        {
          "icon": "layers",
          "title": "桌面",
          "desc": "Windows、macOS 與 Linux 程式在背景執行，完成你的排程工作。Mac 版未簽章，可能出現警告。"
        },
        {
          "icon": "wifi",
          "title": "手機",
          "desc": "Android 應用程式顯示家中相同的裝置。App Store 沒有 iPhone 應用程式。"
        },
        {
          "icon": "lock",
          "title": "帳號",
          "desc": "需要帳號以便在每個螢幕上同步房間、設備和場景。設備指令不會離開您的家庭網路。"
        }
      ]
    },
    "linksTitle": "實用連結"
  },
  "footer": {
    "tagline": "在一個地方管理你的家。指令透過家中網路直接傳給裝置。",
    "product": "產品",
    "productLinks": [
      [
        "功能",
        "#features"
      ],
      [
        "價格",
        "#pricing"
      ],
      [
        "下載",
        "#downloads"
      ],
      [
        "常見問題",
        "#faq"
      ],
      [
        "關於",
        "/about"
      ]
    ],
    "account": "客戶與支援",
    "accountLinks": [
      [
        "聯絡與技術支援",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "發行說明與社群",
        RELEASES_URL
      ],
      [
        "下載應用程式",
        "#downloads"
      ]
    ],
    "legal": "法律",
    "legalLinks": [
      [
        "隱私權",
        "/privacy"
      ],
      [
        "條款",
        "/terms"
      ],
      [
        "退款",
        "/refund"
      ],
      [
        "程式碼簽署",
        "/code-signing"
      ],
      [
        "貢獻",
        "/contribute"
      ]
    ],
    "rights": "版權所有",
    "langSwitchLabel": "土耳其語",
    "langSwitchHref": "/tr/"
  }
};
