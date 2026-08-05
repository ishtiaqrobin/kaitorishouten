import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

export function PageHeader({
  title,
  lead,
  crumbs,
}: {
  title: string;
  lead?: string;
  crumbs?: { label: string; to?: string }[];
}) {
  return (
    <section className="border-b border-border bg-band">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <nav className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            Home
          </Link>
          {crumbs?.map((crumb) => (
            <span key={crumb.label} className="flex items-center gap-2">
              <span aria-hidden>/</span>
              {crumb.to ? (
                <Link to={crumb.to as "/"} className="hover:text-primary">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-foreground">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {lead && <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{lead}</p>}
      </div>
    </section>
  );
}

export function SectionTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="mb-8 text-center">
      <h2 className="text-xl font-bold sm:text-2xl">{children}</h2>
      {sub && <p className="mt-2 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}
