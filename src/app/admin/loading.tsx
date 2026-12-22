export default function AdminLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-6 animate-pulse"
    >
      <span className="sr-only">Loading admin workspace…</span>
      <div className="space-y-2">
        <div className="h-3 w-32 rounded bg-[#E6E4F0]" />
        <div className="h-8 w-64 rounded-lg bg-[#E6E4F0]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((slot) => (
          <div
            key={slot}
            className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-[#E6E4F0]" />
            <div className="h-7 w-28 rounded bg-[#F4F0FF]" />
            <div className="h-3 w-20 rounded bg-[#E6E4F0]" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-4">
        <div className="h-4 w-44 rounded bg-[#E6E4F0]" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="h-10 w-full rounded-xl bg-[#FAF9FE]" />
          ))}
        </div>
      </div>
    </div>
  );
}
