import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Create Client Account",
  robots: { index: false, follow: false },
};

export default function SignupPage() {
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
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              <span>PHASE 2 REGISTRATION</span>
            </span>
            <h1 className="font-display text-2xl font-bold text-text-primary sm:text-3xl">
              Create Your Account
            </h1>
            <p className="text-sm leading-relaxed text-text-secondary">
              Client accounts require email OTP verification and a strong 12+ character
              password before accessing `/dashboard`.
            </p>
            <div className="rounded-xl border border-border bg-bg p-4 text-xs leading-relaxed text-text-secondary">
              Real Supabase Auth + Email OTP delivery will be connected and tested in{" "}
              <strong className="text-text-primary">Phase 2</strong>.
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <Input label="Full Name" name="fullName" placeholder="Required" disabled />
            <Input
              label="Email Address"
              name="email"
              type="email"
              placeholder="you@company.com"
              disabled
            />
            <Input
              label="Business Name (Optional)"
              name="businessName"
              placeholder="Your company or brand"
              disabled
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Password"
                name="password"
                type="password"
                placeholder="12+ characters"
                disabled
              />
              <Input
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                placeholder="Repeat password"
                disabled
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button href="/#contact" size="md">
                Start a Project Enquiry
              </Button>
              <Link
                href="/login"
                className="text-sm font-medium text-accent hover:underline"
              >
                Already have an account? Login -&gt;
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
