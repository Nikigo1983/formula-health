import type { ReactNode } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { getAdminContext } from "@/lib/admin";

export default async function Layout({ children }: { children: ReactNode }) {
  const { locale, dictionary } = await getAdminContext();

  return (
    <AdminLayout
      locale={locale}
      appName={dictionary.appName}
      adminLabel={dictionary.admin.label}
      signOutLabel={dictionary.dashboard.signOut}
      navItems={[
        { href: "/admin", label: dictionary.admin.nav.dashboard },
        { href: "/admin/clients", label: dictionary.admin.nav.clients },
        { href: "/admin/clients/new", label: dictionary.admin.nav.addClient },
      ]}
    >
      {children}
    </AdminLayout>
  );
}
