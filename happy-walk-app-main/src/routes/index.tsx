import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Phone, Navigation, ChevronRight, Radio, Loader2, MapPin } from "lucide-react";
import { getPrimary, getGuardians, type Guardian } from "@/lib/guardians";
import { getCurrentLocation, shareLocationWith } from "@/lib/location";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sentinel — SafeWalk" },
      { name: "description", content: "Start a safe walk, share live route, alert guardians instantly." },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [holding, setHolding] = useState(false);
  const [primary, setPrimary] = useState<Guardian | undefined>();
  const [hasContacts, setHasContacts] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => {
      setPrimary(getPrimary());
      setHasContacts(getGuardians().some((g) => g.phone));
    };
    refresh();
    window.addEventListener("sentinel:guardians", refresh);
    return () => window.removeEventListener("sentinel:guardians", refresh);
  }, []);

  async function startWalk() {
    setError(null);
    if (!primary) {
      navigate({ to: "/guardians", search: { setup: 1 } as never });
      return;
    }
    setStarting(true);
    try {
      const coords = await getCurrentLocation();
      await shareLocationWith(primary.phone, primary.name, coords);
      navigate({ to: "/walk" });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Couldn't get your location";
      setError(`${msg}. Enable location access and try again.`);
    } finally {
      setStarting(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Greeting */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber">
            Good evening
          </p>
          <h1 className="mt-1 font-display text-3xl leading-tight">
            Ready when you are,<br />
            <span className="text-muted-foreground">Maya.</span>
          </h1>
        </div>

        {/* SOS hold-to-trigger */}
        <section className="relative overflow-hidden rounded-3xl border border-white/5 bg-navy-900 p-6">
          <div className="absolute -right-16 -top-16 size-48 rounded-full bg-alert/10 blur-3xl" />
          <div className="relative space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-alert">
                Emergency
              </span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                Hold 3s
              </span>
            </div>

            <button
              onPointerDown={() => setHolding(true)}
              onPointerUp={() => setHolding(false)}
              onPointerLeave={() => setHolding(false)}
              className="group relative mx-auto flex aspect-square w-full max-w-[220px] items-center justify-center rounded-full bg-alert text-white shadow-[0_20px_60px_-15px_oklch(0.65_0.22_25_/_0.6)] transition-transform active:scale-95"
            >
              <span className="absolute inset-0 rounded-full ring-4 ring-alert/20" />
              <span className={`absolute inset-0 rounded-full ring-2 ring-alert ${holding ? "animate-ping" : ""}`} />
              <div className="relative text-center">
                <Radio className="mx-auto size-7" strokeWidth={2.5} />
                <p className="mt-2 font-display text-3xl uppercase tracking-tight">SOS</p>
                <p className="text-[10px] font-medium uppercase tracking-widest opacity-70">
                  Hold to alert
                </p>
              </div>
            </button>

            <p className="mx-auto max-w-[32ch] text-center text-xs leading-relaxed text-muted-foreground">
              Notifies all guardians and shares your live location instantly.
            </p>
          </div>
        </section>

        {/* Start walk CTA */}
        <button
          onClick={startWalk}
          disabled={starting}
          className="group flex w-full items-center justify-between rounded-2xl bg-amber p-5 text-navy-950 transition-transform active:scale-[0.98] disabled:opacity-70"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-navy-950/10">
              {starting ? (
                <Loader2 className="size-5 animate-spin" strokeWidth={2.5} />
              ) : (
                <Navigation className="size-5" strokeWidth={2.5} />
              )}
            </div>
            <div className="text-left">
              <p className="text-sm font-bold uppercase tracking-widest">
                {starting ? "Getting location…" : "Start Safe Walk"}
              </p>
              <p className="text-[11px] opacity-70">
                {primary
                  ? `Shares live location with ${primary.name}`
                  : "Add a guardian to begin"}
              </p>
            </div>
          </div>
          <ChevronRight className="size-5" strokeWidth={2.5} />
        </button>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-alert/30 bg-alert/10 p-3 text-xs text-alert">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!hasContacts && (
          <Link
            to="/guardians"
            className="block rounded-xl border border-amber/30 bg-amber/5 p-3 text-center text-[11px] font-medium uppercase tracking-widest text-amber"
          >
            Add a guardian's phone number to enable sharing
          </Link>
        )}

        {/* Quick tools */}
        <div className="grid grid-cols-2 gap-3">
          <button className="flex flex-col items-start gap-3 rounded-2xl border border-white/5 bg-navy-900 p-5 text-left transition-colors hover:bg-white/5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-white/5">
              <Phone className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold">Fake Call</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Exit a situation
              </p>
            </div>
          </button>
          <Link
            to="/guardians"
            className="flex flex-col items-start gap-3 rounded-2xl border border-white/5 bg-navy-900 p-5 text-left transition-colors hover:bg-white/5"
          >
            <div className="flex size-10 items-center justify-center rounded-xl bg-white/5">
              <Radio className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold">Guardians</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                {getGuardians().length} trusted contacts
              </p>
            </div>
          </Link>
        </div>

        {/* Recent destinations */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
              Recent Destinations
            </h2>
            <span className="text-[10px] font-medium uppercase tracking-widest text-amber">
              All
            </span>
          </div>
          {[
            { name: "Home", sub: "4.2 mi · 18 min walk", tag: "H" },
            { name: "North Station", sub: "0.8 mi · 11 min walk", tag: "N" },
            { name: "Sarah's Place", sub: "1.4 mi · 22 min walk", tag: "S" },
          ].map((d) => (
            <button
              key={d.name}
              onClick={startWalk}
              className="flex w-full items-center gap-3 rounded-2xl border border-white/5 bg-navy-900/60 p-4 text-left transition-colors hover:bg-navy-900"
            >
              <div className="flex size-10 items-center justify-center rounded-xl bg-amber-soft text-amber font-bold">
                {d.tag}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{d.name}</p>
                <p className="text-[11px] text-muted-foreground tracking-mono">{d.sub}</p>
              </div>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
          ))}
        </section>
      </div>
    </AppShell>
  );
}
