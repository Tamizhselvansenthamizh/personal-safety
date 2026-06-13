import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/arrived")({
  head: () => ({
    meta: [
      { title: "Arrived Safely — Sentinel" },
      { name: "description", content: "You arrived safely. Guardians notified." },
    ],
  }),
  component: Arrived,
});

function Arrived() {
  return (
    <div className="min-h-screen bg-navy-950 px-5 py-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[440px] flex-col">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="relative">
            <div className="absolute inset-0 animate-ping rounded-full bg-safe/20" />
            <div className="relative flex size-28 items-center justify-center rounded-full bg-safe shadow-[0_20px_60px_-15px_oklch(0.72_0.17_160_/_0.6)] ring-8 ring-safe/15">
              <Check className="size-12 text-navy-950" strokeWidth={3} />
            </div>
          </div>

          <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.3em] text-amber">
            Walk Complete
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight">
            You arrived<br />safely.
          </h1>
          <p className="mt-3 max-w-[28ch] text-sm text-muted-foreground">
            Marcus and Sarah have been notified you reached North Station at 11:42 PM.
          </p>

          <div className="mt-10 grid w-full grid-cols-3 gap-2">
            <Stat label="Distance" value="0.8mi" />
            <Stat label="Duration" value="18m" />
            <Stat label="Pace" value="4.1mph" />
          </div>
        </div>

        <Link
          to="/"
          className="mt-8 flex items-center justify-center gap-2 rounded-2xl bg-amber py-5 text-sm font-bold uppercase tracking-widest text-navy-950 transition-transform active:scale-[0.98]"
        >
          End Session <ArrowRight className="size-4" strokeWidth={2.5} />
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-navy-900 p-3">
      <p className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-lg tracking-mono">{value}</p>
    </div>
  );
}
