import { RELEASES_URL } from "./site-constants.mjs";

export const id = {
  "title": "NEXUS — Rumah pintar Anda, dikelola di jaringan Anda sendiri",
  "ogImageAlt": "Ekosistem rumah pintar NEXUS di desktop dan seluler",
  "description": "Kendalikan perangkat pintar dari satu aplikasi. Perintah dikirim langsung ke perangkat lewat jaringan rumah. Gratis untuk Windows, macOS, Linux, dan Android.",
  "nav": [
    [
      "#features",
      "Fitur"
    ],
    [
      "#how",
      "Cara kerja"
    ],
    [
      "#integrations",
      "Integrasi"
    ],
    [
      "#pricing",
      "Harga"
    ],
    [
      "#downloads",
      "Unduh"
    ],
    [
      "#faq",
      "FAQ"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Rumah pintar berbasis lokal",
    "h1a": "Rumah Anda.",
    "h1b": "Tenang dalam kendali Anda.",
    "lead": "Lampu, pendingin, tirai, dan sensor dalam satu aplikasi. Perintah dikirim langsung ke perangkat lewat jaringan rumah: cepat dan tanpa internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Versi terbaru",
    "shotAlt": "Antarmuka dan pusat kendali NEXUS",
    "trust": [
      "Gratis, perangkat tanpa batas",
      "Tidak perlu cloud untuk kendali",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Cepat, sederhana, dan milik Anda.",
    "lead": "Setiap status perangkat, metrik daya, dan skenario otomatis berjalan langsung di jaringan lokal Anda tanpa ketergantungan pada cloud eksternal.",
    "items": [
      [
        "zap",
        "Otomasi yang Responsif",
        "Skenario yang dipicu oleh waktu dan matahari terbenam dijalankan langsung di perangkat keras lokal Anda — terus berjalan dengan andal di latar belakang pada desktop."
      ],
      [
        "gauge",
        "Pembacaan Energi Langsung",
        "Baca watt dan konsumsi daya secara real-time langsung dari smart plug dan sakelar yang didukung di jaringan lokal Anda."
      ],
      [
        "wifi",
        "Kecepatan Jaringan Lokal",
        "Perintah langsung menuju perangkat, tidak lewat internet. Ketuk dan terjadi."
      ],
      [
        "lock",
        "Privasi Sejak Rancangan",
        "Perintah perangkat tidak keluar dari rumah. Akun menjaga layar Anda tetap sama, dan pengguna lain tidak bisa melihat isinya."
      ],
      [
        "sparkles",
        "Kecerdasan NEXUS AI",
        "Perintah rumah pintar lokal berjalan instan dan gratis selamanya. Asisten AI cloud opsional memberikan saran cerdas kapan pun Anda butuh panduan."
      ],
      [
        "layers",
        "Mendukung banyak merek",
        "Merek yang didukung tersambung langsung. Jika memakai Home Assistant, Anda bisa menambah perangkat lain lewatnya."
      ]
    ]
  },
  "how": {
    "heading": "Dari unduhan hingga terhubung dalam hitungan menit.",
    "steps": [
      [
        "1",
        "Instal & buka",
        "Unduh penginstal native untuk platform Anda (Windows, Linux, atau Android). Lalu masuk — akun diperlukan untuk menggunakan NEXUS, dan juga menyinkronkan pengaturan di semua layar Anda."
      ],
      [
        "2",
        "Tambahkan perangkat Anda",
        "Pilih merek Anda, pindai jaringan lokal, atau masukkan alamat IP. Merek dengan konektor langsung berbicara dengan protokolnya sendiri — tanpa cloud vendor di jalur itu."
      ],
      [
        "3",
        "Nikmati rumah Anda",
        "Skenario, otomasi terjadwal, dan pembacaan energi nyata — kendali terpadu di desktop dan seluler."
      ]
    ]
  },
  "integrations": {
    "heading": "Bekerja dengan apa yang sudah Anda miliki.",
    "lead": "Protokol lokal gratis lebih dulu. Perangkat tanpa konektor langsung tetap berfungsi melalui jembatan Home Assistant.",
    "groups": [
      [
        "Di komputer dan ponsel",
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
        "Jaringan lokal, tanpa akun atau kunci — aplikasi desktop",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (mode DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Ada yang belum ada? Minta konektor",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Gratis digunakan. NEXUS+ bila Anda ingin lebih",
    "lead": "",
    "currencyNote": "Harga dalam USD",
    "plans": [
      {
        "name": "Gratis",
        "price": "$0",
        "period": "selamanya",
        "features": [
          "Perangkat dan ruangan tanpa batas di semua protokol lokal yang didukung",
          "Tetap jalan di rumah tanpa internet",
          "30 perintah NEXUS AI & tindakan perangkat per hari",
          "Otomasi lokal terjadwal & skenario kustom",
          "Sinkronisasi akun multi-perangkat (ruangan, perangkat, skenario)",
          "100% privat: tanpa pelacakan, tanpa pengumpulan data"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "per bulan",
        "badge": "Paling populer",
        "features": [
          "Semua yang ada di paket Gratis, ditambah:",
          "2.000 balasan NEXUS AI per bulan, bukan 30 per hari",
          "Minta NEXUS AI mengatur skenario dan menjawab dengan bahasa sehari-hari",
          "Satu akun, berlaku di setiap perangkat NEXUS",
          "Uji coba gratis — 3 hari untuk bulanan, 7 hari untuk tahunan; batalkan di akhir periode"
        ],
        "cta": {
          "label": "Mulai uji coba gratis",
          "monthlyLabel": "Mulai uji coba gratis 3 hari",
          "yearlyLabel": "Mulai uji coba gratis 7 hari",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Keluarga",
        "price": "Gratis",
        "period": "untuk seluruh keluarga",
        "badge": "Seluruh rumah",
        "features": [
          "Anggota rumah tangga dengan akses berbasis peran — tanpa batas jumlah anggota",
          "Peran pemilik, anggota, dan tamu",
          "Izin kendali, undangan, dan pengaturan per anggota",
          "Skenario dan otomasi tersinkronisasi di perangkat Anda sendiri yang sudah masuk",
          "Aktif di seluruh ekosistem (desktop dan seluler)",
          "Sepenuhnya gratis bersama rumah Anda"
        ],
        "cta": {
          "label": "Mulai dengan Keluarga",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Batalkan kapan saja dari Penagihan di aplikasi atau dari akun Anda di situs ini. Pembatalan berlaku di akhir periode berjalan."
  },
  "downloads": {
    "heading": "Native di setiap desktop. Nyaman di ponsel Anda.",
    "lead": "Semuanya gratis. Pilih versi untuk perangkat Anda.",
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
        "Debian dan Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · APK bertanda tangan",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Versi",
    "sizeLabel": "Ukuran",
    "webCard": {
      "title": "Satu akun, di seluruh ekosistem Anda",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Unduh NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows dan Mac mungkin memperingatkan “pengembang tidak dikenal” karena kami belum punya sertifikat tanda tangan berbayar. Unduh hanya dari situs ini."
  },
  "faq": {
    "heading": "Pertanyaan penting, terjawab.",
    "items": [
      [
        "Apakah rumah saya jalan tanpa internet?",
        "Ya. Lampu, adegan, dan tugas terjadwal tetap berjalan di jaringan rumah. Hanya sinkronisasi akun dan AI yang perlu internet."
      ],
      [
        "Apakah saya harus menginstal NEXUS, atau bisa berjalan di browser?",
        "Perlu dipasang: program untuk Windows, macOS, dan Linux, atau aplikasi untuk Android. Tidak ada versi peramban."
      ],
      [
        "Apa yang ditambahkan paket NEXUS+?",
        "Kendali rumah pintar esensial—perangkat tanpa batas, ruangan, otomasi offline, dan dasbor lokal—gratis. NEXUS+ mencakup semua yang ada di paket Gratis, NEXUS AI untuk skenario dan pertanyaan dalam bahasa sehari-hari, 2.000 balasan per bulan, koneksi lanjutan untuk menambahkan perangkat Home Assistant, dan satu akun di setiap perangkat, dengan uji coba 3 hari untuk bulanan atau 7 hari untuk tahunan. Perintah perangkat tetap berjalan secara lokal. Peran rumah tangga disertakan bersama rumah Anda tanpa biaya tambahan."
      ],
      [
        "Langganan NEXUS+ saya terkait dengan akun yang mana?",
        "Alamat email yang digunakan saat pembayaran. Masuklah di situs ini atau di aplikasi sebelum membayar: halaman pembayaran kemudian terbuka dengan email akun Anda sudah terisi, dan langganan muncul di setiap perangkat tempat Anda masuk. NEXUS+ tidak dapat dibeli tanpa akun. Jika Anda membayar dengan email lain, langganan disimpan di bawah email tersebut dan tidak akan muncul di akun Anda sampai Anda masuk dengan email itu."
      ],
      [
        "Perangkat dan ekosistem apa yang didukung?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue, dan Home Assistant; di komputer juga TP-Link Kasa, Yeelight, WiZ, dan Wake-on-LAN. Perangkat Matter dan Zigbee tersambung lewat Home Assistant. Belum semua model diuji."
      ],
      [
        "Bagaimana kamera keamanan dan sensor diintegrasikan?",
        "Sensor gerak dan pintu yang didukung bisa mengirim notifikasi. Tampilan kamera langsung belum ada."
      ],
      [
        "Bisakah saya membatalkan NEXUS+ kapan saja?",
        "Ya, sepenuhnya tanpa repot dan tanpa komitmen. Anda dapat membatalkan dengan satu klik kapan saja: dari pengaturan Akun & Penagihan di aplikasi, melalui situs web kami, atau langsung dari tautan pesanan di email tanda terima penagihan Anda. Manfaat premium Anda tetap aktif hingga akhir siklus penagihan tanpa tagihan lagi di masa depan."
      ],
      [
        "Bisakah saya mengendalikan rumah saat sedang pergi?",
        "Tidak secara langsung: NEXUS bekerja di jaringan rumah. Dari luar Anda perlu VPN. Jangan pernah membuka perangkat langsung ke internet."
      ],
      [
        "Apakah ada versi iPhone?",
        "Tidak ada aplikasi di App Store. Memasang sendiri di iPhone butuh Mac dan pengetahuan teknis, dan ini belum dicoba."
      ],
      [
        "Apakah saya perlu akun? Apa yang terjadi jika server mati?",
        "Ya, akun email gratis. Jika server kami mati, perangkat di rumah tetap jalan; hanya sinkronisasi, Keluarga, dan AI yang berhenti."
      ],
      [
        "Bisakah saya mencadangkan pengaturan dan memindahkannya ke perangkat lain?",
        "Ya. Simpan berkas cadangan di Pengaturan lalu muat di perangkat lain. Sandi perangkat tidak ada di berkas, jadi masukkan lagi."
      ],
      [
        "Mengapa Windows memperingatkan saya saat menjalankan penginstal?",
        "Kami belum punya sertifikat tanda tangan berbayar, jadi Windows bisa menampilkan “penerbit tidak dikenal”. Unduh hanya dari situs ini."
      ]
    ]
  },
  "about": {
    "title": "Tentang NEXUS",
    "lead": "Platform rumah pintar independen berbasis lokal yang dirancang untuk kecepatan, privasi mutlak, dan kepemilikan perangkat keras yang sesungguhnya. Dengan berbicara langsung ke perangkat Anda melalui jaringan rumah Anda sendiri, NEXUS menghapus ketergantungan pada cloud selamanya.",
    "manifesto": {
      "heading": "Mengapa Kami Membangun NEXUS",
      "text": "Banyak produk rumah pintar berhenti tanpa internet, meminta langganan, dan mengirim data rumah ke server mereka. Menyalakan lampu seharusnya tidak perlu internet. Kami membuat NEXUS agar kendali dan data tetap milik Anda."
    },
    "pillars": [
      {
        "title": "Kecepatan Lokal-Pertama",
        "desc": "Perintah langsung menuju perangkat. Tidak perlu menunggu server yang jauh."
      },
      {
        "title": "Privasi Tanpa Kompromi",
        "desc": "Kebiasaan Anda tidak dijual atau dipakai untuk iklan. Perintah tetap di rumah; akun hanya menyimpan yang perlu agar layar Anda sama."
      },
      {
        "title": "Tanpa Ketergantungan Vendor",
        "desc": "Protokol lokal terbuka lebih dulu: Shelly, Philips Hue, ESPHome, Tasmota, dan WLED menjawab NEXUS secara langsung, dan yang lainnya terhubung melalui server Home Assistant Anda sendiri, bukan cloud vendor."
      },
      {
        "title": "Terbuka dan jujur",
        "desc": "Pengelolaan rumah pintar inti sepenuhnya gratis dan tanpa batas selamanya. NEXUS+ adalah paket NEXUS AI dan membantu menutup biaya penggunaan cloud tersebut."
      }
    ],
    "architecture": {
      "heading": "Dirancang untuk Keandalan",
      "lead": "NEXUS menjalankan mesin desktop ringan di system tray Anda sehingga jadwal dan aturan sensor terus dievaluasi selama komputer Anda menyala, dan aplikasi seluler langsung terbuka di jaringan lokal yang sama.",
      "items": [
        {
          "icon": "layers",
          "title": "Desktop",
          "desc": "Program Windows, macOS, dan Linux tetap berjalan di latar dan menjalankan tugas terjadwal. Versi Mac tidak ditandatangani sehingga bisa muncul peringatan."
        },
        {
          "icon": "wifi",
          "title": "Ponsel",
          "desc": "Aplikasi Android menampilkan perangkat yang sama di rumah. Tidak ada aplikasi iPhone di App Store."
        },
        {
          "icon": "lock",
          "title": "Akun",
          "desc": "Akun diperlukan agar ruangan, perangkat, dan skenario sama di setiap layar. Perintah perangkat tidak keluar dari jaringan rumah Anda."
        }
      ]
    },
    "linksTitle": "Tautan praktis"
  },
  "footer": {
    "tagline": "Kelola rumah dari satu tempat. Perintah dikirim langsung ke perangkat lewat jaringan rumah.",
    "product": "Produk",
    "productLinks": [
      [
        "Fitur",
        "#features"
      ],
      [
        "Harga",
        "#pricing"
      ],
      [
        "Unduh",
        "#downloads"
      ],
      [
        "FAQ",
        "#faq"
      ],
      [
        "Tentang",
        "/about"
      ]
    ],
    "account": "Pelanggan & Dukungan",
    "accountLinks": [
      [
        "Kontak & Dukungan Teknis",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Catatan Rilis & Komunitas",
        RELEASES_URL
      ],
      [
        "Unduh Aplikasi",
        "#downloads"
      ]
    ],
    "legal": "Hukum",
    "legalLinks": [
      [
        "Privasi",
        "/privacy"
      ],
      [
        "Ketentuan",
        "/terms"
      ],
      [
        "Pengembalian dana",
        "/refund"
      ],
      [
        "Penandatanganan kode",
        "/code-signing"
      ],
      [
        "Berkontribusi",
        "/contribute"
      ]
    ],
    "rights": "Hak cipta dilindungi.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
