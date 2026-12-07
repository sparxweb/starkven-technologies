"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface ProfileFormProps {
  initialEmail: string;
  initialFullName: string;
  initialBusinessName: string;
  initialPhone: string;
  initialWebsiteUrl: string;
}

export function ProfileForm({
  initialEmail,
  initialFullName,
  initialBusinessName,
  initialPhone,
  initialWebsiteUrl,
}: ProfileFormProps) {
  const { language, t } = usePreferences();
  const isFr = language === "fr";

  const [fullName, setFullName] = useState(initialFullName);
  const [businessName, setBusinessName] = useState(initialBusinessName);
  const [phone, setPhone] = useState(initialPhone);
  const [websiteUrl, setWebsiteUrl] = useState(initialWebsiteUrl);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);

    try {
      const response = await fetch("/api/portal/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          businessName,
          phone,
          websiteUrl,
        }),
      });
      const payload = (await response.json()) as { ok?: boolean; message?: string };
      if (!response.ok || !payload.ok) {
        setError(
          payload.message ??
            (isFr ? "Impossible de mettre à jour le profil." : "Unable to update profile.")
        );
        return;
      }
      setSaved(true);
    } catch {
      setError(
        isFr
          ? "Erreur réseau lors de l'enregistrement du profil."
          : "Network error while saving profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {saved ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{t("profile.accountSaved")}</span>
        </div>
      ) : null}

      <Input
        label={isFr ? "E-mail du compte" : "Account Email"}
        name="email"
        value={initialEmail}
        disabled
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t("auth.fullNameLabel")}
          name="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <Input
          label={t("auth.businessNameLabel")}
          name="businessName"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={isFr ? "Numéro de téléphone" : "Phone Number"}
          name="phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <Input
          label={isFr ? "URL du site web" : "Website URL"}
          name="websiteUrl"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
        />
      </div>

      <Button type="submit" size="md" disabled={saving}>
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{t("profile.savingAccount")}</span>
          </>
        ) : (
          <span>{t("profile.saveAccount")}</span>
        )}
      </Button>
    </form>
  );
}
