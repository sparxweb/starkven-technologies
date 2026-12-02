import type { Metadata } from "next";
import { STARKVEN_CONTACT_EMAIL } from "@/config/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactSection } from "@/components/marketing/ContactSection";

export const metadata: Metadata = {
  title: "Contact STARKVEN",
  description:
    "Get in touch with STARKVEN Technologies in Hyderabad, India, or sign in to configure your project in the STARKVEN Client Portal.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's get in touch."
        description={`Reach STARKVEN directly at ${STARKVEN_CONTACT_EMAIL} or create an account to configure and submit your project requirements.`}
      />
      <ContactSection />
    </>
  );
}
