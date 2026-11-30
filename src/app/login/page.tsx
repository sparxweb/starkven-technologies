import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Client Portal Login",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <section className="bg-bg py-16 sm:py-24">
      <Container size="narrow">
        <div className="mb-8">
          <Link
            href="/#home"
            className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to STARKVEN Website</span>
          </Link>
        </div>

        <div className="grid gap-8 rounded-2xl border border-border bg-surface p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5 lg:border-r lg:border-border lg:pr-8">
            <span className="inline-flex items-center gap-1.5 rounded bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-semibold text-accent">
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>PHASE 2 AUTHENTICATION</span>
            </span>
            <h1 className="font-display text-2xl font-bold text-text-primary sm:text-3xl">
              STARKVEN Client Portal
            </h1>
            <p className="text-sm leading-relaxed text-text-secondary">
              Registered clients will sign in here to view project milestones,
              deliverables, website status, social insights, and reports.
            </p>
            <div className="rounded-xl border border-border bg-bg p-4 text-xs leading-relaxed text-text-secondary">
              Supabase Auth, Email OTP verification, and protected `/dashboard` routes
              are scheduled for <strong className="text-text-primary">Phase 2</strong>.
              No fake login is simulated in Phase 1.
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <Input
              label="Email Address"
              name="email"
              type="email"
              placeholder="you@company.com"
              disabled
            />
            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="Minimum 12 characters"
              disabled
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button href="/#contact" size="md">
                Discuss a Project Instead
              </Button>
              <Link
                href="/signup"
                className="text-sm font-medium text-accent hover:underline"
              >
                Preview Create Account -&gt;
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
