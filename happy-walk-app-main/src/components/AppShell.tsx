import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Home, Map, Users, Shield } from "lucide-react";

const tabs = [
  { to: "/", label: "Home", icon: Home },
  { to: "/walk", label: "Walk", icon: Map },
  { to: "/guardians", label: "Guardians", icon: Users },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-navy-950 text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[440px] flex-col">
        {/* Top status bar */}
        <header className="sticky top-0 z-50 flex items-center justify-between border-b border-white/5 bg-navy-950/85 px-5 py-4 backdrop-blur-md">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-amber">
              <Shield className="size-4 text-navy-950" strokeWidth={2.5} />
            </div>
            <span className="font-display text-xl uppercase italic tracking-tight">
              Sentinel
            </span>
          </Link>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
            <span className="size-1.5 animate-pulse rounded-full bg-safe" />
            <span className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground">
              Active
            </span>
          </div>
        </header>

        <main className="flex-1 px-5 pb-28 pt-6">{children}</main>

        {/* Bottom nav */}
        <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-[440px] -translate-x-1/2 border-t border-white/5 bg-navy-950/95 backdrop-blur-lg">
          <div className="flex items-center justify-around px-2 py-3">
            {tabs.map((t) => {
              const active = pathname === t.to;
              const Icon = t.icon;
              return (
                <Link
                  key={t.to}
                  to={t.to}
                  className={`flex flex-1 flex-col items-center gap-1 py-1 transition-colors ${
                    active ? "text-amber" : "text-muted-foreground"
                  }`}
                >
                  <Icon className="size-5" strokeWidth={active ? 2.5 : 2} />
                  <span className="text-[10px] font-semibold uppercase tracking-widest">
                    {t.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
