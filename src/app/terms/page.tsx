import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Terms & Conditions"
        description={`General terms governing ${SITE_CONFIG.name} proposals, packages, and third-party services.`}
      />
      <section className="bg-surface py-16 sm:py-20">
        <Container size="narrow">
          <div className="space-y-5 text-sm leading-relaxed text-text-secondary">
            <p>
              Package prices displayed on this website represent starting agency fees.
              Final deliverables, timelines, and milestones are confirmed in writing prior
              to project initiation.
            </p>
            <p>
              Third-party expenses—including domain registration, paid hosting, Meta
              advertising spend, AI API usage, and WhatsApp Business API fees—remain
              separate from agency service charges and are paid directly or billed at
              actuals upon customer approval.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
