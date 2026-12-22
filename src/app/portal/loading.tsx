export default function PortalLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-6 animate-pulse"
    >
      <span className="sr-only">Loading client portal…</span>
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-3">
        <div className="h-3 w-36 rounded bg-[#E6E4F0]" />
        <div className="h-7 w-72 rounded-lg bg-[#E6E4F0]" />
        <div className="h-4 w-96 max-w-full rounded bg-[#FAF9FE]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((slot) => (
          <div
            key={slot}
            className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-[#E6E4F0]" />
            <div className="h-6 w-20 rounded bg-[#F4F0FF]" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-3">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="h-12 w-full rounded-xl bg-[#FAF9FE]" />
        ))}
      </div>
    </div>
  );
}
