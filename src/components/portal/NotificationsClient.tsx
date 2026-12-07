"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";

export interface NotificationItemView {
  id: string;
  title: string;
  body: string;
  event_type?: string;
  href?: string | null;
  read_at?: string | null;
  created_at: string;
}

export function NotificationsClient({
  apiEndpoint,
  initialNotifications,
}: {
  apiEndpoint: string;
  initialNotifications: NotificationItemView[];
}) {
  const router = useRouter();
  const { locale, t } = usePreferences();
  const [items, setItems] = useState(initialNotifications);
  const [busy, setBusy] = useState(false);

  const unreadCount = items.filter((n) => !n.read_at).length;

  async function markAllRead() {
    setBusy(true);
    try {
      const res = await fetch(apiEndpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      if (res.ok) {
        const now = new Date().toISOString();
        setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at || now })));
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <div className="flex items-center gap-2.5">
          <Bell className="h-5 w-5 text-[#6D28D9]" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-[#111018]">
            {t("notifications.heading")} ({unreadCount} unread)
          </h1>
        </div>
        {unreadCount > 0 ? (
          <button
            type="button"
            disabled={busy}
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#6D28D9] px-4 py-2 text-xs font-semibold text-[#6D28D9] hover:bg-[#F4F0FF] disabled:opacity-50 cursor-pointer"
          >
            <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("notifications.markAllRead")}</span>
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          {t("notifications.empty")}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <article
              key={item.id}
              className={`rounded-2xl border p-5 text-xs ${
                item.read_at
                  ? "border-[#E6E4F0] bg-white"
                  : "border-[#C4B5FD] bg-[#F4F0FF]/50"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="font-display text-sm font-bold text-[#111018]">
                  {item.title}
                </p>
                <span className="font-mono text-[10px] text-[#717082]">
                  {new Date(item.created_at).toLocaleString(locale)}
                </span>
              </div>
              <p className="mt-1 text-[#4A4958]">{item.body}</p>
              {item.href ? (
                <div className="mt-2">
                  <Link
                    href={item.href}
                    className="font-semibold text-[#6D28D9] hover:underline"
                  >
                    {t("common.open")} →
                  </Link>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
