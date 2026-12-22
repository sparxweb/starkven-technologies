import type { SupportedLanguage } from "@/config/locale";
import { AR } from "./dict-ar";
import { UR } from "./dict-ur";

export type TranslationKey =
  | "nav.home"
  | "nav.about"
  | "nav.services"
  | "nav.packages"
  | "nav.work"
  | "nav.growth"
  | "nav.insights"
  | "nav.contact"
  | "nav.faq"
  | "nav.login"
  | "nav.createAccount"
  | "nav.dashboard"
  | "nav.profile"
  | "nav.settings"
  | "nav.signOut"
  | "nav.languageAria"
  | "nav.currencyAria"
  | "nav.openMenu"
  | "nav.closeMenu"
  | "nav.clientFallback"
  | "footer.brandTagline"
  | "footer.social"
  | "footer.navigation"
  | "footer.services"
  | "footer.contactLegal"
  | "footer.rights"
  | "footer.country"
  | "common.previous"
  | "common.next"
  | "common.pageOf"
  | "common.filter"
  | "common.loading"
  | "common.open"
  | "common.details"
  | "common.back"
  | "common.all"
  | "common.perMonth"
  | "common.unavailableInr"
  | "common.baseInrNote"
  | "common.backToHome"
  | "common.skipToContent"
  | "home.heroBio"
  | "home.heroLocation"
  | "home.startProject"
  | "home.viewPackages"
  | "home.capWebsites"
  | "home.capContent"
  | "home.capXPosts"
  | "home.capAds"
  | "home.aboutTitle"
  | "home.aboutBody"
  | "home.contactUs"
  | "home.ourStory"
  | "home.servicesHeading"
  | "home.allServices"
  | "home.scopeLimits"
  | "home.explorePrefix"
  | "home.keyDeliverables"
  | "home.selectedWork"
  | "home.exploreAllWork"
  | "home.archFeatures"
  | "home.viewBreakdown"
  | "home.moreCapabilities"
  | "home.whyChooseTitle"
  | "home.whyChooseSubtitle"
  | "home.faqEyebrow"
  | "home.faqTitle"
  | "home.faqSubtitle"
  | "home.viewAllFaqs"
  | "home.insightsEyebrow"
  | "home.insightsHeading"
  | "home.allEditorial"
  | "home.readPreview"
  | "home.contactEyebrow"
  | "home.contactHeading"
  | "home.contactBody"
  | "home.officialEmail"
  | "home.officialEmailNote"
  | "home.locationLabel"
  | "home.locationNote"
  | "home.comparePackages"
  | "home.exploreServices"
  | "home.onboardingBadge"
  | "home.onboardingTitle"
  | "home.onboardingNote"
  | "home.step1Title"
  | "home.step1Desc"
  | "home.step2Title"
  | "home.step2Desc"
  | "home.step3Title"
  | "home.step3Desc"
  | "about.eyebrow"
  | "about.title"
  | "about.desc"
  | "about.p1Title"
  | "about.p1Detail"
  | "about.p2Title"
  | "about.p2Detail"
  | "about.p3Title"
  | "about.p3Detail"
  | "about.discussProject"
  | "services.eyebrow"
  | "services.title"
  | "services.desc"
  | "services.detailNotFound"
  | "services.backToServices"
  | "services.problem"
  | "services.solution"
  | "services.deliverables"
  | "services.process"
  | "services.requiredToStart"
  | "services.pricingApproach"
  | "services.scopeLimitations"
  | "services.faqsHeading"
  | "services.requestThisService"
  | "packages.eyebrow"
  | "packages.heading"
  | "packages.subheading"
  | "packages.bannerTitle"
  | "packages.bannerBadge"
  | "packages.monthlyFeeLabel"
  | "packages.selectPackage"
  | "packages.requestCustomQuote"
  | "packages.oneTimeSetup"
  | "packages.recommended"
  | "packages.suitableFor"
  | "packages.notIncluded"
  | "packages.indicativeNote"
  | "packages.workspaceEyebrow"
  | "packages.workspaceHeading"
  | "packages.workspaceAuthBody"
  | "packages.workspaceGuestBody"
  | "packages.openConfigurator"
  | "packages.createAccountCustomise"
  | "packages.clientLogin"
  | "packages.addonsTitle"
  | "packages.addonsDesc"
  | "packages.disclosuresTitle"
  | "work.eyebrow"
  | "work.title"
  | "work.desc"
  | "work.backToWork"
  | "work.targetBusiness"
  | "work.challenge"
  | "work.strategy"
  | "work.implementation"
  | "work.keyFeatures"
  | "work.techStack"
  | "work.requestSimilar"
  | "work.statusConceptDemo"
  | "work.statusInternalProject"
  | "growth.eyebrow"
  | "growth.title"
  | "growth.desc"
  | "growth.industriesEyebrow"
  | "growth.industriesHeading"
  | "growth.problemLabel"
  | "growth.solutionLabel"
  | "insights.eyebrow"
  | "insights.title"
  | "insights.desc"
  | "insights.backToInsights"
  | "insights.keyTakeaways"
  | "insights.disclaimer"
  | "contact.eyebrow"
  | "contact.title"
  | "contact.desc"
  | "faq.eyebrow"
  | "faq.title"
  | "faq.desc"
  | "legal.eyebrow"
  | "legal.privacyTitle"
  | "legal.privacyDesc"
  | "legal.privacyP1"
  | "legal.privacyP2"
  | "legal.termsTitle"
  | "legal.termsDesc"
  | "legal.termsP1"
  | "legal.termsP2"
  | "legal.lastUpdatedLabel"
  | "legal.needsReviewTag"
  | "auth.loginBadge"
  | "auth.loginTitle"
  | "auth.loginDesc"
  | "auth.loginB1"
  | "auth.loginB2"
  | "auth.loginB3"
  | "auth.alreadySignedIn"
  | "auth.emailLabel"
  | "auth.emailPlaceholder"
  | "auth.passwordLabel"
  | "auth.passwordPlaceholder"
  | "auth.forgotPassword"
  | "auth.signingIn"
  | "auth.signInPortal"
  | "auth.noAccount"
  | "auth.verifyWithOtpLink"
  | "auth.signupBadge"
  | "auth.signupTitle"
  | "auth.signupDesc"
  | "auth.signupB1"
  | "auth.signupB2"
  | "auth.signupB3"
  | "auth.fullNameLabel"
  | "auth.businessNameLabel"
  | "auth.confirmPasswordLabel"
  | "auth.acceptTermsPrefix"
  | "auth.creatingAccount"
  | "auth.createAccountSubmit"
  | "auth.alreadyHaveAccount"
  | "auth.verifyBadge"
  | "auth.verifyTitle"
  | "auth.verifyDesc"
  | "auth.verifyCodeSent"
  | "auth.verifyOtpSubmit"
  | "auth.resendOtp"
  | "auth.resendIn"
  | "auth.forgotBadge"
  | "auth.forgotTitle"
  | "auth.forgotDesc"
  | "auth.forgotB1"
  | "auth.forgotB2"
  | "auth.forgotB3"
  | "auth.registeredEmailLabel"
  | "auth.sendOtp"
  | "auth.sendingOtp"
  | "auth.recoveryOtpLabel"
  | "auth.submitOtp"
  | "auth.verifyingOtp"
  | "auth.otpSentTitle"
  | "auth.otpSentBody"
  | "auth.resendOtpCountdown"
  | "auth.useDifferentEmail"
  | "auth.rememberedPassword"
  | "auth.backToLogin"
  | "auth.backToWebsite"
  | "auth.resetBadge"
  | "auth.resetTitle"
  | "auth.resetDesc"
  | "auth.resetB1"
  | "auth.resetB2"
  | "auth.resetB3"
  | "auth.verifyingRecoverySession"
  | "auth.recoveryMissingTitle"
  | "auth.recoveryMissingBody"
  | "auth.goToRecovery"
  | "auth.resettingFor"
  | "auth.newPasswordLabel"
  | "auth.confirmNewPasswordLabel"
  | "auth.saveNewPassword"
  | "auth.updatingPassword"
  | "auth.passwordUpdatedTitle"
  | "auth.passwordUpdatedBody"
  | "auth.continueToLogin"
  | "auth.pwMin12"
  | "auth.pwUpper"
  | "auth.pwLower"
  | "auth.pwNumber"
  | "auth.pwSpecial"
  | "portal.overview"
  | "portal.requestProject"
  | "portal.projects"
  | "portal.myRequests"
  | "portal.payments"
  | "portal.invoices"
  | "portal.profile"
  | "portal.settings"
  | "portal.workspaceEyebrow"
  | "portal.clientPortalNavAria"
  | "portal.welcome"
  | "portal.dashboardTitle"
  | "portal.dashboardDesc"
  | "portal.totalRequests"
  | "portal.paidProjects"
  | "portal.unpaidRequests"
  | "portal.totalPaid"
  | "portal.recentProjects"
  | "portal.noRequestsYet"
  | "portal.startProjectRequest"
  | "portal.statusPaid"
  | "portal.statusCancelled"
  | "portal.statusInstructionsSent"
  | "portal.statusUnpaid"
  | "portal.invoicesTitle"
  | "portal.invoicesDesc"
  | "portal.noInvoices"
  | "portal.downloadReceipt"
  | "portal.paymentsTitle"
  | "portal.paymentsDesc"
  | "portal.noPayments"
  | "portal.projectsTitle"
  | "portal.projectsDesc"
  | "portal.noProjects"
  | "portal.requestsTitle"
  | "portal.requestsDesc"
  | "portal.settingsTitle"
  | "portal.settingsDesc"
  | "portal.passwordRecoveryCardTitle"
  | "portal.passwordRecoveryCardDesc"
  | "portal.openPasswordRecovery"
  | "portal.sessionControlTitle"
  | "portal.sessionControlDesc"
  | "portal.signOutNow"
  | "profile.accountEyebrow"
  | "profile.title"
  | "profile.subtitle"
  | "profile.saveAccount"
  | "profile.savingAccount"
  | "profile.accountSaved"
  | "profile.regionalEyebrow"
  | "profile.regionalTitle"
  | "profile.regionalSubtitle"
  | "profile.countryLabel"
  | "profile.languageLabel"
  | "profile.currencyLabel"
  | "profile.timezoneLabel"
  | "profile.saveRegional"
  | "profile.savingRegional"
  | "profile.regionalSaved"
  | "admin.consoleLabel"
  | "admin.consoleSubtitle"
  | "admin.navOverview"
  | "admin.navProjects"
  | "admin.navQuotations"
  | "admin.navClients"
  | "admin.navPayments"
  | "admin.navInvoices"
  | "admin.navEmailLogs"
  | "admin.navSettings"
  | "admin.customerPortalLink"
  | "admin.searchPlaceholder"
  | "admin.overviewEyebrow"
  | "admin.overviewTitle"
  | "admin.manageAllProjects"
  | "admin.kpiTotalQuotes"
  | "admin.kpiActiveProjects"
  | "admin.kpiPaidProjects"
  | "admin.kpiUnpaidProjects"
  | "admin.kpiCancelledProjects"
  | "admin.kpiConfirmedPayments"
  | "admin.kpiOutstandingUnpaid"
  | "admin.recentProjectsHeading"
  | "admin.viewAll"
  | "admin.recentPaymentsHeading"
  | "admin.projectsEyebrow"
  | "admin.allClientProjects"
  | "admin.searchRefEmailPlaceholder"
  | "admin.allPaymentStatuses"
  | "admin.allPackages"
  | "admin.newestFirst"
  | "admin.oldestFirst"
  | "admin.noProjectsMatch"
  | "admin.quotationsHeading"
  | "admin.clientsEyebrow"
  | "admin.clientsHeading"
  | "admin.clientsSearchPlaceholder"
  | "admin.allRoles"
  | "admin.roleCustomers"
  | "admin.roleAdmins"
  | "admin.allActivity"
  | "admin.activityWithQuotes"
  | "admin.activityPaid"
  | "admin.activityUnpaid"
  | "admin.noClientsMatch"
  | "admin.paymentsHeading"
  | "admin.paymentsSubtitle"
  | "admin.filteredRevenue"
  | "admin.paymentsSearchPlaceholder"
  | "admin.allMethods"
  | "admin.noPaymentsMatch"
  | "admin.invoicesHeading"
  | "admin.invoicesSubtitle"
  | "admin.invoicesSearchPlaceholder"
  | "admin.noInvoicesMatch"
  | "admin.receiptPdf"
  | "admin.quotationLink"
  | "admin.emailLogsHeading"
  | "admin.emailLogsSubtitle"
  | "admin.emailLogsSearchPlaceholder"
  | "admin.allStatuses"
  | "admin.noEmailLogsMatch"
  | "admin.retryAction"
  | "admin.retryingAction"
  | "admin.deliveredLabel"
  | "admin.maxRetriesLabel"
  | "admin.notEligibleLabel"
  | "admin.emailResent"
  | "admin.settingsEyebrow"
  | "admin.settingsHeading"
  | "admin.envReadiness"
  | "admin.roleProtection"
  | "admin.roleProtectionIntro"
  | "admin.thQuotationRef"
  | "admin.thCustomerBusiness"
  | "admin.thPackage"
  | "admin.thSubmitted"
  | "admin.thFirstMonth"
  | "admin.thRecurring"
  | "admin.thPaymentStatus"
  | "admin.thProjectStatus"
  | "admin.thActions"
  | "admin.thClient"
  | "admin.thBusiness"
  | "admin.thRegistered"
  | "admin.thQuotations"
  | "admin.thActiveProjects"
  | "admin.thPaidTotal"
  | "admin.thUnpaidTotal"
  | "admin.thPaymentDate"
  | "admin.thCustomer"
  | "admin.thAmountReceived"
  | "admin.thMethod"
  | "admin.thReference"
  | "admin.thTime"
  | "admin.thType"
  | "admin.thRecipient"
  | "admin.thStatus"
  | "admin.thDetailsError"
  | "admin.thQuotation"
  | "profile.searchCountryPlaceholder"
  | "profile.searchCountryAria"
  | "profile.suggestedFor"
  | "profile.applySuggested"
  | "profile.searchLanguagePlaceholder"
  | "profile.searchLanguageAria"
  | "profile.englishFallbackPending"
  | "profile.filterTimezonesPlaceholder"
  | "profile.filterTimezonesAria"
  | "profile.regionalSaveError"
  | "profile.regionalNetworkError"
  | "admin.backToQuotations"
  | "admin.downloadQuotationPdf"
  | "admin.downloadPaidReceipt"
  | "admin.customerFallback"
  | "admin.customScope"
  | "admin.submittedLabel"
  | "admin.customerInfoHeading"
  | "admin.businessLabel"
  | "admin.phoneLabel"
  | "admin.websiteLabel"
  | "admin.notesLabel"
  | "admin.pricingBreakdownHeading"
  | "admin.packageSetup"
  | "admin.oneTimeAddons"
  | "admin.packageMonthly"
  | "admin.monthlyAddons"
  | "admin.firstPaymentLabel"
  | "admin.recurringMonthlyLabel"
  | "admin.adBudgetSeparate"
  | "admin.addonCol"
  | "admin.billingCol"
  | "admin.qtyCol"
  | "admin.unitPriceCol"
  | "admin.subtotalCol"
  | "admin.auditHistoryHeading"
  | "admin.backToClients"
  | "admin.customerProfileEyebrow"
  | "admin.registeredLabel"
  | "admin.projectQuotationHistory"
  | "admin.noClientQuotations"
  | "admin.openLink"
  | "admin.sendInstructionsTitle"
  | "admin.paymentMethodPlaceholder"
  | "admin.amountPayablePlaceholder"
  | "admin.deadlinePlaceholder"
  | "admin.instructionsPlaceholder"
  | "admin.saveAndEmailInstructions"
  | "admin.verifyConfirmPaymentTitle"
  | "admin.verifiedAmountPlaceholder"
  | "admin.transactionRefPlaceholder"
  | "admin.internalNotesPlaceholder"
  | "admin.confirmManualVerificationCheck"
  | "admin.confirmPaymentBtn"
  | "admin.cancelRejectTitle"
  | "admin.cancelReasonPlaceholder"
  | "admin.cancelQuotationBtn"
  | "admin.confirmPaymentModalTitle"
  | "admin.confirmPaymentModalBody"
  | "admin.goBack"
  | "admin.confirmMarkPaid"
  | "admin.cancelModalTitle"
  | "admin.cancelModalBody"
  | "admin.keepActive"
  | "admin.confirmCancellation"
  | "admin.emailDeliveryLogsCount"
  | "admin.noEmailEventsForQuote"
  | "admin.retryCountLabel"
  | "admin.errCheckVerificationBox"
  | "admin.errEnterCancelReason"
  | "admin.errSendInstructions"
  | "admin.errConfirmPayment"
  | "admin.errCancelQuotation"
  | "admin.errRetryEmail"
  | "admin.msgInstructionsSaved"
  | "admin.msgInstructionsPendingResend"
  | "admin.msgInstructionsFailed"
  | "admin.msgPaymentConfirmed"
  | "admin.msgReceiptEmailSent"
  | "admin.msgReceiptEmailPendingResend"
  | "admin.msgReceiptEmailFailed"
  | "admin.msgQuotationCancelled"
  | "admin.msgEmailAccepted"
  | "admin.msgRetryStatus"
  | "portal.backToQuotations"
  | "portal.backToProjects"
  | "portal.backToInvoices"
  | "portal.viewPaidReceipt"
  | "portal.submittedOn"
  | "portal.projectStatusLabel"
  | "portal.clientInfoHeading"
  | "portal.billingSummaryHeading"
  | "portal.paymentInstructionsHeading"
  | "portal.manualPaymentFallback"
  | "portal.amountPayable"
  | "portal.deadlineLabel"
  | "portal.cancellationReasonLabel"
  | "portal.itemizedAddonsHeading"
  | "portal.itemizedQuotationHeading"
  | "portal.noExtraAddons"
  | "portal.basePackageOnly"
  | "portal.serviceCol"
  | "portal.serviceAddonCol"
  | "portal.itemCol"
  | "portal.lineTotalCol"
  | "portal.amountCol"
  | "portal.asQuoted"
  | "portal.firstPaymentStarkven"
  | "portal.firstMonthAmount"
  | "portal.statusHistoryHeading"
  | "portal.paymentConfirmedPrefix"
  | "portal.billingIdPrefix"
  | "portal.paidReceiptTitle"
  | "portal.quotationRefPrefix"
  | "portal.paymentDateLabel"
  | "portal.billedToHeading"
  | "portal.paymentVerificationHeading"
  | "portal.amountReceivedLabel"
  | "portal.verifiedAmountReceived"
  | "portal.methodLabel"
  | "portal.referenceLabel"
  | "portal.futureRecurringMonthly"
  | "configurator.eyebrow"
  | "configurator.title"
  | "configurator.reset"
  | "configurator.step1Tab"
  | "configurator.step2Tab"
  | "configurator.step3Tab"
  | "configurator.step4Tab"
  | "configurator.step5Tab"
  | "configurator.step1Heading"
  | "configurator.step1Desc"
  | "configurator.setupLabel"
  | "configurator.monthlyLabel"
  | "configurator.customScopeTitle"
  | "configurator.customScopeDesc"
  | "configurator.customQuoteBadge"
  | "configurator.step2Heading"
  | "configurator.step2Desc"
  | "configurator.itemSingular"
  | "configurator.itemPlural"
  | "configurator.inCart"
  | "configurator.selectedBadge"
  | "configurator.customQuotationLabel"
  | "configurator.subtotalLabel"
  | "configurator.quotedBeforeWork"
  | "configurator.selectToSetQty"
  | "configurator.removeBtn"
  | "configurator.addToCartBtn"
  | "configurator.step3Heading"
  | "configurator.step3Desc"
  | "configurator.customAdBudgetLabel"
  | "configurator.targetPlatformsLabel"
  | "configurator.targetPlatformsPlaceholder"
  | "configurator.domainFeeLabel"
  | "configurator.hostingFeeLabel"
  | "configurator.step4Heading"
  | "configurator.step4Desc"
  | "configurator.selectedScopeLabel"
  | "configurator.liveRate"
  | "configurator.canonicalInr"
  | "configurator.starkvenFirstPayment"
  | "configurator.starkvenRecurringMonthly"
  | "configurator.adBudgetPaidToMeta"
  | "configurator.thirdPartyExpenses"
  | "configurator.domainOneTime"
  | "configurator.hostingMonthly"
  | "configurator.selectedAddonsCart"
  | "configurator.noAddonsSelected"
  | "configurator.step5Heading"
  | "configurator.step5Desc"
  | "configurator.fullNameLabel"
  | "configurator.fullNamePlaceholder"
  | "configurator.emailLabel"
  | "configurator.businessNameLabel"
  | "configurator.businessNamePlaceholder"
  | "configurator.phoneLabel"
  | "configurator.websiteLabel"
  | "configurator.notesLabel"
  | "configurator.notesPlaceholder"
  | "configurator.confirmUnpaidNotice"
  | "configurator.submittingBtn"
  | "configurator.submitBtn"
  | "configurator.saveDraftBtn"
  | "configurator.backBtn"
  | "configurator.continueBtn"
  | "configurator.stepCounter"
  | "configurator.liveCart"
  | "configurator.displayCurrencyAria"
  | "configurator.includesBanner"
  | "configurator.noCartItems"
  | "configurator.packageSetupOneTime"
  | "configurator.oneTimeAddons"
  | "configurator.recurringAddons"
  | "configurator.separateExpensesHeading"
  | "configurator.metaAdBudget"
  | "configurator.domainRow"
  | "configurator.hostingRow"
  | "configurator.ratesUnavailable"
  | "configurator.canonicalFooterNote"
  | "configurator.draftSaved"
  | "configurator.requestSubmitted"
  | "configurator.quoteTitle"
  | "configurator.paymentStatusUnpaid"
  | "configurator.clientDetailsHeading"
  | "configurator.selectedPackageHeading"
  | "configurator.taxReviewNote"
  | "configurator.viewMyRequests"
  | "configurator.viewQuotationDetails"
  | "configurator.configureAnother"
  | "configurator.errSelectPackageOrAddon"
  | "configurator.errEnterFullName"
  | "configurator.errEnterValidEmail"
  | "configurator.errAcceptConfirmation"
  | "configurator.errUnableToSave"
  | "configurator.errNetworkSubmit"
  | "configurator.emailSentNotice"
  | "configurator.emailSkippedNotice"
  | "configurator.emailFailedNotice"
  | "contactForm.eyebrow"
  | "contactForm.title"
  | "contactForm.subtitle"
  | "contactForm.fullNameLabel"
  | "contactForm.businessNameLabel"
  | "contactForm.emailLabel"
  | "contactForm.phoneLabel"
  | "contactForm.serviceLabel"
  | "contactForm.packageLabel"
  | "contactForm.budgetLabel"
  | "contactForm.websiteLabel"
  | "contactForm.preferredContactLabel"
  | "contactForm.messageLabel"
  | "contactForm.submitBtn"
  | "contactForm.submittingBtn"
  | "contactForm.successTitle"
  | "contactForm.successBody"
  | "contactForm.sendAnotherBtn"
  | "admin.navLeads"
  | "admin.navNotifications"
  | "admin.exportCsvBtn"
  | "admin.resendReceiptBtn"
  | "admin.resendingReceiptBtn"
  | "admin.resendReceiptSuccess"
  | "admin.resendReceiptSkipped"
  | "admin.leadsEyebrow"
  | "admin.leadsHeading"
  | "admin.leadsEmpty"
  | "admin.domainVerificationTitle"
  | "admin.runDomainCheckBtn"
  | "admin.checkingDomainBtn"
  | "admin.translationsTitle"
  | "admin.translationsSubtitle"
  | "portal.milestones"
  | "portal.notifications"
  | "portal.support"
  | "milestones.title"
  | "milestones.subtitle"
  | "milestones.empty"
  | "milestones.progressLabel"
  | "milestones.overdueBadge"
  | "milestones.addMilestoneBtn"
  | "milestones.addChecklistPlaceholder"
  | "milestones.internalNotesHeading"
  | "milestones.internalNotesHint"
  | "milestones.createProjectBtn"
  | "milestones.activityHeading"
  | "quoteDecision.title"
  | "quoteDecision.approveBtn"
  | "quoteDecision.rejectBtn"
  | "quoteDecision.notePlaceholder"
  | "quoteDecision.expiredNotice"
  | "gateway.statusHeading"
  | "gateway.unconfiguredNotice"
  | "gateway.payOnlineBtn"
  | "notifications.heading"
  | "notifications.markAllRead"
  | "notifications.empty"
  | "portal.supportHeading"
  | "portal.supportSubtitle"
  | "i18n.partialNotice"
  | "i18n.unavailableNotice"
  | "i18n.viewInEnglish"
  | "i18n.viewInFrench"
  | "hero.badgeWebDigital"
  | "hero.badgeContentReels"
  | "hero.badgeAiAutomation"
  | "hero.badgeBi"
  | "hero.badgeInstagramGrowth"
  | "hero.badgeMonthlyReporting"
  | "hero.badgeWorkflow"
  | "hero.badgeRealEstate"
  | "hero.badgeEducation"
  | "footer.svcWebsites"
  | "footer.svcSocialReels"
  | "footer.svcInstagramAds"
  | "footer.svcCustomQuote"
  | "growth.processEyebrow"
  | "growth.processHeading"
  | "system.notFoundTitle"
  | "system.notFoundBody"
  | "system.errorTitle"
  | "system.errorBody"
  | "system.tryAgainBtn"
  | "system.loadingLabel"
  | "auth.verifySuccessTitle"
  | "auth.verifySuccessBody"
  | "auth.registeredEmailInput"
  | "auth.changeEmailBtn"
  | "auth.confirmEmailBtn"
  | "auth.verifyNotConfigured"
  | "contactForm.privacyConsentPrefix"
  | "contactForm.privacyConsentAnd"
  | "contactForm.networkError"
  | "contactForm.serverError"
  | "payment.reportEyebrow"
  | "payment.reportHeading"
  | "payment.reportSubtitle"
  | "payment.btnIHavePaid"
  | "payment.btnHideForm"
  | "payment.submittedHistoryHeading"
  | "payment.statusAwaitingVerification"
  | "payment.statusVerifiedConfirmed"
  | "payment.statusPartialVerified"
  | "payment.statusRejected"
  | "payment.viewProofBtn"
  | "payment.securityNotice"
  | "payment.methodFieldLabel"
  | "payment.amountInrLabel"
  | "payment.dueLabel"
  | "payment.dateFieldLabel"
  | "payment.utrFieldLabel"
  | "payment.whereToFindUtr"
  | "payment.payerNameLabel"
  | "payment.proofUploadLabel"
  | "payment.proofStorageHint"
  | "payment.noteTeamLabel"
  | "payment.submitClaimBtn"
  | "payment.submittingClaimBtn"
  | "payment.claimSuccessToast"
  | "admin.lockedSummaryHeading"
  | "admin.recurringSeparateHeading"
  | "admin.quoteRefCurrencyHeading"
  | "admin.saveDraftBtn"
  | "admin.emailPreviewBtn"
  | "admin.resendConfirmLabel"
  | "admin.independentVerifyCheck"
  | "admin.verifiedPaidBadge"
  | "admin.recordRefundBtn"
  | "admin.ledgerHeading"
  | "admin.submissionsQueueHeading";

export type Dictionary = Record<TranslationKey, string>;

export const EN: Dictionary = {
  "nav.home": "Home",
  "nav.about": "About",
  "nav.services": "Services",
  "nav.packages": "Packages",
  "nav.work": "Work",
  "nav.growth": "Growth",
  "nav.insights": "Insights",
  "nav.contact": "Contact",
  "nav.faq": "FAQ",
  "nav.login": "Login",
  "nav.createAccount": "Create Account",
  "nav.dashboard": "Dashboard",
  "nav.profile": "Profile",
  "nav.settings": "Settings",
  "nav.signOut": "Sign Out",
  "nav.languageAria": "Website language",
  "nav.currencyAria": "Preferred currency",
  "nav.openMenu": "Open navigation menu",
  "nav.closeMenu": "Close navigation menu",
  "nav.clientFallback": "STARKVEN Client",
  "footer.brandTagline": "Building Ideas. Engineering the Future.",
  "footer.social": "Social",
  "footer.navigation": "Navigation",
  "footer.services": "Services",
  "footer.contactLegal": "Contact & Legal",
  "footer.rights": "© 2026 STARKVEN Technologies. All rights reserved.",
  "footer.country": "India",
  "common.previous": "Previous",
  "common.next": "Next",
  "common.pageOf": "Page {page} of {total}",
  "common.filter": "Filter",
  "common.loading": "Loading...",
  "common.open": "Open",
  "common.details": "Details",
  "common.back": "Back",
  "common.all": "All",
  "common.perMonth": "/month",
  "common.unavailableInr": "Live currency conversion is temporarily unavailable; displaying canonical INR.",
  "common.baseInrNote": "Base {amount}/month INR",
  "common.backToHome": "Back to Home",
  "common.skipToContent": "Skip to main content",
  "home.heroBio":
    "BUILDING IDEAS. ENGINEERING THE FUTURE. WEBSITES, CONTENT, AUTOMATION & BI SYSTEMS.",
  "home.heroLocation": "HYDERABAD · INDIA & GLOBAL",
  "home.startProject": "Start a Project",
  "home.viewPackages": "View Packages",
  "home.capWebsites": "Business Websites",
  "home.capContent": "12 IG Posts + 5 Reels/Shorts",
  "home.capXPosts": "12 X Posts / Month",
  "home.capAds": "Instagram Ads",
  "home.aboutTitle": "ABOUT STARKVEN",
  "home.aboutBody":
    "STARKVEN Technologies is an emerging digital growth and technology partner based in Hyderabad. We unite web engineering, social content execution, business automation, and data intelligence—helping growing businesses build durable digital systems without fabricated claims.",
  "home.contactUs": "Contact Us",
  "home.ourStory": "Our Story & Principles",
  "home.servicesHeading": "SERVICES",
  "home.allServices": "All Service Divisions",
  "home.scopeLimits": "Scope & Limits:",
  "home.explorePrefix": "Explore",
  "home.keyDeliverables": "Key Deliverables",
  "home.selectedWork": "Selected Concept Work",
  "home.exploreAllWork": "Explore All Projects",
  "home.archFeatures": "Architecture & Key Features",
  "home.viewBreakdown": "View Full Concept Breakdown",
  "home.moreCapabilities": "More Capabilities",
  "home.whyChooseTitle": "Why Businesses Choose STARKVEN",
  "home.whyChooseSubtitle":
    "Practical business value without fabricated reviews or guaranteed-ranking promises.",
  "home.faqEyebrow": "FAQ",
  "home.faqTitle": "Clear answers on pricing, ads, domains, hosting & automation.",
  "home.faqSubtitle":
    "Everything is scoped transparently before work starts—including third-party domain, hosting, and Meta ad account ownership.",
  "home.viewAllFaqs": "View All 12 FAQs",
  "home.insightsEyebrow": "Insights & Editorial",
  "home.insightsHeading": "Notes on web systems, content, automation & data.",
  "home.allEditorial": "All Editorial Previews",
  "home.readPreview": "Read Preview",
  "home.contactEyebrow": "Contact STARKVEN",
  "home.contactHeading": "Let's Get in Touch",
  "home.contactBody":
    "Ready to build your digital presence, scale performance marketing, or deploy AI business automation? Reach us directly by email or configure your project inside the STARKVEN Client Portal.",
  "home.officialEmail": "Official Email",
  "home.officialEmailNote": "For general enquiries, partnerships, and enterprise consultations.",
  "home.locationLabel": "Location",
  "home.locationNote": "Remote-first delivery across India and international markets.",
  "home.comparePackages": "Compare Packages",
  "home.exploreServices": "Explore Services",
  "home.onboardingBadge": "Customer Onboarding Flow",
  "home.onboardingTitle": "How STARKVEN Works With Customers",
  "home.onboardingNote":
    "Detailed package configuration, custom feature selection, and formal project submission take place inside your authenticated STARKVEN Client Portal.",
  "home.step1Title": "Create Your Client Account",
  "home.step1Desc":
    "Sign up with your email address and verify your account to unlock your dedicated STARKVEN workspace.",
  "home.step2Title": "Configure Package & Custom Scope",
  "home.step2Desc":
    "Choose STARKVEN Launch, Growth, or Gold, select additional Website, Marketing, AI Automation, or Data & BI capabilities, and set your advertising budget.",
  "home.step3Title": "STARKVEN Reviews & Confirms Quotation",
  "home.step3Desc":
    "Our engineering and growth team reviews your submitted scope, confirms any custom quotation items, and initiates project onboarding.",
  "about.eyebrow": "About STARKVEN",
  "about.title": "A founder-operated technology agency built on clarity and craft.",
  "about.desc":
    "Based in Hyderabad, Telangana, India and working with businesses across India and international markets where our services apply, we unite web engineering, content, automation, and BI.",
  "about.p1Title": "Founder-Operated Focus",
  "about.p1Detail":
    "STARKVEN Technologies is an emerging, founder-operated agency based in Hyderabad—we communicate directly, scope clearly, and never inflate headcounts or past claims.",
  "about.p2Title": "Connected Systems Over Isolated Tasks",
  "about.p2Detail":
    "Instead of building a website disconnected from social channels, we align 3–8 page websites with 12 Instagram posts, 5 shared Reels/Shorts, 12 X posts, and Instagram ad management.",
  "about.p3Title": "Transparent Third-Party Boundaries",
  "about.p3Detail":
    "Domain registration, paid hosting upgrades, Meta ad spend, and external AI/WhatsApp API fees always remain in your ownership and clearly separated from agency fees.",
  "about.discussProject": "Discuss Your Project",
  "services.eyebrow": "Service Divisions",
  "services.title": "Four core capabilities aligned under one system.",
  "services.desc":
    "Websites, social content across Instagram, YouTube Shorts, and X, and structured Instagram advertising built for clarity.",
  "services.detailNotFound": "Service Not Found",
  "services.backToServices": "Back to All Services",
  "services.problem": "Business Problem",
  "services.solution": "Proposed Solution",
  "services.deliverables": "Key Deliverables",
  "services.process": "Execution Process",
  "services.requiredToStart": "Required to Start",
  "services.pricingApproach": "Pricing Approach",
  "services.scopeLimitations": "Scope & Limitations",
  "services.faqsHeading": "Service FAQs",
  "services.requestThisService": "Configure Project With This Service",
  "packages.eyebrow": "Packages & Pricing",
  "packages.heading": "Three packages. 12 IG posts, 5 Reels/Shorts & 12 X posts monthly.",
  "packages.subheading":
    "One-time setup charges and recurring monthly service charges are separated clearly. Advertising budgets, domains, and paid hosting remain separate.",
  "packages.bannerTitle": "Included Monthly Social Media Deliverables (All 3 Packages)",
  "packages.bannerBadge": "12 IG Posts · 5 Reels/Shorts · 12 X Posts",
  "packages.monthlyFeeLabel": "Recurring Monthly Service Fee",
  "packages.selectPackage": "Select Package",
  "packages.requestCustomQuote": "Request Custom Quote",
  "packages.oneTimeSetup": "One-time setup fee",
  "packages.recommended": "Recommended",
  "packages.suitableFor": "Suitable for:",
  "packages.notIncluded": "Not Included (Separate)",
  "packages.indicativeNote":
    "Indicative converted price. Final quotation is subject to STARKVEN confirmation.",
  "packages.workspaceEyebrow": "Customer Workspace",
  "packages.workspaceHeading": "Need a custom project scope or negotiable quotation?",
  "packages.workspaceAuthBody":
    "Your STARKVEN Customer Workspace is active. Configure your Business Website, Social Media Content, Reels/Shorts, or Instagram Advertising add-ons and preview your quotation.",
  "packages.workspaceGuestBody":
    "Sign in or create a free STARKVEN client account to configure your Business Website, Social Media Content, Reels/Shorts, or Instagram Advertising add-ons and preview your quotation.",
  "packages.openConfigurator": "Open Custom Project Configurator",
  "packages.createAccountCustomise": "Create an Account to Customise Your Project",
  "packages.clientLogin": "Client Login",
  "packages.addonsTitle": "Optional Add-Ons & Custom Scope",
  "packages.addonsDesc":
    "Add extra monthly assets, website pages, or Instagram ad campaigns when configuring inside the Customer Portal.",
  "packages.disclosuresTitle": "Important Pricing & Scope Disclosures",
  "work.eyebrow": "Selected Work",
  "work.title": "Concept demonstrations & internal systems.",
  "work.desc":
    "Honest architectural demonstrations showing how STARKVEN approaches business websites, admission flows, hospitality menus, and enquiry automation.",
  "work.backToWork": "Back to Selected Work",
  "work.targetBusiness": "Target Business",
  "work.challenge": "Problem & Context",
  "work.strategy": "Strategy",
  "work.implementation": "Implementation",
  "work.keyFeatures": "Key Features",
  "work.techStack": "Technical Approach",
  "work.requestSimilar": "Configure a Similar Project",
  "work.statusConceptDemo": "Concept Demonstration",
  "work.statusInternalProject": "Internal Project",
  "growth.eyebrow": "Business Outcomes",
  "growth.title": "Built for tangible operational progress.",
  "growth.desc":
    "Stronger digital presence, consistent social content, better enquiry capture, and structured reporting without exaggerated promises.",
  "growth.industriesEyebrow": "Industries Served",
  "growth.industriesHeading": "Focused solutions for real local & growth businesses.",
  "growth.problemLabel": "Challenge",
  "growth.solutionLabel": "STARKVEN Solution",
  "insights.eyebrow": "Editorial Publication",
  "insights.title": "Insights on digital foundations, automation & clarity.",
  "insights.desc":
    "Preview articles written for business owners and operators—honestly labelled as editorial previews without fabricated research statistics.",
  "insights.backToInsights": "Back to All Insights",
  "insights.keyTakeaways": "Key Takeaways",
  "insights.disclaimer":
    "Editorial preview published by STARKVEN Technologies for transparent client education.",
  "contact.eyebrow": "Contact & Portal Onboarding",
  "contact.title": "Start a conversation or configure your project.",
  "contact.desc":
    "Reach STARKVEN directly at starkventech@gmail.com or sign in to submit a full structured quotation in the Client Portal.",
  "faq.eyebrow": "FAQ",
  "faq.title": "Everything you need to know before starting.",
  "faq.desc":
    "Transparent answers on pricing, third-party advertising budgets, domains, hosting, revisions, and automation execution limits.",
  "legal.eyebrow": "Legal",
  "legal.privacyTitle": "Privacy Policy",
  "legal.privacyDesc":
    "How STARKVEN Technologies handles enquiry information and client portal data.",
  "legal.privacyP1":
    "STARKVEN Technologies collects only the information you voluntarily provide when contacting us about a project or creating a client portal account.",
  "legal.privacyP2":
    "We do not sell client information, scrape private social accounts, or request third-party social passwords. For privacy enquiries, contact",
  "legal.termsTitle": "Terms & Conditions",
  "legal.termsDesc":
    "General terms governing STARKVEN Technologies proposals, packages, and third-party services.",
  "legal.termsP1":
    "Package prices displayed on this website represent starting agency fees. Final deliverables, timelines, and milestones are confirmed in writing prior to project initiation.",
  "legal.termsP2":
    "Third-party expenses—including domain registration, paid hosting, Meta advertising spend, AI API usage, and WhatsApp Business API fees—remain separate from agency service charges and are paid directly or billed at actuals upon customer approval.",
  "legal.lastUpdatedLabel": "Last updated",
  "legal.needsReviewTag": "Needs Legal Review",
  "auth.loginBadge": "Client Portal Access",
  "auth.loginTitle": "Sign In to STARKVEN Portal",
  "auth.loginDesc":
    "Access your configured project scope, live pricing estimates, quotation PDFs, and project status.",
  "auth.loginB1": "Password-protected portal access after initial email verification",
  "auth.loginB2": "Pre-filled business contact details for faster requests",
  "auth.loginB3": "Role-scoped security backed by Supabase Row Level Security",
  "auth.alreadySignedIn": "You are already signed in. Redirecting to your STARKVEN Dashboard...",
  "auth.emailLabel": "Email Address",
  "auth.emailPlaceholder": "you@company.com",
  "auth.passwordLabel": "Password",
  "auth.passwordPlaceholder": "Enter your password",
  "auth.forgotPassword": "Forgot Password?",
  "auth.signingIn": "Signing In...",
  "auth.signInPortal": "Sign In to Portal",
  "auth.noAccount": "Don't have a client account yet?",
  "auth.verifyWithOtpLink": "Verify email with 8-digit OTP ->",
  "auth.signupBadge": "Client Onboarding",
  "auth.signupTitle": "Create Your STARKVEN Account",
  "auth.signupDesc":
    "Register your business account and verify your email via 8-digit OTP before submitting project quotations.",
  "auth.signupB1": "Strong 12+ character password enforcement",
  "auth.signupB2": "Mandatory 8-digit email OTP verification",
  "auth.signupB3": "Direct access to package & custom add-on configurator",
  "auth.fullNameLabel": "Full Name",
  "auth.businessNameLabel": "Business Name (Optional)",
  "auth.confirmPasswordLabel": "Confirm Password",
  "auth.acceptTermsPrefix": "I agree to the",
  "auth.creatingAccount": "Creating Account...",
  "auth.createAccountSubmit": "Create Account",
  "auth.alreadyHaveAccount": "Already have an account?",
  "auth.verifyBadge": "Email Verification",
  "auth.verifyTitle": "Verify Your Email Address",
  "auth.verifyDesc":
    "Enter the 8-digit verification OTP sent to your email address to activate portal access.",
  "auth.verifyCodeSent": "Verification code sent to",
  "auth.verifyOtpSubmit": "Verify Email",
  "auth.resendOtp": "Resend OTP",
  "auth.resendIn": "Resend in",
  "auth.forgotBadge": "OTP Password Recovery",
  "auth.forgotTitle": "Reset Password via Email OTP",
  "auth.forgotDesc":
    "Enter your registered email address to receive an 8-digit verification code and securely reset your password.",
  "auth.forgotB1": "Uses official Supabase recovery OTP verification (type: 'recovery')",
  "auth.forgotB2": "Navigates to /reset-password only after 8-digit OTP session verification",
  "auth.forgotB3": "60-second resend cooldown & generic confirmation to protect privacy",
  "auth.registeredEmailLabel": "Registered Email Address",
  "auth.sendOtp": "Send OTP",
  "auth.sendingOtp": "Sending OTP...",
  "auth.recoveryOtpLabel": "8-Digit Recovery Code",
  "auth.submitOtp": "Submit OTP",
  "auth.verifyingOtp": "Verifying OTP...",
  "auth.otpSentTitle": "Verification Code Sent",
  "auth.otpSentBody": "If an account exists for that email, a new 8-digit recovery OTP has been sent.",
  "auth.resendOtpCountdown": "Resend OTP in {seconds}s",
  "auth.useDifferentEmail": "Use a different email",
  "auth.rememberedPassword": "Remembered your password?",
  "auth.backToLogin": "Back to Login",
  "auth.backToWebsite": "Back to STARKVEN Website",
  "auth.resetBadge": "Password Update",
  "auth.resetTitle": "Set a New Password",
  "auth.resetDesc":
    "Choose a strong 12+ character password for your STARKVEN Client Portal account.",
  "auth.resetB1": "Minimum 12 characters required",
  "auth.resetB2": "Updates your active authenticated recovery session",
  "auth.resetB3": "Never share your credentials with third parties",
  "auth.verifyingRecoverySession": "Verifying recovery session...",
  "auth.recoveryMissingTitle": "Active recovery session not found or expired.",
  "auth.recoveryMissingBody":
    "Request and verify an 8-digit recovery OTP first before setting a new password.",
  "auth.goToRecovery": "Go to Password Recovery",
  "auth.resettingFor": "Resetting password for",
  "auth.newPasswordLabel": "New Password (12+ chars, A-Z, a-z, 0-9, symbol)",
  "auth.confirmNewPasswordLabel": "Confirm New Password",
  "auth.saveNewPassword": "Save New Password",
  "auth.updatingPassword": "Updating Password...",
  "auth.passwordUpdatedTitle": "Password Updated Successfully",
  "auth.passwordUpdatedBody": "Your password has been updated. Sign in with your new password.",
  "auth.continueToLogin": "Continue to Login",
  "auth.pwMin12": "Minimum 12 characters",
  "auth.pwUpper": "Uppercase letter (A-Z)",
  "auth.pwLower": "Lowercase letter (a-z)",
  "auth.pwNumber": "Number (0-9)",
  "auth.pwSpecial": "Special character (!@#$...)",
  "portal.overview": "Overview",
  "portal.requestProject": "Request Project",
  "portal.projects": "Projects",
  "portal.myRequests": "My Requests",
  "portal.payments": "Payments",
  "portal.invoices": "Invoices & Receipts",
  "portal.profile": "Profile",
  "portal.settings": "Settings",
  "portal.workspaceEyebrow": "STARKVEN Customer Workspace",
  "portal.clientPortalNavAria": "Customer portal navigation",
  "portal.welcome": "Welcome back",
  "portal.dashboardTitle": "Client Portal Dashboard",
  "portal.dashboardDesc":
    "Manage your project requests, payment status, receipts, and regional display settings.",
  "portal.totalRequests": "Total Requests",
  "portal.paidProjects": "Paid / Active Projects",
  "portal.unpaidRequests": "Pending / Unpaid",
  "portal.totalPaid": "Total Confirmed Paid",
  "portal.recentProjects": "Recent Project Requests",
  "portal.noRequestsYet": "You have not submitted any project requests yet.",
  "portal.startProjectRequest": "Start a New Project Request",
  "portal.statusPaid": "PAID",
  "portal.statusCancelled": "CANCELLED",
  "portal.statusInstructionsSent": "PAYMENT INSTRUCTIONS SENT",
  "portal.statusUnpaid": "UNPAID",
  "portal.invoicesTitle": "Invoices & Paid Receipts",
  "portal.invoicesDesc":
    "Download verified PDF receipts bearing your 6-character STARKVEN Billing ID.",
  "portal.noInvoices": "No paid invoices issued yet.",
  "portal.downloadReceipt": "Download Receipt PDF",
  "portal.paymentsTitle": "Payments & Billing History",
  "portal.paymentsDesc": "Verified manual payments recorded against your quotations.",
  "portal.noPayments": "No confirmed payments recorded yet.",
  "portal.projectsTitle": "My Active & Requested Projects",
  "portal.projectsDesc": "Track every submitted project scope, quotation, and payment status.",
  "portal.noProjects": "No projects found yet.",
  "portal.requestsTitle": "My Quotation Requests",
  "portal.requestsDesc": "Review submitted packages, estimates, and official quotation PDFs.",
  "portal.settingsTitle": "Account & Security Settings",
  "portal.settingsDesc": "Manage password recovery and active portal sessions.",
  "portal.passwordRecoveryCardTitle": "Password & Recovery",
  "portal.passwordRecoveryCardDesc":
    "Recover or change your portal password using our 8-digit email OTP verification flow.",
  "portal.openPasswordRecovery": "Open Password Recovery (OTP)",
  "portal.sessionControlTitle": "Session Control",
  "portal.sessionControlDesc":
    "Sign out of your active STARKVEN Client Portal session on this device.",
  "portal.signOutNow": "Sign Out Now",
  "profile.accountEyebrow": "Account Details",
  "profile.title": "Customer Profile",
  "profile.subtitle":
    "Keep your business details updated to pre-fill future project requests.",
  "profile.saveAccount": "Save Profile Changes",
  "profile.savingAccount": "Saving...",
  "profile.accountSaved": "Profile details saved successfully.",
  "profile.regionalEyebrow": "Internationalisation",
  "profile.regionalTitle": "Regional & Display Preferences",
  "profile.regionalSubtitle":
    "Choose your country, website language, preferred quotation currency, and timezone. Canonical pricing remains stored in INR.",
  "profile.countryLabel": "Country / Region",
  "profile.languageLabel": "Website Language",
  "profile.currencyLabel": "Preferred Currency",
  "profile.timezoneLabel": "Timezone",
  "profile.saveRegional": "Save Regional Preferences",
  "profile.savingRegional": "Saving...",
  "profile.regionalSaved": "Regional preferences saved successfully.",
  "admin.consoleLabel": "STARKVEN Admin",
  "admin.consoleSubtitle": "Operations Console",
  "admin.navOverview": "Overview",
  "admin.navProjects": "Projects",
  "admin.navQuotations": "Quotations",
  "admin.navClients": "Clients",
  "admin.navPayments": "Payments",
  "admin.navInvoices": "Invoices",
  "admin.navEmailLogs": "Email Logs",
  "admin.navSettings": "Settings",
  "admin.customerPortalLink": "Customer Portal",
  "admin.searchPlaceholder": "Search quotation ref, client...",
  "admin.overviewEyebrow": "Dashboard Overview",
  "admin.overviewTitle": "STARKVEN Billing & Project Operations",
  "admin.manageAllProjects": "Manage All Projects",
  "admin.kpiTotalQuotes": "Total Quotation Requests",
  "admin.kpiActiveProjects": "Active Projects (Paid)",
  "admin.kpiPaidProjects": "Paid Projects",
  "admin.kpiUnpaidProjects": "Unpaid Projects",
  "admin.kpiCancelledProjects": "Cancelled Projects",
  "admin.kpiConfirmedPayments": "Total Confirmed Payments",
  "admin.kpiOutstandingUnpaid": "Outstanding Unpaid Amount",
  "admin.recentProjectsHeading": "Recent Client Projects & Quotations",
  "admin.viewAll": "View All",
  "admin.recentPaymentsHeading": "Recent Confirmed Payments",
  "admin.projectsEyebrow": "Client Project Management",
  "admin.allClientProjects": "All Client Projects",
  "admin.searchRefEmailPlaceholder": "Name, email, or ref...",
  "admin.allPaymentStatuses": "All Payment Statuses",
  "admin.allPackages": "All Packages",
  "admin.newestFirst": "Newest First",
  "admin.oldestFirst": "Oldest First",
  "admin.noProjectsMatch": "No client projects match the selected filters.",
  "admin.quotationsHeading": "Quotations Management",
  "admin.clientsEyebrow": "Registered Directory",
  "admin.clientsHeading": "Clients",
  "admin.clientsSearchPlaceholder": "Name, email, or business...",
  "admin.allRoles": "All Roles",
  "admin.roleCustomers": "Customers",
  "admin.roleAdmins": "Admins",
  "admin.allActivity": "All Activity",
  "admin.activityWithQuotes": "With Quotations",
  "admin.activityPaid": "Has Paid Projects",
  "admin.activityUnpaid": "Has Unpaid Projects",
  "admin.noClientsMatch": "No registered customer profiles match the selected filters.",
  "admin.paymentsHeading": "Verified Payment Records",
  "admin.paymentsSubtitle": "Manual payments verified by STARKVEN managers.",
  "admin.filteredRevenue": "Filtered Confirmed Revenue",
  "admin.paymentsSearchPlaceholder": "Customer, ref, billing ID...",
  "admin.allMethods": "All Methods",
  "admin.noPaymentsMatch": "No confirmed payments match the selected filters.",
  "admin.invoicesHeading": "Issued Paid Receipts & Invoices",
  "admin.invoicesSubtitle": "Every paid receipt carries a unique 6-character Billing ID.",
  "admin.invoicesSearchPlaceholder": "Billing ID, quote ref, or customer...",
  "admin.noInvoicesMatch": "No paid invoices match the selected filters.",
  "admin.receiptPdf": "Receipt PDF",
  "admin.quotationLink": "Quotation",
  "admin.emailLogsHeading": "Transactional Email Delivery Logs",
  "admin.emailLogsSubtitle":
    "Persistent audit trail of sent, failed, and unconfigured Resend deliveries.",
  "admin.emailLogsSearchPlaceholder": "Recipient, email type, or error...",
  "admin.allStatuses": "All Statuses",
  "admin.noEmailLogsMatch": "No email logs match the selected filters.",
  "admin.retryAction": "Retry",
  "admin.retryingAction": "Retrying...",
  "admin.deliveredLabel": "Delivered",
  "admin.maxRetriesLabel": "Max retries (5)",
  "admin.notEligibleLabel": "Not eligible",
  "admin.emailResent": "Email resent",
  "admin.settingsEyebrow": "System & Security Configuration",
  "admin.settingsHeading": "Admin Settings & Security Status",
  "admin.envReadiness": "Environment Readiness",
  "admin.roleProtection": "Role & Privilege Protection",
  "admin.roleProtectionIntro":
    "Public signups always receive the customer role, and browser/client sessions cannot elevate their own role.",
  "admin.thQuotationRef": "Quotation Ref",
  "admin.thCustomerBusiness": "Customer / Business",
  "admin.thPackage": "Package",
  "admin.thSubmitted": "Submitted",
  "admin.thFirstMonth": "First Month",
  "admin.thRecurring": "Recurring",
  "admin.thPaymentStatus": "Payment Status",
  "admin.thProjectStatus": "Project Status",
  "admin.thActions": "Actions",
  "admin.thClient": "Client",
  "admin.thBusiness": "Business",
  "admin.thRegistered": "Registered",
  "admin.thQuotations": "Quotations",
  "admin.thActiveProjects": "Active Projects",
  "admin.thPaidTotal": "Paid Total",
  "admin.thUnpaidTotal": "Unpaid Total",
  "admin.thPaymentDate": "Payment Date",
  "admin.thCustomer": "Customer",
  "admin.thAmountReceived": "Amount Received",
  "admin.thMethod": "Method",
  "admin.thReference": "Reference",
  "admin.thTime": "Time",
  "admin.thType": "Type",
  "admin.thRecipient": "Recipient",
  "admin.thStatus": "Status",
  "admin.thDetailsError": "Details / Error",
  "admin.thQuotation": "Quotation",
  "profile.searchCountryPlaceholder": "Search country by name or ISO code (e.g. India, IN, US, AE)...",
  "profile.searchCountryAria": "Search country",
  "profile.suggestedFor": "Suggested for",
  "profile.applySuggested": "Apply suggested defaults",
  "profile.searchLanguagePlaceholder": "Search language or code (e.g. French, fr, en)...",
  "profile.searchLanguageAria": "Search language",
  "profile.englishFallbackPending": "English fallback (translation pending)",
  "profile.filterTimezonesPlaceholder": "Filter timezones (e.g. Asia/Kolkata, Europe/Paris, America/New_York)...",
  "profile.filterTimezonesAria": "Filter timezones",
  "profile.regionalSaveError": "Unable to save regional preferences.",
  "profile.regionalNetworkError": "Network error while saving regional preferences.",
  "admin.backToQuotations": "Back to All Quotations",
  "admin.downloadQuotationPdf": "Download Quotation PDF",
  "admin.downloadPaidReceipt": "Download Paid Receipt",
  "admin.customerFallback": "Customer",
  "admin.customScope": "Custom Scope",
  "admin.submittedLabel": "Submitted",
  "admin.customerInfoHeading": "Customer Info",
  "admin.businessLabel": "Business",
  "admin.phoneLabel": "WhatsApp/Phone",
  "admin.websiteLabel": "Website",
  "admin.notesLabel": "Notes",
  "admin.pricingBreakdownHeading": "Pricing Breakdown",
  "admin.packageSetup": "Package Setup",
  "admin.oneTimeAddons": "One-Time Add-Ons",
  "admin.packageMonthly": "Package Monthly",
  "admin.monthlyAddons": "Monthly Add-Ons",
  "admin.firstPaymentLabel": "First Payment",
  "admin.recurringMonthlyLabel": "Recurring Monthly",
  "admin.adBudgetSeparate": "Meta Ad Budget (Separate)",
  "admin.addonCol": "Add-On",
  "admin.billingCol": "Billing",
  "admin.qtyCol": "Qty",
  "admin.unitPriceCol": "Unit Price",
  "admin.subtotalCol": "Subtotal",
  "admin.auditHistoryHeading": "Audit History",
  "admin.backToClients": "Back to Clients",
  "admin.customerProfileEyebrow": "Customer Profile",
  "admin.registeredLabel": "Registered",
  "admin.projectQuotationHistory": "Project & Quotation History",
  "admin.noClientQuotations": "No quotations submitted by this client yet.",
  "admin.openLink": "Open",
  "admin.sendInstructionsTitle": "1. Send Payment Instructions",
  "admin.paymentMethodPlaceholder": "Payment Method",
  "admin.amountPayablePlaceholder": "Amount Payable (INR)",
  "admin.deadlinePlaceholder": "Optional payment deadline (e.g. 10 Dec 2026)",
  "admin.instructionsPlaceholder": "Enter verified UPI ID, bank transfer details, or payment instructions...",
  "admin.saveAndEmailInstructions": "Save & Email Payment Instructions",
  "admin.verifyConfirmPaymentTitle": "2. Verify & Confirm Manual Payment",
  "admin.verifiedAmountPlaceholder": "Verified Amount (INR)",
  "admin.transactionRefPlaceholder": "Transaction / UTR Reference",
  "admin.internalNotesPlaceholder": "Internal verification notes (optional)",
  "admin.confirmManualVerificationCheck": "I confirm funds have been manually verified. Generate unique 6-character Billing ID and Paid Receipt.",
  "admin.confirmPaymentBtn": "Confirm Payment",
  "admin.cancelRejectTitle": "Cancel / Reject Quotation",
  "admin.cancelReasonPlaceholder": "Required cancellation reason...",
  "admin.cancelQuotationBtn": "Cancel Quotation",
  "admin.confirmPaymentModalTitle": "Confirm Verified Payment?",
  "admin.confirmPaymentModalBody": "You are about to mark this quotation as PAID, generate a unique 6-character Billing ID, and issue a paid receipt for",
  "admin.goBack": "Go Back",
  "admin.confirmMarkPaid": "Yes, Mark as PAID",
  "admin.cancelModalTitle": "Cancel Quotation Request?",
  "admin.cancelModalBody": "This will mark the quotation as CANCELLED with reason:",
  "admin.keepActive": "Keep Active",
  "admin.confirmCancellation": "Confirm Cancellation",
  "admin.emailDeliveryLogsCount": "Email Delivery Logs",
  "admin.noEmailEventsForQuote": "No email events logged for this quotation yet.",
  "admin.retryCountLabel": "Retry",
  "admin.errCheckVerificationBox": "Please check the manual verification confirmation box before proceeding.",
  "admin.errEnterCancelReason": "Please enter a cancellation reason (at least 3 characters).",
  "admin.errSendInstructions": "Failed to send payment instructions.",
  "admin.errConfirmPayment": "Failed to confirm payment.",
  "admin.errCancelQuotation": "Unable to cancel quotation.",
  "admin.errRetryEmail": "Retry failed.",
  "admin.msgInstructionsSaved": "Payment instructions saved and email accepted by Resend.",
  "admin.msgInstructionsPendingResend": "Payment instructions saved. Email delivery skipped (RESEND_API_KEY not configured).",
  "admin.msgInstructionsFailed": "Instructions saved, but email failed",
  "admin.msgPaymentConfirmed": "Payment confirmed! Billing ID:",
  "admin.msgReceiptEmailSent": "Paid receipt email accepted by Resend.",
  "admin.msgReceiptEmailPendingResend": "Receipt created; email pending RESEND_API_KEY configuration.",
  "admin.msgReceiptEmailFailed": "Receipt created; email failed",
  "admin.msgQuotationCancelled": "Quotation cancelled and logged.",
  "admin.msgEmailAccepted": "Email accepted by Resend for delivery.",
  "admin.msgRetryStatus": "Retry status",
  "portal.backToQuotations": "Back to My Quotations",
  "portal.backToProjects": "Back to My Projects",
  "portal.backToInvoices": "Back to Paid Invoices",
  "portal.viewPaidReceipt": "View Paid Receipt",
  "portal.submittedOn": "Submitted on",
  "portal.projectStatusLabel": "Project Status",
  "portal.clientInfoHeading": "Client Information",
  "portal.billingSummaryHeading": "Billing Summary",
  "portal.paymentInstructionsHeading": "Payment Instructions",
  "portal.manualPaymentFallback": "Manual Payment",
  "portal.amountPayable": "Amount Payable",
  "portal.deadlineLabel": "Deadline",
  "portal.cancellationReasonLabel": "Cancellation Reason",
  "portal.itemizedAddonsHeading": "Itemized Add-Ons",
  "portal.itemizedQuotationHeading": "Itemized Quotation",
  "portal.noExtraAddons": "No extra add-ons selected.",
  "portal.basePackageOnly": "Base package only (no extra add-ons).",
  "portal.serviceCol": "Service",
  "portal.serviceAddonCol": "Service / Add-On",
  "portal.itemCol": "Item",
  "portal.lineTotalCol": "Line Total",
  "portal.amountCol": "Amount",
  "portal.asQuoted": "As quoted",
  "portal.firstPaymentStarkven": "First Payment (STARKVEN)",
  "portal.firstMonthAmount": "First-Month Amount",
  "portal.statusHistoryHeading": "Status History",
  "portal.paymentConfirmedPrefix": "Payment Confirmed",
  "portal.billingIdPrefix": "BILLING ID",
  "portal.paidReceiptTitle": "Paid Payment Receipt",
  "portal.quotationRefPrefix": "Quotation Ref",
  "portal.paymentDateLabel": "Payment Date",
  "portal.billedToHeading": "Billed To",
  "portal.paymentVerificationHeading": "Payment Verification",
  "portal.amountReceivedLabel": "Amount Received",
  "portal.verifiedAmountReceived": "Verified Amount Received",
  "portal.methodLabel": "Method",
  "portal.referenceLabel": "Reference",
  "portal.futureRecurringMonthly": "Future Recurring Monthly",
  "configurator.eyebrow": "5-Step Project Configurator",
  "configurator.title": "Configure Your STARKVEN Project",
  "configurator.reset": "Reset",
  "configurator.step1Tab": "Select Package",
  "configurator.step2Tab": "Add-Ons & Services",
  "configurator.step3Tab": "Ad Budget & Hosting",
  "configurator.step4Tab": "Project Summary",
  "configurator.step5Tab": "Submit Request",
  "configurator.step1Heading": "Step 1 — Select a Base Package",
  "configurator.step1Desc": "All three STARKVEN packages include 12 Instagram posts, 5 unique Reels (republished as 5 YouTube Shorts), and 12 X posts per month. You may also choose Custom Scope Only.",
  "configurator.setupLabel": "Setup",
  "configurator.monthlyLabel": "Monthly",
  "configurator.customScopeTitle": "Custom Scope Only (No Base Package)",
  "configurator.customScopeDesc": "Select custom website, Instagram Reels/Shorts, or ad campaign add-ons for a tailored quotation.",
  "configurator.customQuoteBadge": "Custom quote",
  "configurator.step2Heading": "Step 2 — Add-On Cart & Custom Services",
  "configurator.step2Desc": "Add extra posts, Reel or YouTube Shorts editing, website pages, or ad campaigns. One-time/per-item charges apply to your first payment only; only monthly add-ons recur.",
  "configurator.itemSingular": "item",
  "configurator.itemPlural": "items",
  "configurator.inCart": "in cart",
  "configurator.selectedBadge": "Selected",
  "configurator.customQuotationLabel": "Custom quotation",
  "configurator.subtotalLabel": "Subtotal",
  "configurator.quotedBeforeWork": "Quoted before work begins",
  "configurator.selectToSetQty": "Select to set quantity",
  "configurator.removeBtn": "Remove",
  "configurator.addToCartBtn": "Add to Cart",
  "configurator.step3Heading": "Step 3 — Ad Budget & Third-Party Costs (Separate)",
  "configurator.step3Desc": "Ad spend, domain registration, and hosting fees are paid directly to platforms/providers and are always kept separate from STARKVEN service fees.",
  "configurator.customAdBudgetLabel": "Custom Monthly Ad Budget (INR)",
  "configurator.targetPlatformsLabel": "Target Platforms / Markets (Optional)",
  "configurator.targetPlatformsPlaceholder": "e.g. Instagram Reels + Local Reach (India)",
  "configurator.domainFeeLabel": "Domain Registration Fee (One-Time INR, Optional)",
  "configurator.hostingFeeLabel": "Hosting Fee (Monthly INR, Optional)",
  "configurator.step4Heading": "Step 4 — Review Project Summary",
  "configurator.step4Desc": "Verify your selected package, custom requirements, and separated cost breakdown before submitting.",
  "configurator.selectedScopeLabel": "Selected Scope",
  "configurator.liveRate": "Live rate",
  "configurator.canonicalInr": "Canonical INR",
  "configurator.starkvenFirstPayment": "STARKVEN First Payment",
  "configurator.starkvenRecurringMonthly": "STARKVEN Recurring Monthly",
  "configurator.adBudgetPaidToMeta": "Paid directly to Meta (not STARKVEN revenue)",
  "configurator.thirdPartyExpenses": "Third-Party Expenses (Separate)",
  "configurator.domainOneTime": "Domain",
  "configurator.hostingMonthly": "Hosting",
  "configurator.selectedAddonsCart": "Selected Add-Ons Cart",
  "configurator.noAddonsSelected": "No add-ons selected.",
  "configurator.step5Heading": "Step 5 — Client Details & Submit Quotation Request",
  "configurator.step5Desc": "Provide your name and email address so STARKVEN can send your acknowledgement, payment instructions, and paid receipt.",
  "configurator.fullNameLabel": "Full Name",
  "configurator.fullNamePlaceholder": "Your full name",
  "configurator.emailLabel": "Gmail / Email Address",
  "configurator.businessNameLabel": "Business / Brand Name (Optional)",
  "configurator.businessNamePlaceholder": "Your company name",
  "configurator.phoneLabel": "WhatsApp / Phone Number (Optional)",
  "configurator.websiteLabel": "Current Website URL (Optional)",
  "configurator.notesLabel": "Project Notes & Goals (Optional)",
  "configurator.notesPlaceholder": "Share your launch timeline, integrations, target audience, or custom workflow requirements...",
  "configurator.confirmUnpaidNotice": "I understand this submission creates an unpaid quotation for STARKVEN review, not a payment receipt. Payment instructions will be sent separately to my email address.",
  "configurator.submittingBtn": "Submitting Quotation...",
  "configurator.submitBtn": "Submit Project Request",
  "configurator.saveDraftBtn": "Save as Draft",
  "configurator.backBtn": "Back",
  "configurator.continueBtn": "Continue",
  "configurator.stepCounter": "Step 5 of 5",
  "configurator.liveCart": "Live Cart",
  "configurator.displayCurrencyAria": "Display currency",
  "configurator.includesBanner": "Includes 12 IG posts · 5 Reels/Shorts · 12 X posts/mo",
  "configurator.noCartItems": "No add-ons in cart yet.",
  "configurator.packageSetupOneTime": "Package Setup (One-Time)",
  "configurator.oneTimeAddons": "One-Time / Per-Item Add-Ons",
  "configurator.recurringAddons": "Recurring Monthly Add-Ons",
  "configurator.separateExpensesHeading": "Separate Client Expenses (Not STARKVEN Revenue)",
  "configurator.metaAdBudget": "Meta Ad Budget",
  "configurator.domainRow": "Domain (One-Time)",
  "configurator.hostingRow": "Hosting (Monthly)",
  "configurator.ratesUnavailable": "Live exchange rates unavailable — displaying canonical INR.",
  "configurator.canonicalFooterNote": "Canonical INR pricing. One-time charges are excluded from recurring monthly totals.",
  "configurator.draftSaved": "Draft Saved",
  "configurator.requestSubmitted": "Quotation Request Submitted",
  "configurator.quoteTitle": "STARKVEN Technologies — Quotation",
  "configurator.paymentStatusUnpaid": "Payment Status: UNPAID",
  "configurator.clientDetailsHeading": "Client Details",
  "configurator.selectedPackageHeading": "Selected Package",
  "configurator.taxReviewNote": "Applicable taxes will be handled according to tax requirements. STARKVEN will review your quotation and send manual payment instructions before billing begins.",
  "configurator.viewMyRequests": "View My Requests",
  "configurator.viewQuotationDetails": "View Quotation Details",
  "configurator.configureAnother": "Configure Another Project",
  "configurator.errSelectPackageOrAddon": "Select a base package or at least one custom requirement.",
  "configurator.errEnterFullName": "Please enter your full name before submitting.",
  "configurator.errEnterValidEmail": "Please enter a valid Gmail or email address so we can send payment instructions and receipts.",
  "configurator.errAcceptConfirmation": "Please confirm that this is an unpaid quotation request for review, not a payment receipt.",
  "configurator.errUnableToSave": "Unable to save project request. Please review your details.",
  "configurator.errNetworkSubmit": "Network error while submitting request. Please try again.",
  "configurator.emailSentNotice": "Quotation saved. Acknowledgement email accepted by Resend for",
  "configurator.emailSkippedNotice": "Quotation saved successfully. Email delivery is pending configuration.",
  "configurator.emailFailedNotice": "Quotation saved successfully, but email delivery failed",

  // Contact / Lead Capture & Support
  "contactForm.eyebrow": "Direct Enquiry Form",
  "contactForm.title": "Send a Project or Support Enquiry",
  "contactForm.subtitle": "Messages are stored securely in STARKVEN's database and routed directly to starkventech@gmail.com.",
  "contactForm.fullNameLabel": "Full Name",
  "contactForm.businessNameLabel": "Business / Brand Name",
  "contactForm.emailLabel": "Email Address",
  "contactForm.phoneLabel": "WhatsApp / Phone",
  "contactForm.serviceLabel": "Service Needed",
  "contactForm.packageLabel": "Package Interest",
  "contactForm.budgetLabel": "Estimated Budget",
  "contactForm.websiteLabel": "Website URL (Optional)",
  "contactForm.preferredContactLabel": "Preferred Contact Method",
  "contactForm.messageLabel": "Project Scope or Question",
  "contactForm.submitBtn": "Submit Enquiry",
  "contactForm.submittingBtn": "Sending Enquiry...",
  "contactForm.successTitle": "Enquiry Logged Successfully",
  "contactForm.successBody": "Your enquiry is saved cleanly in STARKVEN's lead system. Thank you for reaching out.",
  "contactForm.sendAnotherBtn": "Send Another Message",

  // Admin & Portal Navigation Additions
  "admin.navLeads": "Leads",
  "admin.navNotifications": "Notifications",
  "admin.exportCsvBtn": "Export CSV",
  "admin.resendReceiptBtn": "Resend Receipt Email",
  "admin.resendingReceiptBtn": "Sending...",
  "admin.resendReceiptSuccess": "Receipt copy sent via Resend to customer email.",
  "admin.resendReceiptSkipped": "RESEND_API_KEY missing; receipt resend skipped.",
  "admin.leadsEyebrow": "Lead Pipeline & Support Enquiries",
  "admin.leadsHeading": "Contact Enquiries & Support Leads",
  "admin.leadsEmpty": "No enquiries logged yet (or awaiting Migration 010).",
  "admin.domainVerificationTitle": "Domain Verification & Email Readiness",
  "admin.runDomainCheckBtn": "Run Live Verification Check",
  "admin.checkingDomainBtn": "Checking...",
  "admin.translationsTitle": "Dynamic Content Localization Overrides",
  "admin.translationsSubtitle": "Manage reviewed non-destructive database translations per locale alongside source copy.",

  // Project Delivery Milestones & Checklist
  "portal.milestones": "Milestones",
  "portal.notifications": "Notifications",
  "portal.support": "Support",
  "milestones.title": "Delivery Projects & Milestones",
  "milestones.subtitle": "Real-time delivery phases, checklist items, completion progress, and milestone history.",
  "milestones.empty": "No dedicated delivery projects created yet. Verified paid quotations automatically open a delivery project after Migration 010 is applied.",
  "milestones.progressLabel": "Completion",
  "milestones.overdueBadge": "Overdue",
  "milestones.addMilestoneBtn": "Add Milestone",
  "milestones.addChecklistPlaceholder": "Add deliverable checklist item...",
  "milestones.internalNotesHeading": "Internal Admin Delivery Notes (Private)",
  "milestones.internalNotesHint": "Strictly hidden from customer accounts at PostgreSQL RLS and API levels.",
  "milestones.createProjectBtn": "Create Delivery Project",
  "milestones.activityHeading": "Project Delivery Activity",

  // Customer Quotation Approval, Expiry & Gateways
  "quoteDecision.title": "Quotation Approval & Action",
  "quoteDecision.approveBtn": "Approve Quotation",
  "quoteDecision.rejectBtn": "Decline Quotation",
  "quoteDecision.notePlaceholder": "Optional note or reason for manager...",
  "quoteDecision.expiredNotice": "This quotation has passed its validity deadline.",
  "gateway.statusHeading": "Online Payment Gateway Status",
  "gateway.unconfiguredNotice": "Online card/UPI checkout gateway keys are not configured yet; follow verified manual payment instructions above.",
  "gateway.payOnlineBtn": "Proceed to Online Checkout",

  // Notifications
  "notifications.heading": "Notifications Center",
  "notifications.markAllRead": "Mark All Read",
  "notifications.empty": "You are completely caught up — no notifications yet.",

  // Support Page
  "portal.supportHeading": "Support & Account Assistance",
  "portal.supportSubtitle": "Send a priority message tied to your verified customer account.",

  // Translation Coverage Banner
  "i18n.partialNotice": "This interface uses reviewed partial localization; sections without verified translations display in English.",
  "i18n.unavailableNotice": "Full verified translations for {lang} are not yet published; English fallback copy is displayed accurately.",
  "i18n.viewInEnglish": "Switch to English",
  "i18n.viewInFrench": "Voir en Français",
  "hero.badgeWebDigital": "Web & Digital Presence",
  "hero.badgeContentReels": "Content & Reels Studio",
  "hero.badgeAiAutomation": "AI & Lead Automation",
  "hero.badgeBi": "Business Intelligence",
  "hero.badgeInstagramGrowth": "Instagram Growth",
  "hero.badgeMonthlyReporting": "Monthly Campaign Reporting",
  "hero.badgeWorkflow": "Workflow Orchestration",
  "hero.badgeRealEstate": "Real Estate Showcase",
  "hero.badgeEducation": "Education Portals",
  "footer.svcWebsites": "Business Websites",
  "footer.svcSocialReels": "Social Media & Reels",
  "footer.svcInstagramAds": "Instagram Advertising",
  "footer.svcCustomQuote": "Custom Quote",
  "growth.processEyebrow": "Practical Process",
  "growth.processHeading": "Six measured steps from discovery to improvement.",
  "system.notFoundTitle": "Page Not Found",
  "system.notFoundBody": "The page you requested could not be found or may have moved.",
  "system.errorTitle": "Something went wrong",
  "system.errorBody": "An unexpected error occurred while loading this page. Try refreshing or return home.",
  "system.tryAgainBtn": "Try Again",
  "system.loadingLabel": "Loading STARKVEN workspace...",
  "auth.verifySuccessTitle": "Email Verified Successfully",
  "auth.verifySuccessBody": "Your account email is verified. Redirecting to your STARKVEN Client Portal...",
  "auth.registeredEmailInput": "Registered Email Address",
  "auth.changeEmailBtn": "Change email",
  "auth.confirmEmailBtn": "Confirm Email",
  "auth.verifyNotConfigured": "Supabase authentication is not configured yet. Add credentials in .env.local to verify OTP codes.",
  "contactForm.privacyConsentPrefix": "I agree to the",
  "contactForm.privacyConsentAnd": "and",
  "contactForm.networkError": "Network error while submitting your enquiry. Please retry.",
  "contactForm.serverError": "Unable to submit enquiry. Please check fields.",
  "payment.reportEyebrow": "CLIENT PAYMENT REPORTING",
  "payment.reportHeading": "Submit Your Payment Confirmation",
  "payment.reportSubtitle": "After paying using the verified instructions above, submit your transaction reference so our billing manager can confirm receipt.",
  "payment.btnIHavePaid": "I Have Made the Payment",
  "payment.btnHideForm": "Hide Payment Form",
  "payment.submittedHistoryHeading": "Your Submitted Payment References",
  "payment.statusAwaitingVerification": "Payment submitted — Awaiting verification",
  "payment.statusVerifiedConfirmed": "Verified & Confirmed",
  "payment.statusPartialVerified": "Partial Credit Verified",
  "payment.statusRejected": "Not Confirmed / Rejected",
  "payment.viewProofBtn": "Proof",
  "payment.securityNotice": "Security notice: Never enter UPI PINs, OTPs, CVVs, or banking passwords. Submitting this form sets status to Awaiting Verification—it never marks an invoice paid automatically.",
  "payment.methodFieldLabel": "Payment Method",
  "payment.amountInrLabel": "Amount Paid (INR)",
  "payment.dueLabel": "Quotation due:",
  "payment.dateFieldLabel": "Payment Date",
  "payment.utrFieldLabel": "UTR / Transaction Reference *",
  "payment.whereToFindUtr": "Where to find UTR?",
  "payment.payerNameLabel": "Payer Account Name (Optional)",
  "payment.proofUploadLabel": "Private Payment Screenshot / PDF (Optional, max 5MB)",
  "payment.proofStorageHint": "Stored in private encrypted storage with 30-day verification retention.",
  "payment.noteTeamLabel": "Note for Billing Team (Optional)",
  "payment.submitClaimBtn": "Submit Payment Reference",
  "payment.submittingClaimBtn": "Submitting securely...",
  "payment.claimSuccessToast": "Payment submitted — Awaiting verification by STARKVEN.",
  "admin.lockedSummaryHeading": "Authoritative Amount Due (Locked)",
  "admin.recurringSeparateHeading": "Recurring Monthly Plan (Separate)",
  "admin.quoteRefCurrencyHeading": "Quotation Reference & Currency",
  "admin.saveDraftBtn": "Save Draft",
  "admin.emailPreviewBtn": "Email Preview",
  "admin.resendConfirmLabel": "Confirm resend: payment instructions were already sent; I intend to send an updated copy.",
  "admin.independentVerifyCheck": "I have independently verified that the funds have been credited to the STARKVEN business account.",
  "admin.verifiedPaidBadge": "Payment Verified & Paid",
  "admin.recordRefundBtn": "Record Refund",
  "admin.ledgerHeading": "Verified Payment & Refund Ledger",
  "admin.submissionsQueueHeading": "Customer Payment Submissions — Independent Verification Required",
};

export const FR: Dictionary = {
  "nav.home": "Accueil",
  "nav.about": "À propos",
  "nav.services": "Services",
  "nav.packages": "Forfaits",
  "nav.work": "Projets",
  "nav.growth": "Croissance",
  "nav.insights": "Ressources",
  "nav.contact": "Contact",
  "nav.faq": "FAQ",
  "nav.login": "Connexion",
  "nav.createAccount": "Créer un compte",
  "nav.dashboard": "Tableau de bord",
  "nav.profile": "Profil",
  "nav.settings": "Paramètres",
  "nav.signOut": "Déconnexion",
  "nav.languageAria": "Langue du site",
  "nav.currencyAria": "Devise préférée",
  "nav.openMenu": "Ouvrir le menu de navigation",
  "nav.closeMenu": "Fermer le menu de navigation",
  "nav.clientFallback": "Client STARKVEN",
  "footer.brandTagline": "Construire vos idées. Concevoir l'avenir.",
  "footer.social": "Réseaux",
  "footer.navigation": "Navigation",
  "footer.services": "Services",
  "footer.contactLegal": "Contact & Mentions",
  "footer.rights": "© 2026 STARKVEN Technologies. Tous droits réservés.",
  "footer.country": "Inde",
  "common.previous": "Précédent",
  "common.next": "Suivant",
  "common.pageOf": "Page {page} sur {total}",
  "common.filter": "Filtrer",
  "common.loading": "Chargement...",
  "common.open": "Ouvrir",
  "common.details": "Détails",
  "common.back": "Retour",
  "common.all": "Tous",
  "common.perMonth": "/mois",
  "common.unavailableInr":
    "La conversion en direct est temporairement indisponible ; affichage en INR.",
  "common.baseInrNote": "Base {amount}/mois INR",
  "common.backToHome": "Retour à l'accueil",
  "common.skipToContent": "Aller au contenu principal",
  "home.heroBio":
    "CONSTRUIRE VOS IDÉES. CONCEVOIR L'AVENIR. SITES WEB, CONTENU, AUTOMATISATION ET SYSTÈMES BI.",
  "home.heroLocation": "HYDERABAD · INDE & INTERNATIONAL",
  "home.startProject": "Démarrer un projet",
  "home.viewPackages": "Voir les forfaits",
  "home.capWebsites": "Sites professionnels",
  "home.capContent": "12 posts IG + 5 Reels/Shorts",
  "home.capXPosts": "12 posts X / mois",
  "home.capAds": "Publicités Instagram",
  "home.aboutTitle": "À PROPOS DE STARKVEN",
  "home.aboutBody":
    "STARKVEN Technologies est une agence émergente de croissance numérique et d'ingénierie basée à Hyderabad. Nous réunissons développement web, production de contenu social, automatisation métier et intelligence de données pour bâtir des systèmes durables sans promesses exagérées.",
  "home.contactUs": "Nous contacter",
  "home.ourStory": "Notre histoire et nos principes",
  "home.servicesHeading": "SERVICES",
  "home.allServices": "Toutes les divisions de services",
  "home.scopeLimits": "Périmètre et limites :",
  "home.explorePrefix": "Découvrir",
  "home.keyDeliverables": "Livrables clés",
  "home.selectedWork": "Projets & Concepts",
  "home.exploreAllWork": "Voir tous les projets",
  "home.archFeatures": "Architecture et fonctionnalités clés",
  "home.viewBreakdown": "Voir l'analyse complète du concept",
  "home.moreCapabilities": "Autres réalisations",
  "home.whyChooseTitle": "Pourquoi les entreprises choisissent STARKVEN",
  "home.whyChooseSubtitle":
    "Une valeur métier concrète, sans avis fictifs ni promesses de classement garanti.",
  "home.faqEyebrow": "FAQ",
  "home.faqTitle":
    "Des réponses claires sur les tarifs, la publicité, les domaines, l'hébergement et l'automatisation.",
  "home.faqSubtitle":
    "Chaque prestation est définie en toute transparence avant le démarrage, y compris la propriété de vos noms de domaine, hébergements et comptes publicitaires Meta.",
  "home.viewAllFaqs": "Voir les 12 questions fréquentes",
  "home.insightsEyebrow": "Ressources & Éditorial",
  "home.insightsHeading": "Notes sur les systèmes web, le contenu, l'automatisation et la donnée.",
  "home.allEditorial": "Tous les aperçus éditoriaux",
  "home.readPreview": "Lire l'aperçu",
  "home.contactEyebrow": "Contacter STARKVEN",
  "home.contactHeading": "Prenons contact",
  "home.contactBody":
    "Prêt à développer votre présence numérique, structurer votre acquisition sociale ou automatiser vos demandes clients ? Écrivez-nous directement ou configurez votre projet depuis l'Espace Client STARKVEN.",
  "home.officialEmail": "E-mail officiel",
  "home.officialEmailNote": "Pour toute demande générale, partenariat ou projet d'entreprise.",
  "home.locationLabel": "Localisation",
  "home.locationNote": "Prestations à distance en Inde et à l'international.",
  "home.comparePackages": "Comparer les forfaits",
  "home.exploreServices": "Découvrir les services",
  "home.onboardingBadge": "Parcours client",
  "home.onboardingTitle": "Comment STARKVEN collabore avec ses clients",
  "home.onboardingNote":
    "La configuration détaillée du forfait, le choix des options sur mesure et l'envoi officiel de votre demande s'effectuent depuis votre Espace Client STARKVEN authentifié.",
  "home.step1Title": "Créez votre compte client",
  "home.step1Desc":
    "Inscrivez-vous avec votre adresse e-mail et vérifiez votre compte pour accéder à votre espace dédié STARKVEN.",
  "home.step2Title": "Configurez votre forfait et vos options",
  "home.step2Desc":
    "Sélectionnez STARKVEN Launch, Growth ou Gold, ajoutez vos options Site Web, Contenu social ou Publicité Instagram et précisez votre budget publicitaire.",
  "home.step3Title": "STARKVEN examine et confirme le devis",
  "home.step3Desc":
    "Notre équipe technique et marketing analyse votre besoin, confirme les éléments sur mesure et lance l'intégration de votre projet.",
  "about.eyebrow": "À propos de STARKVEN",
  "about.title": "Une agence technologique dirigée par son fondateur, fondée sur la clarté et la rigueur.",
  "about.desc":
    "Basée à Hyderabad, Telangana (Inde), et accompagnant des entreprises en Inde et à l'international, STARKVEN réunit ingénierie web, contenu social, automatisation et BI.",
  "about.p1Title": "Une approche dirigée par le fondateur",
  "about.p1Detail":
    "STARKVEN Technologies est une agence émergente pilotée directement par son fondateur à Hyderabad : nous échangeons sans intermédiaire, cadrons avec précision et ne gonflons jamais nos chiffres.",
  "about.p2Title": "Des systèmes connectés plutôt que des tâches isolées",
  "about.p2Detail":
    "Plutôt que de livrer un site déconnecté des réseaux sociaux, nous alignons des sites de 3 à 8 pages avec 12 posts Instagram, 5 Reels/Shorts partagés, 12 posts X et la gestion des campagnes Instagram.",
  "about.p3Title": "Des limites tierces transparentes",
  "about.p3Detail":
    "L'enregistrement du domaine, les offres d'hébergement payantes, le budget publicitaire Meta et les frais d'API externes restent toujours sous votre propriété et séparés des honoraires de l'agence.",
  "about.discussProject": "Discuter de votre projet",
  "services.eyebrow": "Divisions de services",
  "services.title": "Quatre expertises complémentaires réunies dans un même système.",
  "services.desc":
    "Sites web professionnels, production de contenu sur Instagram, YouTube Shorts et X, et gestion structurée de la publicité Instagram.",
  "services.detailNotFound": "Service introuvable",
  "services.backToServices": "Retour à tous les services",
  "services.problem": "Problématique métier",
  "services.solution": "Solution proposée",
  "services.deliverables": "Livrables inclus",
  "services.process": "Processus d'exécution",
  "services.requiredToStart": "Prérequis pour démarrer",
  "services.pricingApproach": "Approche tarifaire",
  "services.scopeLimitations": "Périmètre et limitations",
  "services.faqsHeading": "Questions fréquentes sur ce service",
  "services.requestThisService": "Configurer un projet avec ce service",
  "packages.eyebrow": "Forfaits & Tarifs",
  "packages.heading": "Trois forfaits. 12 posts IG, 5 Reels/Shorts et 12 posts X par mois.",
  "packages.subheading":
    "Les frais initiaux de mise en place et les abonnements mensuels sont clairement séparés. Les budgets publicitaires, domaines et hébergements payants restent distincts.",
  "packages.bannerTitle": "Livrables mensuels réseaux sociaux inclus (les 3 forfaits)",
  "packages.bannerBadge": "12 posts IG · 5 Reels/Shorts · 12 posts X",
  "packages.monthlyFeeLabel": "Abonnement mensuel de service",
  "packages.selectPackage": "Choisir ce forfait",
  "packages.requestCustomQuote": "Demander un devis sur mesure",
  "packages.oneTimeSetup": "Frais de mise en place",
  "packages.recommended": "Recommandé",
  "packages.suitableFor": "Idéal pour :",
  "packages.notIncluded": "Non inclus (séparé)",
  "packages.indicativeNote":
    "Prix converti indicatif. Le devis final est soumis à confirmation par STARKVEN.",
  "packages.workspaceEyebrow": "Espace Client",
  "packages.workspaceHeading": "Besoin d'un périmètre sur mesure ou d'un devis personnalisé ?",
  "packages.workspaceAuthBody":
    "Votre Espace Client STARKVEN est actif. Configurez vos options Site Web, Contenu Social, Reels/Shorts ou Publicité Instagram et prévisualisez votre devis.",
  "packages.workspaceGuestBody":
    "Connectez-vous ou créez un compte client STARKVEN gratuit pour configurer vos options Site Web, Contenu Social, Reels/Shorts ou Publicité Instagram et prévisualiser votre devis.",
  "packages.openConfigurator": "Ouvrir le configurateur de projet",
  "packages.createAccountCustomise": "Créer un compte pour personnaliser votre projet",
  "packages.clientLogin": "Connexion client",
  "packages.addonsTitle": "Options complémentaires et périmètre sur mesure",
  "packages.addonsDesc":
    "Ajoutez des publications mensuelles, pages web supplémentaires ou campagnes Instagram lors de votre configuration dans l'Espace Client.",
  "packages.disclosuresTitle": "Mentions importantes sur les tarifs et le périmètre",
  "work.eyebrow": "Réalisations & Concepts",
  "work.title": "Démonstrations conceptuelles et systèmes internes.",
  "work.desc":
    "Des démonstrations d'architecture transparentes illustrant comment STARKVEN conçoit les sites métier, portails d'admission, menus digitaux et workflows d'acquisition.",
  "work.backToWork": "Retour aux projets",
  "work.targetBusiness": "Entreprises ciblées",
  "work.challenge": "Problème et contexte",
  "work.strategy": "Stratégie",
  "work.implementation": "Implémentation",
  "work.keyFeatures": "Fonctionnalités clés",
  "work.techStack": "Approche technique",
  "work.requestSimilar": "Configurer un projet similaire",
  "work.statusConceptDemo": "Démonstration conceptuelle",
  "work.statusInternalProject": "Projet interne",
  "growth.eyebrow": "Résultats métier",
  "growth.title": "Conçu pour des progrès opérationnels mesurables.",
  "growth.desc":
    "Présence numérique renforcée, contenu social régulier, meilleure gestion des demandes et suivi structuré sans promesses irréalistes.",
  "growth.industriesEyebrow": "Secteurs accompagnés",
  "growth.industriesHeading": "Des solutions ciblées pour les entreprises locales et en croissance.",
  "growth.problemLabel": "Défi",
  "growth.solutionLabel": "Solution STARKVEN",
  "insights.eyebrow": "Publication éditoriale",
  "insights.title": "Analyses sur les fondations digitales, l'automatisation et la clarté.",
  "insights.desc":
    "Articles pratiques destinés aux dirigeants et équipes opérationnelles—présentés honnêtement comme guides éditoriaux sans statistiques inventées.",
  "insights.backToInsights": "Retour aux ressources",
  "insights.keyTakeaways": "Points clés à retenir",
  "insights.disclaimer":
    "Guide éditorial publié par STARKVEN Technologies pour une information client transparente.",
  "contact.eyebrow": "Contact & Intégration Client",
  "contact.title": "Échangez avec nous ou configurez votre projet.",
  "contact.desc":
    "Contactez directement STARKVEN à starkventech@gmail.com ou connectez-vous pour soumettre une demande de devis structurée dans l'Espace Client.",
  "faq.eyebrow": "FAQ",
  "faq.title": "Tout ce qu'il faut savoir avant de commencer.",
  "faq.desc":
    "Réponses transparentes sur les tarifs, les budgets publicitaires tiers, les noms de domaine, l'hébergement, les révisions et les limites d'exécution.",
  "legal.eyebrow": "Mentions légales",
  "legal.privacyTitle": "Politique de confidentialité",
  "legal.privacyDesc":
    "Comment STARKVEN Technologies traite vos demandes de contact et données de l'Espace Client.",
  "legal.privacyP1":
    "STARKVEN Technologies collecte uniquement les informations que vous fournissez volontairement lorsque vous nous contactez pour un projet ou créez un compte client.",
  "legal.privacyP2":
    "Nous ne vendons jamais vos données, ne collectons pas automatiquement de comptes sociaux privés et ne demandons jamais vos mots de passe sociaux tiers. Pour toute question relative à la confidentialité, écrivez à",
  "legal.termsTitle": "Conditions générales",
  "legal.termsDesc":
    "Conditions générales applicables aux propositions, forfaits et services tiers chez STARKVEN Technologies.",
  "legal.termsP1":
    "Les tarifs des forfaits affichés sur ce site correspondent aux honoraires de base de l'agence. Les livrables finaux, délais et jalons sont confirmés par écrit avant le lancement du projet.",
  "legal.termsP2":
    "Les frais tiers — incluant l'enregistrement de domaine, l'hébergement payant, le budget publicitaire Meta, l'usage d'API d'IA et les frais WhatsApp Business API — restent distincts des honoraires de l'agence et sont réglés directement ou refacturés au réel avec votre accord.",
  "legal.lastUpdatedLabel": "Dernière mise à jour",
  "legal.needsReviewTag": "Validation juridique requise",
  "auth.loginBadge": "Accès Espace Client",
  "auth.loginTitle": "Connexion à l'Espace STARKVEN",
  "auth.loginDesc":
    "Accédez à vos projets configurés, estimations tarifaires, devis PDF et suivis d'avancement.",
  "auth.loginB1": "Accès sécurisé par mot de passe après vérification de l'e-mail",
  "auth.loginB2": "Coordonnées professionnelles pré-remplies pour vos demandes",
  "auth.loginB3": "Sécurité par rôle protégée par Row Level Security Supabase",
  "auth.alreadySignedIn":
    "Vous êtes déjà connecté. Redirection vers votre tableau de bord STARKVEN...",
  "auth.emailLabel": "Adresse e-mail",
  "auth.emailPlaceholder": "vous@entreprise.com",
  "auth.passwordLabel": "Mot de passe",
  "auth.passwordPlaceholder": "Saisissez votre mot de passe",
  "auth.forgotPassword": "Mot de passe oublié ?",
  "auth.signingIn": "Connexion en cours...",
  "auth.signInPortal": "Se connecter à l'espace",
  "auth.noAccount": "Vous n'avez pas encore de compte client ?",
  "auth.verifyWithOtpLink": "Vérifier l'e-mail avec le code OTP à 8 chiffres ->",
  "auth.signupBadge": "Création de compte client",
  "auth.signupTitle": "Créer votre compte STARKVEN",
  "auth.signupDesc":
    "Enregistrez votre entreprise et vérifiez votre adresse e-mail via le code OTP à 8 chiffres avant d'envoyer un devis.",
  "auth.signupB1": "Exigence d'un mot de passe robuste de 12+ caractères",
  "auth.signupB2": "Vérification obligatoire par code OTP e-mail à 8 chiffres",
  "auth.signupB3": "Accès direct au configurateur de forfaits et d'options",
  "auth.fullNameLabel": "Nom complet",
  "auth.businessNameLabel": "Nom de l'entreprise (optionnel)",
  "auth.confirmPasswordLabel": "Confirmer le mot de passe",
  "auth.acceptTermsPrefix": "J'accepte la",
  "auth.creatingAccount": "Création du compte...",
  "auth.createAccountSubmit": "Créer le compte",
  "auth.alreadyHaveAccount": "Vous avez déjà un compte ?",
  "auth.verifyBadge": "Vérification de l'e-mail",
  "auth.verifyTitle": "Vérifiez votre adresse e-mail",
  "auth.verifyDesc":
    "Saisissez le code de vérification OTP à 8 chiffres envoyé à votre adresse e-mail pour activer votre accès.",
  "auth.verifyCodeSent": "Code de vérification envoyé à",
  "auth.verifyOtpSubmit": "Vérifier l'e-mail",
  "auth.resendOtp": "Renvoyer le code OTP",
  "auth.resendIn": "Renvoyer dans",
  "auth.forgotBadge": "Récupération par code OTP",
  "auth.forgotTitle": "Réinitialiser le mot de passe par code OTP",
  "auth.forgotDesc":
    "Saisissez votre adresse e-mail enregistrée pour recevoir un code de vérification à 8 chiffres et réinitialiser votre mot de passe en toute sécurité.",
  "auth.forgotB1": "Utilise la vérification officielle Supabase OTP (type : 'recovery')",
  "auth.forgotB2": "Redirection vers /reset-password uniquement après validation du code à 8 chiffres",
  "auth.forgotB3": "Délai de renvoi de 60 secondes et confirmation générique de confidentialité",
  "auth.registeredEmailLabel": "Adresse e-mail enregistrée",
  "auth.sendOtp": "Envoyer le code OTP",
  "auth.sendingOtp": "Envoi du code OTP...",
  "auth.recoveryOtpLabel": "Code de récupération à 8 chiffres",
  "auth.submitOtp": "Valider le code OTP",
  "auth.verifyingOtp": "Vérification du code OTP...",
  "auth.otpSentTitle": "Code de vérification envoyé",
  "auth.otpSentBody":
    "Si un compte existe pour cette adresse e-mail, un code de récupération OTP à 8 chiffres a été envoyé.",
  "auth.resendOtpCountdown": "Renvoyer le code dans {seconds}s",
  "auth.useDifferentEmail": "Utiliser une autre adresse e-mail",
  "auth.rememberedPassword": "Vous avez retrouvé votre mot de passe ?",
  "auth.backToLogin": "Retour à la connexion",
  "auth.backToWebsite": "Retour au site STARKVEN",
  "auth.resetBadge": "Mise à jour du mot de passe",
  "auth.resetTitle": "Définir un nouveau mot de passe",
  "auth.resetDesc":
    "Choisissez un mot de passe robuste d'au moins 12 caractères pour votre compte STARKVEN.",
  "auth.resetB1": "Minimum 12 caractères requis",
  "auth.resetB2": "Met à jour votre session de récupération authentifiée active",
  "auth.resetB3": "Ne partagez jamais vos identifiants avec des tiers",
  "auth.verifyingRecoverySession": "Vérification de la session de récupération...",
  "auth.recoveryMissingTitle": "Session de récupération introuvable ou expirée.",
  "auth.recoveryMissingBody":
    "Demandez et validez d'abord un code de récupération OTP à 8 chiffres avant de définir un nouveau mot de passe.",
  "auth.goToRecovery": "Aller à la récupération du mot de passe",
  "auth.resettingFor": "Réinitialisation du mot de passe pour",
  "auth.newPasswordLabel": "Nouveau mot de passe (12+ car., A-Z, a-z, 0-9, symbole)",
  "auth.confirmNewPasswordLabel": "Confirmer le nouveau mot de passe",
  "auth.saveNewPassword": "Enregistrer le nouveau mot de passe",
  "auth.updatingPassword": "Mise à jour du mot de passe...",
  "auth.passwordUpdatedTitle": "Mot de passe mis à jour avec succès",
  "auth.passwordUpdatedBody":
    "Votre mot de passe a été modifié. Connectez-vous avec votre nouveau mot de passe.",
  "auth.continueToLogin": "Continuer vers la connexion",
  "auth.pwMin12": "Minimum 12 caractères",
  "auth.pwUpper": "Lettre majuscule (A-Z)",
  "auth.pwLower": "Lettre minuscule (a-z)",
  "auth.pwNumber": "Chiffre (0-9)",
  "auth.pwSpecial": "Caractère spécial (!@#$...)",
  "portal.overview": "Aperçu",
  "portal.requestProject": "Demander un projet",
  "portal.projects": "Projets",
  "portal.myRequests": "Mes demandes",
  "portal.payments": "Paiements",
  "portal.invoices": "Factures & Reçus",
  "portal.profile": "Profil",
  "portal.settings": "Paramètres",
  "portal.workspaceEyebrow": "Espace Client STARKVEN",
  "portal.clientPortalNavAria": "Navigation de l'espace client",
  "portal.welcome": "Bienvenue",
  "portal.dashboardTitle": "Tableau de bord client",
  "portal.dashboardDesc":
    "Gérez vos demandes de projet, l'état des paiements, vos reçus et vos préférences régionales.",
  "portal.totalRequests": "Total des demandes",
  "portal.paidProjects": "Projets payés / actifs",
  "portal.unpaidRequests": "En attente / Impayés",
  "portal.totalPaid": "Total payé confirmé",
  "portal.recentProjects": "Demandes de projet récentes",
  "portal.noRequestsYet": "Vous n'avez encore soumis aucune demande de projet.",
  "portal.startProjectRequest": "Démarrer une nouvelle demande de projet",
  "portal.statusPaid": "PAYÉ",
  "portal.statusCancelled": "ANNULÉ",
  "portal.statusInstructionsSent": "INSTRUCTIONS DE PAIEMENT ENVOYÉES",
  "portal.statusUnpaid": "IMPAYÉ",
  "portal.invoicesTitle": "Factures et reçus acquittés",
  "portal.invoicesDesc":
    "Téléchargez vos reçus PDF vérifiés portant votre identifiant de facturation STARKVEN à 6 caractères.",
  "portal.noInvoices": "Aucune facture acquittée émise pour le moment.",
  "portal.downloadReceipt": "Télécharger le reçu PDF",
  "portal.paymentsTitle": "Historique des paiements et facturation",
  "portal.paymentsDesc": "Paiements manuels vérifiés enregistrés pour vos devis.",
  "portal.noPayments": "Aucun paiement confirmé enregistré pour le moment.",
  "portal.projectsTitle": "Mes projets actifs et demandés",
  "portal.projectsDesc": "Suivez chaque périmètre soumis, devis et statut de paiement.",
  "portal.noProjects": "Aucun projet trouvé pour le moment.",
  "portal.requestsTitle": "Mes demandes de devis",
  "portal.requestsDesc": "Consultez vos forfaits configurés, estimations et devis PDF officiels.",
  "portal.settingsTitle": "Paramètres du compte et sécurité",
  "portal.settingsDesc": "Gérez la récupération du mot de passe et vos sessions actives.",
  "portal.passwordRecoveryCardTitle": "Mot de passe et récupération",
  "portal.passwordRecoveryCardDesc":
    "Récupérez ou modifiez votre mot de passe via notre vérification par code OTP e-mail à 8 chiffres.",
  "portal.openPasswordRecovery": "Ouvrir la récupération (OTP)",
  "portal.sessionControlTitle": "Contrôle de session",
  "portal.sessionControlDesc":
    "Déconnectez votre session active de l'Espace Client STARKVEN sur cet appareil.",
  "portal.signOutNow": "Se déconnecter maintenant",
  "profile.accountEyebrow": "Détails du compte",
  "profile.title": "Profil client",
  "profile.subtitle":
    "Maintenez vos coordonnées à jour pour pré-remplir vos futures demandes de projet.",
  "profile.saveAccount": "Enregistrer le profil",
  "profile.savingAccount": "Enregistrement...",
  "profile.accountSaved": "Informations du profil enregistrées avec succès.",
  "profile.regionalEyebrow": "Internationalisation",
  "profile.regionalTitle": "Préférences régionales et d'affichage",
  "profile.regionalSubtitle":
    "Choisissez votre pays, la langue du site, votre devise d'affichage et votre fuseau horaire. Les tarifs de référence restent enregistrés en INR.",
  "profile.countryLabel": "Pays / Région",
  "profile.languageLabel": "Langue du site",
  "profile.currencyLabel": "Devise préférée",
  "profile.timezoneLabel": "Fuseau horaire",
  "profile.saveRegional": "Enregistrer les préférences régionales",
  "profile.savingRegional": "Enregistrement...",
  "profile.regionalSaved": "Préférences régionales enregistrées avec succès.",
  "admin.consoleLabel": "Administration STARKVEN",
  "admin.consoleSubtitle": "Console des opérations",
  "admin.navOverview": "Vue d'ensemble",
  "admin.navProjects": "Projets",
  "admin.navQuotations": "Devis",
  "admin.navClients": "Clients",
  "admin.navPayments": "Paiements",
  "admin.navInvoices": "Factures",
  "admin.navEmailLogs": "Journaux e-mail",
  "admin.navSettings": "Paramètres",
  "admin.customerPortalLink": "Espace Client",
  "admin.searchPlaceholder": "Rechercher réf. devis, client...",
  "admin.overviewEyebrow": "Vue d'ensemble",
  "admin.overviewTitle": "Opérations de facturation et projets STARKVEN",
  "admin.manageAllProjects": "Gérer tous les projets",
  "admin.kpiTotalQuotes": "Total des demandes de devis",
  "admin.kpiActiveProjects": "Projets actifs (Payés)",
  "admin.kpiPaidProjects": "Projets payés",
  "admin.kpiUnpaidProjects": "Projets impayés",
  "admin.kpiCancelledProjects": "Projets annulés",
  "admin.kpiConfirmedPayments": "Total des paiements confirmés",
  "admin.kpiOutstandingUnpaid": "Montant impayé en attente",
  "admin.recentProjectsHeading": "Projets et devis clients récents",
  "admin.viewAll": "Tout voir",
  "admin.recentPaymentsHeading": "Paiements confirmés récents",
  "admin.projectsEyebrow": "Gestion des projets clients",
  "admin.allClientProjects": "Tous les projets clients",
  "admin.searchRefEmailPlaceholder": "Nom, e-mail ou réf...",
  "admin.allPaymentStatuses": "Tous les statuts de paiement",
  "admin.allPackages": "Tous les forfaits",
  "admin.newestFirst": "Plus récents d'abord",
  "admin.oldestFirst": "Plus anciens d'abord",
  "admin.noProjectsMatch": "Aucun projet client ne correspond aux filtres sélectionnés.",
  "admin.quotationsHeading": "Gestion des devis",
  "admin.clientsEyebrow": "Répertoire inscrit",
  "admin.clientsHeading": "Clients",
  "admin.clientsSearchPlaceholder": "Nom, e-mail ou entreprise...",
  "admin.allRoles": "Tous les rôles",
  "admin.roleCustomers": "Clients",
  "admin.roleAdmins": "Administrateurs",
  "admin.allActivity": "Toute activité",
  "admin.activityWithQuotes": "Avec devis",
  "admin.activityPaid": "Avec projets payés",
  "admin.activityUnpaid": "Avec projets impayés",
  "admin.noClientsMatch": "Aucun profil client ne correspond aux filtres sélectionnés.",
  "admin.paymentsHeading": "Registre des paiements vérifiés",
  "admin.paymentsSubtitle": "Paiements manuels vérifiés par les responsables STARKVEN.",
  "admin.filteredRevenue": "Revenus confirmés filtrés",
  "admin.paymentsSearchPlaceholder": "Client, réf., ID de facturation...",
  "admin.allMethods": "Toutes les méthodes",
  "admin.noPaymentsMatch": "Aucun paiement confirmé ne correspond aux filtres sélectionnés.",
  "admin.invoicesHeading": "Factures et reçus acquittés émis",
  "admin.invoicesSubtitle":
    "Chaque reçu acquitté comporte un identifiant de facturation unique à 6 caractères.",
  "admin.invoicesSearchPlaceholder": "ID facturation, réf. devis ou client...",
  "admin.noInvoicesMatch": "Aucune facture acquittée ne correspond aux filtres sélectionnés.",
  "admin.receiptPdf": "Reçu PDF",
  "admin.quotationLink": "Devis",
  "admin.emailLogsHeading": "Journaux d'envoi des e-mails transactionnels",
  "admin.emailLogsSubtitle":
    "Journal persistant des envois Resend réussis, échoués et non configurés.",
  "admin.emailLogsSearchPlaceholder": "Destinataire, type d'e-mail ou erreur...",
  "admin.allStatuses": "Tous les statuts",
  "admin.noEmailLogsMatch": "Aucun journal d'e-mail ne correspond aux filtres sélectionnés.",
  "admin.retryAction": "Réessayer",
  "admin.retryingAction": "Nouvel essai...",
  "admin.deliveredLabel": "Envoyé",
  "admin.maxRetriesLabel": "Limite atteinte (5)",
  "admin.notEligibleLabel": "Non éligible",
  "admin.emailResent": "E-mail renvoyé",
  "admin.settingsEyebrow": "Configuration système et sécurité",
  "admin.settingsHeading": "Paramètres d'administration et sécurité",
  "admin.envReadiness": "État de l'environnement",
  "admin.roleProtection": "Protection des rôles et privilèges",
  "admin.roleProtectionIntro":
    "Les inscriptions publiques reçoivent toujours le rôle customer et aucune session navigateur ne peut élever son propre rôle.",
  "admin.thQuotationRef": "Réf. devis",
  "admin.thCustomerBusiness": "Client / Entreprise",
  "admin.thPackage": "Forfait",
  "admin.thSubmitted": "Soumis le",
  "admin.thFirstMonth": "Premier mois",
  "admin.thRecurring": "Récurrent",
  "admin.thPaymentStatus": "Statut paiement",
  "admin.thProjectStatus": "Statut projet",
  "admin.thActions": "Actions",
  "admin.thClient": "Client",
  "admin.thBusiness": "Entreprise",
  "admin.thRegistered": "Inscrit le",
  "admin.thQuotations": "Devis",
  "admin.thActiveProjects": "Projets actifs",
  "admin.thPaidTotal": "Total payé",
  "admin.thUnpaidTotal": "Total impayé",
  "admin.thPaymentDate": "Date de paiement",
  "admin.thCustomer": "Client",
  "admin.thAmountReceived": "Montant reçu",
  "admin.thMethod": "Méthode",
  "admin.thReference": "Référence",
  "admin.thTime": "Horodatage",
  "admin.thType": "Type",
  "admin.thRecipient": "Destinataire",
  "admin.thStatus": "Statut",
  "admin.thDetailsError": "Détails / Erreur",
  "admin.thQuotation": "Devis",
  "profile.searchCountryPlaceholder": "Rechercher un pays par nom ou code ISO (ex. France, FR, IN, US)...",
  "profile.searchCountryAria": "Rechercher un pays",
  "profile.suggestedFor": "Suggéré pour",
  "profile.applySuggested": "Appliquer les réglages suggérés",
  "profile.searchLanguagePlaceholder": "Rechercher une langue ou un code (ex. Français, fr, en)...",
  "profile.searchLanguageAria": "Rechercher une langue",
  "profile.englishFallbackPending": "Repli en anglais (traduction en attente)",
  "profile.filterTimezonesPlaceholder": "Filtrer les fuseaux horaires (ex. Europe/Paris, Asia/Kolkata, America/New_York)...",
  "profile.filterTimezonesAria": "Filtrer les fuseaux horaires",
  "profile.regionalSaveError": "Impossible d'enregistrer les préférences régionales.",
  "profile.regionalNetworkError": "Erreur réseau lors de l'enregistrement des préférences régionales.",
  "admin.backToQuotations": "Retour à tous les devis",
  "admin.downloadQuotationPdf": "Télécharger le devis PDF",
  "admin.downloadPaidReceipt": "Télécharger le reçu acquitté",
  "admin.customerFallback": "Client",
  "admin.customScope": "Périmètre sur mesure",
  "admin.submittedLabel": "Soumis le",
  "admin.customerInfoHeading": "Informations client",
  "admin.businessLabel": "Entreprise",
  "admin.phoneLabel": "WhatsApp / Téléphone",
  "admin.websiteLabel": "Site web",
  "admin.notesLabel": "Notes",
  "admin.pricingBreakdownHeading": "Détail tarifaire",
  "admin.packageSetup": "Mise en place du forfait",
  "admin.oneTimeAddons": "Options ponctuelles",
  "admin.packageMonthly": "Mensualité du forfait",
  "admin.monthlyAddons": "Options mensuelles",
  "admin.firstPaymentLabel": "Premier paiement",
  "admin.recurringMonthlyLabel": "Mensualité récurrente",
  "admin.adBudgetSeparate": "Budget pub Meta (séparé)",
  "admin.addonCol": "Option",
  "admin.billingCol": "Facturation",
  "admin.qtyCol": "Qté",
  "admin.unitPriceCol": "Prix unitaire",
  "admin.subtotalCol": "Sous-total",
  "admin.auditHistoryHeading": "Historique d'audit",
  "admin.backToClients": "Retour aux clients",
  "admin.customerProfileEyebrow": "Profil client",
  "admin.registeredLabel": "Inscrit le",
  "admin.projectQuotationHistory": "Historique des projets et devis",
  "admin.noClientQuotations": "Aucun devis soumis par ce client pour le moment.",
  "admin.openLink": "Ouvrir",
  "admin.sendInstructionsTitle": "1. Envoyer les instructions de paiement",
  "admin.paymentMethodPlaceholder": "Moyen de paiement",
  "admin.amountPayablePlaceholder": "Montant dû (INR)",
  "admin.deadlinePlaceholder": "Échéance de paiement optionnelle (ex. 10 déc. 2026)",
  "admin.instructionsPlaceholder": "Saisissez l'identifiant UPI vérifié, les coordonnées bancaires ou les instructions...",
  "admin.saveAndEmailInstructions": "Enregistrer et envoyer par e-mail",
  "admin.verifyConfirmPaymentTitle": "2. Vérifier et confirmer le paiement manuel",
  "admin.verifiedAmountPlaceholder": "Montant vérifié (INR)",
  "admin.transactionRefPlaceholder": "Référence transaction / UTR",
  "admin.internalNotesPlaceholder": "Notes internes de vérification (optionnel)",
  "admin.confirmManualVerificationCheck": "Je confirme que les fonds ont été vérifiés manuellement. Générer l'ID de facturation à 6 caractères et le reçu acquitté.",
  "admin.confirmPaymentBtn": "Confirmer le paiement",
  "admin.cancelRejectTitle": "Annuler / Refuser le devis",
  "admin.cancelReasonPlaceholder": "Motif d'annulation requis...",
  "admin.cancelQuotationBtn": "Annuler le devis",
  "admin.confirmPaymentModalTitle": "Confirmer le paiement vérifié ?",
  "admin.confirmPaymentModalBody": "Vous êtes sur le point de marquer ce devis comme PAYÉ, de générer un identifiant de facturation unique à 6 caractères et d'émettre un reçu pour",
  "admin.goBack": "Retour",
  "admin.confirmMarkPaid": "Oui, marquer comme PAYÉ",
  "admin.cancelModalTitle": "Annuler la demande de devis ?",
  "admin.cancelModalBody": "Ce devis sera marqué comme ANNULÉ avec le motif :",
  "admin.keepActive": "Conserver actif",
  "admin.confirmCancellation": "Confirmer l'annulation",
  "admin.emailDeliveryLogsCount": "Journaux d'envoi e-mail",
  "admin.noEmailEventsForQuote": "Aucun envoi d'e-mail enregistré pour ce devis.",
  "admin.retryCountLabel": "Réessayer",
  "admin.errCheckVerificationBox": "Veuillez cocher la case de confirmation de vérification manuelle avant de continuer.",
  "admin.errEnterCancelReason": "Veuillez saisir un motif d'annulation (au moins 3 caractères).",
  "admin.errSendInstructions": "Échec de l'envoi des instructions de paiement.",
  "admin.errConfirmPayment": "Échec de la confirmation du paiement.",
  "admin.errCancelQuotation": "Impossible d'annuler le devis.",
  "admin.errRetryEmail": "Échec de la nouvelle tentative.",
  "admin.msgInstructionsSaved": "Instructions de paiement enregistrées et e-mail accepté par Resend.",
  "admin.msgInstructionsPendingResend": "Instructions enregistrées. Envoi e-mail ignoré (RESEND_API_KEY non configurée).",
  "admin.msgInstructionsFailed": "Instructions enregistrées, mais l'e-mail a échoué",
  "admin.msgPaymentConfirmed": "Paiement confirmé ! ID de facturation :",
  "admin.msgReceiptEmailSent": "Reçu acquitté accepté par Resend.",
  "admin.msgReceiptEmailPendingResend": "Reçu généré ; envoi e-mail en attente de configuration RESEND_API_KEY.",
  "admin.msgReceiptEmailFailed": "Reçu généré ; échec de l'e-mail",
  "admin.msgQuotationCancelled": "Devis annulé et journalisé.",
  "admin.msgEmailAccepted": "E-mail accepté par Resend pour livraison.",
  "admin.msgRetryStatus": "Statut de la tentative",
  "portal.backToQuotations": "Retour à mes devis",
  "portal.backToProjects": "Retour à mes projets",
  "portal.backToInvoices": "Retour aux factures acquittées",
  "portal.viewPaidReceipt": "Voir le reçu acquitté",
  "portal.submittedOn": "Soumis le",
  "portal.projectStatusLabel": "Statut du projet",
  "portal.clientInfoHeading": "Informations client",
  "portal.billingSummaryHeading": "Résumé de facturation",
  "portal.paymentInstructionsHeading": "Instructions de paiement",
  "portal.manualPaymentFallback": "Paiement manuel",
  "portal.amountPayable": "Montant dû",
  "portal.deadlineLabel": "Échéance",
  "portal.cancellationReasonLabel": "Motif d'annulation",
  "portal.itemizedAddonsHeading": "Options détaillées",
  "portal.itemizedQuotationHeading": "Devis détaillé",
  "portal.noExtraAddons": "Aucune option supplémentaire sélectionnée.",
  "portal.basePackageOnly": "Forfait de base uniquement (sans option supplémentaire).",
  "portal.serviceCol": "Service",
  "portal.serviceAddonCol": "Service / Option",
  "portal.itemCol": "Élément",
  "portal.lineTotalCol": "Total ligne",
  "portal.amountCol": "Montant",
  "portal.asQuoted": "Sur devis",
  "portal.firstPaymentStarkven": "Premier paiement (STARKVEN)",
  "portal.firstMonthAmount": "Montant du premier mois",
  "portal.statusHistoryHeading": "Historique des statuts",
  "portal.paymentConfirmedPrefix": "Paiement confirmé",
  "portal.billingIdPrefix": "ID FACTURATION",
  "portal.paidReceiptTitle": "Reçu de paiement acquitté",
  "portal.quotationRefPrefix": "Réf. devis",
  "portal.paymentDateLabel": "Date de paiement",
  "portal.billedToHeading": "Facturé à",
  "portal.paymentVerificationHeading": "Vérification du paiement",
  "portal.amountReceivedLabel": "Montant reçu",
  "portal.verifiedAmountReceived": "Montant vérifié reçu",
  "portal.methodLabel": "Méthode",
  "portal.referenceLabel": "Référence",
  "portal.futureRecurringMonthly": "Mensualité récurrente suivante",
  "configurator.eyebrow": "Configurateur de projet en 5 étapes",
  "configurator.title": "Configurer votre projet STARKVEN",
  "configurator.reset": "Réinitialiser",
  "configurator.step1Tab": "Choisir un forfait",
  "configurator.step2Tab": "Options & Services",
  "configurator.step3Tab": "Budget pub & Hébergement",
  "configurator.step4Tab": "Récapitulatif",
  "configurator.step5Tab": "Envoyer la demande",
  "configurator.step1Heading": "Étape 1 — Sélectionner un forfait de base",
  "configurator.step1Desc": "Les trois forfaits STARKVEN incluent 12 posts Instagram, 5 Reels uniques (republiés en 5 YouTube Shorts) et 12 posts X par mois. Vous pouvez aussi opter pour un périmètre sur mesure uniquement.",
  "configurator.setupLabel": "Mise en place",
  "configurator.monthlyLabel": "Mensuel",
  "configurator.customScopeTitle": "Périmètre sur mesure uniquement (sans forfait)",
  "configurator.customScopeDesc": "Sélectionnez un site web sur mesure, des Reels/Shorts Instagram ou des options publicitaires pour un devis personnalisé.",
  "configurator.customQuoteBadge": "Sur devis",
  "configurator.step2Heading": "Étape 2 — Panier d'options & services sur mesure",
  "configurator.step2Desc": "Ajoutez des posts supplémentaires, du montage Reels/YouTube Shorts, des pages web ou des campagnes publicitaires. Les frais ponctuels ne s'appliquent qu'au premier paiement ; seules les options mensuelles sont récurrentes.",
  "configurator.itemSingular": "élément",
  "configurator.itemPlural": "éléments",
  "configurator.inCart": "dans le panier",
  "configurator.selectedBadge": "Sélectionné",
  "configurator.customQuotationLabel": "Devis sur mesure",
  "configurator.subtotalLabel": "Sous-total",
  "configurator.quotedBeforeWork": "Chiffré avant le début des travaux",
  "configurator.selectToSetQty": "Sélectionner pour définir la quantité",
  "configurator.removeBtn": "Retirer",
  "configurator.addToCartBtn": "Ajouter au panier",
  "configurator.step3Heading": "Étape 3 — Budget publicitaire et coûts tiers (séparés)",
  "configurator.step3Desc": "Les dépenses publicitaires, noms de domaine et frais d'hébergement sont réglés directement aux plateformes et restent toujours séparés des honoraires STARKVEN.",
  "configurator.customAdBudgetLabel": "Budget publicitaire mensuel personnalisé (INR)",
  "configurator.targetPlatformsLabel": "Plateformes / marchés cibles (optionnel)",
  "configurator.targetPlatformsPlaceholder": "ex. Instagram Reels + Portée locale",
  "configurator.domainFeeLabel": "Frais d'enregistrement de domaine (ponctuel INR, optionnel)",
  "configurator.hostingFeeLabel": "Frais d'hébergement (mensuel INR, optionnel)",
  "configurator.step4Heading": "Étape 4 — Vérifier le récapitulatif du projet",
  "configurator.step4Desc": "Vérifiez votre forfait sélectionné, vos exigences sur mesure et la répartition des coûts avant soumission.",
  "configurator.selectedScopeLabel": "Périmètre sélectionné",
  "configurator.liveRate": "Taux en direct",
  "configurator.canonicalInr": "INR canonique",
  "configurator.starkvenFirstPayment": "Premier paiement STARKVEN",
  "configurator.starkvenRecurringMonthly": "Mensualité récurrente STARKVEN",
  "configurator.adBudgetPaidToMeta": "Versé directement à Meta (hors revenus STARKVEN)",
  "configurator.thirdPartyExpenses": "Dépenses tierces (séparées)",
  "configurator.domainOneTime": "Domaine",
  "configurator.hostingMonthly": "Hébergement",
  "configurator.selectedAddonsCart": "Panier d'options sélectionnées",
  "configurator.noAddonsSelected": "Aucune option sélectionnée.",
  "configurator.step5Heading": "Étape 5 — Coordonnées client et envoi du devis",
  "configurator.step5Desc": "Indiquez votre nom et votre adresse e-mail afin que STARKVEN puisse vous envoyer votre accusé de réception, les instructions de paiement et le reçu acquitté.",
  "configurator.fullNameLabel": "Nom complet",
  "configurator.fullNamePlaceholder": "Votre nom complet",
  "configurator.emailLabel": "Adresse e-mail / Gmail",
  "configurator.businessNameLabel": "Nom de l'entreprise / marque (optionnel)",
  "configurator.businessNamePlaceholder": "Nom de votre entreprise",
  "configurator.phoneLabel": "Numéro WhatsApp / téléphone (optionnel)",
  "configurator.websiteLabel": "URL du site web actuel (optionnel)",
  "configurator.notesLabel": "Notes et objectifs du projet (optionnel)",
  "configurator.notesPlaceholder": "Précisez votre calendrier de lancement, vos intégrations, votre audience cible ou vos besoins spécifiques...",
  "configurator.confirmUnpaidNotice": "Je comprends que cet envoi crée un devis impayé soumis à validation par STARKVEN et non un reçu de paiement. Les instructions de paiement seront envoyées séparément par e-mail.",
  "configurator.submittingBtn": "Envoi du devis...",
  "configurator.submitBtn": "Envoyer la demande de projet",
  "configurator.saveDraftBtn": "Enregistrer comme brouillon",
  "configurator.backBtn": "Retour",
  "configurator.continueBtn": "Continuer",
  "configurator.stepCounter": "Étape 5 sur 5",
  "configurator.liveCart": "Panier en direct",
  "configurator.displayCurrencyAria": "Devise d'affichage",
  "configurator.includesBanner": "Inclut 12 posts IG · 5 Reels/Shorts · 12 posts X/mois",
  "configurator.noCartItems": "Aucune option dans le panier pour l'instant.",
  "configurator.packageSetupOneTime": "Mise en place du forfait (ponctuel)",
  "configurator.oneTimeAddons": "Options ponctuelles / à l'unité",
  "configurator.recurringAddons": "Options mensuelles récurrentes",
  "configurator.separateExpensesHeading": "Dépenses client séparées (hors honoraires STARKVEN)",
  "configurator.metaAdBudget": "Budget publicitaire Meta",
  "configurator.domainRow": "Domaine (ponctuel)",
  "configurator.hostingRow": "Hébergement (mensuel)",
  "configurator.ratesUnavailable": "Taux de change en direct indisponibles — affichage en INR canonique.",
  "configurator.canonicalFooterNote": "Tarification canonique en INR. Les frais ponctuels sont exclus du total mensuel récurrent.",
  "configurator.draftSaved": "Brouillon enregistré",
  "configurator.requestSubmitted": "Demande de devis envoyée",
  "configurator.quoteTitle": "STARKVEN Technologies — Devis",
  "configurator.paymentStatusUnpaid": "Statut du paiement : IMPAYÉ",
  "configurator.clientDetailsHeading": "Détails du client",
  "configurator.selectedPackageHeading": "Forfait sélectionné",
  "configurator.taxReviewNote": "Les taxes applicables seront traitées conformément à la réglementation. STARKVEN examinera votre devis et vous enverra les instructions de paiement manuel avant toute facturation.",
  "configurator.viewMyRequests": "Voir mes demandes",
  "configurator.viewQuotationDetails": "Voir le détail du devis",
  "configurator.configureAnother": "Configurer un autre projet",
  "configurator.errSelectPackageOrAddon": "Sélectionnez un forfait de base ou au moins une option sur mesure.",
  "configurator.errEnterFullName": "Veuillez saisir votre nom complet avant de soumettre.",
  "configurator.errEnterValidEmail": "Veuillez saisir une adresse e-mail valide pour recevoir les instructions de paiement et les reçus.",
  "configurator.errAcceptConfirmation": "Veuillez confirmer qu'il s'agit d'une demande de devis impayé et non d'un reçu de paiement.",
  "configurator.errUnableToSave": "Impossible d'enregistrer la demande de projet. Veuillez vérifier vos informations.",
  "configurator.errNetworkSubmit": "Erreur réseau lors de l'envoi de la demande. Veuillez réessayer.",
  "configurator.emailSentNotice": "Devis enregistré. Accusé de réception accepté par Resend pour",
  "configurator.emailSkippedNotice": "Devis enregistré avec succès. L'envoi d'e-mail est en attente de configuration.",
  "configurator.emailFailedNotice": "Devis enregistré avec succès, mais l'envoi de l'e-mail a échoué",

  // Contact / Lead Capture & Support
  "contactForm.eyebrow": "Formulaire de contact direct",
  "contactForm.title": "Envoyer une demande de projet ou d'assistance",
  "contactForm.subtitle": "Vos demandes sont enregistrées en toute sécurité dans la base STARKVEN et transmises à starkventech@gmail.com.",
  "contactForm.fullNameLabel": "Nom complet",
  "contactForm.businessNameLabel": "Entreprise / Marque",
  "contactForm.emailLabel": "Adresse e-mail",
  "contactForm.phoneLabel": "WhatsApp / Téléphone",
  "contactForm.serviceLabel": "Service souhaité",
  "contactForm.packageLabel": "Forfait envisagé",
  "contactForm.budgetLabel": "Budget estimé",
  "contactForm.websiteLabel": "Site web actuel (optionnel)",
  "contactForm.preferredContactLabel": "Moyen de contact préféré",
  "contactForm.messageLabel": "Périmètre du projet ou question",
  "contactForm.submitBtn": "Envoyer la demande",
  "contactForm.submittingBtn": "Envoi en cours...",
  "contactForm.successTitle": "Demande enregistrée avec succès",
  "contactForm.successBody": "Votre message a bien été enregistré dans le suivi commercial STARKVEN. Merci de nous avoir contactés.",
  "contactForm.sendAnotherBtn": "Envoyer un autre message",

  // Admin & Portal Navigation Additions
  "admin.navLeads": "Prospects & Demandes",
  "admin.navNotifications": "Notifications",
  "admin.exportCsvBtn": "Exporter CSV",
  "admin.resendReceiptBtn": "Renvoyer le reçu par e-mail",
  "admin.resendingReceiptBtn": "Envoi...",
  "admin.resendReceiptSuccess": "Copie du reçu envoyée au client via Resend.",
  "admin.resendReceiptSkipped": "RESEND_API_KEY manquante ; renvoi du reçu ignoré.",
  "admin.leadsEyebrow": "Prospects et demandes d'assistance",
  "admin.leadsHeading": "Demandes de contact et leads",
  "admin.leadsEmpty": "Aucune demande enregistrée pour le moment (ou Migration 010 requise).",
  "admin.domainVerificationTitle": "Vérification de domaine et délivrabilité e-mail",
  "admin.runDomainCheckBtn": "Lancer la vérification en direct",
  "admin.checkingDomainBtn": "Vérification...",
  "admin.translationsTitle": "Surcharges de traductions dynamiques",
  "admin.translationsSubtitle": "Gérez les traductions de contenu en base par langue sans jamais écraser le texte source.",

  // Project Delivery Milestones & Checklist
  "portal.milestones": "Jalons",
  "portal.notifications": "Notifications",
  "portal.support": "Assistance",
  "milestones.title": "Projets de livraison et jalons",
  "milestones.subtitle": "Phases de livraison en direct, listes de tâches, progression et journal d'activité.",
  "milestones.empty": "Aucun projet de livraison créé pour l'instant. Les devis payés vérifiés ouvrent automatiquement un projet après application de la Migration 010.",
  "milestones.progressLabel": "Progression",
  "milestones.overdueBadge": "En retard",
  "milestones.addMilestoneBtn": "Ajouter un jalon",
  "milestones.addChecklistPlaceholder": "Ajouter une tâche livrable...",
  "milestones.internalNotesHeading": "Notes internes d'administration (privées)",
  "milestones.internalNotesHint": "Strictement masqué aux comptes clients au niveau PostgreSQL RLS et API.",
  "milestones.createProjectBtn": "Créer le projet de livraison",
  "milestones.activityHeading": "Activité de livraison du projet",

  // Customer Quotation Approval, Expiry & Gateways
  "quoteDecision.title": "Approbation et action sur le devis",
  "quoteDecision.approveBtn": "Approuver le devis",
  "quoteDecision.rejectBtn": "Refuser le devis",
  "quoteDecision.notePlaceholder": "Note ou motif optionnel pour le responsable...",
  "quoteDecision.expiredNotice": "Ce devis a dépassé sa date de validité.",
  "gateway.statusHeading": "Statut de la passerelle de paiement en ligne",
  "gateway.unconfiguredNotice": "Les clés de paiement en ligne ne sont pas encore configurées ; suivez les instructions vérifiées ci-dessus.",
  "gateway.payOnlineBtn": "Payer en ligne",

  // Notifications
  "notifications.heading": "Centre de notifications",
  "notifications.markAllRead": "Tout marquer comme lu",
  "notifications.empty": "Vous êtes à jour — aucune notification pour le moment.",

  // Support Page
  "portal.supportHeading": "Assistance et support client",
  "portal.supportSubtitle": "Envoyez un message prioritaire associé à votre compte client vérifié.",

  // Translation Coverage Banner
  "i18n.partialNotice": "Cette langue dispose d'une traduction partielle vérifiée ; les sections non traduites s'affichent en anglais.",
  "i18n.unavailableNotice": "Les traductions complètes pour {lang} ne sont pas encore publiées ; l'affichage de repli reste en anglais.",
  "i18n.viewInEnglish": "Passer en anglais",
  "i18n.viewInFrench": "Rester en français",
  "hero.badgeWebDigital": "Web & Présence Digitale",
  "hero.badgeContentReels": "Studio Contenu & Reels",
  "hero.badgeAiAutomation": "Automatisation & Prospects",
  "hero.badgeBi": "Intelligence Décisionnelle",
  "hero.badgeInstagramGrowth": "Croissance Instagram",
  "hero.badgeMonthlyReporting": "Reporting Mensuel",
  "hero.badgeWorkflow": "Orchestration de Flux",
  "hero.badgeRealEstate": "Vitrine Immobilière",
  "hero.badgeEducation": "Portails Éducation",
  "footer.svcWebsites": "Sites web d'entreprise",
  "footer.svcSocialReels": "Réseaux sociaux & Reels",
  "footer.svcInstagramAds": "Publicité Instagram",
  "footer.svcCustomQuote": "Devis sur mesure",
  "growth.processEyebrow": "Processus concret",
  "growth.processHeading": "Six étapes mesurées de la découverte à l'amélioration continue.",
  "system.notFoundTitle": "Page introuvable",
  "system.notFoundBody": "La page demandée est introuvable ou a été déplacée.",
  "system.errorTitle": "Une erreur s'est produite",
  "system.errorBody": "Une erreur inattendue est survenue lors du chargement de cette page. Réessayez ou revenez à l'accueil.",
  "system.tryAgainBtn": "Réessayer",
  "system.loadingLabel": "Chargement de l'espace STARKVEN...",
  "auth.verifySuccessTitle": "E-mail vérifié avec succès",
  "auth.verifySuccessBody": "Votre adresse e-mail est vérifiée. Redirection vers votre Espace Client STARKVEN...",
  "auth.registeredEmailInput": "Adresse e-mail inscrite",
  "auth.changeEmailBtn": "Modifier l'e-mail",
  "auth.confirmEmailBtn": "Confirmer l'e-mail",
  "auth.verifyNotConfigured": "L'authentification Supabase n'est pas encore configurée. Ajoutez vos clés dans .env.local pour vérifier les codes OTP.",
  "contactForm.privacyConsentPrefix": "J'accepte la",
  "contactForm.privacyConsentAnd": "et les",
  "contactForm.networkError": "Erreur réseau lors de l'envoi de votre demande. Veuillez réessayer.",
  "contactForm.serverError": "Impossible d'envoyer la demande. Veuillez vérifier les champs.",
  "payment.reportEyebrow": "DÉCLARATION DE PAIEMENT CLIENT",
  "payment.reportHeading": "Soumettre votre confirmation de paiement",
  "payment.reportSubtitle": "Après avoir réglé selon les instructions vérifiées ci-dessus, transmettez votre référence de transaction pour validation.",
  "payment.btnIHavePaid": "J'ai effectué le paiement",
  "payment.btnHideForm": "Masquer le formulaire",
  "payment.submittedHistoryHeading": "Historique de vos déclarations de paiement",
  "payment.statusAwaitingVerification": "Paiement soumis — En attente de vérification",
  "payment.statusVerifiedConfirmed": "Vérifié et confirmé",
  "payment.statusPartialVerified": "Crédit partiel vérifié",
  "payment.statusRejected": "Non confirmé / Rejeté",
  "payment.viewProofBtn": "Preuve",
  "payment.securityNotice": "Sécurité : ne saisissez jamais votre code PIN UPI, OTP ou mot de passe bancaire. Le statut passe uniquement à « En attente de vérification » jusqu'à validation manuelle par STARKVEN.",
  "payment.methodFieldLabel": "Moyen de paiement",
  "payment.amountInrLabel": "Montant payé (INR)",
  "payment.dueLabel": "Montant attendu :",
  "payment.dateFieldLabel": "Date de paiement",
  "payment.utrFieldLabel": "Référence UTR / Transaction *",
  "payment.whereToFindUtr": "Où trouver l'UTR ?",
  "payment.payerNameLabel": "Nom du payeur (facultatif)",
  "payment.proofUploadLabel": "Preuve de paiement privée (facultatif, max 5 Mo)",
  "payment.proofStorageHint": "Stocké en accès privé chiffré ; conservation limitée à 30 jours.",
  "payment.noteTeamLabel": "Note pour l'équipe comptable (facultatif)",
  "payment.submitClaimBtn": "Soumettre pour vérification",
  "payment.submittingClaimBtn": "Envoi sécurisé...",
  "payment.claimSuccessToast": "Paiement soumis — En attente de vérification par STARKVEN.",
  "admin.lockedSummaryHeading": "Montant dû faisant foi (verrouillé)",
  "admin.recurringSeparateHeading": "Forfait mensuel récurrent (séparé)",
  "admin.quoteRefCurrencyHeading": "Référence devis et devise",
  "admin.saveDraftBtn": "Enregistrer le brouillon",
  "admin.emailPreviewBtn": "Aperçu de l'e-mail",
  "admin.resendConfirmLabel": "Confirmer le renvoi : des instructions ont déjà été envoyées ; je souhaite envoyer une copie mise à jour.",
  "admin.independentVerifyCheck": "Je confirme avoir vérifié de manière indépendante que les fonds ont bien été crédités sur le compte STARKVEN.",
  "admin.verifiedPaidBadge": "Paiement vérifié et acquitté",
  "admin.recordRefundBtn": "Enregistrer un remboursement",
  "admin.ledgerHeading": "Registre des paiements vérifiés et remboursements",
  "admin.submissionsQueueHeading": "Déclarations de paiement clients — Vérification indépendante requise",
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
  ur: UR,
  fr: FR,
  es: ES,
  de: DE,
  ja: JA,
};

export function getDictionary(lang: SupportedLanguage): Partial<Dictionary> {
  return DICTIONARIES[lang] ?? EN;
}

export function translate(lang: SupportedLanguage, key: TranslationKey): string {
  return DICTIONARIES[lang]?.[key] ?? EN[key];
}
