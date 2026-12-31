import { RELEASES_URL } from "./site-constants.mjs";

export const en = {
  lang: "en",
  htmlLang: "en",
  canonical: "/",
  alternate: { en: "/", tr: "/tr/" },
  title: "NEXUS — Your smart home, managed on your own network",
  ogImageAlt: "The NEXUS smart home app on a computer and a phone",
  description:
    "Control your smart home devices from one app. Commands go straight to your devices over your home network. Free for Windows, macOS, Linux, Android and iOS.",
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
    eyebrow: "Local smart home control",
    h1a: "Your whole home",
    h1b: "in one view.",
    lead: "Dim the lights, close the blinds and adjust the temperature. Connect to compatible devices over your home network and save your favorite settings as a scene.",
    primary: { label: "Windows · macOS · Linux · Android · iOS", href: "#downloads" },
    secondary: null,
    versionNote: "Latest version",
    shotAlt: "The home screen of the NEXUS app",
    trust: [
      "Free, unlimited devices",
      "Controls work without the internet",
      "Windows · macOS · Linux · Android · iOS",
    ],
  },
  features: {
    heading: "Make everyday routines easier",
    lead: "Schedule the blinds to open each morning or check what’s still on before heading out.",
    items: [
      [
        "zap",
        "Schedules",
        "Set the lights to come on at sunset. On desktop, keep NEXUS running in the background even when you close the window.",
      ],
      [
        "gauge",
        "Live power use",
        "Check how many watts an appliance is drawing from a smart plug that supports power monitoring.",
      ],
      [
        "wifi",
        "Local control",
        "Keep controlling compatible devices on your home network during an internet outage.",
      ],
      [
        "lock",
        "Sharing permissions",
        "Choose which devices the people you invite can control.",
      ],
      [
        "sparkles",
        "NEXUS AI",
        "Type “turn off the living room light” or ask for help creating a scene that controls several devices at once.",
      ],
      [
        "layers",
        "Multiple brands",
        "Add devices from different brands to the same room. If you use Home Assistant, connect your existing setup.",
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
        "Scan your network under Add device. If your device is missing, choose its model in the catalog and enter the connection details.",
      ],
      [
        "3",
        "Create your first scene",
        "Choose a room, adjust the lights and blinds, then save the scene to run it with one tap.",
      ],
    ],
  },
  integrations: {
    heading: "Compatible devices",
    lead: "Find your brand below to check platform support. Available controls depend on the model and its firmware.",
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
    moreHref: { contactCategory: "Connector Request" },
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
          "30 NEXUS AI replies per day",
          "Scheduled tasks and your own scenes",
          "The same rooms and devices on all your screens",
          "No ads, your data is not sold",
        ],
        cta: { label: "Windows · macOS · Linux · Android · iOS", href: "#downloads" },
      },
      {
        name: "NEXUS+",
        price: null,
        period: "per month",
        badge: "Optional",
        features: [
          "Everything in Free, plus:",
          "2,000 AI replies a month instead of 30 a day",
          "Supported cloud integrations",
          "One subscription across your devices",
          "Try the monthly plan free for 3 days or the annual plan for 7 days",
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
        name: "Family sharing",
        price: "Free",
        period: "for the whole family",
        badge: "Whole home",
        features: [
          "Invite members to your home",
          "Owner, member and guest roles",
          "You decide who can control, invite and change settings",
          "Your scenes and schedules match on all your devices",
          "Works on computer and phone",
          "Individual permissions for each member",
        ],
        cta: { label: "Start with Family", href: "#downloads" },
        soon: false,
      },
    ],
    manageNote:
      "Turn off renewal under Billing in the app or in your account on this site. You keep access through the end of your paid period.",
  },
  downloads: {
    heading: "Download NEXUS",
    lead: "Choose the package for your device. All downloads are free.",
    cards: [
      ["windows", "monitor", "Windows", "Windows 10/11 · 64-bit", "NEXUS-Setup.exe", ".exe"],
      ["macos", "apple", "macOS", "Intel · Apple Silicon", "NEXUS-mac.dmg", ".dmg"],
      ["linux", "terminal", "Linux", "x64 · ARM64", "NEXUS-linux.deb", ".deb"],
      ["android", "smartphone", "Android", "Android 8.0+", "NEXUS-Android.apk", ".apk"],
      ["ios", "smartphone", "iOS", "Signing required", "NEXUS-ios-unsigned.ipa", ".ipa"],
    ],
    versionLabel: "Version",
    sizeLabel: "Size",
    webCard: {
      title: "One account on every screen",
      desc: "Sign in with the same account on Windows, macOS, Linux, Android and iOS, and your rooms, devices and scenes look the same on all of them.",
      cta: { label: "Download NEXUS", href: "#downloads" },
    },
    smartScreenNote:
      "We recommend the Microsoft Store for Windows. Direct downloads for Windows and macOS are unsigned. Check the SHA-256 checksum before installing.",
  },
  faq: {
    heading: "Frequently asked questions",
    items: [
      [
        "What works if my internet goes down?",
        "Once signed in, you can control compatible devices on your home network and run local scenes. For schedules, keep NEXUS running in the background on desktop or open on screen on Android. Sync, weather and cloud AI replies require internet access.",
      ],
      [
        "Where can I use NEXUS?",
        "Choose Windows, macOS, Linux, Android or iOS under Downloads. Use the app to control devices and the website to manage your account and subscription.",
      ],
      [
        "What’s included for free, and what does NEXUS+ add?",
        "The free plan includes unlimited devices and rooms, local Home Assistant connections and 30 NEXUS AI replies per day. NEXUS+ includes 2,000 replies per month and access to supported cloud integrations.",
      ],
      [
        "How do I find my subscription in the app?",
        "Sign in with the email address you used at checkout. If your subscription is missing, compare the address in Profile with the one on your receipt.",
      ],
      [
        "How do I check if my device is compatible?",
        "Look for your brand and platform under Devices. Some models require you to enable local access in the manufacturer’s app. You can also add Matter and Zigbee devices connected to Home Assistant through that integration.",
      ],
      [
        "Can I view camera images?",
        "Add a compatible ONVIF camera manually to take snapshots. Live video streaming is unavailable. You can also set up alerts from supported motion and door sensors.",
      ],
      [
        "How do I cancel NEXUS+?",
        "Open Billing in the app or your account on this site and turn off renewal. You keep access to NEXUS+ through the end of your paid period.",
      ],
      [
        "How do I control devices while away from home?",
        "Connect your phone or computer to your home network through a VPN. You can then control your saved devices in NEXUS without exposing their ports to the internet.",
      ],
      [
        "How do I install NEXUS on my iPhone?",
        "Download the IPA file. Use Sideloadly on a Mac or Windows PC to sign it with your Apple Account and install it on your iPhone.",
      ],
      [
        "Why do I need an account?",
        "Your free account keeps rooms, devices and scenes in sync across your screens. To share control of your home, invite members and choose their permissions under Family.",
      ],
      [
        "How do I move to a new phone or computer?",
        "Sign in with the same NEXUS account. To transfer settings by file, save a backup in Settings on your old device and restore it on the new one. Enter device passwords again because backups exclude them.",
      ],
      [
        "Which Windows installer should I use?",
        "Install NEXUS from the Microsoft Store. If you download the .exe directly, Windows may warn that it can’t verify the publisher because the installer is unsigned. Compare its SHA-256 checksum with the one under Verify file before you install.",
      ],
    ],
  },
  about: {
    title: "About NEXUS",
    lead: "Manage your devices, rooms and scenes from your phone and computer.",
    manifesto: {
      heading: "Why NEXUS?",
      text: "NEXUS sends commands to compatible devices over your home network. Even if your internet connection drops, you can turn on the lights, close the blinds and run saved local scenes.",
    },
    pillars: [
      {
        title: "Fast",
        desc: "Commands go straight to your device. You do not wait for a server far away.",
      },
      {
        title: "Respects Privacy",
        desc: "Your account syncs rooms, devices and scenes. Device passwords stay on the phone or computer where you entered them.",
      },
      {
        title: "Not Tied To One Brand",
        desc: "Manage different brands on one screen. Devices that do not connect directly can be added through Home Assistant.",
      },
      {
        title: "Free local control",
        desc: "Add as many devices and rooms as you like. Choose NEXUS+ for more AI replies and supported cloud integrations.",
      },
    ],
    architecture: {
      heading: "On Every Screen",
      lead: "It runs in the background on your computer and shows the same home on your phone.",
      items: [
        {
          icon: "layers",
          title: "Computer",
          desc: "On Windows, macOS and Linux, schedules keep running while NEXUS is open in the background.",
        },
        {
          icon: "wifi",
          title: "Phone",
          desc: "Control devices, check sensor readings and run scenes from your Android phone.",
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
      ["Contact and Support", { contactCategory: "Technical Support" }],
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
