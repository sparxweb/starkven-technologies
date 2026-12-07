import { SUPPORTED_CURRENCIES, type SupportedCurrency } from "@/config/locale";

export interface ExchangeRateSnapshot {
  base: "INR";
  available: boolean;
  rates: Partial<Record<SupportedCurrency, number>> | null;
  source: string | null;
  updatedAt: string | null;
}

const CACHE_TTL_MS = 60 * 60 * 1000;
let cachedSnapshot: { snapshot: ExchangeRateSnapshot; expiresAt: number } | null = null;

export async function getInrExchangeRates(): Promise<ExchangeRateSnapshot> {
  if (cachedSnapshot && Date.now() < cachedSnapshot.expiresAt) {
    return cachedSnapshot.snapshot;
  }

  const endpoint =
    process.env.EXCHANGE_RATE_API_URL?.trim() ||
    "https://open.er-api.com/v6/latest/INR";

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(endpoint, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`Exchange rate provider HTTP ${res.status}`);
    }

    const payload = (await res.json()) as {
      rates?: Record<string, number>;
      time_last_update_utc?: string;
    };

    const rawRates = payload.rates;
    if (!rawRates || typeof rawRates.USD !== "number") {
      throw new Error("Invalid exchange rate response payload");
    }

    const filtered: Partial<Record<SupportedCurrency, number>> = { INR: 1 };
    for (const curr of SUPPORTED_CURRENCIES) {
      const rate = rawRates[curr.code];
      if (typeof rate === "number" && Number.isFinite(rate) && rate > 0) {
        filtered[curr.code] = rate;
      }
    }

    const snapshot: ExchangeRateSnapshot = {
      base: "INR",
      available: true,
      rates: filtered,
      source: "open.er-api.com",
      updatedAt: payload.time_last_update_utc ?? new Date().toISOString(),
    };

    cachedSnapshot = {
      snapshot,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };

    return snapshot;
  } catch {
    return {
      base: "INR",
      available: false,
      rates: null,
      source: null,
      updatedAt: null,
    };
  }
}

export function formatCanonicalInr(amountInr: number, locale = "en-IN"): string {
  return `₹${Math.round(amountInr).toLocaleString(locale)}`;
}

export function formatCurrencyAmount(
  amountInr: number,
  targetCurrency: SupportedCurrency,
  snapshot: ExchangeRateSnapshot | null,
  displayLocale?: string
): {
  display: string;
  converted: boolean;
  effectiveCurrency: SupportedCurrency;
  rateUsed: number | null;
} {
  if (
    targetCurrency === "INR" ||
    !snapshot?.available ||
    !snapshot.rates ||
    typeof snapshot.rates[targetCurrency] !== "number"
  ) {
    return {
      display: formatCanonicalInr(amountInr, displayLocale || "en-IN"),
      converted: false,
      effectiveCurrency: "INR",
      rateUsed: 1,
    };
  }

  const rate = snapshot.rates[targetCurrency]!;
  const meta = SUPPORTED_CURRENCIES.find((c) => c.code === targetCurrency)!;
  const convertedValue = Number((amountInr * rate).toFixed(meta.decimals));
  const numberLocale = displayLocale || meta.locale;

  try {
    const formatted = new Intl.NumberFormat(numberLocale, {
      style: "currency",
      currency: targetCurrency,
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    }).format(convertedValue);

    return {
      display: formatted,
      converted: true,
      effectiveCurrency: targetCurrency,
      rateUsed: rate,
    };
  } catch {
    return {
      display: `${meta.symbol} ${convertedValue.toLocaleString(numberLocale)}`,
      converted: true,
      effectiveCurrency: targetCurrency,
      rateUsed: rate,
    };
  }
}
