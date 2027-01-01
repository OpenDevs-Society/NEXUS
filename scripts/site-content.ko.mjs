import { RELEASES_URL } from "./site-constants.mjs";

export const ko = {
  "title": "NEXUS — 내 네트워크에서 직접 관리하는 스마트홈",
  "ogImageAlt": "데스크톱과 모바일에서 실행되는 NEXUS 스마트홈 에코시스템",
  "description": "앱 하나로 스마트 기기를 제어하세요. 명령은 집 네트워크를 통해 기기로 바로 전달됩니다. Windows, macOS, Linux, Android용 무료.",
  "nav": [
    [
      "#features",
      "기능"
    ],
    [
      "#how",
      "사용 방법"
    ],
    [
      "#integrations",
      "연동"
    ],
    [
      "#pricing",
      "요금"
    ],
    [
      "#downloads",
      "다운로드"
    ],
    [
      "#faq",
      "자주 묻는 질문"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "로컬 우선 스마트홈",
    "h1a": "당신의 집.",
    "h1b": "조용히, 당신의 손안에.",
    "lead": "조명, 냉난방, 커튼, 센서를 앱 하나에서. 명령이 집 네트워크로 기기에 바로 전달되어 빠르고, 인터넷이 필요 없습니다.",
    "primary": {
      "label": "Windows · macOS · Linux · Android · iOS",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "최신 버전",
    "shotAlt": "NEXUS 인터페이스와 컨트롤 센터",
    "trust": [
      "무료, 기기 수 무제한",
      "제어에 클라우드가 필요 없음",
      "Windows · macOS · Linux · Android · iOS"
    ]
  },
  "features": {
    "heading": "빠르고 간단하게, 내 손안에서.",
    "lead": "모든 기기 상태, 전력 지표, 자동화 장면이 외부 클라우드에 의존하지 않고 로컬 네트워크에서 직접 실행됩니다.",
    "items": [
      [
        "zap",
        "빠르게 반응하는 자동화",
        "시간 및 일몰을 기준으로 하는 시나리오가 내 로컬 하드웨어에서 직접 실행되며, 데스크톱에서는 백그라운드에서 안정적으로 계속됩니다."
      ],
      [
        "gauge",
        "실시간 에너지 측정",
        "로컬 네트워크의 지원되는 스마트 플러그와 스위치에서 실시간 전력(W)과 소비량을 바로 읽어 옵니다."
      ],
      [
        "wifi",
        "로컬 네트워크의 속도",
        "명령은 인터넷을 거치지 않고 기기로 바로 갑니다. 누르면 바로 작동합니다."
      ],
      [
        "lock",
        "설계부터 프라이버시",
        "기기 명령은 집 밖으로 나가지 않습니다. 계정으로 화면이 똑같이 유지되며 다른 사용자는 내용을 볼 수 없습니다."
      ],
      [
        "sparkles",
        "NEXUS AI 인텔리전스",
        "로컬 스마트홈 명령은 즉시 실행되며 영원히 무료입니다. 선택 사항인 클라우드 AI 어시스턴트는 도움이 필요할 때 똑똑한 제안을 해 드립니다."
      ],
      [
        "layers",
        "다양한 브랜드 지원",
        "지원 브랜드는 바로 연결됩니다. Home Assistant를 사용한다면 이를 통해 다른 기기도 추가할 수 있습니다."
      ]
    ]
  },
  "how": {
    "heading": "다운로드부터 연결까지 몇 분이면 충분합니다.",
    "steps": [
      [
        "1",
        "설치하고 열기",
        "사용 중인 플랫폼(Windows, macOS, Linux 또는 Android)에 맞는 네이티브 설치 파일을 다운로드하세요. 그다음 로그인합니다. NEXUS를 사용하려면 계정이 필요하며, 계정은 여러 화면 간 설정 동기화에도 쓰입니다."
      ],
      [
        "2",
        "기기 추가하기",
        "브랜드를 선택하고 로컬 네트워크를 검색하거나 IP를 입력하세요. 직접 커넥터가 있는 브랜드는 자체 프로토콜로 통신하며, 그 경로에 제조사 클라우드가 끼어들지 않습니다."
      ],
      [
        "3",
        "내 집을 생생하게",
        "장면, 예약 자동화, 실제 에너지 측정값까지 — 데스크톱과 모바일을 아우르는 통합 제어."
      ]
    ]
  },
  "integrations": {
    "heading": "이미 가지고 계신 기기와 함께 작동합니다.",
    "lead": "무료 로컬 프로토콜이 우선입니다. 직접 커넥터가 없는 기기도 Home Assistant 브리지를 통해 사용할 수 있습니다.",
    "groups": [
      [
        "컴퓨터와 휴대폰에서",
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
        "로컬 네트워크, 계정이나 키 불필요 — 데스크톱 앱",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (DIY 모드)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "빠진 기기가 있나요? 커넥터를 요청하세요",
    "moreHref": { contactCategory: "Connector Request" }
  },
  "pricing": {
    "heading": "무료로 사용하세요. 더 필요할 때는 NEXUS+",
    "lead": "",
    "currencyNote": "가격은 USD 기준",
    "plans": [
      {
        "name": "무료",
        "price": "$0",
        "period": "영원히",
        "features": [
          "지원되는 모든 로컬 프로토콜에서 기기와 방 수 무제한",
          "인터넷 없이도 집에서 작동",
          "하루 30회의 NEXUS AI 명령 및 기기 동작",
          "예약된 로컬 자동화와 맞춤 장면",
          "다중 기기 계정 동기화(방, 기기, 장면)",
          "100% 프라이버시: 추적 없음, 데이터 수집 없음"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android · iOS",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "월",
        "badge": "가장 인기",
        "features": [
          "Free 요금제의 모든 기능, 그리고:",
          "하루 30회 대신 한 달 2,000회의 NEXUS AI 답변",
          "NEXUS AI에게 장면 설정을 요청하고 쉬운 말로 답변 받기",
          "계정 하나로 모든 NEXUS 기기에서 사용",
          "무료 체험 — 월간 3일, 연간 7일, 결제 기간 종료 시 해지 가능"
        ],
        "cta": {
          "label": "무료 체험 시작",
          "monthlyLabel": "3일 무료 체험 시작",
          "yearlyLabel": "7일 무료 체험 시작",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "가족",
        "price": "무료",
        "period": "온 가족을 위해",
        "badge": "온 집안",
        "features": [
          "역할 기반 접근 권한을 가진 가구 구성원 — 구성원 수 제한 없음",
          "소유자, 구성원, 게스트 역할",
          "구성원별 제어, 초대, 설정 권한",
          "장면과 자동화가 로그인한 내 기기 간에 동기화",
          "전체 에코시스템(데스크톱과 모바일)에서 사용 가능",
          "내 집과 함께 완전 무료"
        ],
        "cta": {
          "label": "Family로 시작하기",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "앱의 결제 메뉴나 이 사이트의 계정에서 언제든지 해지할 수 있습니다. 해지는 현재 결제 기간이 끝날 때 적용됩니다."
  },
  "downloads": {
    "heading": "모든 데스크톱에서 네이티브로. 휴대폰에서도 편안하게.",
    "lead": "모두 무료입니다. 기기에 맞는 버전을 고르세요.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64비트",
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
        "Android 8.0+ · 서명된 APK",
        "NEXUS-Android.apk",
        ".apk"
      ],
      [
        "ios",
        "smartphone",
        "iOS",
        "서명 필요",
        "NEXUS-ios-unsigned.ipa",
        ".ipa"
      ]
    ],
    "versionLabel": "버전",
    "sizeLabel": "크기",
    "webCard": {
      "title": "하나의 계정으로, 모든 에코시스템에서",
      "desc": "방, 기기, 장면이 모든 화면에서 일치하도록 계정이 필요합니다. 기기 명령은 집 네트워크 밖으로 나가지 않습니다.",
      "cta": {
        "label": "NEXUS 다운로드",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows 및 macOS용 직접 다운로드 파일에는 디지털 서명이 없습니다. Windows에서는 Microsoft Store를 이용하세요."
  },
  "faq": {
    "heading": "중요한 질문에 대한 답변.",
    "items": [
      [
        "인터넷 없이도 집이 작동하나요?",
        "네. 조명, 장면, 예약 작업은 집 네트워크에서 계속 작동합니다. 계정 동기화와 AI만 인터넷이 필요합니다."
      ],
      [
        "NEXUS를 설치해야 하나요, 아니면 브라우저에서 실행되나요?",
        "설치가 필요합니다. Windows, macOS, Linux용 프로그램이나 Android / iOS 앱을 사용합니다. 브라우저 버전은 없습니다."
      ],
      [
        "NEXUS+ 요금제는 무엇을 더해 주나요?",
        "하루 30회 대신 한 달 2,000회의 NEXUS AI 답변. 무료 체험 — 월간 3일, 연간 7일, 결제 기간 종료 시 해지 가능."
      ],
      [
        "내 NEXUS+ 구독은 어느 계정에 속하나요?",
        "결제 시 사용한 이메일 주소입니다. 결제 전에 이 사이트나 앱에서 로그인하세요. 그러면 결제 창이 내 계정 이메일이 입력된 상태로 열리고, 구독이 로그인한 모든 기기에 표시됩니다. NEXUS+는 계정 없이 구매할 수 없습니다. 다른 이메일로 결제하면 구독은 그 이메일로 저장되며, 해당 이메일로 로그인하기 전까지는 내 계정에 나타나지 않습니다."
      ],
      [
        "어떤 기기와 에코시스템이 지원되나요?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue, Home Assistant를 지원하며 컴퓨터에서는 TP-Link Kasa, Yeelight, WiZ, Wake-on-LAN도 됩니다. Matter와 Zigbee 기기는 Home Assistant를 통해 연결합니다. 모든 모델을 시험한 것은 아닙니다."
      ],
      [
        "보안 카메라와 센서는 어떻게 통합되나요?",
        "지원되는 동작 및 문 센서는 알림을 보낼 수 있습니다. 카메라 실시간 화면은 아직 없습니다."
      ],
      [
        "NEXUS+는 언제든지 해지할 수 있나요?",
        "네, 번거로움 없이 약정도 없습니다. 앱의 계정 및 결제 설정, 웹사이트, 또는 결제 이메일 영수증의 주문 링크에서 클릭 한 번으로 언제든지 해지할 수 있습니다. 프리미엄 혜택은 결제 주기가 끝날 때까지 유지되며 이후 추가 청구는 없습니다."
      ],
      [
        "외출 중에도 집을 제어할 수 있나요?",
        "직접은 안 됩니다. NEXUS는 집 네트워크에서 작동합니다. 밖에서 연결하려면 VPN이 필요합니다. 기기를 인터넷에 직접 노출하지 마세요."
      ],
      [
        "iPhone 버전이 있나요?",
        "IPA 파일을 다운로드하세요. Mac 또는 Windows에서 Sideloadly를 사용해 Apple 계정으로 서명한 후 iPhone에 설치하세요."
      ],
      [
        "계정이 필요한가요?",
        "방, 기기, 장면이 모든 화면에서 일치하도록 계정이 필요합니다. 기기 명령은 집 네트워크 밖으로 나가지 않습니다."
      ],
      [
        "설정을 백업해서 다른 기기로 옮길 수 있나요?",
        "네. 설정에서 백업 파일을 저장해 다른 기기에서 불러오세요. 기기 비밀번호는 파일에 없으니 다시 입력해야 합니다."
      ],
      [
        "설치 프로그램을 실행하면 Windows가 왜 경고를 표시하나요?",
        "Windows 및 macOS용 직접 다운로드 파일에는 디지털 서명이 없습니다. Windows에서는 Microsoft Store를 이용하세요."
      ]
    ]
  },
  "about": {
    "title": "NEXUS 소개",
    "lead": "앱 하나로 스마트 기기를 제어하세요. 명령은 집 네트워크를 통해 기기로 바로 전달됩니다. Windows, macOS, Linux, Android용 무료.",
    "manifesto": {
      "heading": "NEXUS를 만든 이유",
      "text": "오늘날의 스마트홈 업계는 잘못된 길로 들어섰습니다. 독점 에코시스템은 집주인에게 의무적인 구독, 클라우드에 의존한 지연, 침해적인 텔레메트리 추적을 강요했습니다. 인터넷이 끊겼다고 거실 스위치가 멈춰서는 안 됩니다. 우리는 집이 안식처라고 믿기에 NEXUS를 만들었습니다. 집의 평면도, 카메라 상태, 가족의 일상은 오직 내 하드웨어에 속해야 합니다."
    },
    "pillars": [
      {
        "title": "로컬 우선의 속도",
        "desc": "명령은 기기로 바로 갑니다. 멀리 있는 서버를 기다리지 않습니다."
      },
      {
        "title": "타협 없는 프라이버시",
        "desc": "생활 습관은 판매되거나 광고에 쓰이지 않습니다. 명령은 집에 남고, 계정에는 화면을 맞추는 데 필요한 정보만 저장됩니다."
      },
      {
        "title": "벤더 종속 없음",
        "desc": "개방형 로컬 프로토콜이 우선입니다. Shelly, Philips Hue, ESPHome, Tasmota, WLED는 NEXUS에 직접 응답하며, 그 밖의 기기는 제조사 클라우드 대신 내 Home Assistant 서버를 통해 연결됩니다."
      },
      {
        "title": "열려 있고 정직하게",
        "desc": "무료 · 지원되는 모든 로컬 프로토콜에서 기기와 방 수 무제한 · Home Assistant (LAN). NEXUS+ · 하루 30회 대신 한 달 2,000회의 NEXUS AI 답변."
      }
    ],
    "architecture": {
      "heading": "안정성을 위해 설계되었습니다",
      "lead": "NEXUS는 시스템 트레이에 가벼운 데스크톱 엔진을 유지하여 컴퓨터가 켜져 있는 동안 일정과 센서 규칙을 계속 평가하며, 모바일 앱은 같은 로컬 네트워크에 바로 연결됩니다.",
      "items": [
        {
          "icon": "layers",
          "title": "데스크톱",
          "desc": "Windows, macOS, Linux 프로그램은 백그라운드에서 실행되며 예약 작업을 수행합니다. Mac 버전은 서명이 없어 경고가 나올 수 있습니다."
        },
        {
          "icon": "wifi",
          "title": "휴대폰",
          "desc": "IPA 파일을 다운로드하세요. Mac 또는 Windows에서 Sideloadly를 사용해 Apple 계정으로 서명한 후 iPhone에 설치하세요."
        },
        {
          "icon": "lock",
          "title": "계정",
          "desc": "방, 기기, 장면이 모든 화면에서 일치하도록 계정이 필요합니다. 기기 명령은 집 네트워크 밖으로 나가지 않습니다."
        }
      ]
    },
    "linksTitle": "유용한 링크"
  },
  "footer": {
    "tagline": "한곳에서 집을 관리하세요. 명령은 집 네트워크를 통해 기기로 바로 전달됩니다.",
    "product": "제품",
    "productLinks": [
      [
        "기능",
        "#features"
      ],
      [
        "요금",
        "#pricing"
      ],
      [
        "다운로드",
        "#downloads"
      ],
      [
        "자주 묻는 질문",
        "#faq"
      ],
      [
        "소개",
        "/about"
      ]
    ],
    "account": "고객 및 지원",
    "accountLinks": [
      [
        "문의 및 기술 지원",
        { contactCategory: "Technical Support" }
      ],
      [
        "릴리스 노트 및 커뮤니티",
        RELEASES_URL
      ],
      [
        "앱 다운로드",
        "#downloads"
      ]
    ],
    "legal": "법적 고지",
    "legalLinks": [
      [
        "개인정보 처리방침",
        "/privacy"
      ],
      [
        "이용약관",
        "/terms"
      ],
      [
        "환불",
        "/refund"
      ],
      [
        "코드 서명",
        "/code-signing"
      ],
      [
        "기여하기",
        "/contribute"
      ]
    ],
    "rights": "모든 권리 보유.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
