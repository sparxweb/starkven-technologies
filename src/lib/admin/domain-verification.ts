export interface DomainDnsRecordView {
  recordType: string;
  name: string;
  value: string;
  status: string;
}

export interface DomainVerificationReport {
  checkedAtIso: string;
  siteUrl: string;
  siteDomain: string;
  siteHttpsReady: boolean;
  emailFromConfigured: boolean;
  emailDomain: string | null;
  resendKeyConfigured: boolean;
  providerStatus:
    | "verified"
    | "pending"
    | "failed"
    | "not_registered"
    | "configuration_required"
    | "provider_error";
  statusMessage: string;
  records: DomainDnsRecordView[];
  manualSetupSteps: string[];
}

export function extractEmailDomain(emailFromRaw: string | undefined): string | null {
  const raw = emailFromRaw?.trim() || "";
  if (!raw) return null;
  const angleMatch = raw.match(/<([^>]+)>/);
  const address = (angleMatch ? angleMatch[1] : raw).trim();
  const atIndex = address.lastIndexOf("@");
  if (atIndex === -1) return null;
  const domain = address.slice(atIndex + 1).trim().toLowerCase();
  return domain || null;
}

export function extractSiteDomain(siteUrlRaw: string | undefined): {
  siteUrl: string;
  siteDomain: string;
  isHttps: boolean;
  isLocalhost: boolean;
} {
  const siteUrl = (siteUrlRaw?.trim() || "http://localhost:3000").replace(/\/+$/, "");
  try {
    const parsed = new URL(siteUrl);
    const host = parsed.hostname.toLowerCase();
    return {
      siteUrl,
      siteDomain: host,
      isHttps: parsed.protocol === "https:",
      isLocalhost: host === "localhost" || host === "127.0.0.1",
    };
  } catch {
    return {
      siteUrl,
      siteDomain: "invalid-url",
      isHttps: false,
      isLocalhost: false,
    };
  }
}

export async function verifyConfiguredDomains(): Promise<DomainVerificationReport> {
  const checkedAtIso = new Date().toISOString();
  const siteInfo = extractSiteDomain(process.env.NEXT_PUBLIC_SITE_URL);
  const emailFromRaw = process.env.EMAIL_FROM?.trim() || "";
  const emailDomain = extractEmailDomain(emailFromRaw);
  const resendKey = process.env.RESEND_API_KEY?.trim() || "";

  const defaultSteps = [
    "Add and verify a custom sender domain in Resend Dashboard -> Domains (avoid onboarding-only shared domains in production).",
    "Publish the exact SPF (TXT), DKIM (TXT/CNAME), and DMARC DNS records returned by Resend on your authoritative DNS provider.",
    "Configure NEXT_PUBLIC_SITE_URL with your production https:// origin and align Supabase Auth Site URL & Redirect URLs.",
  ];

  if (!resendKey || !emailDomain) {
    const missing = [!resendKey ? "RESEND_API_KEY" : "", !emailDomain ? "EMAIL_FROM" : ""]
      .filter(Boolean)
      .join(" and ");
    return {
      checkedAtIso,
      siteUrl: siteInfo.siteUrl,
      siteDomain: siteInfo.siteDomain,
      siteHttpsReady: siteInfo.isHttps && !siteInfo.isLocalhost,
      emailFromConfigured: Boolean(emailFromRaw),
      emailDomain,
      resendKeyConfigured: Boolean(resendKey),
      providerStatus: "configuration_required",
      statusMessage: `Configuration required: set ${missing} on the server to verify transactional sender DNS status via Resend.`,
      records: [],
      manualSetupSteps: defaultSteps,
    };
  }

  try {
    const listRes = await fetch("https://api.resend.com/domains", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const listData = (await listRes.json().catch(() => ({}))) as {
      data?: Array<{
        id: string;
        name: string;
        status: string;
      }>;
      message?: string;
    };

    if (!listRes.ok) {
      return {
        checkedAtIso,
        siteUrl: siteInfo.siteUrl,
        siteDomain: siteInfo.siteDomain,
        siteHttpsReady: siteInfo.isHttps && !siteInfo.isLocalhost,
        emailFromConfigured: true,
        emailDomain,
        resendKeyConfigured: true,
        providerStatus: "provider_error",
        statusMessage:
          listData.message ||
          `Resend Domains API returned HTTP ${listRes.status}. Verify API key permissions (domains:read).`,
        records: [],
        manualSetupSteps: defaultSteps,
      };
    }

    const match = (listData.data ?? []).find(
      (d) => d.name.toLowerCase() === emailDomain
    );

    if (!match) {
      return {
        checkedAtIso,
        siteUrl: siteInfo.siteUrl,
        siteDomain: siteInfo.siteDomain,
        siteHttpsReady: siteInfo.isHttps && !siteInfo.isLocalhost,
        emailFromConfigured: true,
        emailDomain,
        resendKeyConfigured: true,
        providerStatus: "not_registered",
        statusMessage: `Sender domain "${emailDomain}" was not found in your Resend account. Add the domain in Resend -> Domains or check EMAIL_FROM.`,
        records: [],
        manualSetupSteps: defaultSteps,
      };
    }

    // Fetch full domain detail to read exact DNS records required/verified
    const detailRes = await fetch(`https://api.resend.com/domains/${match.id}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    const detailData = (await detailRes.json().catch(() => ({}))) as {
      status?: string;
      records?: Array<{
        record?: string;
        type?: string;
        name?: string;
        value?: string;
        status?: string;
      }>;
    };

    const rawStatus = (detailData.status || match.status || "pending").toLowerCase();
    const mappedStatus: DomainVerificationReport["providerStatus"] =
      rawStatus === "verified"
        ? "verified"
        : rawStatus === "failed" || rawStatus === "temporary_failure"
          ? "failed"
          : "pending";

    const records: DomainDnsRecordView[] = Array.isArray(detailData.records)
      ? detailData.records.map((r) => ({
          recordType: String(r.type || r.record || "TXT"),
          name: String(r.name || ""),
          value: String(r.value || ""),
          status: String(r.status || rawStatus),
        }))
      : [];

    return {
      checkedAtIso,
      siteUrl: siteInfo.siteUrl,
      siteDomain: siteInfo.siteDomain,
      siteHttpsReady: siteInfo.isHttps && !siteInfo.isLocalhost,
      emailFromConfigured: true,
      emailDomain,
      resendKeyConfigured: true,
      providerStatus: mappedStatus,
      statusMessage:
        mappedStatus === "verified"
          ? `Resend confirmed sender domain "${emailDomain}" is verified.`
          : `Resend reports domain "${emailDomain}" status as "${rawStatus}". Complete DNS records below before production dispatch.`,
      records,
      manualSetupSteps: defaultSteps,
    };
  } catch (err) {
    return {
      checkedAtIso,
      siteUrl: siteInfo.siteUrl,
      siteDomain: siteInfo.siteDomain,
      siteHttpsReady: siteInfo.isHttps && !siteInfo.isLocalhost,
      emailFromConfigured: true,
      emailDomain,
      resendKeyConfigured: true,
      providerStatus: "provider_error",
      statusMessage:
        err instanceof Error
          ? `Unable to reach Resend Domains API: ${err.message}`
          : "Network error checking Resend domain status.",
      records: [],
      manualSetupSteps: defaultSteps,
    };
  }
}
