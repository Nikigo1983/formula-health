import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { InfoRow } from "@/components/dashboard/info-row";
import { DocumentCard } from "@/components/dashboard/document-card";
import { CheckupCard } from "@/components/dashboard/checkup-card";
import { SectionHeader } from "@/components/dashboard/section-header";
import { mapStatusLabel } from "@/lib/dashboard";
import { getAdminContext, getClientByUserId, getClientCheckups, getClientDocuments } from "@/lib/admin";

type ClientDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClientDetailsPage({ params }: ClientDetailsPageProps) {
  const { id } = await params;
  const { dictionary, locale } = await getAdminContext();
  const client = await getClientByUserId(id);
  if (!client) notFound();

  const [documents, checkups] = await Promise.all([getClientDocuments(id), getClientCheckups(id)]);

  return (
    <main className="space-y-6">
      <SectionHeader title={`${client.first_name} ${client.last_name}`} subtitle={client.email} />
      <Card className="space-y-2">
        <InfoRow label={dictionary.admin.fields.firstName} value={client.first_name} />
        <InfoRow label={dictionary.admin.fields.lastName} value={client.last_name} />
        <InfoRow label={dictionary.admin.fields.email} value={client.email} />
        <InfoRow label={dictionary.admin.fields.phone} value={client.phone || dictionary.dashboard.profile.notProvided} />
        <InfoRow label={dictionary.admin.fields.birthDate} value={client.birth_date || dictionary.dashboard.profile.notProvided} />
        <InfoRow label={dictionary.admin.fields.gender} value={client.gender || dictionary.dashboard.profile.notProvided} />
        <InfoRow label={dictionary.admin.fields.country} value={client.country || dictionary.dashboard.profile.notProvided} />
        <InfoRow label={dictionary.admin.fields.city} value={client.city || dictionary.dashboard.profile.notProvided} />
        <InfoRow label={dictionary.admin.fields.status} value={mapStatusLabel(client.status, dictionary)} />
      </Card>
      <div className="grid gap-3 sm:grid-cols-3">
        <Link href={`/admin/clients/${id}/edit`} className="text-sm font-semibold text-white underline underline-offset-4">
          {dictionary.admin.clientDetails.editProfile}
        </Link>
        <Link href={`/admin/clients/${id}/documents`} className="text-sm font-semibold text-white underline underline-offset-4">
          {dictionary.admin.clientDetails.manageDocuments}
        </Link>
        <Link href={`/admin/clients/${id}/checkups`} className="text-sm font-semibold text-white underline underline-offset-4">
          {dictionary.admin.clientDetails.manageCheckups}
        </Link>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">{dictionary.admin.clientDetails.latestDocuments}</h2>
        {documents.slice(0, 3).length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {documents.slice(0, 3).map((document) => (
              <DocumentCard
                key={document.id}
                document={document}
                locale={locale}
                labels={{
                  category: dictionary.dashboard.fields.category,
                  uploadDate: dictionary.dashboard.fields.uploadDate,
                  fileType: dictionary.dashboard.fields.fileType,
                  description: dictionary.dashboard.fields.description,
                  open: dictionary.dashboard.documents.open,
                  download: dictionary.dashboard.documents.download,
                }}
                notProvided={dictionary.dashboard.profile.notProvided}
              />
            ))}
          </div>
        ) : (
          <EmptyState title={dictionary.admin.documents.noData} />
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">{dictionary.admin.clientDetails.latestCheckups}</h2>
        {checkups.slice(0, 3).length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {checkups.slice(0, 3).map((checkup) => (
              <CheckupCard
                key={checkup.id}
                checkup={checkup}
                documents={documents.filter((doc) => doc.checkup_id === checkup.id)}
                labels={{
                  date: dictionary.dashboard.fields.date,
                  description: dictionary.dashboard.fields.description,
                  analyses: dictionary.dashboard.checkups.analysesInCheckup,
                  open: dictionary.dashboard.documents.open,
                  download: dictionary.dashboard.documents.download,
                }}
                statusLabel={mapStatusLabel(checkup.status, dictionary)}
                notProvided={dictionary.dashboard.profile.notProvided}
              />
            ))}
          </div>
        ) : (
          <EmptyState title={dictionary.admin.checkups.noData} />
        )}
      </section>
    </main>
  );
}
