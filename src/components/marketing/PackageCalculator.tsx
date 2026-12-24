"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Check, Minus, Plus } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { getLocalizedAddons, getLocalizedPackages } from "@/lib/i18n/catalog";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

export function PackageCalculator() {
  const { language, currency, formatPrice } = usePreferences();
  const packages = getLocalizedPackages(language);
  const addons = getLocalizedAddons(language);

  const [selectedSlug, setSelectedSlug] = useState<string>(
    packages.find((p) => p.recommended)?.slug ?? packages[0]?.slug ?? "growth"
  );
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const selectedPkg = useMemo(
    () => packages.find((p) => p.slug === selectedSlug) ?? packages[0],
    [packages, selectedSlug]
  );

  function updateQty(key: string, delta: number, max: number) {
    setQuantities((prev) => {
      const current = prev[key] ?? 0;
      const next = Math.max(0, Math.min(max, current + delta));
      return { ...prev, [key]: next };
    });
  }

  const totals = useMemo(() => {
    let setupInr = selectedPkg?.setupFeeInr ?? 0;
    let monthlyInr = selectedPkg?.monthlyFeeInr ?? 0;
    let hasCustomQuote = false;

    const selectedAddons: Array<{ key: string; label: string; qty: number; subtotalInr: number; billingType: string }> = [];

    for (const addon of addons) {
      const qty = quantities[addon.key] ?? 0;
      if (qty <= 0) continue;
      if (addon.pricingStatus === "requires_quotation") {
        hasCustomQuote = true;
        selectedAddons.push({ key: addon.key, label: addon.label, qty: 1, subtotalInr: 0, billingType: addon.billingType });
        continue;
      }
      const subtotal = addon.unitPriceInr * qty;
      if (addon.billingType === "one_time") {
        setupInr += subtotal;
      } else {
        monthlyInr += subtotal;
      }
      selectedAddons.push({ key: addon.key, label: addon.label, qty, subtotalInr: subtotal, billingType: addon.billingType });
    }

    return { setupInr, monthlyInr, hasCustomQuote, selectedAddons };
  }, [addons, quantities, selectedPkg]);

  const briefQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedPkg) params.set("package", selectedPkg.slug);
    const addonPairs = totals.selectedAddons
      .filter((a) => a.qty > 0)
      .map((a) => `${a.key}:${a.qty}`);
    if (addonPairs.length > 0) params.set("addons", addonPairs.join(","));
    return `/brief?${params.toString()}`;
  }, [selectedPkg, totals.selectedAddons]);

  const setupDisplay = formatPrice(totals.setupInr);
  const monthlyDisplay = formatPrice(totals.monthlyInr);

  return (
    <section
      id="calculator"
      className="border-b border-border bg-[#FAF9FE] py-20 sm:py-24"
    >
      <Container size="wide">
        <div className="flex flex-col gap-3 border-b border-[#E6E4F0] pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#6D28D9]">
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Package Estimator</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase text-[#111018] sm:text-3xl">
              Compare Plans &amp; Build Your Estimate
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#4A4958]">
            Prices recalculate live in <strong>{currency}</strong> (base INR). Indicative estimate only — final quotations are recalculated and verified server-side by STARKVEN.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#E6E4F0] bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E6E4F0] bg-[#F4F0FF]/60 text-[#111018]">
                <th className="p-4 font-semibold">Deliverable / Feature</th>
                {packages.map((p) => (
                  <th key={p.id} className="p-4 text-center font-display text-sm font-bold">
                    {p.name}
                    {p.recommended ? (
                      <span className="ml-2 rounded-full bg-[#6D28D9] px-2 py-0.5 font-mono text-[9px] uppercase text-white">
                        Best
                      </span>
                    ) : null}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E4F0]/70 text-[#4A4958]">
              <tr>
                <td className="p-4 font-medium text-[#111018]">One-time setup fee</td>
                {packages.map((p) => (
                  <td key={p.id} className="p-4 text-center font-mono font-semibold text-[#111018]">
                    {formatPrice(p.setupFeeInr).display}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#111018]">Monthly service fee</td>
                {packages.map((p) => (
                  <td key={p.id} className="p-4 text-center font-mono font-semibold text-[#6D28D9]">
                    {formatPrice(p.monthlyFeeInr).display}/mo
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#111018]">Website pages included</td>
                <td className="p-4 text-center">Up to 3 pages</td>
                <td className="p-4 text-center">Up to 5 pages</td>
                <td className="p-4 text-center">Up to 8 pages</td>
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#111018]">Instagram posts / Reels / X posts</td>
                <td className="p-4 text-center">12 / 5 / 12 monthly</td>
                <td className="p-4 text-center">12 / 5 / 12 monthly</td>
                <td className="p-4 text-center">12 / 5 / 12 monthly</td>
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#111018]">Active Instagram ad campaigns</td>
                <td className="p-4 text-center">—</td>
                <td className="p-4 text-center">1 campaign</td>
                <td className="p-4 text-center">Up to 2 campaigns</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Live Calculator Grid */}
        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#111018]">1. Select Base Package</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {packages.map((p) => {
                  const active = p.slug === selectedSlug;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedSlug(p.slug)}
                      className={cn(
                        "flex flex-col items-start rounded-xl border p-4 text-left transition-all cursor-pointer",
                        active
                          ? "border-2 border-[#6D28D9] bg-[#F4F0FF] shadow-sm"
                          : "border-[#E6E4F0] bg-white hover:border-[#6D28D9]/50"
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-[#6D28D9]">{p.code}</span>
                        {active ? <Check className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" /> : null}
                      </div>
                      <span className="mt-2 font-display text-sm font-bold text-[#111018]">{p.name}</span>
                      <span className="mt-1 font-mono text-xs text-[#4A4958]">
                        {formatPrice(p.monthlyFeeInr).display}/mo
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-[#111018]">2. Add Optional Services</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {addons.map((addon) => {
                  const qty = quantities[addon.key] ?? 0;
                  const isCustom = addon.pricingStatus === "requires_quotation";
                  return (
                    <div
                      key={addon.key}
                      className={cn(
                        "flex flex-col justify-between gap-3 rounded-xl border p-4",
                        qty > 0 ? "border-[#6D28D9] bg-[#F4F0FF]/50" : "border-[#E6E4F0] bg-white"
                      )}
                    >
                      <div>
                        <p className="text-xs font-bold text-[#111018]">{addon.label}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#4A4958]">
                          {addon.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="font-mono text-[11px] font-semibold text-[#6D28D9]">
                          {isCustom
                            ? "Custom quote"
                            : `${formatPrice(addon.unitPriceInr).display} / ${addon.unitLabel}`}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label={`Decrease ${addon.label}`}
                            onClick={() => updateQty(addon.key, -1, addon.maxQuantity)}
                            disabled={qty <= 0}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D1CCE6] bg-white text-[#111018] disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs font-bold text-[#111018]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${addon.label}`}
                            onClick={() => updateQty(addon.key, 1, addon.maxQuantity)}
                            disabled={qty >= addon.maxQuantity}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D1CCE6] bg-white text-[#111018] disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Estimate Summary */}
          <aside className="rounded-2xl border-2 border-[#6D28D9] bg-white p-6 shadow-[0_14px_36px_rgba(109,40,217,0.1)] h-fit lg:sticky lg:top-24 space-y-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#6D28D9]">
              Live Estimate Summary
            </p>
            <div className="border-b border-[#E6E4F0] pb-3">
              <p className="font-display text-lg font-bold text-[#111018]">{selectedPkg?.name}</p>
              <p className="text-[11px] text-[#4A4958]">
                Base setup: {formatPrice(selectedPkg?.setupFeeInr ?? 0).display} · Base monthly:{" "}
                {formatPrice(selectedPkg?.monthlyFeeInr ?? 0).display}/mo
              </p>
            </div>

            {totals.selectedAddons.length > 0 ? (
              <ul className="space-y-1.5 border-b border-[#E6E4F0] pb-3 text-[11px] text-[#4A4958]">
                {totals.selectedAddons.map((a) => (
                  <li key={a.key} className="flex items-center justify-between gap-2">
                    <span>
                      {a.qty}× {a.label}
                    </span>
                    <span className="font-mono font-semibold text-[#111018]">
                      {a.billingType === "custom_quote"
                        ? "TBD"
                        : formatPrice(a.subtotalInr).display}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[11px] text-[#717082]">No optional add-ons selected.</p>
            )}

            <div className="space-y-2 rounded-xl bg-[#FAF9FE] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#4A4958]">Estimated One-Time Setup</span>
                <span className="font-mono font-bold text-[#111018]">{setupDisplay.display}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#111018]">Estimated Monthly</span>
                <span className="font-mono text-lg font-bold text-[#6D28D9]">
                  {monthlyDisplay.display}/mo
                </span>
              </div>
            </div>

            {totals.hasCustomQuote ? (
              <p className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900">
                Custom quotation items selected — final pricing will be confirmed by STARKVEN after reviewing your brief.
              </p>
            ) : null}

            <p className="text-[10px] leading-relaxed text-[#717082]">
              Indicative estimate in {currency}. Third-party Meta ad spend, domains, and paid hosting upgrades are billed separately. Final total is recalculated server-side.
            </p>

            <Link
              href={briefQuery}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6D28D9] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#5B21B6]"
            >
              <span>Continue to Project Brief</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </Container>
    </section>
  );
}
