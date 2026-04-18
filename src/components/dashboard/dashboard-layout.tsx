import type { ReactNode } from "react";
import { LogoBlock } from "@/components/auth/logo-block";
import { DashboardLanguageSwitcher } from "@/components/dashboard/dashboard-language-switcher";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { MobileBottomNav } from "@/components/dashboard/mobile-bottom-nav";
import { LogoutButton } from "@/components/dashboard/logout-button";
import type { Locale } from "@/types/auth";
import type { MobileNavTab } from "@/lib/navigation/dashboard-navigation";

type DashboardLayoutProps = {
  children: ReactNode;
  locale: Locale;
  appName: string;
  signOutLabel: string;
  desktopNavItems: { href: string; label: string }[];
  mobileTabs: MobileNavTab[];
  moreRoutePrefixes: string[];
};

export function DashboardLayout({
  children,
  locale,
  appName,
  signOutLabel,
  desktopNavItems,
  mobileTabs,
  moreRoutePrefixes,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <header className="border-b border-border/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-3">
            <LogoBlock title={appName} />
            <div className="flex w-full shrink-0 items-center justify-end gap-2 sm:gap-3 lg:w-auto lg:justify-end">
              <DashboardLanguageSwitcher locale={locale} />
              <LogoutButton label={signOutLabel} />
            </div>
          </div>
          <div className="hidden lg:block">
            <DashboardNav items={desktopNavItems} />
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl px-4 py-5 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] sm:px-6 sm:py-6 lg:px-8 lg:pb-6">
        {children}
      </div>
      <MobileBottomNav tabs={mobileTabs} moreRoutePrefixes={moreRoutePrefixes} />
    </div>
  );
}
