"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Container } from "~/components/ui/Container";

import { DATA_VERSION } from "~/config/game-version";

import { useHeaderScroll } from "~/hooks/useHeaderScroll";

import { cn } from "~/utils/cn";

const subNavLinks = [
  { href: "/build-planner/equipment", label: "Equipment" },
  { href: "/build-planner/skills", label: "Skills" },
  { href: "/build-planner/stats", label: "Stats" },
  { href: "/build-planner/notes", label: "Notes" },
  { href: "/build-planner/import-export", label: "Import/Export" },
];

export default function BuildPlannerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isVisible = useHeaderScroll();

  // Content clears nav (48/64px) + sub-nav (48px) + search bar (45px) at every breakpoint (PD.11).
  return (
    <div className="min-h-screen pt-12 sm:pt-16">
        <div
          className={cn(
            "fixed top-12 sm:top-16 left-0 right-0 h-12 bg-background/95 backdrop-blur-md border-b border-border/50 z-20 transition-all duration-300",
            // Hidden: slide up by its own top offset plus height so no strip is left under the search bar.
            !isVisible ? "-translate-y-24 sm:-translate-y-28" : "translate-y-0"
          )}
        >
          <Container size="xl" noPadding>
            <div className="h-full flex items-center justify-start gap-6 px-4 sm:px-6 lg:px-8 overflow-x-auto no-scrollbar">
              {subNavLinks.map(({ href, label }) => {
                const isActive =
                  pathname === href || (pathname?.startsWith(href + "/") ?? false);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "text-sm font-medium transition-colors duration-200 relative group h-full flex items-center py-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
                      isActive ? "text-primary" : "text-foreground/70 hover:text-foreground"
                    )}
                  >
                    {label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-[2px] bg-primary" />
                    )}
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-primary scale-x-0 group-hover:scale-x-100 transition-transform duration-200" />
                  </Link>
                );
              })}
              <span className="ml-auto shrink-0 px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-full">
                Data: {DATA_VERSION.buildPlanner}
              </span>
            </div>
          </Container>
        </div>
        {children}
      </div>
  );
}
