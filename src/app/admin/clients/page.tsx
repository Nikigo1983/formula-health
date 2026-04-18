import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SectionHeader } from "@/components/dashboard/section-header";
import { SearchInput } from "@/components/admin/search-input";
import { ClientRow } from "@/components/admin/client-row";
import { getAdminContext } from "@/lib/admin";
import type { Profile } from "@/types/database";

type ClientsPageProps = {
  searchParams: Promise<{ name?: string; email?: string; created?: string; updated?: string }>;
};

export default async function ClientsPage({ searchParams }: ClientsPageProps) {
  const { dictionary, supabase } = await getAdminContext();
  const params = await searchParams;
  const name = params.name?.trim() || "";
  const email = params.email?.trim() || "";

  let query = supabase
    .from("profiles")
    .select("id, user_id, first_name, last_name, email, phone, birth_date, gender, country, city, role, status, created_at, updated_at")
    .eq("role", "client")
    .order("created_at", { ascending: false });

  if (email) query = query.ilike("email", `%${email}%`);
  if (name) query = query.or(`first_name.ilike.%${name}%,last_name.ilike.%${name}%`);

  const { data } = await query;
  const clients = ((data ?? []) as Profile[]) || [];

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.admin.clients.title} subtitle={dictionary.admin.clients.subtitle} />
      {params.created ? <p className="text-sm text-emerald-300">{dictionary.admin.clients.createdSuccess}</p> : null}
      {params.updated ? <p className="text-sm text-emerald-300">{dictionary.admin.clients.updatedSuccess}</p> : null}

      <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <SearchInput name="name" placeholder={dictionary.admin.clients.searchName} defaultValue={name} />
        <SearchInput name="email" placeholder={dictionary.admin.clients.searchEmail} defaultValue={email} />
        <Button type="submit" className="w-auto px-5">
          OK
        </Button>
      </form>

      {clients.length > 0 ? (
        <div className="grid gap-4">
          {clients.map((client) => (
            <ClientRow
              key={client.user_id}
              client={client}
              labels={{ open: dictionary.admin.clients.open, createdAt: dictionary.admin.fields.createdAt }}
            />
          ))}
        </div>
      ) : (
        <EmptyState title={dictionary.admin.clients.noData} />
      )}
    </main>
  );
}
