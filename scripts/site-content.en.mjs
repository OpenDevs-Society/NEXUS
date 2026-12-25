import { RELEASES_URL } from "./site-constants.mjs";

export const en = {
  lang: "en",
  htmlLang: "en",
  canonical: "/",
  alternate: { en: "/", tr: "/tr/" },
  title: "NEXUS — Your smart home, managed on your own network",
  ogImageAlt: "The NEXUS smart home app on a computer and a phone",
  description:
    "Control your smart home devices from one app. Commands go straight to your devices over your home network. Free for Windows, macOS, Linux and Android.",
  nav: [
    ["#features", "Features"],
    ["#how", "How it works"],
    ["#integrations", "Devices"],
    ["#pricing", "Pricing"],
    ["#downloads", "Download"],
    ["#faq", "FAQ"],
  ],
  navCta: null,
  hero: {
    eyebrow: "A smart home that runs at home",
    h1a: "Your home.",
    h1b: "Quietly in your control.",
    lead: "Your lights, climate, curtains and sensors in one app. Commands go straight to your devices over your home network: fast, and no internet needed.",
    primary: { label: "Windows · macOS · Linux · Android", href: "#downloads" },
    secondary: null,
    versionNote: "Latest version",
    shotAlt: "The home screen of the NEXUS app",
    trust: [
      "Free, unlimited devices",
      "Controls work without the internet",
      "Windows · macOS · Linux · Android",
    ],
  },
  features: {
    heading: "Fast, simple and yours.",
    lead: "Your devices and scenes run at home. You never wait for another company's servers.",
    items: [
      [
        "zap",
        "Runs By Itself",
        "Pick a time or sunset and your lights switch on their own. On a computer, NEXUS keeps running in the background.",
      ],
      [
        "gauge",
        "Live Power Use",
        "See how much electricity is being used right now, from smart plugs that can measure it.",
      ],
      [
        "wifi",
        "Responds At Once",
        "Your command goes straight to the device without a trip through the internet. Tap and it happens.",
      ],
      [
        "lock",
        "Your Privacy",
        "Device commands never leave your home. An account keeps your screens the same, and other users cannot see what is in it.",
      ],
      [
        "sparkles",
        "NEXUS AI Assistant",
        "Commands such as “turn off the living room light” are free and instant. You can use the AI when you want smarter answers.",
      ],
      [
        "layers",
        "Works With Many Brands",
        "Supported brands connect directly. If you use Home Assistant, you can add other devices through it.",
      ],
    ],
  },
  how: {
    heading: "Start in three steps.",
    steps: [
      [
        "1",
        "Install and open",
        "Download the file for your computer or phone, install it and sign in with a free account.",
      ],
      [
        "2",
        "Add your devices",
        "Pick your brand and let NEXUS look for the device in your home. If it cannot find it, you can type its address.",
      ],
      [
        "3",
        "Enjoy your home",
        "One-tap scenes, scheduled tasks and power use, on your computer and on your phone.",
      ],
    ],
  },
  integrations: {
    heading: "Works with what you already have.",
    lead: "The brands below connect directly. If you have other devices and use Home Assistant, you can add them too.",
    groups: [
      [
        "On computer and phone",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Philips Hue bridge",
          "Home Assistant",
        ],
      ],
      [
        "Computer program only",
        ["TP-Link Kasa", "Yeelight", "WiZ", "Sonoff (DIY mode)", "Wake-on-LAN"],
      ],
    ],
    more: "Is your brand missing? Write to us",
    moreHref: "javascript:nxOpenContactModal('Connector Request')",
  },
  pricing: {
    heading: "Free to use. NEXUS+ when you want more",
    lead: "",
    currencyNote: "Prices in USD",
    plans: [
      {
        name: "Free",
        price: "$0",
        period: "forever",
        features: [
          "Unlimited devices and rooms",
          "Works at home even without the internet",
          "30 NEXUS AI commands a day",
          "Scheduled tasks and your own scenes",
          "The same rooms and devices on all your screens",
          "No ads, your data is not sold",
        ],
        cta: { label: "Windows · macOS · Linux · Android", href: "#downloads" },
      },
      {
        name: "NEXUS+",
        price: null,
        period: "per month",
        badge: "Most popular",
        features: [
          "Everything in Free, plus:",
          "2,000 AI replies a month instead of 30 a day",
          "Set up scenes and ask about your home in your own words",
          "One account for all your devices",
          "Free trial: 7 days yearly, 3 days monthly; cancel anytime",
        ],
        cta: {
          label: "Start your free trial",
          monthlyLabel: "Start 3-day free trial",
          yearlyLabel: "Start 7-day free trial",
          href: "https://whop.com/checkout/plan_HIySYESquBqlg",
          yearlyHref: "https://whop.com/checkout/plan_XlA3SacShoiJU",
        },
      },
      {
        name: "Family",
        price: "Free",
        period: "for the whole family",
        badge: "Whole home",
        features: [
          "Add everyone at home, with no limit",
          "Owner, member and guest roles",
          "You decide who can control, invite and change settings",
          "Your scenes and schedules match on all your devices",
          "Works on computer and phone",
          "Completely free",
        ],
        cta: { label: "Start with Family", href: "#downloads" },
        soon: false,
      },
    ],
    manageNote:
      "Cancel anytime from Billing in the app or from your account on this site. Cancellation takes effect at the end of the current period.",
  },
  downloads: {
    heading: "On your computer and your phone.",
    lead: "Everything is free. Pick the one for your device.",
    cards: [
      ["windows", "monitor", "Windows", "Windows 10/11 · 64-bit", "NEXUS-Setup.exe", ".exe"],
      ["linux", "terminal", "Linux", "Debian and Ubuntu · .deb", "NEXUS-linux.deb", ".deb"],
      ["android", "smartphone", "Android", "Android 8.0+", "NEXUS-Android.apk", ".apk"],
    ],
    versionLabel: "Version",
    sizeLabel: "Size",
    webCard: {
      title: "One account on every screen",
      desc: "Sign in with the same account on Windows, macOS, Linux and Android, and your rooms, devices and scenes look the same on all of them.",
      cta: { label: "Download NEXUS", href: "#downloads" },
    },
    smartScreenNote:
      "Windows and Mac may warn about an “unknown developer”, because we do not have a paid signing certificate yet. Only download from this site.",
  },
  faq: {
    heading: "Common questions.",
    items: [
      [
        "Does my home work without the internet?",
        "Yes. Your lights, scenes and scheduled tasks keep working on your home network. Only account syncing and the AI need the internet.",
      ],
      [
        "Do I have to install it, or does it run in a browser?",
        "You install it: a program for Windows, macOS and Linux, or an app for Android. There is no browser version.",
      ],
      [
        "What does NEXUS+ add?",
        "Controlling your home is already free. NEXUS+ adds AI: set up scenes and ask questions in your own words (2,000 replies a month). It also unlocks advanced connections for adding Home Assistant devices. There is a free trial of 3 days monthly or 7 days yearly.",
      ],
      [
        "Which account gets my NEXUS+ subscription?",
        "The email you type at checkout. Sign in on this site or in the app first, then pay, and your email is filled in for you. If you pay with another email, the subscription shows when you sign in with that email.",
      ],
      [
        "Which devices are supported?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue and Home Assistant; on a computer also TP-Link Kasa, Yeelight, WiZ and Wake-on-LAN. Matter and Zigbee devices connect through Home Assistant. Not every model has been tried.",
      ],
      [
        "Does it work with cameras and sensors?",
        "Supported motion and door sensors can send notifications. There is no live camera view yet.",
      ],
      [
        "Can I cancel NEXUS+?",
        "Yes, at any time: from Billing in the app, from your account on this site or from the link in your payment email. You keep using it until the end of the period and are not charged after that.",
      ],
      [
        "Can I control my home while I am away?",
        "Not directly: NEXUS works on your home network. To connect from outside you need a VPN. Never open your devices directly to the internet.",
      ],
      [
        "Is there an iPhone version?",
        "There is no app on the App Store. Installing it on an iPhone yourself needs a Mac and technical knowledge, and this has not been tried yet.",
      ],
      [
        "Do I need an account? What if your server is down?",
        "Yes, a free email account. If our server is down, your devices keep working at home; only syncing, Family and the AI pause.",
      ],
      [
        "Can I move my settings to another device?",
        "Yes. Save a backup file in Settings and load it on the other device. Device passwords are not in the file, so you enter them again.",
      ],
      [
        "Why does Windows warn me during installation?",
        "We do not have a paid signing certificate yet, so Windows may say “unknown publisher”. Only download from this site.",
      ],
    ],
  },
  about: {
    title: "About NEXUS",
    lead: "Your smart home should be in your hands. NEXUS talks to your devices directly over your home network.",
    manifesto: {
      heading: "Why NEXUS?",
      text: "Many smart home products stop working when the internet drops, ask for a subscription and send information about your home to their own servers. Switching on a light should not need the internet. We made NEXUS so that control of your home and its information stay with you.",
    },
    pillars: [
      {
        title: "Fast",
        desc: "Commands go straight to your device. You do not wait for a server far away.",
      },
      {
        title: "Respects Privacy",
        desc: "Your habits are not sold or used for ads. Device commands stay at home; your account keeps only what is needed to make your screens match.",
      },
      {
        title: "Not Tied To One Brand",
        desc: "Manage different brands on one screen. Devices that do not connect directly can be added through Home Assistant.",
      },
      {
        title: "Open and Honest",
        desc: "Basic control is free and the number of devices is unlimited. NEXUS+ is only the AI plan and pays for the AI.",
      },
    ],
    architecture: {
      heading: "On Every Screen",
      lead: "It runs in the background on your computer and shows the same home on your phone.",
      items: [
        {
          icon: "layers",
          title: "Computer",
          desc: "The Windows, macOS and Linux program stays open in the background and does your scheduled tasks. The Mac version is unsigned, so it may show a warning.",
        },
        {
          icon: "wifi",
          title: "Phone",
          desc: "The Android app shows the same devices in your home. There is no App Store app for iPhone.",
        },
        {
          icon: "lock",
          title: "Account",
          desc: "An account is needed so your rooms, devices and scenes are the same on every screen.",
        },
      ],
    },
    linksTitle: "Links",
  },
  footer: {
    tagline:
      "Run your smart home from one place. Commands go straight to your devices over your home network.",
    product: "Product",
    productLinks: [
      ["Features", "#features"],
      ["Pricing", "#pricing"],
      ["Download", "#downloads"],
      ["FAQ", "#faq"],
      ["About", "/about"],
    ],
    account: "Customer & Support",
    accountLinks: [
      ["Contact and Support", "javascript:nxOpenContactModal('Technical Support')"],
      ["What's New", RELEASES_URL],
      ["Download Apps", "#downloads"],
    ],
    legal: "Legal",
    legalLinks: [
      ["Privacy", "/privacy"],
      ["Terms", "/terms"],
      ["Refunds", "/refund"],
      ["Code signing", "/code-signing"],
      ["Contribute", "/contribute"],
    ],
    rights: "All rights reserved.",
    langSwitchLabel: "Türkçe",
    langSwitchHref: "/tr/",
  },
};
