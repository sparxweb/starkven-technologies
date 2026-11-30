import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description={`How ${SITE_CONFIG.name} handles enquiry information and upcoming client portal data.`}
      />
      <section className="bg-surface py-16 sm:py-20">
        <Container size="narrow">
          <div className="space-y-5 text-sm leading-relaxed text-text-secondary">
            <p>
              STARKVEN Technologies collects only the information you voluntarily provide
              when contacting us about a project or creating a client portal account.
            </p>
            <p>
              We do not sell client information, scrape private social accounts, or
              request third-party social passwords. For privacy enquiries, contact{" "}
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="text-accent hover:underline"
              >
                {SITE_CONFIG.email}
              </a>
              .
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
