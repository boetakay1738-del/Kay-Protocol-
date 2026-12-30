import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

const LINKS = [
  { to: "/", label: "Desk" },
  { to: "/analyze", label: "Analyze" },
  { to: "/history", label: "Journal" },
  { to: "/strategy", label: "Strategy" },
  { to: "/settings", label: "Settings" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <img src="/kay-brand.jpg" alt="" className="h-10 w-10 rounded-md object-cover" />
            <span className="leading-tight">
              <span className="block font-display text-sm tracking-[0.22em] text-fg">KAY PROTOCOL</span>
              <span className="block text-xs text-muted">Rule desk · no live feed</span>
            </span>
          </Link>
          <nav className="flex gap-1 overflow-x-auto">
            {LINKS.map((l) => {
              const on = path === l.to;
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`rounded-md px-3 py-2 text-sm ${on ? "bg-crimson text-bone" : "text-muted hover:bg-surface hover:text-fg"}`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}

export function Panel({ title, children, aside }: { title: string; children: ReactNode; aside?: string }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-4">
      <header className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg tracking-wide">{title}</h2>
        {aside ? <p className="text-xs text-muted">{aside}</p> : null}
      </header>
      {children}
    </section>
  );
}
