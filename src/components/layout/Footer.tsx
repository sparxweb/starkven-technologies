import Link from "next/link";
import { FOOTER_NAVIGATION, SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { getServerTranslator } from "@/lib/i18n/server";
import type { TranslationKey } from "@/lib/i18n/dictionaries";
import { FooterPortalLinks } from "./FooterPortalLinks";

const FOOTER_LABEL_KEY: Record<string, TranslationKey> = {
  "/": "nav.home",
  "/about": "nav.about",
  "/packages": "nav.packages",
  "/work": "nav.work",
  "/growth": "nav.growth",
  "/insights": "nav.insights",
  "/faq": "nav.faq",
  "/contact": "nav.contact",
  "/privacy": "legal.privacyTitle",
  "/terms": "legal.termsTitle",
  "/services/web-development": "home.capWebsites",
  "/services/digital-marketing": "nav.services",
};

export async function Footer() {
  const { lang, t } = await getServerTranslator();

  const serviceLabels: Record<string, string> =
    lang === "fr"
      ? {
          "/services/web-development": "Sites web d'entreprise",
          "/services/digital-marketing": "Réseaux sociaux & Reels",
          "/packages": "Publicité Instagram",
          "/contact": "Devis sur mesure",
        }
      : {
          "/services/web-development": "Business Websites",
          "/services/digital-marketing": "Social Media & Reels",
          "/packages": "Instagram Advertising",
          "/contact": "Custom Quote",
        };

  return (
    <footer className="border-t border-[#E6E4F0] bg-[#FAF9FE] text-[#4A4958]">
      <Container size="wide">
        <div className="grid gap-10 py-14 lg:grid-cols-12 lg:py-16">
          <div className="space-y-3 lg:col-span-4">
            <Link
              href="/"
              className="inline-block font-display text-2xl font-bold uppercase tracking-tight text-[#111018]"
            >
              {SITE_CONFIG.shortName}
              <br />
              TECHNOLOGIES
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-[#4A4958]">
              {t("footer.brandTagline")} · {t("home.heroLocation")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
                {t("footer.social")}
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-[#111018]">
                {SITE_CONFIG.socialLinks.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-[#6D28D9]"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
                {t("footer.navigation")}
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-[#111018]">
                {FOOTER_NAVIGATION.company.slice(0, 6).map((item) => {
                  const key = FOOTER_LABEL_KEY[item.href];
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="transition-colors hover:text-[#6D28D9]"
                      >
                        {key ? t(key) : item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
                {t("footer.services")}
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-[#111018]">
                {FOOTER_NAVIGATION.services.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-[#6D28D9]"
                    >
                      {serviceLabels[item.href] ?? item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
                {t("footer.contactLegal")}
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-[#111018]">
                <li>
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="transition-colors hover:text-[#6D28D9] break-all"
                  >
                    {SITE_CONFIG.email}
                  </a>
                </li>
                <FooterPortalLinks />
                {FOOTER_NAVIGATION.legalAndPortal
                  .filter(
                    (item) => item.href !== "/login" && item.href !== "/signup"
                  )
                  .map((item) => {
                    const key = FOOTER_LABEL_KEY[item.href];
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="transition-colors hover:text-[#6D28D9]"
                        >
                          {key ? t(key) : item.label}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-[#E6E4F0] pt-10 pb-8">
          <div className="overflow-hidden py-2 text-center">
            <p
              aria-hidden="true"
              className="w-full font-display text-[15.2vw] font-bold uppercase leading-[0.82] tracking-[0.06em] bg-gradient-to-b from-[#6D28D9]/24 via-[#6D28D9]/14 to-[#111018]/6 bg-clip-text text-transparent select-none xl:text-[13.2rem]"
            >
              STARKVEN
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E4F0] pt-6 text-xs text-[#717082]">
            <p>{t("footer.rights")}</p>
            <p>{t("footer.country")}</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
