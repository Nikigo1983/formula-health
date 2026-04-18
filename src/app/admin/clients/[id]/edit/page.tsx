import { notFound } from "next/navigation";
import { SectionHeader } from "@/components/dashboard/section-header";
import { ClientForm } from "@/components/admin/client-form";
import { getAdminContext, getClientByUserId } from "@/lib/admin";
import { updateClientAction } from "@/lib/admin-actions";

type EditClientPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditClientPage({ params }: EditClientPageProps) {
  const { id } = await params;
  const { dictionary } = await getAdminContext();
  const client = await getClientByUserId(id);
  if (!client) notFound();

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.admin.editClient.title} subtitle={dictionary.admin.editClient.subtitle} />
      <ClientForm
        mode="edit"
        userId={id}
        emailReadOnly={client.email}
        submitLabel={dictionary.admin.editClient.submit}
        onSubmit={updateClientAction}
        initial={client}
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
