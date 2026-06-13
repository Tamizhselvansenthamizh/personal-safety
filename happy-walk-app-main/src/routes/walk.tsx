import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { MapMock } from "@/components/MapMock";
import { Plus, Minus, Crosshair, X, Activity, Volume2, Send, MapPin } from "lucide-react";
import { getPrimary, type Guardian } from "@/lib/guardians";
import { watchLocation, shareLocationWith, mapsLink, type Coords } from "@/lib/location";

export const Route = createFileRoute("/walk")({
  head: () => ({
    meta: [
      { title: "Active Walk — Sentinel" },
      { name: "description", content: "Live tracking with guardians watching your route." },
    ],
  }),
  component: Walk,
});

function Walk() {
  const navigate = useNavigate();
  const [seconds, setSeconds] = useState(0);
  const [coords, setCoords] = useState<Coords | null>(null);
  const [primary, setPrimary] = useState<Guardian | undefined>();
  const [lastShared, setLastShared] = useState<number | null>(null);
  const lastAutoShare = useRef<number>(Date.now());

  useEffect(() => {
    setPrimary(getPrimary());
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Live geolocation watch
  useEffect(() => {
    const stop = watchLocation((c) => {
      setCoords(c);

      // Auto re-share to backend every 5 minutes
      if (!primary) return;
      if (Date.now() - lastAutoShare.current <= 5 * 60 * 1000) return;

      lastAutoShare.current = Date.now();
      shareLocationWith(primary.phone, primary.name, c)
        .then(() => setLastShared(Date.now()))
        .catch(() => {
          // ignore backend/share failures; UI will keep updating coords
        });
    });

    return stop;
  }, [primary]);

  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");

  async function resend() {
    if (!coords || !primary) return;
    await shareLocationWith(primary.phone, primary.name, coords);
    setLastShared(Date.now());
  }

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header status */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber">
              Live Tracking
            </p>
            <h1 className="mt-1 font-display text-2xl leading-tight">
              {primary ? `${primary.name} is watching` : "Walk in progress"}
            </h1>
          </div>
          <Link
            to="/arrived"
            className="flex size-10 items-center justify-center rounded-xl border border-alert/30 bg-alert/10 text-alert"
            aria-label="End walk"
          >
            <X className="size-4" strokeWidth={2.5} />
          </Link>
        </div>

        {/* Map */}
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/5">
          <MapMock />

          {/* top overlay */}
          <div className="absolute left-3 right-3 top-3 flex flex-col gap-2">
            <div className="rounded-xl border border-white/10 bg-navy-950/85 px-3 py-2 backdrop-blur-md">
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Current Coordinates
              </p>
              <p className="text-sm font-semibold tracking-mono">
                {coords
                  ? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`
                  : "Acquiring GPS…"}
              </p>
            </div>
            <div className="flex items-center gap-2 self-start rounded-full border border-amber/30 bg-amber/10 px-3 py-1.5 backdrop-blur-md">
              <span className="size-1.5 animate-pulse rounded-full bg-amber" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber">
                {coords ? `±${Math.round(coords.accuracy)}m accuracy` : "Locating"}
              </span>
            </div>
          </div>

          {/* Map controls */}
          <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-2">
            <button className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-navy-950/85 backdrop-blur-md">
              <Plus className="size-4" />
            </button>
            <button className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-navy-950/85 backdrop-blur-md">
              <Minus className="size-4" />
            </button>
            <button className="flex size-10 items-center justify-center rounded-xl bg-amber text-navy-950 shadow-lg shadow-amber/20">
              <Crosshair className="size-4" strokeWidth={2.5} />
            </button>
          </div>

          {/* progress / open in maps */}
          <div className="absolute bottom-3 left-3 right-3 rounded-2xl border border-white/10 bg-navy-950/90 p-4 backdrop-blur-md">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Last update
              </span>
              <span className="text-[10px] font-bold tracking-mono text-amber">
                {coords ? new Date(coords.ts).toLocaleTimeString() : "—"}
              </span>
            </div>
            {coords && (
              <a
                href={mapsLink(coords)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs font-medium text-amber underline-offset-2 hover:underline"
              >
                <MapPin className="size-3.5" /> Open my position in Maps
              </a>
            )}
          </div>
        </div>

        {/* Stat row */}
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Elapsed" value={`${mins}:${secs}`} />
          <Stat label="Last shared" value={lastShared ? new Date(lastShared).toLocaleTimeString().slice(0, 5) : "Auto"} />
          <Stat label="Status" value="Live" />
        </div>

        {/* Resend location */}
        <button
          onClick={resend}
          disabled={!coords || !primary}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-amber/30 bg-amber/10 py-4 text-sm font-bold uppercase tracking-widest text-amber disabled:opacity-50"
        >
          <Send className="size-4" />
          {primary ? `Resend location to ${primary.name.split(" ")[0]}` : "No guardian set"}
        </button>

        {/* Audio + safety score */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/5 bg-navy-900 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Volume2 className="size-3.5 text-amber" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Audio Monitor
              </p>
            </div>
            <div className="flex items-end gap-1">
              {[4, 6, 9, 7, 5, 8, 4, 6, 3].map((h, i) => (
                <div
                  key={i}
                  className="w-1 rounded-full bg-amber"
                  style={{ height: `${h * 3}px`, opacity: 0.4 + h / 15 }}
                />
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-white/5 bg-navy-900 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Activity className="size-3.5 text-safe" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Safety Score
              </p>
            </div>
            <p className="font-display text-2xl uppercase italic">Elite</p>
            <p className="text-[10px] font-bold tracking-widest text-safe">+4.2%</p>
          </div>
        </div>

        {/* End walk */}
        <button
          onClick={() => navigate({ to: "/arrived" })}
          className="w-full rounded-2xl bg-amber py-4 text-sm font-bold uppercase tracking-widest text-navy-950 transition-transform active:scale-[0.98]"
        >
          End Walk Safely
        </button>
      </div>
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-navy-900 p-3 text-center">
      <p className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-lg tracking-mono">{value}</p>
    </div>
  );
}
