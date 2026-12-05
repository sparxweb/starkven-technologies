import type { SupportedLanguage } from "@/config/locale";

export type TranslationKey =
  | "nav.home"
  | "nav.about"
  | "nav.services"
  | "nav.packages"
  | "nav.work"
  | "nav.growth"
  | "nav.insights"
  | "nav.contact"
  | "nav.login"
  | "nav.createAccount"
  | "nav.dashboard"
  | "nav.profile"
  | "nav.settings"
  | "nav.signOut"
  | "packages.eyebrow"
  | "packages.heading"
  | "packages.subheading"
  | "packages.selectPackage"
  | "packages.requestCustomQuote"
  | "packages.oneTimeSetup"
  | "packages.recommended"
  | "packages.indicativeNote"
  | "portal.overview"
  | "portal.requestProject"
  | "portal.myRequests"
  | "portal.profile"
  | "portal.settings"
  | "portal.workspaceEyebrow"
  | "profile.accountEyebrow"
  | "profile.title"
  | "profile.subtitle"
  | "profile.saveAccount"
  | "profile.regionalEyebrow"
  | "profile.regionalTitle"
  | "profile.regionalSubtitle"
  | "profile.countryLabel"
  | "profile.languageLabel"
  | "profile.currencyLabel"
  | "profile.timezoneLabel"
  | "profile.saveRegional"
  | "profile.regionalSaved";

type Dictionary = Record<TranslationKey, string>;

const EN: Dictionary = {
  "nav.home": "Home",
  "nav.about": "About",
  "nav.services": "Services",
  "nav.packages": "Packages",
  "nav.work": "Work",
  "nav.growth": "Growth",
  "nav.insights": "Insights",
  "nav.contact": "Contact",
  "nav.login": "Login",
  "nav.createAccount": "Create Account",
  "nav.dashboard": "Dashboard",
  "nav.profile": "Profile",
  "nav.settings": "Settings",
  "nav.signOut": "Sign Out",
  "packages.eyebrow": "Packages & Pricing",
  "packages.heading": "Three packages. 12 IG posts, 5 Reels/Shorts & 12 X posts monthly.",
  "packages.subheading":
    "Regular rates, introductory launch pricing, and one-time setup fees are displayed transparently. Advertising budgets, domains, hosting, and paid APIs remain separate.",
  "packages.selectPackage": "Select Package",
  "packages.requestCustomQuote": "Request Custom Quote",
  "packages.oneTimeSetup": "One-time setup fee",
  "packages.recommended": "Recommended",
  "packages.indicativeNote":
    "Indicative converted price. Final quotation is subject to STARKVEN confirmation.",
  "portal.overview": "Overview",
  "portal.requestProject": "Request Project",
  "portal.myRequests": "My Requests",
  "portal.profile": "Profile",
  "portal.settings": "Settings",
  "portal.workspaceEyebrow": "STARKVEN Customer Workspace",
  "profile.accountEyebrow": "Account Details",
  "profile.title": "Customer Profile",
  "profile.subtitle":
    "Keep your business details updated to pre-fill future project requests.",
  "profile.saveAccount": "Save Profile Changes",
  "profile.regionalEyebrow": "Internationalisation",
  "profile.regionalTitle": "Regional & Display Preferences",
  "profile.regionalSubtitle":
    "Choose your country, website language, preferred quotation currency, and timezone. Canonical pricing remains stored in INR.",
  "profile.countryLabel": "Country / Region",
  "profile.languageLabel": "Website Language",
  "profile.currencyLabel": "Preferred Currency",
  "profile.timezoneLabel": "Timezone",
  "profile.saveRegional": "Save Regional Preferences",
  "profile.regionalSaved": "Regional preferences saved successfully.",
};

const HI: Partial<Dictionary> = {
  "nav.home": "होम",
  "nav.about": "हमारे बारे में",
  "nav.services": "सेवाएँ",
  "nav.packages": "पैकेज",
  "nav.work": "कार्य",
  "nav.growth": "ग्रोथ",
  "nav.insights": "इनसाइट्स",
  "nav.contact": "संपर्क",
  "nav.login": "लॉगिन",
  "nav.createAccount": "खाता बनाएँ",
  "nav.dashboard": "डैशबोर्ड",
  "nav.profile": "प्रोफ़ाइल",
  "nav.settings": "सेटिंग्स",
  "nav.signOut": "साइन आउट",
  "packages.eyebrow": "पैकेज और मूल्य",
  "packages.heading": "तीन पैकेज। हर महीने 12 इंस्टाग्राम पोस्ट, 5 रील्स/शॉर्ट्स और 12 X पोस्ट।",
  "packages.selectPackage": "पैकेज चुनें",
  "packages.requestCustomQuote": "कस्टम कोटेशन मांगें",
  "packages.oneTimeSetup": "वन-टाइम सेटअप शुल्क",
  "packages.recommended": "अनुशंसित",
  "packages.indicativeNote":
    "अनुमानित परिवर्तित मूल्य। अंतिम कोटेशन STARKVEN की पुष्टि के अधीन है।",
  "portal.overview": "ओवरव्यू",
  "portal.requestProject": "प्रोजेक्ट अनुरोध",
  "portal.myRequests": "मेरे अनुरोध",
  "portal.profile": "प्रोफ़ाइल",
  "portal.settings": "सेटिंग्स",
  "portal.workspaceEyebrow": "STARKVEN ग्राहक कार्यक्षेत्र",
  "profile.accountEyebrow": "खाता विवरण",
  "profile.title": "ग्राहक प्रोफ़ाइल",
  "profile.saveAccount": "प्रोफ़ाइल सहेजें",
  "profile.regionalTitle": "क्षेत्रीय और प्रदर्शन प्राथमिकताएँ",
  "profile.countryLabel": "देश / क्षेत्र",
  "profile.languageLabel": "वेबसाइट भाषा",
  "profile.currencyLabel": "पसंदीदा मुद्रा",
  "profile.timezoneLabel": "समय क्षेत्र",
  "profile.saveRegional": "क्षेत्रीय प्राथमिकताएँ सहेजें",
  "profile.regionalSaved": "क्षेत्रीय और प्रदर्शन प्राथमिकताएँ सहेजी गईं।",
};

const AR: Partial<Dictionary> = {
  "nav.home": "الرئيسية",
  "nav.about": "من نحن",
  "nav.services": "الخدمات",
  "nav.packages": "الباقات",
  "nav.work": "أعمالنا",
  "nav.growth": "النمو",
  "nav.insights": "المقالات",
  "nav.contact": "تواصل معنا",
  "nav.login": "تسجيل الدخول",
  "nav.createAccount": "إنشاء حساب",
  "nav.dashboard": "لوحة التحكم",
  "nav.profile": "الملف الشخصي",
  "nav.settings": "الإعدادات",
  "nav.signOut": "تسجيل الخروج",
  "packages.eyebrow": "الباقات والأسعار",
  "packages.heading": "ثلاث باقات. 12 منشور إنستغرام و5 ريلز/شورتس و12 منشور X شهرياً.",
  "packages.selectPackage": "اختر الباقة",
  "packages.requestCustomQuote": "طلب عرض سعر مخصص",
  "packages.oneTimeSetup": "رسوم الإعداد لمرة واحدة",
  "packages.recommended": "موصى به",
  "packages.indicativeNote":
    "سعر محوّل استرشادي. العرض النهائي يخضع لتأكيد STARKVEN.",
  "portal.overview": "نظرة عامة",
  "portal.requestProject": "طلب مشروع",
  "portal.myRequests": "طلباتي",
  "portal.profile": "الملف الشخصي",
  "portal.settings": "الإعدادات",
  "portal.workspaceEyebrow": "مساحة عملاء STARKVEN",
  "profile.accountEyebrow": "تفاصيل الحساب",
  "profile.title": "ملف العميل",
  "profile.saveAccount": "حفظ تغييرات الملف",
  "profile.regionalTitle": "التفضيلات الإقليمية والعرض",
  "profile.countryLabel": "الدولة / المنطقة",
  "profile.languageLabel": "لغة الموقع",
  "profile.currencyLabel": "العملة المفضلة",
  "profile.timezoneLabel": "المنطقة الزمنية",
  "profile.saveRegional": "حفظ التفضيلات الإقليمية",
  "profile.regionalSaved": "تم حفظ التفضيلات الإقليمية وتفضيلات العرض.",
};

const FR: Partial<Dictionary> = {
  "nav.home": "Accueil",
  "nav.about": "À propos",
  "nav.services": "Services",
  "nav.packages": "Forfaits",
  "nav.work": "Projets",
  "nav.growth": "Croissance",
  "nav.insights": "Ressources",
  "nav.contact": "Contact",
  "nav.login": "Connexion",
  "nav.createAccount": "Créer un compte",
  "nav.dashboard": "Tableau de bord",
  "nav.profile": "Profil",
  "nav.settings": "Paramètres",
  "nav.signOut": "Déconnexion",
  "packages.eyebrow": "Forfaits & Tarifs",
  "packages.heading": "Trois forfaits. 12 posts IG, 5 Reels/Shorts et 12 posts X par mois.",
  "packages.selectPackage": "Choisir ce forfait",
  "packages.requestCustomQuote": "Demander un devis sur mesure",
  "packages.oneTimeSetup": "Frais de mise en place",
  "packages.recommended": "Recommandé",
  "packages.indicativeNote":
    "Prix converti indicatif. Le devis final est soumis à confirmation par STARKVEN.",
  "portal.overview": "Aperçu",
  "portal.requestProject": "Demander un projet",
  "portal.myRequests": "Mes demandes",
  "portal.profile": "Profil",
  "portal.settings": "Paramètres",
  "portal.workspaceEyebrow": "Espace Client STARKVEN",
  "profile.accountEyebrow": "Détails du compte",
  "profile.title": "Profil client",
  "profile.saveAccount": "Enregistrer le profil",
  "profile.regionalTitle": "Préférences régionales et d'affichage",
  "profile.countryLabel": "Pays / Région",
  "profile.languageLabel": "Langue du site",
  "profile.currencyLabel": "Devise préférée",
  "profile.timezoneLabel": "Fuseau horaire",
  "profile.saveRegional": "Enregistrer les préférences régionales",
  "profile.regionalSaved": "Préférences régionales enregistrées.",
};

const ES: Partial<Dictionary> = {
  "nav.home": "Inicio",
  "nav.about": "Nosotros",
  "nav.services": "Servicios",
  "nav.packages": "Paquetes",
  "nav.work": "Proyectos",
  "nav.growth": "Crecimiento",
  "nav.insights": "Artículos",
  "nav.contact": "Contacto",
  "nav.login": "Iniciar sesión",
  "nav.createAccount": "Crear cuenta",
  "nav.dashboard": "Panel",
  "nav.profile": "Perfil",
  "nav.settings": "Ajustes",
  "nav.signOut": "Cerrar sesión",
  "packages.eyebrow": "Paquetes y Precios",
  "packages.heading": "Tres paquetes. 12 publicaciones IG, 5 Reels/Shorts y 12 publicaciones X al mes.",
  "packages.selectPackage": "Seleccionar paquete",
  "packages.requestCustomQuote": "Solicitar presupuesto",
  "packages.oneTimeSetup": "Tarifa única de configuración",
  "packages.recommended": "Recomendado",
  "packages.indicativeNote":
    "Precio convertido orientativo. La cotización final está sujeta a confirmación de STARKVEN.",
  "portal.overview": "Resumen",
  "portal.requestProject": "Solicitar proyecto",
  "portal.myRequests": "Mis solicitudes",
  "portal.profile": "Perfil",
  "portal.settings": "Ajustes",
  "portal.workspaceEyebrow": "Espacio de Cliente STARKVEN",
  "profile.accountEyebrow": "Detalles de la cuenta",
  "profile.title": "Perfil del cliente",
  "profile.saveAccount": "Guardar perfil",
  "profile.regionalTitle": "Preferencias regionales y de visualización",
  "profile.countryLabel": "País / Región",
  "profile.languageLabel": "Idioma del sitio",
  "profile.currencyLabel": "Moneda preferida",
  "profile.timezoneLabel": "Zona horaria",
  "profile.saveRegional": "Guardar preferencias regionales",
  "profile.regionalSaved": "Preferencias regionales guardadas.",
};

const DE: Partial<Dictionary> = {
  "nav.home": "Startseite",
  "nav.about": "Über uns",
  "nav.services": "Leistungen",
  "nav.packages": "Pakete",
  "nav.work": "Projekte",
  "nav.growth": "Wachstum",
  "nav.insights": "Einblicke",
  "nav.contact": "Kontakt",
  "nav.login": "Anmelden",
  "nav.createAccount": "Konto erstellen",
  "nav.dashboard": "Dashboard",
  "nav.profile": "Profil",
  "nav.settings": "Einstellungen",
  "nav.signOut": "Abmelden",
  "packages.eyebrow": "Pakete & Preise",
  "packages.heading": "Drei Pakete. 12 IG-Beiträge, 5 Reels/Shorts & 12 X-Beiträge monatlich.",
  "packages.selectPackage": "Paket auswählen",
  "packages.requestCustomQuote": "Individuelles Angebot anfordern",
  "packages.oneTimeSetup": "Einmalige Einrichtungsgebühr",
  "packages.recommended": "Empfohlen",
  "packages.indicativeNote":
    "Unverbindlicher umgerechneter Preis. Das endgültige Angebot bedarf der Bestätigung durch STARKVEN.",
  "portal.overview": "Übersicht",
  "portal.requestProject": "Projekt anfragen",
  "portal.myRequests": "Meine Anfragen",
  "portal.profile": "Profil",
  "portal.settings": "Einstellungen",
  "portal.workspaceEyebrow": "STARKVEN Kundenbereich",
  "profile.accountEyebrow": "Kontodaten",
  "profile.title": "Kundenprofil",
  "profile.saveAccount": "Profil speichern",
  "profile.regionalTitle": "Regionale & Anzeigeeinstellungen",
  "profile.countryLabel": "Land / Region",
  "profile.languageLabel": "Website-Sprache",
  "profile.currencyLabel": "Bevorzugte Währung",
  "profile.timezoneLabel": "Zeitzone",
  "profile.saveRegional": "Regionale Einstellungen speichern",
  "profile.regionalSaved": "Regionale Einstellungen gespeichert.",
};

const JA: Partial<Dictionary> = {
  "nav.home": "ホーム",
  "nav.about": "会社概要",
  "nav.services": "サービス",
  "nav.packages": "パッケージ",
  "nav.work": "実績",
  "nav.growth": "グロース",
  "nav.insights": "インサイト",
  "nav.contact": "お問い合わせ",
  "nav.login": "ログイン",
  "nav.createAccount": "アカウント作成",
  "nav.dashboard": "ダッシュボード",
  "nav.profile": "プロフィール",
  "nav.settings": "設定",
  "nav.signOut": "ログアウト",
  "packages.eyebrow": "パッケージと料金",
  "packages.heading": "3つのパッケージ。毎月IG投稿12件、Reels/Shorts 5本、X投稿12件。",
  "packages.subheading":
    "通常料金、導入キャンペーン料金、初期設定費を明確に表示しています。広告費、ドメイン、ホスティング、有料APIは別途となります。",
  "packages.selectPackage": "パッケージを選択",
  "packages.requestCustomQuote": "カスタム見積もりを依頼",
  "packages.oneTimeSetup": "初期設定費（初回のみ）",
  "packages.recommended": "おすすめ",
  "packages.indicativeNote":
    "参考換算価格です。最終的なお見積りはSTARKVENの確認により確定します。",
  "portal.overview": "概要",
  "portal.requestProject": "プロジェクト依頼",
  "portal.myRequests": "依頼履歴",
  "portal.profile": "プロフィール",
  "portal.settings": "設定",
  "portal.workspaceEyebrow": "STARKVEN カスタマーワークスペース",
  "profile.accountEyebrow": "アカウント情報",
  "profile.title": "カスタマープロフィール",
  "profile.subtitle":
    "今後のプロジェクト依頼に自動入力されるビジネス情報を管理します。",
  "profile.saveAccount": "プロフィールを保存",
  "profile.regionalEyebrow": "国際設定",
  "profile.regionalTitle": "地域および表示設定",
  "profile.regionalSubtitle":
    "国、ウェブサイト言語、希望通貨、タイムゾーンを選択してください。基準価格はINRで保持されます。",
  "profile.countryLabel": "国 / 地域",
  "profile.languageLabel": "ウェブサイト言語",
  "profile.currencyLabel": "希望通貨",
  "profile.timezoneLabel": "タイムゾーン",
  "profile.saveRegional": "地域設定を保存",
  "profile.regionalSaved": "地域および表示設定を保存しました。",
};

const DICTIONARIES: Partial<Record<SupportedLanguage, Partial<Dictionary>>> = {
  en: EN,
  "en-US": EN,
  "en-GB": EN,
  hi: HI,
  ar: AR,
  fr: FR,
  es: ES,
  de: DE,
  ja: JA,
};

export function translate(lang: SupportedLanguage, key: TranslationKey): string {
  return DICTIONARIES[lang]?.[key] ?? EN[key];
}
