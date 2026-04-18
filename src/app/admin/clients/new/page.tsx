import { SectionHeader } from "@/components/dashboard/section-header";
import { ClientForm } from "@/components/admin/client-form";
import { getAdminContext } from "@/lib/admin";
import { createClientAction } from "@/lib/admin-actions";

export default async function NewClientPage() {
  const { dictionary } = await getAdminContext();

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.admin.newClient.title} subtitle={dictionary.admin.newClient.subtitle} />
      <ClientForm
        mode="create"
        submitLabel={dictionary.admin.newClient.submit}
        onSubmit={createClientAction}
        labels={{
          firstName: dictionary.admin.fields.firstName,
          lastName: dictionary.admin.fields.lastName,
          email: dictionary.admin.fields.email,
          password: dictionary.admin.fields.password,
          phone: dictionary.admin.fields.phone,
          birthDate: dictionary.admin.fields.birthDate,
          gender: dictionary.admin.fields.gender,
          country: dictionary.admin.fields.country,
          city: dictionary.admin.fields.city,
          status: dictionary.admin.fields.status,
        }}
      />
    </main>
  );
}
