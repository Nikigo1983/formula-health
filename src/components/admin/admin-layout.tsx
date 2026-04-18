import type { ReactNode } from "react";
import { LogoBlock } from "@/components/auth/logo-block";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { DashboardLanguageSwitcher } from "@/components/dashboard/dashboard-language-switcher";
import { AdminNav } from "@/components/admin/admin-nav";
import type { Locale } from "@/types/auth";

type AdminLayoutProps = {
  children: ReactNode;
  locale: Locale;
  appName: string;
  adminLabel: string;
  signOutLabel: string;
  navItems: { href: string; label: string }[];
};

export function AdminLayout({ children, locale, appName, adminLabel, signOutLabel, navItems }: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/70">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <LogoBlock title={appName} />
              <p className="text-center text-xs uppercase tracking-wide text-muted">{adminLabel}</p>
            </div>
            <div className="flex items-center gap-3">
              <DashboardLanguageSwitcher locale={locale} />
              <LogoutButton label={signOutLabel} />
            </div>
          </div>
          <AdminNav items={navItems} />
        </div>
      </header>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
}
