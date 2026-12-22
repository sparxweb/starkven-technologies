import type { SupportedLanguage } from "@/config/locale";
import {
  CONCEPT_PROJECTS,
  INSIGHT_ARTICLES,
  SERVICE_DIVISIONS,
  type ConceptProject,
  type InsightArticle,
  type ServiceDivisionDetail,
} from "@/config/homepage";
import {
  AGENCY_PACKAGES,
  CONTENT_POLICY_NOTES,
  CUSTOM_ADDONS,
  PRICING_DISCLOSURES,
  type AgencyPackage,
  type CustomAddonOption,
} from "@/config/packages";
import {
  AGENCY_FAQS,
  GROWTH_BENEFITS,
  HOW_WE_WORK_STEPS,
  INDUSTRIES_SERVED,
  type FaqItem,
  type GrowthBenefit,
  type IndustryCase,
  type ProcessStage,
} from "@/config/growth";
import {
  AD_BUDGET_TIERS,
  CONFIGURATOR_CATEGORIES,
  type ConfiguratorCategoryId,
} from "@/config/configurator";
import * as arCat from "./catalog-ar";
import * as urCat from "./catalog-ur";

const FR_SERVICES: Record<string, Partial<ServiceDivisionDetail>> = {
  "web-development": {
    title: "Web & Présence Digitale",
    tagline: "Des sites professionnels réactifs conçus pour la clarté, la rapidité et la conversion.",
    description:
      "Pages d'atterrissage, sites vitrines multi-pages, sites immobilier, restauration, coaching et portfolios intégrant WhatsApp, formulaires de contact et SEO technique.",
    businessProblem:
      "Des modèles datés, des temps de chargement lents sur mobile et des pages d'offres confuses font partir vos prospects avant même qu'ils ne vous contactent.",
    proposedSolution:
      "Architecture Next.js App Router sur mesure avec typographie éditoriale soignée, mise en page responsive et capture structurée des demandes.",
    limitations:
      "L'enregistrement du nom de domaine, les mises à niveau d'hébergement payantes et les abonnements tiers restent séparés des frais de mise en place.",
    pricingApproach:
      "Inclus dans STARKVEN Launch (jusqu'à 3 pages, 2 999 INR de mise en place), Growth (jusqu'à 5 pages, 4 999 INR) et Gold (jusqu'à 8 pages, 7 999 INR).",
    deliverables: [
      "Pages d'atterrissage et sites vitrines professionnels",
      "Sites immobilier, restauration et instituts de formation",
      "Portfolios et refontes complètes de sites",
      "Intégration WhatsApp et formulaires de contact",
      "SEO de base et maintenance du site",
    ],
    processSteps: [
      "Cadrage des objectifs et de l'audience cible",
      "Architecture du site et maquettes",
      "Identité visuelle et rédaction des pages",
      "Développement responsive Next.js et configuration SEO",
      "Recette multi-écrans et mise en ligne sur votre domaine",
    ],
    requiredToStart: [
      "Présentation de l'entreprise, liste des services et zone ciblée",
      "Logo, photos de marque et numéros de contact / WhatsApp",
      "Accès au registraire de domaine (pour connexion personnalisée Growth/Gold)",
    ],
    serviceFaqs: [
      {
        question: "Le nom de domaine et l'hébergement payant sont-ils inclus ?",
        answer:
          "Non. Vous achetez et détenez votre nom de domaine directement. L'hébergement gratuit éligible est pris en charge ; les plans payants restent séparés.",
      },
      {
        question: "Mon site peut-il inclure WhatsApp et des formulaires de contact ?",
        answer:
          "Oui. Tous nos niveaux incluent des boutons WhatsApp réactifs et un formulaire structuré de demande client.",
      },
    ],
  },
  "digital-marketing": {
    title: "Contenu Instagram, Reels & YouTube Shorts",
    tagline: "12 posts Instagram + 5 Reels uniques (republiés en 5 YouTube Shorts) chaque mois.",
    description:
      "Direction créative régulière, montage et publication planifiée sur Instagram et YouTube Shorts à partir de cinq vidéos montées uniques par mois.",
    businessProblem:
      "Les PME manquent souvent de régularité de publication, publient des rushs non montés et perdent en cohérence visuelle.",
    proposedSolution:
      "Calendriers éditoriaux mensuels comprenant 12 posts Instagram et 5 Reels montés uniques (diffusés sur Instagram Reels et YouTube Shorts) à partir de vos séquences brutes.",
    limitations:
      "Cinq vidéos montées sont produites par mois et republiées à la fois en Instagram Reels et YouTube Shorts. Le client fournit les rushs bruts ; tournages sur site, acteurs et déplacements exclus.",
    pricingApproach:
      "Inclus dans STARKVEN Launch (6 999 INR/mois), Growth (9 999 INR/mois) et Gold (14 999 INR/mois) ; tout volume supplémentaire fait l'objet d'un devis sur mesure.",
    deliverables: [
      "12 publications Instagram par mois",
      "5 Reels Instagram uniques par mois",
      "Les 5 mêmes Reels republiés en YouTube Shorts",
      "Légendes, planification et 2 cycles de révision raisonnables",
    ],
    processSteps: [
      "Définition du ton éditorial et des thématiques du mois",
      "Création des 12 posts IG et montage des 5 Reels",
      "Validation client et jusqu'à 2 séries d'ajustements",
      "Publication programmée sur Instagram et YouTube Shorts",
      "Bilan mensuel d'activité",
    ],
    requiredToStart: [
      "Accès aux comptes Instagram et YouTube",
      "Séquences vidéo brutes et photos produits/équipe fournies par vos soins",
      "Logo, palette de marque et offres principales",
    ],
    serviceFaqs: [
      {
        question: "Les forfaits incluent-ils le tournage sur site ?",
        answer:
          "Non. Les Reels sont montés à partir des vidéos brutes fournies par le client. Tournage, photographie, figurants et déplacements sont exclus.",
      },
      {
        question: "Les YouTube Shorts sont-ils des vidéos différentes des Reels Instagram ?",
        answer:
          "Non. Cinq vidéos montées uniques sont produites chaque mois et republiées à la fois en Reels Instagram et en YouTube Shorts.",
      },
    ],
  },
  "x-content": {
    title: "Contenu & Publication X (Twitter)",
    tagline: "12 publications dédiées sur X (Twitter) par mois alignées sur votre voix d'entreprise.",
    description:
      "Publications texte et visuels rédigées et planifiées pour maintenir les dirigeants, consultants et marques locales actifs sur X chaque mois.",
    businessProblem:
      "Les comptes professionnels sur X restent souvent silencieux pendant des mois faute de temps pour rédiger des publications régulières.",
    proposedSolution:
      "12 publications X (Twitter) distinctes rédigées et programmées chaque mois en complément d'Instagram et de votre site web.",
    limitations:
      "Couvre uniquement la création et la publication organique sur X. La publicité payante sur X n'est pas incluse.",
    pricingApproach:
      "Inclus dans STARKVEN Launch (6 999 INR/mois), Growth (9 999 INR/mois) et Gold (14 999 INR/mois) ; publications supplémentaires sur devis.",
    deliverables: [
      "12 publications X (Twitter) par mois",
      "Rédaction adaptée à votre marque et calendrier éditorial",
      "Livrable distinct des publications Instagram",
      "Jusqu'à 2 cycles de révision raisonnables par lot",
    ],
    processSteps: [
      "Identifier vos offres clés, FAQ et sujets locaux",
      "Rédiger les 12 publications mensuelles pour X",
      "Relecture et validation client",
      "Publication organique programmée",
      "Suivi de régularité mensuel",
    ],
    requiredToStart: [
      "Accès au compte X (Twitter)",
      "Notes sur vos produits, services et actualités",
    ],
    serviceFaqs: [
      {
        question: "Les posts X sont-ils distincts des posts Instagram ?",
        answer:
          "Oui. Les trois forfaits incluent chaque mois 12 posts Instagram et 12 posts distincts sur X (Twitter).",
      },
    ],
  },
  "instagram-ads": {
    title: "Gestion Publicitaire Instagram",
    tagline: "Configuration et pilotage structuré de campagnes publicitaires Instagram dans Growth & Gold.",
    description:
      "Paramétrage, ciblage d'audience et rapport mensuel de performance pour vos campagnes publicitaires Instagram dans STARKVEN Growth et Gold.",
    businessProblem:
      "Booster des publications au hasard gaspille le budget sans ciblage structuré ni reporting mensuel exploitable.",
    proposedSolution:
      "Configuration dédiée et gestion continue sur Instagram (1 campagne active avec Growth ; jusqu'à 2 avec Gold) avec rapport mensuel transparent.",
    limitations:
      "Non inclus dans Launch. Le budget publicitaire est réglé directement par le client à Meta. Les résultats publicitaires (vues, prospects, ventes) ne sont jamais garantis.",
    pricingApproach:
      "Inclus dans STARKVEN Growth (9 999 INR/mois, 1 campagne) et Gold (14 999 INR/mois, jusqu'à 2 campagnes) ; campagnes supplémentaires sur devis.",
    deliverables: [
      "Paramétrage de campagne et ciblage d'audience Instagram",
      "1 campagne active (Growth) ou jusqu'à 2 (Gold)",
      "Rapport mensuel de performance",
      "Support prioritaire (Gold)",
    ],
    processSteps: [
      "Vérification du compte publicitaire Meta détenu par le client",
      "Définition de l'objectif et de l'audience locale/régionale",
      "Lancement et suivi de la campagne active sur Instagram",
      "Analyse des résultats dans le rapport mensuel",
    ],
    requiredToStart: [
      "Compte Meta Business & Ad Account appartenant au client",
      "Moyen de paiement Meta approvisionné par le client",
      "Offre validée et page de destination / lien WhatsApp",
    ],
    serviceFaqs: [
      {
        question: "Mon budget publicitaire Meta est-il inclus ?",
        answer:
          "Non. Votre budget publicitaire est réglé directement à Meta depuis votre propre compte publicitaire.",
      },
    ],
  },
};

const FR_PROJECTS: Record<string, Partial<ConceptProject>> = {
  "real-estate-growth-website": {
    title: "Site vitrine immobilier & capture de prospects",
    category: "Web & Architecture d'acquisition",
    statusLabel: "Concept Demonstration",
    description:
      "Vitrine éditoriale de programmes immobiliers et découverte de quartiers conçue pour les promoteurs et agences résidentielles.",
    targetBusiness: "Agences immobilières et promoteurs",
    problem:
      "Les portails d'annonces encombrés chargent lentement sur mobile et masquent la clarté des plans derrière des publicités intrusives.",
    strategy:
      "Mettre en avant le contexte du quartier, le filtrage des lots et la planification directe de visites.",
    implementation:
      "Développé avec Next.js App Router, grilles visuelles réactives et capture structurée par formulaire et WhatsApp.",
    features: [
      "Filtrage par typologie et budget",
      "Mise en valeur du quartier et des accès",
      "Demande structurée de brochure et visite",
    ],
  },
  "education-admission-website": {
    title: "Portail d'admission pour établissements de formation",
    category: "Web & Parcours d'inscription",
    statusLabel: "Concept Demonstration",
    description:
      "Plateforme de découverte des formations et de pré-inscription conçue pour les centres de formation et instituts.",
    targetBusiness: "Instituts de formation et écoles",
    problem:
      "Étudiants et parents appellent sans cesse pour obtenir les horaires de sessions cachés dans des PDF statiques.",
    strategy:
      "Organiser les cursus, calendriers et demandes de conseil dans une interface claire orientée mobile.",
    implementation:
      "Matrice de programmes structurée associée à un formulaire d'admission multi-champs accessible.",
    features: [
      "Comparaison des cursus et calendriers",
      "Capture guidée des demandes d'admission",
      "Lisibilité optimisée sur mobile",
    ],
  },
  "restaurant-digital-presence": {
    title: "Présence digitale pour la restauration",
    category: "Hôtellerie & SEO local",
    statusLabel: "Concept Demonstration",
    description:
      "Site mobile-first combinant menus numériques lisibles et demandes directes de réservation de tables ou d'événements.",
    targetBusiness: "Restaurants, cafés et hôtellerie",
    problem:
      "Les restaurants utilisant des menus en image zoomée ou dépendant d'applications tierces perdent le lien direct avec leurs clients.",
    strategy:
      "Proposer des cartes rapides par catégories, des horaires clairs et des liens de réservation directe.",
    implementation:
      "Interface légère et réactive avec transitions fluides et métadonnées de référencement local.",
    features: [
      "Sections de carte lisibles sur mobile",
      "Parcours de réservation de table et événements",
      "Fondations SEO locales",
    ],
  },
  "lead-management-system": {
    title: "Système de gestion des demandes clients",
    category: "Workflow & Opérations",
    statusLabel: "Internal Project",
    description:
      "Espace centralisé de collecte et de suivi par étapes des demandes pour éviter tout oubli de relance.",
    targetBusiness: "Consultants, agences et PME de services",
    problem:
      "Les demandes arrivant par formulaires, WhatsApp et e-mail se dispersent sans suivi unifié.",
    strategy:
      "Centraliser chaque soumission validée dans un pipeline à étapes avec notifications automatiques.",
    implementation:
      "Conçu sur Supabase PostgreSQL + Row Level Security et alertes automatisées.",
    features: [
      "Suivi des demandes par étape",
      "Validation serveur des entrées",
      "Visibilité strictement cloisonnée par rôle",
    ],
  },
};

const FR_INSIGHTS: Record<string, Partial<InsightArticle>> = {
  "how-much-does-a-business-website-cost-in-hyderabad": {
    category: "Développement Web",
    statusLabel: "Guide éditorial",
    author: "Équipe éditoriale STARKVEN",
    title: "Combien coûte un site web d'entreprise à Hyderabad ?",
    summary:
      "Répartition transparente des coûts entre site vitrine d'une page, site de 5 pages, domaine et hébergement — et pourquoi la mise en place et l'abonnement mensuel restent distincts.",
    readTime: "4 min de lecture",
    keyPoints: [
      "Les frais uniques de mise en place couvrent l'architecture, le design UI, le développement réactif et la mise en ligne (à partir de 2 999 INR pour 3 pages, 4 999 INR pour 5 pages et 7 999 INR pour 8 pages).",
      "L'enregistrement du nom de domaine et l'hébergement payant doivent rester dans vos comptes pour préserver votre pleine propriété.",
      "Précisez les cycles de révision, l'intégration WhatsApp/formulaire et le SEO technique de base avant de démarrer.",
    ],
  },
  "what-is-included-in-a-monthly-social-media-package": {
    category: "Réseaux sociaux",
    statusLabel: "Guide éditorial",
    author: "Équipe éditoriale STARKVEN",
    title: "Que comprend un forfait mensuel de gestion des réseaux sociaux ?",
    summary:
      "Comprendre les livrables exacts (12 posts Instagram, 5 Reels partagés en YouTube Shorts et 12 posts X) et la séparation du budget publicitaire.",
    readTime: "4 min de lecture",
    keyPoints: [
      "Chaque forfait inclut 12 posts Instagram, 5 Reels montés uniques (republiés en 5 YouTube Shorts) et 12 posts X distincts par mois.",
      "Le client fournit les séquences vidéo brutes pour le montage ; tournages studio, photographie, acteurs et déplacements sont exclus.",
      "La gestion publicitaire dans Growth et Gold porte uniquement sur les campagnes Instagram, avec budget réglé directement à Meta.",
    ],
  },
  "how-much-should-a-small-business-spend-on-instagram-ads": {
    category: "Marketing Digital",
    statusLabel: "Guide éditorial",
    author: "Équipe éditoriale STARKVEN",
    title: "Quel budget publicitaire Instagram prévoir pour une petite entreprise ?",
    summary:
      "Pourquoi démarrer avec un budget de test modéré tel que 300 INR/jour pendant 7 jours permet d'évaluer la réaction réelle avant d'augmenter les dépenses.",
    readTime: "3 min de lecture",
    keyPoints: [
      "Un test de 300 INR/jour sur 7 jours (2 100 INR au total) constitue un point de départ pragmatique pour observer la réponse de l'audience, sans constituer un minimum imposé.",
      "Lancez toujours les campagnes depuis votre propre compte publicitaire Meta pour garder le contrôle de la facturation et des données.",
      "Associez vos publicités à des pages claires et à un suivi rapide par WhatsApp ou formulaire.",
    ],
  },
  "what-is-business-automation-and-enquiry-capture": {
    category: "Automatisation métier",
    statusLabel: "Guide éditorial",
    author: "Équipe éditoriale STARKVEN",
    title: "Qu'est-ce que l'automatisation métier et comment capter vos demandes automatiquement ?",
    summary:
      "Connecter les formulaires web à une base de données validée, Google Sheets et des alertes e-mail instantanées sans payer d'API d'IA superflues.",
    readTime: "5 min de lecture",
    keyPoints: [
      "Des workflows déterministes (formulaire -> validation -> base -> Google Sheets -> alerte e-mail) résolvent 80 % des pertes de prospects.",
      "Des plafonds mensuels explicites (par exemple 300 ou 1 000 exécutions) garantissent des coûts prévisibles.",
      "Les fonctions d'IA ne doivent être ajoutées que lorsqu'elles sont spécifiées, approuvées et budgétées séparément.",
    ],
  },
  "website-vs-landing-page-what-should-a-small-business-choose": {
    category: "Croissance PME",
    statusLabel: "Guide éditorial",
    author: "Équipe éditoriale STARKVEN",
    title: "Site complet ou page d'atterrissage : que choisir pour une petite entreprise ?",
    summary:
      "Quand une page de lancement ciblée suffit, et quand un site de 5 ou 8 pages aide vos clients à comparer plusieurs services.",
    readTime: "4 min de lecture",
    keyPoints: [
      "Choisissez une page unique ciblée pour lancer rapidement une offre principale ou un service local.",
      "Optez pour un site de 5 à 8 pages lorsque vous devez présenter plusieurs services, études de cas, FAQ et une structure SEO plus complète.",
      "Les deux approches nécessitent un affichage mobile irréprochable, des tarifs lisibles et un contact rapide.",
    ],
  },
};

const FR_PACKAGES: Record<string, Partial<AgencyPackage>> = {
  "starkven-launch": {
    offerLabel: "Mise en place unique + mensuel",
    suitableFor: "Petites entreprises, marques locales, coachs et jeunes fondateurs.",
    target: "Petites entreprises lançant un site de 3 pages et une présence sociale mensuelle régulière.",
    summary:
      "Site professionnel jusqu'à 3 pages déployé, capture WhatsApp/formulaire, et contenu mensuel sur Instagram, YouTube Shorts et X.",
    includedBlocks: [
      {
        category: "Livrables mensuels réseaux sociaux",
        items: [
          "12 posts Instagram par mois",
          "5 Reels Instagram uniques par mois",
          "Les 5 mêmes Reels republiés en YouTube Shorts",
          "12 posts X (Twitter) par mois",
        ],
      },
      {
        category: "Site Web & Mise en ligne",
        items: [
          "Site vitrine professionnel jusqu'à 3 pages",
          "SEO de base (balises et structure technique)",
          "Intégration formulaire de contact",
          "Intégration bouton WhatsApp",
          "Déploiement du site web",
        ],
      },
    ],
    notIncluded: [
      "Gestion publicitaire Instagram",
      "Budget publicitaire payant",
      "Enregistrement du nom de domaine",
      "Mises à niveau d'hébergement payantes",
    ],
  },
  "starkven-growth": {
    offerLabel: "Recommandé",
    suitableFor: "Entreprises en croissance ayant besoin d'un site de 5 pages, de maintenance et de publicité Instagram.",
    target:
      "Entreprises associant un site maintenu de 5 pages, du contenu social mensuel et 1 campagne publicitaire Instagram active.",
    summary:
      "Site maintenu jusqu'à 5 pages, 12 posts IG + 5 Reels/Shorts + 12 posts X par mois, plus 1 campagne Instagram active et rapport mensuel.",
    includedBlocks: [
      {
        category: "Livrables mensuels réseaux sociaux",
        items: [
          "12 posts Instagram par mois",
          "5 Reels Instagram uniques par mois",
          "Les 5 mêmes Reels republiés en YouTube Shorts",
          "12 posts X (Twitter) par mois",
        ],
      },
      {
        category: "Site Web & Maintenance",
        items: [
          "Site vitrine professionnel jusqu'à 5 pages",
          "SEO de base (on-page et technique)",
          "Formulaire de contact et intégration WhatsApp",
          "Maintenance continue du site",
        ],
      },
      {
        category: "Publicité Instagram & Reporting",
        items: [
          "Configuration et gestion de campagne publicitaire Instagram",
          "1 campagne publicitaire Instagram active",
          "Rapport mensuel de performance",
        ],
      },
    ],
    notIncluded: [
      "Budget publicitaire (payé directement à Meta)",
      "Enregistrement du nom de domaine",
      "Mises à niveau d'hébergement payantes",
      "Coûts d'abonnements tiers",
    ],
  },
  "starkven-gold": {
    offerLabel: "Croissance complète V1",
    suitableFor: "Entreprises établies recherchant un site de 8 pages, 2 campagnes publicitaires et un support prioritaire.",
    target:
      "Entreprises établies nécessitant un site maintenu jusqu'à 8 pages, deux campagnes Instagram actives et un support prioritaire.",
    summary:
      "Site maintenu de 8 pages, 12 posts IG + 5 Reels/Shorts + 12 posts X par mois, jusqu'à 2 campagnes Instagram actives, rapport mensuel et support prioritaire.",
    includedBlocks: [
      {
        category: "Livrables mensuels réseaux sociaux",
        items: [
          "12 posts Instagram par mois",
          "5 Reels Instagram uniques par mois",
          "Les 5 mêmes Reels republiés en YouTube Shorts",
          "12 posts X (Twitter) par mois",
        ],
      },
      {
        category: "Site Web & Maintenance",
        items: [
          "Site vitrine professionnel jusqu'à 8 pages",
          "SEO de base (on-page et technique)",
          "Formulaire de contact et intégration WhatsApp",
          "Maintenance continue du site",
        ],
      },
      {
        category: "Publicité Instagram & Support",
        items: [
          "Configuration et gestion de campagne publicitaire Instagram",
          "Jusqu'à 2 campagnes publicitaires Instagram actives",
          "Rapport mensuel de performance",
          "Support prioritaire",
        ],
      },
    ],
    notIncluded: [
      "Budget publicitaire (payé directement à Meta)",
      "Enregistrement du nom de domaine",
      "Mises à niveau d'hébergement payantes",
      "Coûts d'abonnements tiers",
    ],
  },
};

const FR_ADDONS: Record<string, Partial<CustomAddonOption>> = {
  "addon-instagram-post": {
    label: "Post Instagram supplémentaire",
    description: "Création et publication d'un post supplémentaire au-delà des 12 inclus mensuellement.",
    billingLabel: "Par post",
    unitLabel: "post",
  },
  "addon-instagram-reel": {
    label: "Montage Reel Instagram supplémentaire",
    description: "Montage d'un Reel supplémentaire à partir de vos séquences brutes au-delà des 5 Reels inclus.",
    billingLabel: "Par Reel",
    unitLabel: "Reel",
  },
  "addon-youtube-shorts": {
    label: "Montage YouTube Short supplémentaire",
    description: "Montage YouTube Short supplémentaire pour une vidéo distincte. Les Reels inclus sont déjà republiés en Shorts sans surcoût.",
    billingLabel: "Par Short",
    unitLabel: "Short",
  },
  "addon-x-post": {
    label: "Publication X (Twitter) supplémentaire",
    description: "Création et publication d'un post X supplémentaire au-delà des 12 inclus mensuellement.",
    billingLabel: "Par post",
    unitLabel: "post",
  },
  "addon-website-page": {
    label: "Page web supplémentaire",
    description: "Page additionnelle unique au-delà du plafond de votre forfait (3, 5 ou 8 pages).",
    billingLabel: "Unique par page",
    unitLabel: "page",
  },
  "addon-instagram-ad-campaign": {
    label: "Gestion de campagne Instagram supplémentaire",
    description: "Pilotage mensuel d'une campagne publicitaire Instagram additionnelle (budget publicitaire payé séparément à Meta).",
    billingLabel: "Mensuel",
    unitLabel: "campagne",
  },
  "addon-custom-web-functionality": {
    label: "Fonctionnalité web sur mesure",
    description: "Systèmes de réservation, calculateurs ou fonctionnalités frontend spécifiques chiffrés sur devis avant démarrage.",
    billingLabel: "Sur devis",
    unitLabel: "fonctionnalité",
    pricingLabel: "Devis sur mesure",
  },
};

const FR_GROWTH_BENEFITS: GrowthBenefit[] = [
  {
    title: "Présence digitale renforcée",
    summary: "Établissez une image cohérente et crédible de niveau agence sur votre site web et vos réseaux sociaux.",
    practicalOutcome: "Remplace les liens dispersés par un positionnement clair.",
  },
  {
    title: "Contenu en ligne régulier",
    summary: "Publiez 12 posts Instagram, 5 Reels uniques (republiés en 5 YouTube Shorts) et 12 posts X chaque mois.",
    practicalOutcome: "Calendrier mensuel structuré et circuit de validation.",
  },
  {
    title: "Meilleur suivi des demandes clients",
    summary: "Captez les demandes web via boutons WhatsApp, formulaires validés et alertes automatiques.",
    practicalOutcome: "Moins d'opportunités manquées et suivi plus rapide.",
  },
  {
    title: "Site professionnel orienté conversion",
    summary: "Offrez à vos visiteurs un accès mobile rapide à vos services, tarifs transparents et moyens de contact.",
    practicalOutcome: "Travaille 24h/24 comme vitrine commerciale claire.",
  },
  {
    title: "Processus internes mieux organisés",
    summary: "Réduisez la saisie manuelle grâce aux flux structurés Google Sheets et notifications e-mail.",
    practicalOutcome: "Gain de temps quotidien sur le traitement des demandes.",
  },
  {
    title: "Reporting et visibilité accrue",
    summary: "Consultez vos rapports d'activité mensuels, bilans de campagne et tableaux de bord BI.",
    practicalOutcome: "Décisions fondées sur les données sans promesses irréalistes.",
  },
];

const FR_INDUSTRIES: IndustryCase[] = [
  {
    industry: "Immobilier",
    problem: "Les portails saturés et pages lentes sur mobile font perdre des acheteurs qualifiés.",
    solution: "Vitrines éditoriales avec filtres par lots et prise de rendez-vous directe sur site.",
  },
  {
    industry: "Éducation & Coaching",
    problem: "Élèves et parents appellent sans cesse pour les horaires enfouis dans des PDF.",
    solution: "Portails de formations structurés avec plannings clairs et demandes d'admission guidées.",
  },
  {
    industry: "Restauration",
    problem: "Les menus photo illisibles et la dépendance aux plateformes affaiblissent la fidélité directe.",
    solution: "Menus digitaux rapides sur mobile, SEO local soigné et réservations directes.",
  },
  {
    industry: "Consultants",
    problem: "Les sites génériques ne valorisent pas l'expertise et ne qualifient pas les appels.",
    solution: "Positionnement éditorial clair, offres détaillées et qualification structurée des demandes.",
  },
  {
    industry: "Startups & PME",
    problem: "Les équipes en croissance ont besoin rapidement d'un site crédible et d'un suivi organisé.",
    solution: "Bases modulaires Next.js évolutives vers un espace client complet.",
  },
  {
    industry: "E-Commerce & Commerces locaux",
    problem: "Faible visibilité locale et suivi des ventes éclaté sur tableurs.",
    solution: "Pages de services claires, fondations SEO locales et reporting BI automatisé.",
  },
];

const FR_STEPS: ProcessStage[] = [
  { step: "01", title: "Découverte", description: "Comprendre votre activité, vos clients et vos points de friction opérationnels." },
  { step: "02", title: "Planification", description: "Définir le périmètre du forfait, l'architecture du site, le plan éditorial et les jalons." },
  { step: "03", title: "Design", description: "Concevoir des mises en page réactives, une hiérarchie typographique claire et des transitions fluides." },
  { step: "04", title: "Développement", description: "Développer avec Next.js, TypeScript, structure SEO et automatisations de suivi." },
  { step: "05", title: "Lancement", description: "Tests multi-appareils, connexion du domaine et mise en production." },
  { step: "06", title: "Amélioration", description: "Reporting mensuel, itération éditoriale et visibilité continue dans votre espace client." },
];

const FR_FAQS: FaqItem[] = [
  {
    topic: "Tarifs",
    question: "Comment sont structurés et tarifés les forfaits STARKVEN ?",
    answer:
      "Nous proposons trois forfaits V1 clairs : Launch (2 999 INR mise en place + 6 999 INR/mois), Growth (4 999 INR + 9 999 INR/mois) et Gold (7 999 INR + 14 999 INR/mois). Les frais initiaux et abonnements mensuels sont toujours séparés, et les taxes applicables (comme la GST) s'appliquent sur facture.",
  },
  {
    topic: "Livrables",
    question: "Quels livrables réseaux sociaux mensuels sont inclus dans chaque forfait ?",
    answer:
      "Les trois forfaits incluent chaque mois 12 posts Instagram, 5 Reels Instagram montés uniques (republiés en 5 YouTube Shorts à partir des mêmes 5 vidéos) et 12 posts X (Twitter) distincts. Le client fournit les vidéos brutes ; tournage, photo, figurants et déplacements sont exclus.",
  },
  {
    topic: "Publicité",
    question: "Mon budget publicitaire Instagram est-il inclus dans le tarif mensuel ?",
    answer:
      "Non. La gestion publicitaire incluse couvre uniquement la configuration et le pilotage de campagnes Instagram (pas de pub YouTube ou X). Votre budget est réglé directement à Meta depuis votre propre compte publicitaire. Un test initial indicatif comme 300 INR/jour pendant 7 jours peut servir de base.",
  },
  {
    topic: "Nom de domaine",
    question: "Qui achète et détient le nom de domaine du site ?",
    answer:
      "Vous achetez et détenez votre nom de domaine directement sur votre compte registraire. La connexion de domaine personnalisé est incluse dans STARKVEN Growth et Gold ; Launch inclut un sous-domaine de déploiement gratuit.",
  },
  {
    topic: "Hébergement",
    question: "Les frais d'hébergement sont-ils inclus ?",
    answer:
      "Les déploiements de démarrage peuvent utiliser les offres gratuites éligibles. Les formules d'hébergement payantes restent facturées séparément sauf accord écrit.",
  },
  {
    topic: "Révisions",
    question: "Comment fonctionnent les révisions de contenu et de design ?",
    answer:
      "Chaque lot mensuel inclut deux cycles raisonnables de révision via un calendrier éditorial structuré. Les révisions ou demandes hors périmètre font l'objet d'un devis préalable soumis à votre accord.",
  },
  {
    topic: "Délais",
    question: "Quels sont les délais habituels de livraison d'un site web ?",
    answer:
      "Un site Launch est généralement livré sous 7 à 10 jours ouvrés après validation des contenus. Growth (jusqu'à 5 pages) et Gold (jusqu'à 8 pages) nécessitent généralement 12 à 21 jours ouvrés selon le périmètre.",
  },
  {
    topic: "Automatisation",
    question: "Quelles sont les limites d'exécution des automatisations incluses ?",
    answer:
      "STARKVEN Growth inclut 1 workflow standard (jusqu'à 300 exécutions/mois) et STARKVEN Gold jusqu'à 2 workflows (1 000 exécutions combinées/mois). Les API d'IA payantes et frais WhatsApp Business API sont facturés séparément.",
  },
  {
    topic: "Paiement",
    question: "Comment fonctionnent les paiements initiaux et mensuels ?",
    answer:
      "Les frais de mise en place sont réglés au démarrage du projet et les mensualités avant chaque cycle mensuel. Tout service tiers payant requiert votre validation.",
  },
  {
    topic: "Espace client",
    question: "Que propose l'Espace Client STARKVEN ?",
    answer:
      "Les clients vérifiés se connectent à /portal pour configurer leurs projets, suivre leurs devis, télécharger leurs reçus PDF et gérer leurs préférences régionales.",
  },
  {
    topic: "Démarrer",
    question: "Comment démarrer un projet avec STARKVEN Technologies ?",
    answer:
      "Choisissez Launch, Growth, Gold ou un périmètre sur mesure, estimez votre budget et envoyez votre demande depuis la page Contact ou l'Espace Client. Nous confirmons livrables, délais et prérequis par écrit avant le démarrage.",
  },
  {
    topic: "API d'IA",
    question: "Les frais d'API d'IA et de WhatsApp API sont-ils inclus ?",
    answer:
      "Non. Les workflows déterministes fonctionnent dans votre quota inclus, tandis que les fonctionnalités d'IA (LLM) et la messagerie WhatsApp Business API sont facturées aux tarifs fournisseurs avec votre accord.",
  },
];

export function getLocalizedServices(lang: SupportedLanguage): ServiceDivisionDetail[] {
  const map = lang === "fr" ? FR_SERVICES : lang === "ar" ? arCat.AR_SERVICES : lang === "ur" ? urCat.UR_SERVICES : null;
  if (!map) return SERVICE_DIVISIONS;
  return SERVICE_DIVISIONS.map((s) => ({
    ...s,
    ...(map[s.id] ?? {}),
  }));
}

export function getLocalizedProjects(lang: SupportedLanguage): ConceptProject[] {
  const map = lang === "fr" ? FR_PROJECTS : lang === "ar" ? arCat.AR_PROJECTS : lang === "ur" ? urCat.UR_PROJECTS : null;
  if (!map) return CONCEPT_PROJECTS;
  return CONCEPT_PROJECTS.map((p) => ({
    ...p,
    ...(map[p.slug] ?? {}),
  }));
}

export function getLocalizedInsights(lang: SupportedLanguage): InsightArticle[] {
  const map = lang === "fr" ? FR_INSIGHTS : lang === "ar" ? arCat.AR_INSIGHTS : lang === "ur" ? urCat.UR_INSIGHTS : null;
  if (!map) return INSIGHT_ARTICLES;
  return INSIGHT_ARTICLES.map((a) => ({
    ...a,
    ...(map[a.slug] ?? {}),
  }));
}

export function getLocalizedPackages(lang: SupportedLanguage): AgencyPackage[] {
  const map = lang === "fr" ? FR_PACKAGES : lang === "ar" ? arCat.AR_PACKAGES : lang === "ur" ? urCat.UR_PACKAGES : null;
  if (!map) return AGENCY_PACKAGES;
  return AGENCY_PACKAGES.map((pkg) => ({
    ...pkg,
    ...(map[pkg.id] ?? {}),
  }));
}

export function getLocalizedAddons(lang: SupportedLanguage): CustomAddonOption[] {
  const map = lang === "fr" ? FR_ADDONS : lang === "ar" ? arCat.AR_ADDONS : lang === "ur" ? urCat.UR_ADDONS : null;
  if (!map) return [...CUSTOM_ADDONS];
  return CUSTOM_ADDONS.map((addon) => ({
    ...addon,
    ...(map[addon.key] ?? {}),
  }));
}

export function getLocalizedDisclosures(lang: SupportedLanguage): string[] {
  if (lang === "ar") return arCat.AR_DISCLOSURES;
  if (lang === "ur") return urCat.UR_DISCLOSURES;
  if (lang !== "fr") return PRICING_DISCLOSURES;
  return [
    "Les frais de mise en place sont réglés une seule fois ; les frais mensuels de service sont récurrents chaque mois.",
    "Cinq vidéos montées uniques sont produites par mois et partagées entre Instagram Reels et YouTube Shorts.",
    "Le client fournit les séquences brutes pour le montage des Reels ; tournage original, photographie, acteurs et déplacements sont exclus.",
    "Les révisions de contenu sont limitées à deux cycles raisonnables par lot ; tout travail supplémentaire est chiffré avant exécution.",
    "Le budget publicitaire est réglé directement à Meta depuis votre compte publicitaire ; les performances publicitaires ne sont pas garanties.",
    "Nom de domaine, hébergement payant et abonnements externes restent séparés ; le client demeure propriétaire de son domaine et de son compte Meta.",
    "Les taxes applicables (telles que la GST) sont détaillées en toute transparence sur les factures finales.",
  ];
}

export function getLocalizedContentPolicy(lang: SupportedLanguage) {
  if (lang === "ar") return { ...CONTENT_POLICY_NOTES, ...arCat.AR_CONTENT_POLICY };
  if (lang === "ur") return { ...CONTENT_POLICY_NOTES, ...urCat.UR_CONTENT_POLICY };
  if (lang !== "fr") return CONTENT_POLICY_NOTES;
  return {
    ...CONTENT_POLICY_NOTES,
    summary:
      "Les trois forfaits incluent 12 posts Instagram, 5 Reels Instagram montés uniques (republiés en 5 YouTube Shorts avec les mêmes 5 vidéos) et 12 posts X (Twitter) par mois. Le client fournit les séquences vidéo brutes ; tournage original, photo, acteurs et déplacements non inclus.",
    revisions:
      "Les révisions de contenu sont limitées à deux cycles raisonnables par lot. Les révisions additionnelles font l'objet d'un devis préalable.",
    resultsDisclaimer:
      "STARKVEN Technologies ne promet ni vues, ni abonnés, ni ventes, ni prospects garantis.",
  };
}

export function getLocalizedGrowthBenefits(lang: SupportedLanguage): GrowthBenefit[] {
  if (lang === "fr") return FR_GROWTH_BENEFITS;
  if (lang === "ar") return arCat.AR_GROWTH_BENEFITS;
  if (lang === "ur") return urCat.UR_GROWTH_BENEFITS;
  return GROWTH_BENEFITS;
}

export function getLocalizedIndustries(lang: SupportedLanguage): IndustryCase[] {
  if (lang === "fr") return FR_INDUSTRIES;
  if (lang === "ar") return arCat.AR_INDUSTRIES;
  if (lang === "ur") return urCat.UR_INDUSTRIES;
  return INDUSTRIES_SERVED;
}

export function getLocalizedHowWeWorkSteps(lang: SupportedLanguage): ProcessStage[] {
  if (lang === "fr") return FR_STEPS;
  if (lang === "ar") return arCat.AR_STEPS;
  if (lang === "ur") return urCat.UR_STEPS;
  return HOW_WE_WORK_STEPS;
}

export function getLocalizedFaqs(lang: SupportedLanguage): FaqItem[] {
  if (lang === "fr") return FR_FAQS;
  if (lang === "ar") return arCat.AR_FAQS;
  if (lang === "ur") return urCat.UR_FAQS;
  return AGENCY_FAQS;
}

export function getLocalizedConfiguratorCategories(lang: SupportedLanguage): ReadonlyArray<{
  id: ConfiguratorCategoryId;
  label: string;
  description: string;
}> {
  if (lang === "ar") return arCat.AR_CONFIGURATOR_CATEGORIES;
  if (lang === "ur") return urCat.UR_CONFIGURATOR_CATEGORIES;
  if (lang !== "fr") return CONFIGURATOR_CATEGORIES;
  return [
    {
      id: "content",
      label: "Options Contenu Réseaux Sociaux",
      description:
        "Options unitaires pour posts Instagram, montage de Reels, YouTube Shorts dédiés ou posts X supplémentaires (inclus au 1er paiement, exclus de la mensualité récurrente).",
    },
    {
      id: "website",
      label: "Options Site Web",
      description:
        "Pages web supplémentaires uniques (1 000 INR/page) ou fonctionnalités sur mesure (chiffrées séparément).",
    },
    {
      id: "advertising",
      label: "Options Publicité Instagram",
      description:
        "Gestion mensuelle de campagnes publicitaires Instagram supplémentaires (1 500 INR/mois ; budget publicitaire payé directement à Meta).",
    },
  ];
}

export function getLocalizedAdBudgetTiers(lang: SupportedLanguage) {
  if (lang === "ar") return arCat.AR_AD_TIERS;
  if (lang === "ur") return urCat.UR_AD_TIERS;
  if (lang !== "fr") return AD_BUDGET_TIERS;
  return [
    { label: "Aucun budget pub pour l'instant", amountInr: 0, note: "Organique & fondations uniquement" },
    { label: "Budget Démarrage", amountInr: 5000, note: "Payé directement à Meta" },
    { label: "Budget Croissance", amountInr: 15000, note: "Tests Instagram continus" },
    { label: "Budget Expansion", amountInr: 30000, note: "Portée locale/régionale élargie" },
  ] as const;
}
