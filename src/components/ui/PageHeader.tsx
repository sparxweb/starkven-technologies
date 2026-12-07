import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getServerTranslator } from "@/lib/i18n/server";
import { Container } from "./Container";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
}

export async function PageHeader({
  eyebrow,
  title,
  description,
  backHref = "/",
  backLabel,
}: PageHeaderProps) {
  const { t } = await getServerTranslator();
  const resolvedBackLabel = backLabel ?? t("common.backToHome");

  return (
    <section className="border-b border-border bg-bg pt-12 pb-14 sm:pt-16 sm:pb-20">
      <Container size="wide">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-xs font-medium text-text-muted hover:text-accent transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          <span>{resolvedBackLabel}</span>
        </Link>
        <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          {eyebrow}
        </p>
        <h1 className="text-hero-display mt-3 max-w-4xl text-text-primary">{title}</h1>
        <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-text-secondary sm:text-lg">
          {description}
        </p>
      </Container>
    </section>
  );
}
