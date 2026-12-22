"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#FAF9FE] p-6 text-[#111018] font-sans">
        <div className="max-w-md w-full rounded-3xl border border-[#E6E4F0] bg-white p-8 text-center space-y-4">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#6D28D9]">
            STARKVEN Technologies
          </p>
          <h1 className="text-xl font-bold">Application recovery needed</h1>
          <p className="text-sm text-[#4A4958]">
            An unexpected application error occurred. Reload to restore your session safely.
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-[#6D28D9] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
          >
            Reload Workspace
          </button>
        </div>
      </body>
    </html>
  );
}
