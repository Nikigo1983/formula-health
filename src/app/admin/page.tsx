import Link from "next/link";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/dashboard/section-header";
import { AdminSummaryCard } from "@/components/admin/admin-summary-card";
import { getAdminContext } from "@/lib/admin";

export default async function AdminPage() {
  const { dictionary, adminProfile, supabase } = await getAdminContext();
  const greeting = dictionary.admin.home.greeting.replace("{name}", adminProfile.first_name || "Admin");

  const [{ count: clientsCount }, { count: documentsCount }, { count: checkupsCount }] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "client"),
    supabase.from("documents").select("*", { count: "exact", head: true }),
    supabase.from("checkups").select("*", { count: "exact", head: true }),
  ]);

  return (
    <main className="space-y-6">
      <SectionHeader title={greeting} subtitle={dictionary.admin.home.subtitle} />
      <section className="grid gap-4 sm:grid-cols-3">
        <AdminSummaryCard title={dictionary.admin.home.clientsCount} value={clientsCount || 0} />
        <AdminSummaryCard title={dictionary.admin.home.documentsCount} value={documentsCount || 0} />
        <AdminSummaryCard title={dictionary.admin.home.checkupsCount} value={checkupsCount || 0} />
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">{dictionary.admin.home.quickActions}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <Link href="/admin/clients/new" className="text-sm font-semibold text-white">
              {dictionary.admin.home.addClient}
            </Link>
          </Card>
          <Card>
            <Link href="/admin/clients" className="text-sm font-semibold text-white">
              {dictionary.admin.home.viewClients}
            </Link>
          </Card>
        </div>
      </section>
    </main>
  );
}
