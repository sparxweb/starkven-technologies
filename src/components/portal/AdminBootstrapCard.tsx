"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import type { AdminBootstrapResult } from "@/lib/auth/bootstrap-server";
import { BrandLogo } from "@/components/brand/BrandLogo";

interface AdminBootstrapCardProps {
  userEmail: string;
  isTargetAdmin: boolean;
  bootstrapEnabled: boolean;
  runBootstrap: () => Promise<AdminBootstrapResult>;
}

export function AdminBootstrapCard({
  userEmail,
  isTargetAdmin,
  bootstrapEnabled,
  runBootstrap,
}: AdminBootstrapCardProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<AdminBootstrapResult | null>(null);

  const handleProvision = () => {
    startTransition(async () => {
      const res = await runBootstrap();
      setResult(res);
    });
  };

  const isSuccess = result?.body?.ok === true;

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-3">
        <BrandLogo size="xs" />
      </div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-neutral-900">
          Initial Administrator Provisioning
        </h1>
        <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
          Server-Side Verified
        </span>
      </div>

      <p className="text-sm text-neutral-600">
        Signed in as <span className="font-medium text-neutral-900">{userEmail}</span>.
        Bootstrap verifies your authenticated Supabase session, email verification,
        server-side <code className="rounded bg-neutral-100 px-1 py-0.5 text-xs">ADMIN_BOOTSTRAP_SECRET</code>,
        and single-admin lock without exposing any secrets to the browser.
      </p>

      {!isTargetAdmin ? (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          HTTP 403 — Only the designated initial administrator account may be provisioned.
        </div>
      ) : !bootstrapEnabled ? (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          HTTP 403 — Admin bootstrap provisioning is disabled (<code className="text-xs">ADMIN_BOOTSTRAP_SECRET</code> is not configured).
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleProvision}
            disabled={isPending}
            className="inline-flex items-center justify-center rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Provisioning..." : "Provision Initial Admin"}
          </button>

          {isSuccess && (
            <Link
              href="/admin"
              className="inline-flex items-center justify-center rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-900 transition hover:bg-neutral-50"
            >
              Open Admin Dashboard
            </Link>
          )}
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-neutral-600">
            <span>HTTP Status</span>
            <span
              className={
                result.status >= 200 && result.status < 300
                  ? "text-emerald-700"
                  : "text-red-700"
              }
            >
              {result.status}
            </span>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-neutral-900 p-3 text-xs text-neutral-100">
            {JSON.stringify(result.body, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
