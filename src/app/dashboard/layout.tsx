import type { ReactNode } from "react";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { getDashboardContext } from "@/lib/dashboard";
import { buildDashboardNavigation } from "@/lib/navigation/dashboard-navigation";

export default async function Layout({ children }: { children: ReactNode }) {
  const { locale, dictionary, profile } = await getDashboardContext();
  const { desktopNavItems, mobileTabs, moreRoutePrefixes } = buildDashboardNavigation(dictionary, profile);

  return (
    <DashboardLayout
      locale={locale}
      appName={dictionary.appName}
      signOutLabel={dictionary.dashboard.signOut}
      desktopNavItems={desktopNavItems}
      mobileTabs={mobileTabs}
      moreRoutePrefixes={moreRoutePrefixes}
    >
      {children}
    </DashboardLayout>
  );
}
