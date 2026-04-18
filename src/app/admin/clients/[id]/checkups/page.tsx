import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SectionHeader } from "@/components/dashboard/section-header";
import { CheckupForm } from "@/components/admin/checkup-form";
import { getAdminContext, getClientByUserId, getClientCheckups } from "@/lib/admin";
import { createCheckupAction, deleteCheckupAction, updateCheckupAction } from "@/lib/admin-actions";

type ClientCheckupsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClientCheckupsPage({ params }: ClientCheckupsPageProps) {
  const { id } = await params;
  const { dictionary } = await getAdminContext();
  const client = await getClientByUserId(id);
  if (!client) notFound();
  const checkups = await getClientCheckups(id);

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.admin.checkups.title} subtitle={`${dictionary.admin.checkups.subtitle}: ${client.email}`} />
      <CheckupForm
        clientId={id}
        submitLabel={dictionary.admin.checkups.add}
        onSubmit={createCheckupAction}
        labels={{
          title: dictionary.admin.fields.title,
          status: dictionary.admin.fields.status,
          description: dictionary.admin.fields.description,
          eventDate: dictionary.admin.checkups.eventDate,
        }}
      />
      {checkups.length ? (
        <div className="space-y-4">
          {checkups.map((checkup) => (
            <div key={checkup.id} className="space-y-3">
              <CheckupForm
                clientId={id}
                checkupId={checkup.id}
                submitLabel={dictionary.admin.checkups.update}
                onSubmit={updateCheckupAction}
                initial={checkup}
                labels={{
                  title: dictionary.admin.fields.title,
                  status: dictionary.admin.fields.status,
                  description: dictionary.admin.fields.description,
                  eventDate: dictionary.admin.checkups.eventDate,
                }}
              />
              <Card className="p-4">
                <form action={deleteCheckupAction}>
                  <input type="hidden" name="client_id" value={id} />
                  <input type="hidden" name="checkup_id" value={checkup.id} />
                  <Button type="submit" className="w-auto px-4">
                    {dictionary.admin.checkups.delete}
                  </Button>
                </form>
              </Card>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title={dictionary.admin.checkups.noData} />
      )}
    </main>
  );
}
