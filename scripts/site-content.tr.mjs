import { RELEASES_URL } from "./site-constants.mjs";

export const tr = {
  lang: "tr",
  htmlLang: "tr",
  canonical: "/tr/",
  alternate: { en: "/", tr: "/tr/" },
  title: "NEXUS — Akıllı evin, kendi ağında, senin kontrolünde",
  ogImageAlt: "Bilgisayarda ve telefonda NEXUS akıllı ev uygulaması",
  description:
    "Akıllı ev cihazlarını tek uygulamadan yönet. Komutlar evindeki ağdan doğrudan cihazlarına gider. Windows, macOS, Linux ve Android için ücretsiz.",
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
    eyebrow: "Evinde çalışan akıllı ev",
    h1a: "Evini.",
    h1b: "Sessizce kontrol et.",
    lead: "Işıkların, kliman, perdelerin ve sensörlerin tek uygulamada. Komutlar evindeki ağdan doğrudan cihazlarına gider: hızlıdır ve internet gerektirmez.",
    primary: { label: "Windows · macOS · Linux · Android", href: "#downloads" },
    secondary: null,
    versionNote: "Güncel sürüm",
    shotAlt: "NEXUS uygulamasının ana ekranı",
    trust: [
      "Ücretsiz, sınırsız cihaz",
      "Kontrol için internet şart değil",
      "Windows · macOS · Linux · Android",
    ],
  },
  features: {
    heading: "Hızlı, sade ve senin elinde.",
    lead: "Cihazların ve sahnelerin evinde çalışır; başka bir şirketin sunucusunu beklemezsin.",
    items: [
      [
        "zap",
        "Kendiliğinden Çalışır",
        "Belirlediğin saatte ya da gün batımında ışıkların kendisi açılır. Bilgisayarda NEXUS arka planda çalışmaya devam eder.",
      ],
      [
        "gauge",
        "Anlık Elektrik Kullanımı",
        "Ölçüm yapabilen akıllı prizlerden o an ne kadar elektrik harcandığını gör.",
      ],
      [
        "wifi",
        "Hemen Tepki Verir",
        "Komutun internete çıkmadan doğrudan cihaza gider. Dokun, hemen olsun.",
      ],
      [
        "lock",
        "Gizliliğin Korunur",
        "Cihaz komutların evinden çıkmaz. Ekranların aynı kalsın diye bir hesap gerekir; hesabındaki bilgileri başka kullanıcılar göremez.",
      ],
      [
        "sparkles",
        "NEXUS AI Asistanı",
        "“Salon ışığını kapat” gibi komutlar ücretsiz ve anında çalışır. Daha akıllı yanıtlar için istersen yapay zekâyı kullanırsın.",
      ],
      [
        "layers",
        "Birçok Markayla Çalışır",
        "Desteklenen markalar doğrudan bağlanır. Home Assistant kullanıyorsan diğer cihazlarını onun üzerinden ekleyebilirsin.",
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
        "Markanı seç, NEXUS evindeki cihazı arayıp bulsun. Bulamazsa cihazın adresini kendin yazabilirsin.",
      ],
      [
        "3",
        "Keyfini çıkar",
        "Tek dokunuşla sahneler, zamanlanan işler ve elektrik kullanımı, hem bilgisayarında hem telefonunda.",
      ],
    ],
  },
  integrations: {
    heading: "Elindeki cihazlarla çalışır.",
    lead: "Aşağıdaki markalar doğrudan bağlanır. Başka cihazların varsa ve Home Assistant kullanıyorsan, onları da ekleyebilirsin.",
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
    moreHref: "javascript:nxOpenContactModal('Cihaz & Bağlayıcı İsteği')",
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
          "Günde 30 NEXUS AI komutu",
          "Zamanlanmış işler ve kendi sahnelerin",
          "Odaların ve cihazların tüm ekranlarında aynı",
          "Reklam yok, bilgilerin satılmaz",
        ],
        cta: { label: "Windows · macOS · Linux · Android", href: "#downloads" },
      },
      {
        name: "NEXUS+",
        price: null,
        period: "aylık",
        badge: "En çok tercih edilen",
        features: [
          "Ücretsiz plandaki her şey, ayrıca:",
          "Günde 30 yerine ayda 2.000 yapay zekâ yanıtı",
          "Kendi cümlelerinle sahne kurdur, evin hakkında soru sor",
          "Tek hesap, tüm cihazlarında geçerli",
          "Ücretsiz deneme: yıllıkta 7 gün, aylıkta 3 gün; istediğin zaman iptal",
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
        name: "Aile",
        price: "Ücretsiz",
        period: "tüm aile için",
        badge: "Tüm ev için",
        features: [
          "Evdeki herkesi ekle, kişi sınırı yok",
          "Ev sahibi, üye ve misafir rolleri",
          "Kontrol, davet ve ayar yetkisini sen verirsin",
          "Sahnelerin ve zamanlamaların tüm cihazlarında aynı",
          "Bilgisayarda ve telefonda çalışır",
          "Tamamen ücretsiz",
        ],
        cta: { label: "Ailenle Başla", href: "#downloads" },
        soon: false,
      },
    ],
    manageNote:
      "İptal; uygulamadaki Faturalandırma menüsünden veya bu sitedeki hesabınızdan dilediğiniz an tek tıkla yapılır. İptal, dönem sonunda geçerli olur.",
  },
  downloads: {
    heading: "Bilgisayarında ve telefonunda.",
    lead: "Hepsi ücretsiz. Cihazına uygun olanı seç.",
    cards: [
      ["windows", "monitor", "Windows", "Windows 10/11 · 64-bit", "NEXUS-Setup.exe", ".exe"],
      ["linux", "terminal", "Linux", "Debian ve Ubuntu · .deb", "NEXUS-linux.deb", ".deb"],
      ["android", "smartphone", "Android", "Android 8.0+", "NEXUS-Android.apk", ".apk"],
    ],
    versionLabel: "Sürüm",
    sizeLabel: "Boyut",
    webCard: {
      title: "Tek hesap, her ekranında",
      desc: "Windows, macOS, Linux ve Android'de aynı hesapla giriş yap; odaların, cihazların ve sahnelerin hepsinde aynı görünsün.",
      cta: { label: "NEXUS'u İndir", href: "#downloads" },
    },
    smartScreenNote:
      "Henüz ücretli bir imza sertifikamız olmadığı için Windows ve Mac “bilinmeyen geliştirici” uyarısı gösterebilir. Dosyayı yalnızca bu siteden indir.",
  },
  faq: {
    heading: "Sık sorulan sorular.",
    items: [
      [
        "Evim internet olmadan da çalışır mı?",
        "Evet. Işıkların, sahnelerin ve zamanlanan işlerin evindeki ağda çalışmaya devam eder. Yalnızca hesap eşitleme ve yapay zekâ için internet gerekir.",
      ],
      [
        "Kurmam gerekiyor mu, tarayıcıdan kullanılır mı?",
        "Kurman gerekir: Windows, macOS ve Linux için program, Android için uygulama var. Tarayıcı sürümü yok.",
      ],
      [
        "NEXUS+ ne sağlar?",
        "Akıllı ev kontrolü zaten ücretsiz. NEXUS+ buna yapay zekâyı ekler: kendi cümlelerinle sahne kurdurur ve soru sorarsın (ayda 2.000 yanıt). Home Assistant cihazlarını eklemeye yarayan gelişmiş bağlantılar da açılır. Aylıkta 3, yıllıkta 7 gün ücretsiz deneme var.",
      ],
      [
        "NEXUS+ aboneliğim hangi hesaba geçer?",
        "Ödemede yazdığın e-postaya. Önce sitede ya da uygulamada giriş yap, sonra öde; ödeme sayfası e-postanla dolu açılır. Başka bir e-postayla ödersen abonelik, o e-postayla giriş yapınca görünür.",
      ],
      [
        "Hangi cihazlar destekleniyor?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue ve Home Assistant; bilgisayarda ayrıca TP-Link Kasa, Yeelight, WiZ ve Wake-on-LAN. Matter ve Zigbee cihazları Home Assistant üzerinden bağlanır. Her model denenmiş değildir.",
      ],
      [
        "Kamera ve sensörlerle çalışır mı?",
        "Desteklenen hareket ve kapı sensörleri bildirim gönderebilir. Canlı kamera görüntüsü henüz yok.",
      ],
      [
        "NEXUS+ aboneliğimi iptal edebilir miyim?",
        "Evet, istediğin zaman: uygulamadaki Faturalandırma bölümünden, bu sitedeki hesabından ya da ödeme e-postandaki bağlantıdan. Dönem sonuna kadar kullanmaya devam edersin, sonrası için ücret alınmaz.",
      ],
      [
        "Evde değilken de kontrol edebilir miyim?",
        "Doğrudan hayır: NEXUS evindeki ağda çalışır. Dışarıdan bağlanmak için VPN gerekir. Cihazlarını asla doğrudan internete açma.",
      ],
      [
        "iPhone sürümü var mı?",
        "App Store’da uygulama yok. iPhone’a kendin kurman için bir Mac ve teknik bilgi gerekir; bu yol henüz denenmedi.",
      ],
      [
        "Hesap açmak zorunda mıyım? Sunucunuz kapanırsa ne olur?",
        "Evet, ücretsiz bir e-posta hesabı gerekir. Sunucumuz kapalıyken cihazların evinde çalışmaya devam eder; yalnızca eşitleme, Aile ve yapay zekâ durur.",
      ],
      [
        "Ayarlarımı başka cihaza taşıyabilir miyim?",
        "Evet. Ayarlar’dan bir yedek dosyası kaydedip diğer cihazda yükle. Cihaz şifreleri dosyada olmadığı için onları yeniden girersin.",
      ],
      [
        "Windows kurarken neden uyarı veriyor?",
        "Henüz ücretli bir imza sertifikamız olmadığı için Windows “bilinmeyen yayıncı” diyebilir. Dosyayı yalnızca bu siteden indir.",
      ],
    ],
  },
  about: {
    title: "NEXUS Hakkında",
    lead: "Akıllı evinin kontrolü sende olmalı. NEXUS cihazlarınla evindeki ağdan doğrudan konuşur.",
    manifesto: {
      heading: "Neden NEXUS?",
      text: "Birçok akıllı ev ürünü internet kesilince çalışmıyor, abonelik istiyor ve evinle ilgili bilgileri kendi sunucularına gönderiyor. Bir ışığı açmak için internet gerekmemeli. NEXUS’u, evinin kontrolü ve bilgileri sende kalsın diye yaptık.",
    },
    pillars: [
      {
        title: "Hızlı",
        desc: "Komutlar doğrudan cihazına gider; uzaktaki bir sunucuyu beklemezsin.",
      },
      {
        title: "Gizliliğe Saygılı",
        desc: "Alışkanlıkların satılmaz ve reklam için kullanılmaz. Cihaz komutları evinden çıkmaz; hesabında yalnızca ekranlarını aynı tutmak için gereken bilgiler saklanır.",
      },
      {
        title: "Markaya Bağlı Değil",
        desc: "Farklı markaları tek ekrandan yönet. Doğrudan bağlanmayanları Home Assistant üzerinden ekleyebilirsin.",
      },
      {
        title: "Açık ve Dürüst",
        desc: "Temel kontrol ücretsiz, cihaz sayısı sınırsız. NEXUS+ yalnızca yapay zekâ planıdır ve onun masrafını karşılar.",
      },
    ],
    architecture: {
      heading: "Her Ekranda",
      lead: "Bilgisayarında arka planda çalışır, telefonunda aynı evi gösterir.",
      items: [
        {
          icon: "layers",
          title: "Bilgisayar",
          desc: "Windows, macOS ve Linux programı arka planda açık kalır ve zamanlanan işleri yapar. Mac sürümü imzasız olduğu için uyarı gösterebilir.",
        },
        {
          icon: "wifi",
          title: "Telefon",
          desc: "Android uygulaması evindeki aynı cihazları gösterir. iPhone için App Store uygulaması yok.",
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
      ["İletişim ve Destek", "javascript:nxOpenContactModal('Teknik Destek')"],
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
