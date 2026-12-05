import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProjectConfigurator } from "@/components/portal/ProjectConfigurator";

export const metadata: Metadata = {
  title: "Configure Project Request",
  robots: { index: false, follow: false },
};

export default async function RequestProjectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const packageParam = typeof params.package === "string" ? params.package : null;

  const supabase = await createSupabaseServerClient();
  let fullName = "";
  let email = "";
  let businessName = "";
  let phone = "";
  let websiteUrl = "";

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email, business_name, phone, website_url")
        .eq("id", user.id)
        .maybeSingle();
      fullName = profile?.full_name ?? "";
      email = profile?.email ?? user.email ?? "";
      businessName = profile?.business_name ?? "";
      phone = profile?.phone ?? "";
      websiteUrl = profile?.website_url ?? "";
    }
  }

  return (
    <ProjectConfigurator
      initialPackageSlug={packageParam}
      defaultFullName={fullName}
      defaultEmail={email}
      defaultBusinessName={businessName}
      defaultPhone={phone}
      defaultWebsiteUrl={websiteUrl}
    />
  );
}
