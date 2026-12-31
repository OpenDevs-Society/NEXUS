import { RELEASES_URL } from "./site-constants.mjs";

export const tr = {
  lang: "tr",
  htmlLang: "tr",
  canonical: "/tr/",
  alternate: { en: "/", tr: "/tr/" },
  title: "NEXUS — Akıllı evin, kendi ağında, senin kontrolünde",
  ogImageAlt: "Bilgisayarda ve telefonda NEXUS akıllı ev uygulaması",
  description:
    "Akıllı ev cihazlarını tek uygulamadan yönet. Komutlar evindeki ağdan doğrudan cihazlarına gider. Windows, macOS, Linux, Android ve iOS için ücretsiz.",
  nav: [
    ["#features", "Özellikler"],
    ["#how", "Nasıl çalışır"],
    ["#integrations", "Cihazlar"],
    ["#pricing", "Fiyatlar"],
    ["#downloads", "İndir"],
    ["#faq", "SSS"],
  ],
  navCta: null,
  hero: {
    eyebrow: "Akıllı ev kontrolü",
    h1a: "Evinin tamamı",
    h1b: "tek ekranda.",
    lead: "Işıkları kıs, perdeyi kapat, oda sıcaklığını ayarla. Uyumlu cihazlarına ev ağından bağlan, sık kullandığın ayarları tek dokunuşla çalıştır.",
    primary: { label: "Windows · macOS · Linux · Android · iOS", href: "#downloads" },
    secondary: null,
    versionNote: "Güncel sürüm",
    shotAlt: "NEXUS uygulamasının ana ekranı",
    trust: [
      "Ücretsiz, sınırsız cihaz",
      "Kontrol için internet şart değil",
      "Windows · macOS · Linux · Android · iOS",
    ],
  },
  features: {
    heading: "Günlük işlerini kolaylaştır",
    lead: "Sabah perdeleri açan bir zamanlama kur veya evden çıkarken hangi cihazların açık kaldığını gör.",
    items: [
      [
        "zap",
        "Zamanlamalar",
        "Işıklarını gün batımında açılacak şekilde ayarla. Bilgisayarında NEXUS arka planda çalışırken pencereyi kapatabilirsin.",
      ],
      [
        "gauge",
        "Anlık güç tüketimi",
        "Ölçüm destekli akıllı prizlerine bağlı cihazların o anda kaç watt tükettiğini gör.",
      ],
      [
        "wifi",
        "Yerel kontrol",
        "İnternet kesildiğinde ev ağına bağlı uyumlu cihazlarını kontrol etmeye devam et.",
      ],
      [
        "lock",
        "Paylaşım izinleri",
        "Evine davet ettiğin kişilerin hangi cihazları yönetebileceğini belirle.",
      ],
      [
        "sparkles",
        "NEXUS AI",
        "“Salonun ışığını kapat” yaz veya birden fazla cihazı birlikte yöneten bir sahne oluşturmak için yardım iste.",
      ],
      [
        "layers",
        "Markalar arası uyum",
        "Farklı markaların cihazlarını aynı odaya ekle. Home Assistant kullanıyorsan mevcut kurulumunu da bağlayabilirsin.",
      ],
    ],
  },
  how: {
    heading: "Üç adımda başla.",
    steps: [
      [
        "1",
        "Kur ve aç",
        "Bilgisayarına ya da telefonuna uygun dosyayı indir, kur ve ücretsiz hesabınla giriş yap.",
      ],
      [
        "2",
        "Cihazlarını ekle",
        "Cihaz ekle ekranında ağını tara. Cihazın görünmezse katalogdan modelini seç ve bağlantı bilgilerini gir.",
      ],
      [
        "3",
        "İlk sahneni oluştur",
        "Bir odayı seç, ışıkları ve perdeleri istediğin gibi ayarla. Sahneni kaydet ve tek dokunuşla çalıştır.",
      ],
    ],
  },
  integrations: {
    heading: "Uyumlu cihazlar",
    lead: "Markanı aşağıda bulup hangi platformlarda desteklendiğini kontrol et. Kullanabileceğin özellikler modele ve cihaz yazılımına göre değişir.",
    groups: [
      [
        "Bilgisayarda ve telefonda",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Philips Hue köprüsü",
          "Home Assistant",
        ],
      ],
      [
        "Yalnızca bilgisayar programında",
        ["TP-Link Kasa", "Yeelight", "WiZ", "Sonoff (DIY modu)", "Wake-on-LAN"],
      ],
    ],
    more: "Markan listede yok mu? Bize yaz",
    moreHref: { contactCategory: "Cihaz & Bağlayıcı İsteği" },
  },
  pricing: {
    heading: "Ücretsiz kullan. Daha fazlasını istersen NEXUS+",
    lead: "",
    currencyNote: "Fiyatlar TL cinsinden",
    plans: [
      {
        name: "Ücretsiz",
        price: "₺0",
        period: "sonsuza dek",
        features: [
          "Sınırsız cihaz ve oda",
          "İnternet olmasa da evinde çalışır",
          "Günde 30 NEXUS AI yanıtı",
          "Zamanlamalar ve kişisel sahneler",
          "Cihazlar ve odalar için hesap eşitleme",
          "Reklam yok, bilgilerin satılmaz",
        ],
        cta: { label: "Windows · macOS · Linux · Android · iOS", href: "#downloads" },
      },
      {
        name: "NEXUS+",
        price: null,
        period: "aylık",
        badge: "İsteğe bağlı",
        features: [
          "Ücretsiz plandaki her şey, ayrıca:",
          "Günde 30 yerine ayda 2.000 yapay zekâ yanıtı",
          "Desteklenen bulut bağlantıları",
          "Tüm cihazlarında aynı abonelik",
          "Aylık planda 3, yıllık planda 7 gün ücretsiz deneme",
        ],
        cta: {
          label: "Ücretsiz denemeyi başlat",
          monthlyLabel: "3 gün ücretsiz dene",
          yearlyLabel: "7 gün ücretsiz dene",
          href: "https://whop.com/checkout/plan_fAMBHwTVE0hR2",
          yearlyHref: "https://whop.com/checkout/plan_UEXO1F5mjIgWB",
        },
      },
      {
        name: "Aile paylaşımı",
        price: "Ücretsiz",
        period: "tüm aile için",
        badge: "Ortak kullanım",
        features: [
          "Aile üyelerini evine davet et",
          "Ev sahibi, üye ve misafir rolleri",
          "Kontrol, davet ve ayar yetkisini sen verirsin",
          "Sahnelerin ve zamanlamaların tüm cihazlarında aynı",
          "Bilgisayarda ve telefonda çalışır",
          "Ev üyeleri için ayrı izinler",
        ],
        cta: { label: "Ailenle Başla", href: "#downloads" },
        soon: false,
      },
    ],
    manageNote:
      "Aboneliğinin yenilenmesini uygulamadaki Faturalandırma bölümünden veya sitedeki hesabından kapatabilirsin. Erişimin ödediğin dönemin sonuna kadar devam eder.",
  },
  downloads: {
    heading: "NEXUS’u indir",
    lead: "Cihazına uygun paketi seç. Tüm indirmeler ücretsiz.",
    cards: [
      ["windows", "monitor", "Windows", "Windows 10/11 · 64-bit", "NEXUS-Setup.exe", ".exe"],
      ["macos", "apple", "macOS", "Intel · Apple Silicon", "NEXUS-mac.dmg", ".dmg"],
      ["linux", "terminal", "Linux", "x64 · ARM64", "NEXUS-linux.deb", ".deb"],
      ["android", "smartphone", "Android", "Android 8.0+", "NEXUS-Android.apk", ".apk"],
      ["ios", "smartphone", "iOS", "Kurulum için imza gerekir", "NEXUS-ios-unsigned.ipa", ".ipa"],
    ],
    versionLabel: "Sürüm",
    sizeLabel: "Boyut",
    webCard: {
      title: "Tek hesap, her ekranında",
      desc: "Tüm cihazlarında aynı hesapla giriş yap. Odaların, cihazların ve sahnelerin her ekranda aynı görünsün.",
      cta: { label: "NEXUS'u İndir", href: "#downloads" },
    },
    smartScreenNote:
      "Windows için Microsoft Store’u öneriyoruz. Doğrudan indirilen Windows ve macOS paketleri imzasızdır. Kurulumdan önce dosyanın SHA-256 değerini kontrol et.",
  },
  faq: {
    heading: "Sık sorulan sorular",
    items: [
      [
        "İnternet kesilirse neler çalışır?",
        "Oturumun açıkken aynı ağdaki uyumlu cihazları kontrol edebilir, yerel sahneleri çalıştırabilirsin. Zamanlamalar için bilgisayarda NEXUS’u arka planda, Android’de ekranda açık tut. Hesap eşitleme, hava durumu ve bulut tabanlı AI yanıtları internet gerektirir.",
      ],
      [
        "NEXUS’u hangi cihazlara kurabilirim?",
        "İndir bölümünde Windows, macOS, Linux, Android ve iOS paketlerini bulabilirsin. Cihazlarını uygulamadan, hesabını ve aboneliğini web sitesinden yönetebilirsin.",
      ],
      [
        "Ücretsiz plan ile NEXUS+ arasındaki fark nedir?",
        "Ücretsiz planda sınırsız cihaz ve oda ekleyebilir, yerel Home Assistant bağlantısını kullanabilir ve günde 30 NEXUS AI yanıtı alabilirsin. NEXUS+ ile ayda 2.000 yanıt ve desteklenen bulut bağlantılarına erişim kazanırsın.",
      ],
      [
        "Aboneliğimi uygulamada nasıl görebilirim?",
        "Ödeme sırasında kullandığın e-posta adresiyle NEXUS’a giriş yap. Aboneliğin görünmüyorsa Profil’deki adresi ödeme makbuzundaki adresle karşılaştır.",
      ],
      [
        "Cihazımın uyumlu olduğunu nasıl anlarım?",
        "Cihazlar bölümünde markanı ve kullandığın platformu kontrol et. Bazı modellerde üreticinin uygulamasından yerel erişimi açman gerekir. Home Assistant’a bağlı Matter ve Zigbee cihazlarını da bu bağlantı üzerinden ekleyebilirsin.",
      ],
      [
        "Kameradan görüntü alabilir miyim?",
        "Uyumlu ONVIF kameralarını elle ekleyerek anlık fotoğraf alabilirsin. Canlı video akışı desteklenmiyor. Hareket ve kapı sensörleri için de bildirim ayarlayabilirsin.",
      ],
      [
        "NEXUS+ aboneliğimi nasıl iptal ederim?",
        "Uygulamada Faturalandırma bölümünü veya sitedeki hesap sayfanı açıp aboneliğinin yenilenmesini kapat. Ödediğin dönem bitene kadar NEXUS+ özelliklerini kullanabilirsin.",
      ],
      [
        "Evden uzaktayken cihazlarıma nasıl ulaşırım?",
        "Telefonunu veya bilgisayarını VPN ile ev ağına bağla. Bağlantı kurulduğunda kayıtlı cihazlarını NEXUS’tan yönetebilirsin. Cihazlarının bağlantı noktalarını internete açmana gerek yok.",
      ],
      [
        "NEXUS’u iPhone’uma nasıl yüklerim?",
        "IPA dosyasını indir. Mac veya Windows bilgisayarında Sideloadly’yi aç. Dosyayı Apple hesabınla imzalayıp iPhone’una yükle.",
      ],
      [
        "Neden hesap gerekiyor?",
        "Ücretsiz hesabın odalarını, cihazlarını ve sahnelerini farklı ekranlarda eşitler. Evinin kontrolünü paylaşmak istersen Aile bölümünden üye davet edebilir ve yetkilerini seçebilirsin.",
      ],
      [
        "Yeni bir telefona veya bilgisayara nasıl geçerim?",
        "Önce aynı NEXUS hesabıyla giriş yap. Dosyadan taşımak istersen eski cihazında Ayarlar’dan yedek alıp yeni cihazında geri yükle. Cihaz parolaları yedeğe dahil olmadığı için bunları yeniden girmen gerekir.",
      ],
      [
        "Windows’ta hangi kurulum seçeneğini kullanmalıyım?",
        "Microsoft Store’dan NEXUS’u yükleyebilirsin. Doğrudan indirilen .exe dosyası imzasız olduğu için Windows yayıncıyı doğrulayamayabilir. Kurmadan önce Dosyayı doğrula bağlantısındaki SHA-256 değerini indirdiğin dosyayla karşılaştır.",
      ],
    ],
  },
  about: {
    title: "NEXUS Hakkında",
    lead: "Cihazlarını, odalarını ve sahnelerini telefonundan ve bilgisayarından yönet.",
    manifesto: {
      heading: "Neden NEXUS?",
      text: "NEXUS, uyumlu cihazlara ev ağından komut gönderir. Böylece internet kesildiğinde bile ışıkları açabilir, perdeleri kapatabilir ve kayıtlı yerel sahneleri çalıştırabilirsin.",
    },
    pillars: [
      {
        title: "Hızlı",
        desc: "Komutlar doğrudan cihazına gider; uzaktaki bir sunucuyu beklemezsin.",
      },
      {
        title: "Gizliliğe Saygılı",
        desc: "Hesabın odalarını, cihazlarını ve sahnelerini eşitler. Cihaz parolaların onları girdiğin telefonda veya bilgisayarda kalır.",
      },
      {
        title: "Markaya Bağlı Değil",
        desc: "Farklı markaları tek ekrandan yönet. Doğrudan bağlanmayanları Home Assistant üzerinden ekleyebilirsin.",
      },
      {
        title: "Ücretsiz yerel kontrol",
        desc: "Dilediğin kadar cihaz ve oda ekle. Daha fazla AI yanıtı ve desteklenen bulut bağlantıları için NEXUS+’ı seçebilirsin.",
      },
    ],
    architecture: {
      heading: "Her Ekranda",
      lead: "Bilgisayarında oluşturduğun sahneleri Android telefonundan da çalıştır.",
      items: [
        {
          icon: "layers",
          title: "Bilgisayar",
          desc: "Windows, macOS ve Linux’ta NEXUS arka planda çalışırken zamanlamaların devam eder.",
        },
        {
          icon: "wifi",
          title: "Telefon",
          desc: "Android telefonundan cihazlarını yönet, sensör değerlerini kontrol et ve sahnelerini çalıştır.",
        },
        {
          icon: "lock",
          title: "Hesap",
          desc: "Odaların, cihazların ve sahnelerin her ekranda aynı olsun diye hesap gerekir.",
        },
      ],
    },
    linksTitle: "Bağlantılar",
  },
  footer: {
    tagline:
      "Akıllı evini tek yerden yönet. Komutlar evindeki ağdan doğrudan cihazlarına gider.",
    product: "Ürün",
    productLinks: [
      ["Özellikler", "#features"],
      ["Fiyatlar", "#pricing"],
      ["İndir", "#downloads"],
      ["SSS", "#faq"],
      ["Hakkında", "/tr/about"],
    ],
    account: "Müşteri & Destek",
    accountLinks: [
      ["İletişim ve Destek", { contactCategory: "Teknik Destek" }],
      ["Yenilikler", RELEASES_URL],
      ["NEXUS'u İndir", "#downloads"],
    ],
    legal: "Yasal",
    legalLinks: [
      ["Gizlilik", "/tr/privacy"],
      ["Şartlar", "/tr/terms"],
      ["İade", "/tr/refund"],
      ["Kod imzalama", "/tr/code-signing"],
      ["Katkı verin", "/tr/contribute"],
    ],
    rights: "Tüm hakları saklıdır.",
    langSwitchLabel: "English",
    langSwitchHref: "/",
  },
};
