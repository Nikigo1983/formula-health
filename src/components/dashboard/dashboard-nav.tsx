"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type DashboardNavItem = {
  href: string;
  label: string;
};

type DashboardNavProps = {
  items: DashboardNavItem[];
};

export function DashboardNav({ items }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <nav className="overflow-x-auto lg:overflow-visible">
      <ul className="flex flex-wrap gap-2 rounded-xl border border-border bg-card/60 p-1 lg:min-w-0">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium transition-colors",
                  isActive ? "bg-accent text-white" : "text-muted hover:text-white",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
