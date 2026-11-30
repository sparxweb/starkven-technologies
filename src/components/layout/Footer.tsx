import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { FOOTER_NAVIGATION, SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { BrandMark } from "./Navbar";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface text-text-secondary">
      <Container size="wide">
        <div className="grid gap-12 py-16 md:grid-cols-12 md:py-20">
          <div className="space-y-4 md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-text-primary">
              <BrandMark />
              <div className="flex flex-col leading-none">
                <span className="font-display text-sm font-bold tracking-[0.06em] uppercase">
                  {SITE_CONFIG.shortName}
                </span>
                <span className="text-[10px] font-medium tracking-[0.16em] uppercase text-text-muted">
                  Technologies
                </span>
              </div>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-text-secondary">
              {SITE_CONFIG.tagline} {SITE_CONFIG.description}
            </p>
            <div className="space-y-2 pt-2 text-xs text-text-muted">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
                <span>{SITE_CONFIG.location}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="hover:text-text-primary transition-colors"
                >
                  {SITE_CONFIG.email}
                </a>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {SITE_CONFIG.socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-border bg-bg px-2.5 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:border-accent hover:text-accent"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            <div>
              <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.14em] text-text-primary">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {FOOTER_NAVIGATION.company.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-accent"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.14em] text-text-primary">
                Services
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {FOOTER_NAVIGATION.services.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-accent"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.14em] text-text-primary">
                Portal &amp; Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {FOOTER_NAVIGATION.legalAndPortal.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-accent"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-border py-6 text-xs text-text-muted sm:flex-row sm:items-center">
          <p>
            © {currentYear} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <p>{SITE_CONFIG.tagline}</p>
        </div>
      </Container>
    </footer>
  );
}
