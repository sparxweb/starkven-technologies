import type { SupportedLanguage } from "@/config/locale";
import { STARKVEN_CONTACT_EMAIL } from "@/config/site";

export interface LegalSection {
  id: string;
  title: string;
  body: string[];
  needsLegalReview?: boolean;
}

export function getPrivacyPolicySections(lang: SupportedLanguage): {
  lastUpdated: string;
  sections: LegalSection[];
} {
  if (lang === "ar") {
    return {
      lastUpdated: "2026-12-13",
      sections: [
        {
          id: "collection",
          title: "1. البيانات التي نجمعها والغرض منها",
          body: [
            "تجمع STARKVEN Technologies فقط بيانات التواصل والنشاط وعروض الأسعار وتأكيد الدفع التي تقدمها طوعاً (الاسم والبريد الإلكتروني واسم الشركة ومرجع العرض والمبلغ المدفوع وتاريخ الدفع وتطبيق UPI ورقم مرجع المعاملة واسم المرسل وإيصال التحويل الاختياري عبر نموذج Google الرسمي) حصراً للتحقق من الدفع وإصدار الإيصالات الرسمية والوفاء بالالتزامات المحاسبية.",
          ],
        },
        {
          id: "credentials-minimization",
          title: "2. تقليل البيانات وعدم جمع بيانات الاعتماد البنكية",
          body: [
            "لا تطلب STARKVEN ولا تجمع ولا تخزن أبداً رمز UPI PIN أو رمز OTP أو كلمات مرور الخدمات المصرفية أو رمز PIN للبطاقة أو أي بيانات دخول بنكية.",
            "يُستخدم رقم مرجع المعاملة المقدم عبر نموذج تأكيد الدفع الرسمي لـ Google حصراً لمطابقة التحويل البنكي والتحقق من الدفع.",
          ],
        },
        {
          id: "evidence-storage",
          title: "3. حفظ السجلات التجارية وبيانات الدفع",
          body: [
            "تُحفظ أسماء العملاء وعناوين البريد الإلكتروني ومراجع المعاملات وسجلات الفوترة بأمان في سجلات STARKVEN التجارية وفق سياسات Row Level Security للامتثال المحاسبي والقانوني.",
          ],
        },
        {
          id: "email-logs",
          title: "4. سجلات إرسال البريد المعاملاتي",
          body: [
            "نوثق حالة تسليم الرسائل البريدية (مرسل، مستلم، متأخر، مرتد، فاشل عبر إشعارات Webhook موقعة بـ HMAC) لضمان وصول تعليمات الدفع والإيصالات الرسمية ومعالجة أي تعذر في التسليم.",
          ],
        },
        {
          id: "security",
          title: "5. الضوابط الأمنية وحقوق العملاء",
          body: [
            "تُعزل جميع الطلبات والفواتير حسب معرف العميل، وتُقنّع أرقام UTR في الإيصالات والتصدير CSV، ولا نبيع بيانات العملاء أبداً.",
            `لممارسة حقوق الاطلاع أو التصحيح أو طلب الحذف للبيانات غير الإلزامية محاسبياً تواصل مع ${STARKVEN_CONTACT_EMAIL}.`,
          ],
        },
      ],
    };
  }

  if (lang === "ur") {
    return {
      lastUpdated: "2026-12-13",
      sections: [
        {
          id: "collection",
          title: "1. جمع کردہ معلومات اور مقصد",
          body: [
            "STARKVEN Technologies صرف وہی رابطہ، کاروبار، کوٹیشن اور ادائیگی کی تصدیقی تفصیلات (پورا نام، رجسٹرڈ ای میل، کاروبار کا نام، کوٹیشن ریفرنس ID، ادا کردہ رقم، تاریخ، UPI ایپ، ٹرانزیکشن ریفرنس نمبر، بھیجنے والے کا نام اور اختیاری اسکرین شاٹ جو آفیشل Google فارم کے ذریعے جمع کرایا جائے) وصول کرتی ہے جو صرف ادائیگی کی تصدیق، رسید جاری کرنے اور کاروباری ریکارڈ کے لیے درکار ہوں۔",
          ],
        },
        {
          id: "credentials-minimization",
          title: "2. ڈیٹا کی کم سے کم حدود اور بینکنگ پاس ورڈز کی ممانعت",
          body: [
            "STARKVEN کبھی بھی UPI PIN، OTP، بینک پاس ورڈ، کارڈ PIN یا انٹرنیٹ بینکنگ لاگ ان تفصیلات طلب، جمع یا محفوظ نہیں کرتی۔",
            "آفیشل Google ادائیگی فارم میں دیا گیا ٹرانزیکشن ریفرنس صرف ادائیگی کی تصدیق کے لیے استعمال کیا جاتا ہے۔",
          ],
        },
        {
          id: "evidence-storage",
          title: "3. کاروباری ریکارڈ اور محفوظ ذخیرہ",
          body: [
            "کلائنٹس کے نام، ای میل پتے، ادائیگی کے حوالہ جات اور تصدیق شدہ بلنگ اندراجات Supabase RLS کے تحت کاروباری اور قانونی اکاؤنٹنگ ریکارڈ کے لیے محفوظ رکھے جاتے ہیں۔",
          ],
        },
        {
          id: "email-logs",
          title: "4. ٹرانزیکشنل ای میل لاگز",
          body: [
            "ہم کوٹیشنز، ادائیگی کی ہدایات اور رسیدوں کی ترسیل یقینی بنانے کے لیے HMAC دستخط شدہ ویب ہکس کے ذریعے ای میل کی صورتحال ریکارڈ کرتے ہیں۔",
          ],
        },
        {
          id: "security",
          title: "5. سیکیورٹی تحفظات اور کلائنٹ کے حقوق",
          body: [
            "تمام کوٹیشنز اور انوائسز صارف ID کے مطابق الگ رکھی جاتی ہیں اور رسیدوں و CSV برآمدات میں UTR نمبر ماسک کیے جاتے ہیں۔",
            `اپنے ڈیٹا تک رسائی، درستگی یا حذف کرنے کی درخواست کے لیے ${STARKVEN_CONTACT_EMAIL} پر رابطہ کریں۔`,
          ],
        },
      ],
    };
  }

  if (lang === "fr") {
    return {
      lastUpdated: "2026-12-13",
      sections: [
        {
          id: "collection",
          title: "1. Données collectées et finalités",
          body: [
            "STARKVEN Technologies collecte uniquement les coordonnées professionnelles et de confirmation de paiement que vous fournissez volontairement (nom complet, adresse e-mail enregistrée, nom d'entreprise, référence de devis, montant payé, date de paiement, application UPI utilisée, référence de transaction, nom de l'expéditeur et capture facultative via le formulaire officiel Google Forms) afin de vérifier votre règlement, assurer le suivi de projet et remplir nos obligations comptables.",
          ],
        },
        {
          id: "credentials-minimization",
          title: "2. Minimisation des données et non-collecte des identifiants bancaires",
          body: [
            "STARKVEN ne vous demandera jamais, ne collectera jamais et ne stockera jamais votre code PIN UPI, code OTP, mot de passe bancaire, code PIN de carte ou identifiant de banque en ligne.",
            "La référence de transaction soumise via le formulaire officiel Google Forms de STARKVEN est collectée uniquement pour vérifier le règlement sur notre relevé bancaire.",
          ],
        },
        {
          id: "evidence-storage",
          title: "3. Conservation des dossiers clients et références comptables",
          body: [
            "Les noms des clients, adresses e-mail, références de transaction et écritures comptables vérifiées sont conservés de manière sécurisée (isolation par Row Level Security Supabase) pour les dossiers commerciaux et obligations fiscales légales.",
          ],
        },
        {
          id: "email-logs",
          title: "4. Journaux d'e-mails transactionnels",
          body: [
            "Afin de garantir la délivrabilité des instructions de paiement et des reçus PDF acquittés, nous journalisons le statut technique des envois (envoyé, livré, différé, rebond, échec) via notre fournisseur d'envoi sur domaine vérifié et webhook signé HMAC.",
          ],
        },
        {
          id: "security",
          title: "5. Contrôles de sécurité et droits des clients",
          body: [
            "L'accès aux données est protégé par authentification vérifiée, isolation par ligne (RLS), masquage des références UTR sur les reçus et exports CSV, et vérification indépendante avant toute émission de facture acquittée.",
            `Vous pouvez demander l'accès, la rectification ou la suppression des données personnelles non soumises à conservation comptable obligatoire en écrivant à ${STARKVEN_CONTACT_EMAIL}.`,
          ],
        },
      ],
    };
  }

  return {
    lastUpdated: "2026-12-13",
    sections: [
      {
        id: "collection",
        title: "1. Information Collected & Purpose",
        body: [
          "STARKVEN Technologies collects only the contact, business, quotation, and payment confirmation details you voluntarily provide (full name, registered email, business name, quotation reference ID, amount paid, payment date, UPI app used, transaction/UPI reference number, payment sender name, and optional transfer screenshot submitted via the official STARKVEN Google Form) solely to verify your payment, deliver contracted services, generate paid receipts, and maintain accurate business records.",
        ],
      },
      {
        id: "credentials-minimization",
        title: "2. Data Minimization & Explicit Non-Collection of Banking Credentials",
        body: [
          "STARKVEN never collects, requests, or stores UPI PINs, OTPs, bank passwords, card PINs, CVV/CVC security codes, or internet banking login credentials.",
          "Transaction references submitted through the official Google Forms payment confirmation flow are collected solely to reconcile and verify your payment.",
        ],
      },
      {
        id: "evidence-storage",
        title: "3. Secure Retention of Business Records & Payment References",
        body: [
          "Customer names, email addresses, transaction references, and verified billing ledger records are retained securely under Supabase Row Level Security for legitimate business operations, client support, and statutory accounting compliance.",
        ],
      },
      {
        id: "email-logs",
        title: "4. Transactional Email Delivery Logging",
        body: [
          "We record email delivery metadata (recipient, subject, message ID, sent, delivered, delayed, bounced, or failed status via HMAC-signed webhook updates) solely to troubleshoot undelivered quotations, payment instructions, and paid receipts.",
        ],
      },
      {
        id: "security",
        title: "5. Security Safeguards, Masking & Client Privacy Rights",
        body: [
          "All customer quotations and invoices are isolated by user ID; transaction references displayed on PDF receipts, portal history, and CSV exports are partially masked; and zero client information is ever sold or rented to third parties.",
          `To exercise your rights of access, correction, or non-statutory data erasure, contact ${STARKVEN_CONTACT_EMAIL}.`,
        ],
      },
    ],
  };
}

export function getTermsSections(lang: SupportedLanguage): {
  lastUpdated: string;
  sections: LegalSection[];
} {
  if (lang === "ar") {
    return {
      lastUpdated: "2026-12-13",
      sections: [
        {
          id: "manual-verification",
          title: "1. آلية الدفع اليدوي والتحقق المستقل",
          body: [
            "تُصدر عروض الأسعار والفواتير وفق تعليمات الدفع المعتمدة (UPI أو QR الرسمي أو التحويل البنكي). إرسال تفاصيل الدفع عبر نموذج Google الرسمي لـ STARKVEN لا يؤكد الدفع تلقائياً ولا يفعّل المشروع.",
            "لا يُعد الدفع مؤكداً بمجرد إقرار العميل؛ ويصدر الإيصال الرسمي وتبدأ المراحل فقط بعد التحقق المستقل من قيد المبلغ في حساب STARKVEN البنكي من قبل مسؤول معتمد.",
          ],
        },
        {
          id: "upi-qr-bank",
          title: "2. قواعد UPI ورمز QR والتحويل البنكي",
          body: [
            "ادفع فقط عبر معرّف UPI أو رمز QR أو الحساب البنكي الظاهر داخل بوابة العملاء أو البريد الرسمي، وتحقق دائماً من اسم المستفيد التجاري قبل تأكيد الدفع.",
          ],
        },
        {
          id: "totals-retainers",
          title: "3. مبالغ العروض والاشتراكات الشهرية والرسوم الخارجية",
          body: [
            "ترتبط التعليمات بالمبلغ الإجمالي المعتمد في العرض، بينما تُفوتر الرسوم الشهرية المتكررة بشكل منفصل، وتبقى النطاقات والاستضافة وميزانيات الإعلانات منفصلة.",
          ],
        },
        {
          id: "partial-rejected",
          title: "4. الدفعات الجزئية والمطالبات المرفوضة أو المكررة",
          body: [
            "الدفعات الجزئية المؤكدة تسجل رصيداً مدفوعاً جزئياً حتى سداد المتبقي؛ أما أرقام UTR المكررة أو غير المطابقة لكشف الحساب فترفض مع ذكر السبب.",
          ],
        },
        {
          id: "refunds",
          title: "5. سياسة الإلغاء والاسترداد [يحتاج مراجعة قانونية]",
          needsLegalReview: true,
          body: [
            "[يحتاج مراجعة قانونية: يجب اعتماد الصياغة القانونية النهائية من مستشار قانوني مختص قبل الإطلاق التجاري.] تُراجع طلبات الإلغاء قبل بدء التنفيذ وتُسجّل أي مبالغ مستردة صراحةً في سجل الدفع.",
          ],
        },
        {
          id: "disputes",
          title: "6. نزاعات الدفع ودعم الفوترة",
          body: [
            `لأي استفسار عن المطابقة أو النزاعات المالية تواصل عبر بوابة العملاء أو البريد ${STARKVEN_CONTACT_EMAIL} مع ذكر مرجع العرض وUTR المقنّع.`,
          ],
        },
      ],
    };
  }

  if (lang === "ur") {
    return {
      lastUpdated: "2026-12-13",
      sections: [
        {
          id: "manual-verification",
          title: "1. دستی ادائیگی کا طریقہ کار اور آزادانہ تصدیق",
          body: [
            "STARKVEN Technologies دستی تصدیق شدہ ہدایات (UPI، آفیشل QR یا بینک ٹرانسفر) کے ذریعے ادائیگی وصول کرتی ہے۔ آفیشل Google فارم کے ذریعے ادائیگی کی تفصیلات جمع کرانا خودکار طور پر ادائیگی یا پروجیکٹ کی تصدیق نہیں کرتا۔",
            "حتمی تصدیق، پروجیکٹ کا آغاز اور سرکاری بلنگ ID PDF رسید صرف اس وقت جاری ہوتی ہے جب مجاز STARKVEN ایڈمنسٹریٹر اپنے بزنس بینک اکاؤنٹ میں رقم کی وصولی کی آزادانہ تصدیق کر لے۔",
          ],
        },
        {
          id: "upi-qr-bank",
          title: "2. UPI / QR کوڈ اور بینک ٹرانسفر کے قواعد",
          body: [
            "ہمیشہ صرف اپنے مصدقہ کلائنٹ پورٹل یا آفیشل ای میل میں موجود UPI ID، QR کوڈ یا بینک تفصیلات پر ہی ادائیگی کریں اور رقم بھیجنے سے پہلے وصول کنندہ کا نام ضرور چیک کریں۔",
          ],
        },
        {
          id: "totals-retainers",
          title: "3. کوٹیشن کی رقم، ماہانہ فیس اور تیسرے فریق کے اخراجات",
          body: [
            "ابتدائی ادائیگی منظور شدہ کوٹیشن کے مطابق مقفل ہوتی ہے، جبکہ ماہانہ فیس اور ڈومین، ہوسٹنگ یا Meta ایڈ بجٹ الگ رہتے ہیں۔",
          ],
        },
        {
          id: "partial-rejected",
          title: "4. جزوی ادائیگیاں اور مسترد یا دہرائے گئے دعوے",
          body: [
            "کل رقم سے کم تصدیق شدہ ادائیگی «جزوی ادا شدہ» ریکارڈ ہوتی ہے؛ غلط، غیر تصدیق شدہ یا پہلے سے استعمال شدہ UTR حوالہ جات واضح وجہ کے ساتھ مسترد کر دیے جاتے ہیں۔",
          ],
        },
        {
          id: "refunds",
          title: "5. منسوخی اور رقم واپسی کی پالیسی [قانونی نظرثانی درکار ہے]",
          needsLegalReview: true,
          body: [
            "[قانونی نظرثانی درکار ہے: تجارتی لانچ سے قبل حتمی قانونی الفاظ کی منظوری مستند وکیل سے لینا لازمی ہے۔] تکنیکی کام شروع ہونے سے پہلے منسوخی کی درخواستوں کا جائزہ لیا جاتا ہے اور تصدیق شدہ واپسی بلنگ لیجر میں درج ہوتی ہے۔",
          ],
        },
        {
          id: "disputes",
          title: "6. ادائیگی کے تنازعات اور سپورٹ رابطہ",
          body: [
            `ادائیگی کی تصدیق یا بلنگ تنازعے کی صورت میں پورٹل یا ${STARKVEN_CONTACT_EMAIL} پر کوٹیشن ریفرنس اور ماسک شدہ UTR کے ساتھ رابطہ کریں۔`,
          ],
        },
      ],
    };
  }

  if (lang === "fr") {
    return {
      lastUpdated: "2026-12-13",
      sections: [
        {
          id: "manual-verification",
          title: "1. Workflow de paiement manuel et vérification indépendante",
          body: [
            "Les devis et factures STARKVEN sont émis sur la base d'instructions de paiement vérifiées (UPI, QR Code officiel ou virement bancaire NEFT/IMPS/RTGS). La soumission des détails de paiement via le formulaire officiel Google Forms de STARKVEN ne valide jamais automatiquement le règlement ni l'activation du projet.",
            "Un paiement n'est jamais réputé confirmé sur simple déclaration client : la confirmation définitive, l'activation des livrables et l'émission du reçu PDF officiel (Billing ID) interviennent uniquement après vérification indépendante du crédit réel sur le compte bancaire professionnel de STARKVEN par un administrateur autorisé.",
          ],
        },
        {
          id: "upi-qr-bank",
          title: "2. Paiements UPI, QR Code et virements bancaires",
          body: [
            "Utilisez exclusivement l'identifiant UPI vérifié, le QR Code officiel ou les coordonnées bancaires figurant dans votre e-mail d'instructions ou dans votre Espace Client authentifié. Vérifiez systématiquement le nom du bénéficiaire affiché dans votre application bancaire avant d'autoriser le paiement.",
            "En cas de virement bancaire (NEFT/IMPS/RTGS), indiquez votre référence de devis dans le libellé afin d'accélérer le rapprochement comptable.",
          ],
        },
        {
          id: "totals-retainers",
          title: "3. Montants de devis, forfaits mensuels récurrents et frais tiers",
          body: [
            "Le premier règlement correspond aux frais initiaux de mise en place et au premier mois figurant sur le devis approuvé. Les éventuels abonnements mensuels récurrents sont facturés séparément selon l'échéancier convenu.",
            "Les dépenses tierces — noms de domaine, hébergement cloud payant, budgets publicitaires Meta/Google, consommation d'API d'IA et frais WhatsApp Business API — restent distinctes des honoraires STARKVEN.",
          ],
        },
        {
          id: "partial-rejected",
          title: "4. Paiements partiels, confirmations différées et déclarations non vérifiées",
          body: [
            "Si le montant crédité est inférieur au total du devis, le statut passe à « Partiellement payé ». Le reçu PDF complet et l'activation intégrale du projet sont débloqués dès confirmation du solde restant.",
            "Les références UTR introuvables sur relevé, expirées, erronées ou soumises en double sont rejetées avec un motif explicite afin d'éviter toute double imputation.",
          ],
        },
        {
          id: "refunds",
          title: "5. Politique d'annulation et de remboursement [Validation juridique requise]",
          needsLegalReview: true,
          body: [
            "[Mention : À valider par un conseil juridique selon la juridiction applicable] Avant le début d'exécution technique, les demandes d'annulation sont examinées au cas par cas déduction faite des frais engagés ou prestations déjà livrées. Tout remboursement validé est tracé dans le registre de paiement et restitué uniquement vers le compte bancaire/UPI source.",
          ],
        },
        {
          id: "disputes",
          title: "6. Réclamations, erreurs de paiement et contact",
          body: [
            `En cas d'erreur de montant, de délai de rapprochement ou de litige de facturation, contactez notre équipe via votre Espace Client ou par e-mail à ${STARKVEN_CONTACT_EMAIL} en indiquant votre référence de devis et votre numéro UTR (délai de réponse indicatif : 2 jours ouvrés).`,
          ],
        },
      ],
    };
  }

  return {
    lastUpdated: "2026-12-13",
    sections: [
      {
        id: "manual-verification",
        title: "1. Manual Payment Workflow & Independent Verification Policy",
        body: [
          "STARKVEN Technologies processes quotation payments through verified manual settlement instructions (UPI, official QR code, or Bank Transfer / NEFT / IMPS / RTGS). Submitting payment details via the official STARKVEN Google Form does not automatically mark a quotation as paid or activate a project.",
          "Payment is never marked paid or complete upon customer submission alone. Final settlement confirmation, project activation, and issuance of the official Billing ID PDF receipt occur strictly after an authorized STARKVEN administrator independently verifies that funds have been credited to STARKVEN's business bank account.",
        ],
      },
      {
        id: "upi-qr-bank",
        title: "2. UPI / QR Code & Bank Transfer Verification Rules",
        body: [
          "Always pay using only the verified merchant UPI ID, official QR code, or bank details shown inside your authenticated Client Portal or verified STARKVEN instruction email. Confirm the registered business payee name displayed by your UPI/banking app before authorizing transfer.",
          "For bank transfers, include your quotation reference (e.g. STKV-...) in the transfer remark and submit the exact UTR or bank reference number in the portal for reconciliation.",
        ],
      },
      {
        id: "totals-retainers",
        title: "3. Locked Quotation Totals, Recurring Retainers & Third-Party Fees",
        body: [
          "Payment instructions bind to the locked initial quotation total shown on your approved proposal. Any ongoing monthly agency retainer is billed separately after project kickoff according to agreed billing cycles.",
          "Third-party expenses—including domain registration, third-party hosting subscriptions, Meta/Google ad spend, external AI API usage, and WhatsApp Business API fees—remain separate from STARKVEN service fees and are paid directly or billed at actuals upon approval.",
        ],
      },
      {
        id: "partial-rejected",
        title: "4. Partial Payments, Delayed Credit & Unverified / Duplicate Claims",
        body: [
          "Verified payments below the full initial quotation amount record a Partial Payment balance ('partially_paid'). Full paid receipt PDFs unlock once remaining verified balances settle the quotation in full.",
          "Submitted claims that cannot be matched to bank statements, contain altered details, involve currency mismatches (quotations settle in INR), or reuse an already claimed UTR reference are rejected with written reason.",
        ],
      },
      {
        id: "refunds",
        title: "5. Cancellation & Refund Policy [Needs Legal Review]",
        needsLegalReview: true,
        body: [
          "[Needs Legal Review: Final statutory refund timelines and jurisdiction wording must be approved by qualified legal counsel before commercial launch.] Cancellations prior to engineering kickoff are reviewed against actual work commenced and non-recoverable third-party outlays. Verified refunds are logged explicitly in the billing ledger and returned exclusively to the originating payment source.",
        ],
      },
      {
        id: "disputes",
        title: "6. Payment Disputes & Billing Support Contact",
        body: [
          `For payment reconciliation delays, double-debit concerns, or billing disputes, contact STARKVEN billing support via your Client Portal quotation thread or email ${STARKVEN_CONTACT_EMAIL} with your Quotation Reference and masked UTR (target initial review response: within 2 business days).`,
        ],
      },
    ],
  };
}
