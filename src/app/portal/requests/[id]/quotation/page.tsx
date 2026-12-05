import { redirect } from "next/navigation";

export default async function PortalQuotationRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/portal/requests/${id}`);
}
