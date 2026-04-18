"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MobileNavIcon } from "@/components/dashboard/mobile-nav-icons";
import { isMobileBottomTabActive, type MobileNavTab } from "@/lib/navigation/dashboard-navigation";
import { cn } from "@/lib/utils";

type MobileBottomNavProps = {
  tabs: MobileNavTab[];
  moreRoutePrefixes: string[];
};

export function MobileBottomNav({ tabs, moreRoutePrefixes }: MobileBottomNavProps) {
  const pathname = usePathname() || "";

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/80 bg-[#1e2530]/95 backdrop-blur-md lg:hidden"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom, 0px))" }}
      aria-label="Main"
    >
      <ul className="mx-auto flex w-full max-w-3xl items-stretch justify-around gap-0 px-2 pt-1 sm:px-4 md:max-w-4xl md:px-6">
        {tabs.map((tab) => {
          const active = isMobileBottomTabActive(pathname, tab, moreRoutePrefixes);
          return (
            <li key={tab.href} className="min-w-0 flex-1">
              <Link
                href={tab.href}
                className={cn(
                  "touch-manipulation flex min-h-[3.25rem] flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-semibold leading-tight transition-colors sm:text-xs md:min-h-[3.5rem] md:text-sm",
                  active ? "text-white" : "text-muted hover:text-white",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors md:h-10 md:w-10",
                    active ? "bg-accent text-white" : "bg-slate-800/80 text-slate-300",
                  )}
                >
                  <MobileNavIcon id={tab.iconId} className={active ? "text-white" : "text-slate-200"} />
                </span>
                <span className="line-clamp-2 text-center">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
