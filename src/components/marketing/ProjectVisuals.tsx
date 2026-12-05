"use client";

import {
  Bot,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Sparkles,
  TrendingUp,
  UserCheck,
  UtensilsCrossed,
} from "lucide-react";

export function BusinessIntelligenceMockup() {
  const rows = [
    { channel: "Organic Search", leads: "54", share: "38%" },
    { channel: "Instagram Ads", leads: "49", share: "35%" },
    { channel: "Direct & WhatsApp", leads: "39", share: "27%" },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F7F4FF] to-[#EDE7FF] p-4 sm:p-5 text-[#111018]">
      <div className="flex items-center justify-between border-b border-[#D1CCE6] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#7C3AED]" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111018]">
            Business Intelligence
          </span>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[9px] font-semibold text-[#6D28D9] border border-[#D1CCE6]">
          Channel Attribution
        </span>
      </div>

      <div className="space-y-1.5 py-2">
        {rows.map((row) => (
          <div
            key={row.channel}
            className="flex items-center justify-between rounded-xl border border-[#E6E4F0] bg-white px-3 py-2"
          >
            <span className="text-xs font-semibold text-[#111018]">{row.channel}</span>
            <div className="flex items-center gap-3 font-mono text-[10px]">
              <span className="text-[#4A4958]">{row.leads} leads</span>
              <span className="rounded bg-[#F4F0FF] px-1.5 py-0.5 font-bold text-[#6D28D9]">
                {row.share}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-[10px] font-mono text-[#717082]">
        <span>Clean CSV / Excel Model</span>
        <span className="font-semibold text-[#6D28D9]">Monthly Executive View</span>
      </div>
    </div>
  );
}

export function PowerBIMockup() {
  const bars = [
    { label: "W1", val: 48 },
    { label: "W2", val: 64 },
    { label: "W3", val: 58 },
    { label: "W4", val: 76 },
    { label: "W5", val: 84 },
    { label: "W6", val: 92 },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#FAF8FF] to-[#F1ECFF] p-4 sm:p-5 text-[#111018]">
      <div className="flex items-center justify-between border-b border-[#E6E4F0] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#6D28D9]" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111018]">
            Sales &amp; KPI Analytics
          </span>
        </div>
        <span className="rounded-full bg-[#F3EEFF] px-2.5 py-0.5 font-mono text-[9px] font-semibold text-[#6D28D9]">
          Weekly Refresh
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 py-2">
        <div className="rounded-xl border border-[#E6E4F0] bg-white p-2.5 shadow-2xs">
          <p className="font-mono text-[9px] uppercase text-[#717082]">Enquiries</p>
          <p className="mt-0.5 font-display text-sm font-bold text-[#111018] sm:text-base">
            142
          </p>
          <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-emerald-600">
            <TrendingUp className="h-2.5 w-2.5" aria-hidden="true" /> +18%
          </span>
        </div>
        <div className="rounded-xl border border-[#E6E4F0] bg-white p-2.5 shadow-2xs">
          <p className="font-mono text-[9px] uppercase text-[#717082]">Qualified</p>
          <p className="mt-0.5 font-display text-sm font-bold text-[#6D28D9] sm:text-base">
            64%
          </p>
          <span className="text-[9px] text-[#717082]">Sample KPI</span>
        </div>
        <div className="rounded-xl border border-[#E6E4F0] bg-white p-2.5 shadow-2xs">
          <p className="font-mono text-[9px] uppercase text-[#717082]">Data Clean</p>
          <p className="mt-0.5 font-display text-sm font-bold text-[#111018] sm:text-base">
            99.2%
          </p>
          <span className="text-[9px] text-[#717082]">Automated ETL</span>
        </div>
      </div>

      <div className="rounded-xl border border-[#E6E4F0] bg-white p-3">
        <div className="flex items-end justify-between gap-2 h-16 sm:h-20">
          {bars.map((b) => (
            <div key={b.label} className="flex flex-1 flex-col items-center gap-1 h-full justify-end">
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-[#6D28D9] to-[#A855F7]"
                style={{ height: `${b.val}%` }}
              />
              <span className="font-mono text-[8px] text-[#717082]">{b.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RestaurantMockup() {
  const dishes = [
    { name: "Artisan Wood-Fired Flatbread", tag: "Signature", price: "₹480" },
    { name: "Spiced Citrus Paneer Bowl", tag: "Chef Pick", price: "₹420" },
    { name: "Private Dining & Events", tag: "Enquiry", price: "Custom" },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#FDFBFE] to-[#F4F0FF] p-4 sm:p-5 text-[#111018]">
      <div className="flex items-center justify-between border-b border-[#E6E4F0] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#F3EEFF] text-[#6D28D9]">
            <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="font-display text-xs font-bold uppercase tracking-wide">
            Hospitality Digital Menu
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] bg-white px-2.5 py-0.5 text-[9px] font-semibold text-[#4A4958]">
          <Clock className="h-2.5 w-2.5 text-[#6D28D9]" aria-hidden="true" /> Open 12–11 PM
        </span>
      </div>

      <div className="space-y-2 py-2">
        {dishes.map((dish) => (
          <div
            key={dish.name}
            className="flex items-center justify-between rounded-xl border border-[#E6E4F0] bg-white px-3 py-2"
          >
            <div>
              <p className="text-xs font-semibold text-[#111018]">{dish.name}</p>
              <span className="font-mono text-[9px] uppercase text-[#6D28D9]">
                {dish.tag}
              </span>
            </div>
            <span className="font-mono text-xs font-bold text-[#111018]">
              {dish.price}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-xl bg-[#6D28D9] px-3.5 py-2 text-white">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold">
          <MapPin className="h-3 w-3" aria-hidden="true" /> Direct Table &amp; Event Booking
        </span>
        <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-[9px] font-bold">
          Reserve
        </span>
      </div>
    </div>
  );
}

export function AISupportMockup() {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F9F6FF] to-[#EFE8FF] p-4 sm:p-5 text-[#111018]">
      <div className="flex items-center justify-between border-b border-[#E6E4F0] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-[#6D28D9] to-[#A855F7] text-white shadow-xs">
            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-xs font-bold leading-none">
              AI Support Agent
            </p>
            <p className="mt-0.5 font-mono text-[9px] text-[#6D28D9]">
              Grounded FAQ · Usage Capped
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono text-[9px] font-semibold text-emerald-700">
          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> Classified: Scope
        </span>
      </div>

      <div className="space-y-2 py-2">
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-xs border border-[#E6E4F0] bg-white px-3 py-2 text-[11px] text-[#4A4958] shadow-2xs">
          <span className="inline-flex items-center gap-1 font-mono text-[9px] font-semibold text-[#717082]">
            <MessageSquare className="h-2.5 w-2.5" aria-hidden="true" /> Visitor Query
          </span>
          <p className="mt-0.5 text-[#111018]">
            Do your monthly packages include 12 Instagram posts, 5 Reels/Shorts, 12 X posts, and Instagram ads?
          </p>
        </div>

        <div className="max-w-[90%] rounded-2xl rounded-bl-xs border border-[#D1CCE6] bg-[#F4F0FF] px-3 py-2 text-[11px] text-[#111018]">
          <p className="font-mono text-[9px] font-bold uppercase text-[#6D28D9]">
            Verified Grounded Reply
          </p>
          <p className="mt-0.5 text-[#4A4958]">
            Yes — Launch, Growth &amp; Gold all include 12 IG posts, 5 shared Reels/Shorts, and 12 X posts; Growth &amp; Gold include Instagram ad management.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E4F0] pt-2">
        <span className="inline-flex items-center gap-1 font-mono text-[9px] font-semibold text-[#6D28D9]">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Lead Captured
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] bg-white px-2.5 py-0.5 font-mono text-[9px] font-semibold text-[#111018]">
          <UserCheck className="h-3 w-3 text-[#6D28D9]" aria-hidden="true" /> Human Handoff Ready
        </span>
      </div>
    </div>
  );
}
