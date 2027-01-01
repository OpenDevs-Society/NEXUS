import { RELEASES_URL } from "./site-constants.mjs";

export const zh_Hans = {
  "title": "NEXUS — 在您自己的网络上管理智能家居",
  "ogImageAlt": "NEXUS 智能家居生态系统，适用于桌面和移动设备",
  "description": "用一个应用控制智能设备。指令通过家里的网络直接发给设备。Windows、macOS、Linux 和 Android 版免费。",
  "nav": [
    [
      "#features",
      "功能"
    ],
    [
      "#how",
      "工作原理"
    ],
    [
      "#integrations",
      "集成"
    ],
    [
      "#pricing",
      "价格"
    ],
    [
      "#downloads",
      "下载"
    ],
    [
      "#faq",
      "常见问题"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "本地优先智能家居",
    "h1a": "您的家。",
    "h1b": "静静地由您掌控。",
    "lead": "灯光、空调、窗帘和传感器都在一个应用里。指令通过家里的网络直接发给设备，速度快，也不需要互联网。",
    "primary": {
      "label": "Windows · macOS · Linux · Android · iOS",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "最新版本",
    "shotAlt": "NEXUS 界面与控制中心",
    "trust": [
      "免费，无限制设备",
      "控制无需云端",
      "Windows · macOS · Linux · Android · iOS"
    ]
  },
  "features": {
    "heading": "快速、简单，由你掌控。",
    "lead": "每个设备状态、功率指标和自动化场景都直接在本地网络上运行，无需外部云依赖。",
    "items": [
      [
        "zap",
        "响应式自动化",
        "基于时间和日落触发的情景直接在您的本地硬件上执行——在桌面端可靠地后台运行。"
      ],
      [
        "gauge",
        "实时能源读数",
        "直接从本地网络上支持的智能插座和开关读取实时瓦数和能耗。"
      ],
      [
        "wifi",
        "本地网络速度",
        "指令直接发给设备，不绕道互联网。轻轻一点，立即执行。"
      ],
      [
        "lock",
        "隐私设计",
        "设备指令不会离开你家。账户让各个屏幕保持一致，其他用户看不到里面的内容。"
      ],
      [
        "sparkles",
        "NEXUS AI 智能",
        "本地智能家居命令即时执行，永久免费。可选的云 AI 助手在您需要指导时提供智能建议。"
      ],
      [
        "layers",
        "支持多种品牌",
        "支持的品牌可直接连接。如果你使用 Home Assistant，还可以通过它添加其他设备。"
      ]
    ]
  },
  "how": {
    "heading": "从下载到连接，仅需数分钟。",
    "steps": [
      [
        "1",
        "安装并打开",
        "下载适用于您平台（Windows、macOS、Linux 或 Android）的本地安装程序。然后登录——使用 NEXUS 需要一个账户，同时它还会在您的各个屏幕间同步设置。"
      ],
      [
        "2",
        "添加您的设备",
        "选择您的品牌，扫描本地网络或输入 IP。拥有直接连接器的品牌使用自己的协议——无需通过供应商云。"
      ],
      [
        "3",
        "体验您的智能家居",
        "场景、定时自动化和真实能源数据——在桌面和移动端实现统一控制。"
      ]
    ]
  },
  "integrations": {
    "heading": "与您已有的设备兼容。",
    "lead": "免费，本地协议优先。任何没有直接连接器的设备仍然可以通过 Home Assistant 桥接器工作。",
    "groups": [
      [
        "电脑和手机通用",
        [
          "Shelly 第1代 & 第2代+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "飞利浦 Hue 桥接器",
          "Home Assistant"
        ]
      ],
      [
        "本地网络，无需账户或密钥 — 桌面应用",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff（DIY 模式）",
          "唤醒局域网（Wake-on-LAN）"
        ]
      ]
    ],
    "more": "有缺少的设备吗？请求一个连接器",
    "moreHref": { contactCategory: "Connector Request" }
  },
  "pricing": {
    "heading": "免费使用。想要更多可使用 NEXUS+",
    "lead": "",
    "currencyNote": "价格以美元计",
    "plans": [
      {
        "name": "免费",
        "price": "$0",
        "period": "forever",
        "features": [
          "支持所有本地协议的无限设备和房间",
          "没有互联网，在家也能用",
          "每天 30 次 NEXUS AI 命令和设备操作",
          "计划本地自动化和自定义场景",
          "多设备账户同步（房间、设备、场景）",
          "100% 私密：无追踪，无数据收集"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android · iOS",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "每月",
        "badge": "最受欢迎",
        "features": [
          "包含免费套餐中的所有功能，外加：",
          "每月 2,000 次 NEXUS AI 回复（而不是每天 30 次）",
          "让 NEXUS AI 设置场景并以自然语言回答",
          "一个账户，可在每台 NEXUS 设备上使用",
          "免费试用 — 每月 3 天，每年 7 天；期末可取消"
        ],
        "cta": {
          "label": "开始免费试用",
          "monthlyLabel": "开始 3 天免费试用",
          "yearlyLabel": "开始 7 天免费试用",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "家庭",
        "price": "免费",
        "period": "适合全家使用",
        "badge": "整个家庭",
        "features": [
          "具有基于角色访问的家庭成员——没有成员上限",
          "所有者、成员和访客角色",
          "按成员控制、邀请和设置权限",
          "场景和自动化在您的登录设备之间同步",
          "在整个生态系统中有效（桌面和移动端）",
          "随您的家庭完全免费"
        ],
        "cta": {
          "label": "从“家庭”开始",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "可随时通过应用内账单或本站账户取消。取消将在当前周期结束时生效。"
  },
  "downloads": {
    "heading": "每台桌面设备原生支持。在手机上也能使用。",
    "lead": "全部免费。请选择适合你设备的版本。",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64位",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "macos",
        "apple",
        "macOS",
        "Intel · Apple Silicon",
        "NEXUS-mac.dmg",
        ".dmg"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "x64 · ARM64",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · 已签名 APK",
        "NEXUS-Android.apk",
        ".apk"
      ],
      [
        "ios",
        "smartphone",
        "iOS",
        "安装前需签名",
        "NEXUS-ios-unsigned.ipa",
        ".ipa"
      ]
    ],
    "versionLabel": "版本",
    "sizeLabel": "大小",
    "webCard": {
      "title": "一个账户，贯穿您的整个生态系统",
      "desc": "需要账户以确保每个屏幕上的房间、设备和场景保持一致。设备命令不会离开您的家庭网络。",
      "cta": {
        "label": "下载 NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "直接下载的 Windows 和 macOS 安装包未签名。Windows 用户建议从 Microsoft Store 安装。"
  },
  "faq": {
    "heading": "重要的问题，已回答。",
    "items": [
      [
        "没有互联网，我家还能用吗？",
        "能。灯光、场景和定时任务继续在家里的网络上运行。只有账户同步和 AI 需要互联网。"
      ],
      [
        "我需要安装 NEXUS 吗，还是可以在浏览器中运行？",
        "需要安装：Windows、macOS 和 Linux 有程序，Android / iOS 有应用。没有网页版。"
      ],
      [
        "NEXUS+ 计划增加了什么？",
        "每月 2,000 次 NEXUS AI 回复（而不是每天 30 次）. 免费试用 — 每月 3 天，每年 7 天；期末可取消."
      ],
      [
        "我的 NEXUS+ 订阅属于哪个账户？",
        "结账时使用的电子邮件地址。在付款前，请先在本网站或应用中登录：结账页面会自动填入您账户的电子邮件，订阅将显示在您登录的每台设备上。没有账户无法购买 NEXUS+。如果您使用其他电子邮件付款，订阅将存储在该电子邮件下，并且在您使用该电子邮件登录之前不会显示在您的账户中。"
      ],
      [
        "支持哪些设备和生态系统？",
        "支持 Shelly、Tasmota、WLED、ESPHome、Philips Hue 和 Home Assistant；电脑上还支持 TP-Link Kasa、Yeelight、WiZ 和 Wake-on-LAN。Matter 和 Zigbee 设备通过 Home Assistant 连接。并非所有型号都测试过。"
      ],
      [
        "安全摄像头和传感器是如何集成的？",
        "支持的人体和门窗传感器可以发送通知。目前还不能看摄像头实时画面。"
      ],
      [
        "我可以随时取消 NEXUS+ 吗？",
        "是的，完全无忧且无需任何承诺。您可以随时一键取消：通过应用内的账户与账单设置、我们的网站，或直接通过账单邮件收据中的订单链接。您的高级会员权益将保持有效，直到账单周期结束，并且不会产生未来费用。"
      ],
      [
        "我在外出时可以控制我的家吗？",
        "不能直接控制：NEXUS 在家里的网络上工作。从外面连接需要 VPN。切勿把设备直接暴露在互联网上。"
      ],
      [
        "有 iPhone 版本吗？",
        "下载 IPA 文件，在 Mac 或 Windows 上使用 Sideloadly，通过你的 Apple 账户签名后安装到 iPhone。"
      ],
      [
        "我需要一个账户吗？",
        "需要账户以确保每个屏幕上的房间、设备和场景保持一致。设备命令不会离开您的家庭网络。"
      ],
      [
        "我可以备份我的设置并将其移动到另一台设备吗？",
        "可以。在设置中保存备份文件，然后在另一台设备上载入。文件里不含设备密码，需要重新输入。"
      ],
      [
        "为什么运行安装程序时 Windows 会发出警告？",
        "直接下载的 Windows 和 macOS 安装包未签名。Windows 用户建议从 Microsoft Store 安装。"
      ]
    ]
  },
  "about": {
    "title": "关于 NEXUS",
    "lead": "用一个应用控制智能设备。指令通过家里的网络直接发给设备。Windows、macOS、Linux 和 Android 版免费。",
    "manifesto": {
      "heading": "我们为什么要打造 NEXUS",
      "text": "现代智能家居行业走上了错误的道路。专有生态系统迫使家庭用户订阅付费服务，依赖云端导致延迟，并进行侵入性的遥测追踪。当你的网络断开时，你的客厅开关不应该停止工作。我们创建了NEXUS，因为我们相信你的家是你的避风港：你的户型、你的摄像头状态以及你的日常家庭活动应严格存储在你自己的硬件上。"
    },
    "pillars": [
      {
        "title": "本地优先的速度",
        "desc": "指令直接发给设备，不用等远处的服务器。"
      },
      {
        "title": "毫不妥协的隐私",
        "desc": "你的生活习惯不会被出售或用于广告。指令留在家里；账户只保存让各屏幕一致所需的信息。"
      },
      {
        "title": "无供应商锁定",
        "desc": "优先开放本地协议：Shelly、Philips Hue、ESPHome、Tasmota 和 WLED 可直接响应 NEXUS，其他设备则通过您自己的 Home Assistant 服务器而非供应商云接入。"
      },
      {
        "title": "开放、诚实",
        "desc": "免费 · 支持所有本地协议的无限设备和房间 · Home Assistant (LAN). NEXUS+ · 每月 2,000 次 NEXUS AI 回复（而不是每天 30 次）."
      }
    ],
    "architecture": {
      "heading": "可靠性设计",
      "lead": "NEXUS 在系统托盘中保持一个轻量级桌面引擎，因此在计算机开机时，日程和传感器规则会持续运行，移动应用直接打开即可连接到同一局域网。",
      "items": [
        {
          "icon": "layers",
          "title": "桌面端",
          "desc": "Windows、macOS 和 Linux 程序在后台运行，执行你的定时任务。Mac 版未签名，可能出现警告。"
        },
        {
          "icon": "wifi",
          "title": "手机",
          "desc": "下载 IPA 文件，在 Mac 或 Windows 上使用 Sideloadly，通过你的 Apple 账户签名后安装到 iPhone。"
        },
        {
          "icon": "lock",
          "title": "账户",
          "desc": "需要账户以确保每个屏幕上的房间、设备和场景保持一致。设备命令不会离开您的家庭网络。"
        }
      ]
    },
    "linksTitle": "实用链接"
  },
  "footer": {
    "tagline": "在一个地方管理你的家。指令通过家里的网络直接发给设备。",
    "product": "产品",
    "productLinks": [
      [
        "功能",
        "#features"
      ],
      [
        "价格",
        "#pricing"
      ],
      [
        "下载",
        "#downloads"
      ],
      [
        "常见问题",
        "#faq"
      ],
      [
        "关于",
        "/about"
      ]
    ],
    "account": "客户与支持",
    "accountLinks": [
      [
        "联系与技术支持",
        { contactCategory: "Technical Support" }
      ],
      [
        "发行说明与社区",
        RELEASES_URL
      ],
      [
        "下载应用程序",
        "#downloads"
      ]
    ],
    "legal": "法律",
    "legalLinks": [
      [
        "隐私",
        "/privacy"
      ],
      [
        "条款",
        "/terms"
      ],
      [
        "退款",
        "/refund"
      ],
      [
        "代码签名",
        "/code-signing"
      ],
      [
        "贡献",
        "/contribute"
      ]
    ],
    "rights": "版权所有。",
    "langSwitchLabel": "土耳其语",
    "langSwitchHref": "/tr/"
  }
};
