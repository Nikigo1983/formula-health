"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type AdminNavProps = {
  items: { href: string; label: string }[];
};

export function AdminNav({ items }: AdminNavProps) {
  const pathname = usePathname();

  return (
    <nav className="overflow-x-auto">
      <ul className="flex min-w-max gap-2 rounded-xl border border-border bg-card/60 p-1">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium transition-colors",
                  active ? "bg-accent text-white" : "text-muted hover:text-white",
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
