import { RELEASES_URL } from "./site-constants.mjs";

export const fr = {
  "title": "NEXUS — Votre maison intelligente, gérée sur votre propre réseau",
  "ogImageAlt": "Écosystème maison intelligente NEXUS sur ordinateur et mobile",
  "description": "Pilotez vos appareils connectés depuis une seule application. Les commandes vont directement aux appareils par votre réseau domestique. Gratuit pour Windows, macOS, Linux et Android.",
  "nav": [
    [
      "#features",
      "Fonctionnalités"
    ],
    [
      "#how",
      "Comment ça fonctionne"
    ],
    [
      "#integrations",
      "Intégrations"
    ],
    [
      "#pricing",
      "Tarifs"
    ],
    [
      "#downloads",
      "Télécharger"
    ],
    [
      "#faq",
      "Maison intelligente locale"
    ]
  ],
  "navCta": null,
  "hero": {
    "eyebrow": "Maison intelligente locale",
    "h1a": "Votre maison.",
    "h1b": "Sous votre contrôle en toute discrétion.",
    "lead": "Lumières, climat, rideaux et capteurs dans une seule application. Les commandes vont directement aux appareils par votre réseau domestique : rapide et sans internet.",
    "primary": {
      "label": "Windows · macOS · Linux · Android",
      "href": "#downloads"
    },
    "secondary": null,
    "versionNote": "Dernière version",
    "shotAlt": "Interface NEXUS et centre de contrôle",
    "trust": [
      "Gratuit, appareils illimités",
      "Aucun cloud requis pour le contrôle",
      "Windows · macOS · Linux · Android"
    ]
  },
  "features": {
    "heading": "Rapide, simple et entre vos mains.",
    "lead": "Chaque état d'appareil, métrique de puissance et scène automatisée fonctionne directement sur votre réseau local sans dépendances cloud externes.",
    "items": [
      [
        "zap",
        "Automatisations réactives",
        "Les scénarios déclenchés par l'heure et le coucher du soleil s'exécutent directement sur votre matériel local — continuant de manière fiable en arrière-plan sur le bureau."
      ],
      [
        "gauge",
        "Lectures d'énergie en temps réel",
        "Lisez la puissance et la consommation en temps réel directement depuis les prises et interrupteurs intelligents pris en charge sur votre réseau local."
      ],
      [
        "wifi",
        "Vitesse du réseau local",
        "Votre commande va directement à l’appareil, sans passer par internet. Touchez, c’est fait."
      ],
      [
        "lock",
        "Confidentialité dès la conception",
        "Les commandes ne quittent pas votre maison. Un compte garde vos écrans identiques et les autres utilisateurs ne peuvent pas voir son contenu."
      ],
      [
        "sparkles",
        "Intelligence NEXUS AI",
        "Les commandes locales de la maison intelligente sont instantanées et gratuites pour toujours. L'assistant AI optionnel dans le cloud fournit des suggestions intelligentes chaque fois que vous avez besoin de conseils."
      ],
      [
        "layers",
        "Fonctionne avec de nombreuses marques",
        "Les marques prises en charge se connectent directement. Si vous utilisez Home Assistant, vous pouvez ajouter d’autres appareils par lui."
      ]
    ]
  },
  "how": {
    "heading": "Du téléchargement à la connexion en quelques minutes.",
    "steps": [
      [
        "1",
        "Installez et ouvrez",
        "Téléchargez l'installateur natif pour votre plateforme (Windows, Linux ou Android). Ensuite, connectez-vous — un compte est nécessaire pour utiliser NEXUS, et il synchronise également la configuration sur vos écrans."
      ],
      [
        "2",
        "Ajoutez vos appareils",
        "Choisissez votre marque, scannez le réseau local ou saisissez une IP. Les marques avec un connecteur direct utilisent leur propre protocole — aucun cloud fournisseur dans ce chemin."
      ],
      [
        "3",
        "Vivez votre maison",
        "Scènes, automations programmées et relevés d'énergie réels — contrôle unifié sur ordinateur et mobile."
      ]
    ]
  },
  "integrations": {
    "heading": "Compatible avec ce que vous possédez déjà.",
    "lead": "Protocoles locaux gratuits en premier. Tout ce qui n'a pas de connecteur direct fonctionne toujours via le pont Home Assistant.",
    "groups": [
      [
        "Sur ordinateur et téléphone",
        [
          "Shelly Gen1 & Gen2+",
          "Tasmota",
          "WLED",
          "ESPHome",
          "Pont Philips Hue",
          "Home Assistant"
        ]
      ],
      [
        "Réseau local, sans compte ni clé — application de bureau",
        [
          "TP-Link Kasa",
          "Yeelight",
          "WiZ",
          "Sonoff (mode DIY)",
          "Wake-on-LAN"
        ]
      ]
    ],
    "more": "Quelque chose manque ? Demandez un connecteur",
    "moreHref": "javascript:nxOpenContactModal('Connector Request')"
  },
  "pricing": {
    "heading": "Gratuit à utiliser. NEXUS+ lorsque vous voulez plus",
    "lead": "",
    "currencyNote": "Prix en USD",
    "plans": [
      {
        "name": "Gratuit",
        "price": "$0",
        "period": "forever",
        "features": [
          "Nombre illimité d'appareils et de pièces sur tous les protocoles locaux pris en charge",
          "Fonctionne à la maison même sans internet",
          "30 commandes NEXUS AI quotidiennes et actions sur les appareils",
          "Automatisations locales programmées et scènes personnalisées",
          "Synchronisation de compte multi-appareils (pièces, appareils, scènes)",
          "100% privé : pas de suivi, pas de collecte de données"
        ],
        "cta": {
          "label": "Windows · macOS · Linux · Android",
          "href": "#downloads"
        }
      },
      {
        "name": "NEXUS+",
        "price": null,
        "period": "par mois",
        "badge": "Le plus populaire",
        "features": [
          "Tout ce qui est inclus dans le niveau Gratuit, plus :",
          "2 000 réponses NEXUS AI par mois au lieu de 30 par jour",
          "Demandez à NEXUS AI de configurer des scènes et de répondre en langage courant",
          "Un compte, valable sur tous les appareils NEXUS",
          "Essai gratuit — 3 jours mensuel, 7 jours annuel ; annulation à la fin de la période"
        ],
        "cta": {
          "label": "Commencez votre essai gratuit",
          "monthlyLabel": "Commencez l'essai gratuit de 3 jours",
          "yearlyLabel": "Commencez l'essai gratuit de 7 jours",
          "href": "https://whop.com/checkout/plan_HIySYESquBqlg",
          "yearlyHref": "https://whop.com/checkout/plan_XlA3SacShoiJU"
        }
      },
      {
        "name": "Famille",
        "price": "Gratuit",
        "period": "pour toute la famille",
        "badge": "Toute la maison",
        "features": [
          "Membres du foyer avec accès basé sur les rôles — pas de limite de membres",
          "Rôles propriétaire, membre et invité",
          "Contrôle, invitation et autorisations des paramètres par membre",
          "Les scènes et automatisations se synchronisent sur vos propres appareils connectés",
          "Actif sur l'ensemble de l'écosystème (ordinateur et mobile)",
          "Complètement gratuit avec votre foyer"
        ],
        "cta": {
          "label": "Commencez avec Famille",
          "href": "#downloads"
        },
        "soon": false
      }
    ],
    "manageNote": "Annulez à tout moment depuis la facturation dans l'application ou depuis votre compte sur ce site. L'annulation prend effet à la fin de la période en cours."
  },
  "downloads": {
    "heading": "Natifs sur tous les ordinateurs de bureau. Comme à la maison sur votre téléphone.",
    "lead": "Tout est gratuit. Choisissez la version adaptée à votre appareil.",
    "cards": [
      [
        "windows",
        "monitor",
        "Windows",
        "Windows 10/11 · 64 bits",
        "NEXUS-Setup.exe",
        ".exe"
      ],
      [
        "linux",
        "terminal",
        "Linux",
        "Debian et Ubuntu · .deb",
        "NEXUS-linux.deb",
        ".deb"
      ],
      [
        "android",
        "smartphone",
        "Android",
        "Android 8.0+ · APK signé",
        "NEXUS-Android.apk",
        ".apk"
      ]
    ],
    "versionLabel": "Version",
    "sizeLabel": "Taille",
    "webCard": {
      "title": "Un compte, sur l'ensemble de votre écosystème",
      "desc": "Windows, macOS and Linux desktop programs and the Android app. Signed in, your rooms, devices, scenes and automations stay seamlessly synchronized across your screens.",
      "cta": {
        "label": "Télécharger NEXUS",
        "href": "#downloads"
      }
    },
    "smartScreenNote": "Windows et Mac peuvent signaler un « développeur inconnu », car nous n’avons pas encore de certificat de signature payant. Téléchargez uniquement depuis ce site."
  },
  "faq": {
    "heading": "Les questions importantes, avec leurs réponses.",
    "items": [
      [
        "Ma maison fonctionne-t-elle sans internet ?",
        "Oui. Lumières, scènes et tâches programmées continuent de fonctionner sur votre réseau domestique. Seules la synchronisation du compte et l’IA ont besoin d’internet."
      ],
      [
        "Dois-je installer NEXUS, ou fonctionne-t-il dans le navigateur ?",
        "Il faut l’installer : un programme pour Windows, macOS et Linux, ou une application pour Android. Il n’y a pas de version navigateur."
      ],
      [
        "Qu'apporte le forfait NEXUS+ ?",
        "Le contrôle intelligent essentiel de la maison—appareils illimités, pièces, automatisations hors ligne et tableaux de bord locaux—est gratuit. NEXUS+ inclut tout ce qui est dans la version gratuite, NEXUS AI pour les scènes et questions en langage simple, 2 000 réponses par mois, des connexions avancées pour ajouter des appareils Home Assistant, et un compte sur chaque appareil, avec un essai de 3 jours par mois ou de 7 jours par an. Les commandes des appareils fonctionnent toujours localement. Les rôles au sein du foyer sont inclus avec votre maison sans coût supplémentaire."
      ],
      [
        "À quel compte appartient mon abonnement NEXUS+ ?",
        "L'adresse e-mail utilisée lors du paiement. Connectez-vous sur ce site ou dans l'application avant de payer : le paiement s'ouvre alors avec l'e-mail de votre compte rempli, et l'abonnement apparaît sur tous les appareils sur lesquels vous vous connectez. NEXUS+ ne peut pas être acheté sans compte. Si vous payez avec une adresse e-mail différente, l'abonnement est enregistré sous cette adresse e-mail et n'apparaîtra pas sur votre compte tant que vous ne vous y êtes pas connecté."
      ],
      [
        "Quels appareils et écosystèmes sont pris en charge ?",
        "Shelly, Tasmota, WLED, ESPHome, Philips Hue et Home Assistant ; sur ordinateur aussi TP-Link Kasa, Yeelight, WiZ et Wake-on-LAN. Les appareils Matter et Zigbee passent par Home Assistant. Tous les modèles n’ont pas été testés."
      ],
      [
        "Comment les caméras de sécurité et les capteurs sont-ils intégrés ?",
        "Les capteurs de mouvement et de porte pris en charge peuvent envoyer des notifications. Il n’y a pas encore de vue caméra en direct."
      ],
      [
        "Puis-je annuler NEXUS+ à tout moment ?",
        "Oui, entièrement sans tracas et sans aucun engagement. Vous pouvez annuler en un clic à tout moment : depuis les paramètres de compte et de facturation dans l'application, via notre site Web, ou directement depuis le lien de commande dans votre reçu de facturation par email. Vos avantages premium restent actifs jusqu'à la fin de votre cycle de facturation sans frais futurs."
      ],
      [
        "Puis-je contrôler ma maison lorsque je suis absent ?",
        "Pas directement : NEXUS fonctionne sur votre réseau domestique. Pour vous connecter de l’extérieur, il faut un VPN. N’ouvrez jamais vos appareils directement à internet."
      ],
      [
        "Y a-t-il une version pour iPhone ?",
        "Il n’y a pas d’application sur l’App Store. L’installer soi-même sur iPhone demande un Mac et des connaissances techniques, et cela n’a pas encore été essayé."
      ],
      [
        "Ai-je besoin d'un compte ? Que se passe-t-il si le serveur est en panne ?",
        "Oui, un compte e-mail gratuit. Si notre serveur est en panne, vos appareils continuent de fonctionner à la maison ; seuls la synchronisation, la Famille et l’IA s’arrêtent."
      ],
      [
        "Puis-je sauvegarder mes paramètres et les transférer sur un autre appareil ?",
        "Oui. Enregistrez une sauvegarde dans les Réglages et chargez-la sur l’autre appareil. Les mots de passe des appareils n’y figurent pas, vous les saisissez à nouveau."
      ],
      [
        "Pourquoi Windows me prévient-il lorsque j’exécute le programme d’installation ?",
        "Nous n’avons pas encore de certificat de signature payant, Windows peut donc afficher « éditeur inconnu ». Téléchargez uniquement depuis ce site."
      ]
    ]
  },
  "about": {
    "title": "À propos de NEXUS",
    "lead": "Une plateforme domotique indépendante, axée sur le local, conçue pour la rapidité, la confidentialité absolue et la véritable propriété du matériel. En communiquant directement avec vos appareils via votre propre réseau domestique, NEXUS élimine définitivement la dépendance au cloud. Pourquoi nous avons créé NEXUS",
    "manifesto": {
      "heading": "Pourquoi nous avons créé NEXUS",
      "text": "L'industrie moderne de la maison intelligente a pris une mauvaise direction. Les écosystèmes propriétaires ont imposé aux propriétaires des abonnements obligatoires, des retards dépendant du cloud et une surveillance invasive. Lorsque votre connexion Internet tombe en panne, votre interrupteur de salon ne devrait pas cesser de fonctionner. Nous avons créé NEXUS parce que nous croyons que votre maison est votre sanctuaire : votre plan d'étage, l'état de vos caméras et vos routines familiales quotidiennes appartiennent strictement à votre propre matériel."
    },
    "pillars": [
      {
        "title": "Vitesse locale avant tout",
        "desc": "Les commandes vont directement à votre appareil. Vous n’attendez pas un serveur lointain."
      },
      {
        "title": "Confidentialité sans compromis",
        "desc": "Vos habitudes ne sont ni vendues ni utilisées pour la publicité. Les commandes restent à la maison ; votre compte ne garde que le nécessaire pour accorder vos écrans."
      },
      {
        "title": "Pas de verrouillage fournisseur",
        "desc": "Protocoles locaux ouverts en priorité : Shelly, Philips Hue, ESPHome, Tasmota et WLED répondent directement à NEXUS, et tout le reste se connecte via votre propre serveur Home Assistant plutôt que le cloud d’un fournisseur."
      },
      {
        "title": "Ouvert et honnête",
        "desc": "La gestion principale de la maison intelligente est complètement gratuite et illimitée pour toujours. NEXUS+ est le plan NEXUS AI et aide à couvrir cette utilisation du cloud."
      }
    ],
    "architecture": {
      "heading": "Conçu pour la fiabilité",
      "lead": "NEXUS maintient un moteur léger sur le bureau dans votre barre des tâches afin que les horaires et les règles des capteurs continuent de s'exécuter tant que votre ordinateur est allumé, et l'application mobile s'ouvre directement sur le même réseau local.",
      "items": [
        {
          "icon": "layers",
          "title": "Bureau",
          "desc": "Le programme Windows, macOS et Linux reste ouvert en arrière-plan et exécute vos tâches programmées. La version Mac n’est pas signée et peut afficher un avertissement."
        },
        {
          "icon": "wifi",
          "title": "Téléphone",
          "desc": "L’application Android affiche les mêmes appareils de votre maison. Il n’existe pas d’application iPhone sur l’App Store."
        },
        {
          "icon": "lock",
          "title": "Compte",
          "desc": "Un compte est requis afin que les pièces, les appareils et les scènes correspondent sur chaque écran. Les commandes des appareils ne quittent pas votre réseau domestique."
        }
      ]
    },
    "linksTitle": "Liens pratiques"
  },
  "footer": {
    "tagline": "Gérez votre maison depuis un seul endroit. Les commandes vont directement aux appareils par votre réseau domestique.",
    "product": "Produit",
    "productLinks": [
      [
        "Fonctionnalités",
        "#features"
      ],
      [
        "Tarifs",
        "#pricing"
      ],
      [
        "Téléchargement",
        "#downloads"
      ],
      [
        "FAQ",
        "#faq"
      ],
      [
        "À propos",
        "/about"
      ]
    ],
    "account": "Service client & Support",
    "accountLinks": [
      [
        "Contact & Support technique",
        "javascript:nxOpenContactModal('Technical Support')"
      ],
      [
        "Notes de version & Communauté",
        RELEASES_URL
      ],
      [
        "Télécharger des applications",
        "#downloads"
      ]
    ],
    "legal": "Juridique",
    "legalLinks": [
      [
        "Confidentialité",
        "/privacy"
      ],
      [
        "Conditions",
        "/terms"
      ],
      [
        "Remboursements",
        "/refund"
      ],
      [
        "Signature de code",
        "/code-signing"
      ],
      [
        "Contribuer",
        "/contribute"
      ]
    ],
    "rights": "Tous droits réservés.",
    "langSwitchLabel": "Türkçe",
    "langSwitchHref": "/tr/"
  }
};
