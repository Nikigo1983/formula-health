import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SectionHeader } from "@/components/dashboard/section-header";
import { DocumentForm } from "@/components/admin/document-form";
import { getAdminContext, getClientByUserId, getClientDocuments } from "@/lib/admin";
import { createDocumentAction, deleteDocumentAction, updateDocumentAction } from "@/lib/admin-actions";

type ClientDocumentsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClientDocumentsPage({ params }: ClientDocumentsPageProps) {
  const { id } = await params;
  const { dictionary } = await getAdminContext();
  const client = await getClientByUserId(id);
  if (!client) notFound();
  const documents = await getClientDocuments(id);

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.admin.documents.title} subtitle={`${dictionary.admin.documents.subtitle}: ${client.email}`} />
      <DocumentForm
        clientId={id}
        submitLabel={dictionary.admin.documents.add}
        onSubmit={createDocumentAction}
        labels={{
          title: dictionary.admin.fields.title,
          category: dictionary.admin.fields.category,
          description: dictionary.admin.fields.description,
          fileUrl: dictionary.admin.documents.fileUrl,
          fileType: dictionary.admin.fields.fileType,
          documentDate: dictionary.admin.documents.documentDate,
        }}
      />

      {documents.length ? (
        <div className="space-y-4">
          {documents.map((document) => (
            <div key={document.id} className="space-y-3">
              <DocumentForm
                clientId={id}
                documentId={document.id}
                submitLabel={dictionary.admin.documents.update}
                onSubmit={updateDocumentAction}
                initial={document}
                labels={{
                  title: dictionary.admin.fields.title,
                  category: dictionary.admin.fields.category,
                  description: dictionary.admin.fields.description,
                  fileUrl: dictionary.admin.documents.fileUrl,
                  fileType: dictionary.admin.fields.fileType,
                  documentDate: dictionary.admin.documents.documentDate,
                }}
              />
              <Card className="p-4">
                <form action={deleteDocumentAction}>
                  <input type="hidden" name="client_id" value={id} />
                  <input type="hidden" name="document_id" value={document.id} />
                  <Button type="submit" className="w-auto px-4">
                    {dictionary.admin.documents.delete}
                  </Button>
                </form>
              </Card>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title={dictionary.admin.documents.noData} />
      )}
    </main>
  );
}
