import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/auth/form-field";
import { DocumentFilePicker } from "@/components/dashboard/document-file-picker";
import { SubmitButton } from "@/components/ui/submit-button";
import { SectionHeader } from "@/components/dashboard/section-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DOCUMENT_CATEGORIES } from "@/lib/document-categories";
import { createDocumentAction } from "@/lib/document-actions";
import { getDashboardContext } from "@/lib/dashboard";

type DocumentsPageProps = {
  searchParams: Promise<{ success?: string; error?: string }>;
};

export default async function DocumentsPage({ searchParams }: DocumentsPageProps) {
  const { dictionary, profile } = await getDashboardContext();
  const params = await searchParams;

  if (!profile) {
    return <EmptyState title={dictionary.dashboard.profile.notProvided} />;
  }

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.dashboard.documents.title} subtitle={dictionary.dashboard.documents.subtitle} />
      {params.success === "uploaded" ? <p className="text-sm text-emerald-300">{dictionary.dashboard.documents.successUploaded}</p> : null}
      {params.success === "updated" ? <p className="text-sm text-emerald-300">{dictionary.dashboard.documents.successUpdated}</p> : null}
      {params.success === "deleted" ? <p className="text-sm text-emerald-300">{dictionary.dashboard.documents.successDeleted}</p> : null}
      {params.error ? <p className="text-sm text-rose-300">{dictionary.dashboard.documents.errorGeneric}</p> : null}

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-white">{dictionary.dashboard.documents.uploadTitle}</h2>
        <form action={createDocumentAction} className="space-y-4">
          <FormField label={dictionary.dashboard.documents.titleLabel} htmlFor="title">
            <Input id="title" name="title" placeholder={dictionary.dashboard.documents.titleHint} required />
          </FormField>
          <FormField label={dictionary.dashboard.documents.categoryLabel} htmlFor="category">
            <select
              id="category"
              name="category"
              required
              className="h-12 w-full rounded-lg border border-border bg-slate-800/80 px-4 text-sm text-white outline-none"
            >
              {DOCUMENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {dictionary.dashboard.documents.categories[category]}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            label={`${dictionary.dashboard.documents.descriptionLabel} ${dictionary.dashboard.documents.optionalFieldSuffix}`}
            htmlFor="description"
          >
            <textarea
              id="description"
              name="description"
              placeholder={dictionary.dashboard.documents.descriptionHint}
              className="min-h-24 w-full rounded-lg border border-border bg-slate-800/80 px-4 py-3 text-sm text-white outline-none"
            />
          </FormField>
          <FormField label={dictionary.dashboard.documents.fileLabel} htmlFor="file">
            <DocumentFilePicker
              id="file"
              name="file"
              accept="image/jpeg,image/png,application/pdf"
              required
              chooseFileLabel={dictionary.dashboard.documents.chooseFileButton}
              noFileChosenLabel={dictionary.dashboard.documents.noFileChosen}
            />
          </FormField>
          <p className="text-xs text-muted">{dictionary.dashboard.documents.fileHint}</p>
          <SubmitButton
            label={dictionary.dashboard.documents.uploadButton}
            pendingLabel={dictionary.dashboard.documents.uploadPending}
            className="w-auto px-4"
          />
        </form>
      </Card>
    </main>
  );
}
