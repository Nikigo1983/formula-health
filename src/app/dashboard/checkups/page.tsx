import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/dashboard/section-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { CheckupCard } from "@/components/dashboard/checkup-card";
import { CheckupCreateForm } from "@/components/dashboard/checkup-create-form";
import { getDashboardContext, getCheckupsForUser, getDocumentsByCheckupForUser, mapStatusLabel } from "@/lib/dashboard";

type CheckupsPageProps = {
  searchParams: Promise<{ success?: string; error?: string }>;
};

export default async function CheckupsPage({ searchParams }: CheckupsPageProps) {
  const { dictionary, profile } = await getDashboardContext();
  const params = await searchParams;

  if (!profile) {
    return <EmptyState title={dictionary.dashboard.profile.notProvided} />;
  }

  const { checkups } = await getCheckupsForUser(profile.user_id);
  const { byCheckupId } = await getDocumentsByCheckupForUser(profile.user_id);

  const checkupErrorMessages = dictionary.dashboard.checkups.errors;
  const errorMessage =
    params.error && checkupErrorMessages && params.error in checkupErrorMessages
      ? checkupErrorMessages[params.error as keyof typeof checkupErrorMessages]
      : null;

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.dashboard.checkups.title} subtitle={dictionary.dashboard.checkups.subtitle} />
      {params.success === "created" ? <p className="text-sm text-emerald-300">{dictionary.dashboard.checkups.successCreated}</p> : null}
      {params.success === "checkup_updated" ? (
        <p className="text-sm text-emerald-300">{dictionary.dashboard.checkups.successCheckupUpdated}</p>
      ) : null}
      {params.success === "checkup_deleted" ? (
        <p className="text-sm text-emerald-300">{dictionary.dashboard.checkups.successCheckupDeleted}</p>
      ) : null}
      {params.success === "doc_deleted" ? <p className="text-sm text-emerald-300">{dictionary.dashboard.checkups.successDocDeleted}</p> : null}
      {params.error ? (
        <p className="text-sm text-rose-300">{errorMessage ?? dictionary.dashboard.checkups.errorGeneric}</p>
      ) : null}
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-white">{dictionary.dashboard.checkups.createTitle}</h2>
        <CheckupCreateForm
          labels={{
            eventDateLabel: dictionary.dashboard.checkups.eventDateLabel,
            commentLabel: dictionary.dashboard.checkups.commentLabel,
            commentHint: dictionary.dashboard.checkups.commentHint,
            optionalFieldSuffix: dictionary.dashboard.documents.optionalFieldSuffix,
            uploadAnalysesLabel: dictionary.dashboard.checkups.uploadAnalysesLabel,
            uploadAnalysesHint: dictionary.dashboard.checkups.uploadAnalysesHint,
            chooseFileButton: dictionary.dashboard.documents.chooseFileButton,
            addMoreFilesButton: dictionary.dashboard.checkups.addMoreFilesButton,
            noFilesYet: dictionary.dashboard.checkups.noFilesYet,
            removeFileButton: dictionary.dashboard.checkups.removeFileButton,
            createButton: dictionary.dashboard.checkups.createButton,
            createPending: dictionary.dashboard.checkups.createPending,
            filesCountTemplate: dictionary.dashboard.checkups.multipleFilesSummary,
          }}
        />
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">{dictionary.dashboard.checkups.listTitle}</h2>
        {checkups.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {checkups.map((checkup) => (
              <CheckupCard
                key={checkup.id}
                checkup={checkup}
                documents={byCheckupId[checkup.id] || []}
                labels={{
                  date: dictionary.dashboard.fields.date,
                  description: dictionary.dashboard.fields.description,
                  analyses: dictionary.dashboard.checkups.analysesInCheckup,
                  open: dictionary.dashboard.documents.open,
                  download: dictionary.dashboard.documents.download,
                }}
                statusLabel={mapStatusLabel(checkup.status, dictionary)}
                notProvided={dictionary.dashboard.profile.notProvided}
                manageable
                manageLabels={{
                  editCheckup: dictionary.dashboard.checkups.editCheckup,
                  deleteCheckup: dictionary.dashboard.checkups.deleteCheckup,
                  saveCheckup: dictionary.dashboard.checkups.saveCheckup,
                  saveCheckupPending: dictionary.dashboard.checkups.saveCheckupPending,
                  cancelEdit: dictionary.dashboard.documents.cancelEdit,
                  deleteCheckupConfirm: dictionary.dashboard.checkups.deleteCheckupConfirm,
                  removeAnalysisFromCheckup: dictionary.dashboard.checkups.removeAnalysisFromCheckup,
                  removeDocumentConfirm: dictionary.dashboard.checkups.removeDocumentConfirm,
                  currentAnalysesInEditCaption: dictionary.dashboard.checkups.currentAnalysesInEditCaption,
                  addAnalysesInEditLabel: dictionary.dashboard.checkups.addAnalysesInEditLabel,
                  addAnalysesInEditHint: dictionary.dashboard.checkups.addAnalysesInEditHint,
                  chooseFileButton: dictionary.dashboard.documents.chooseFileButton,
                  addMoreFilesButton: dictionary.dashboard.checkups.addMoreFilesButton,
                  noNewFilesYet: dictionary.dashboard.checkups.noFilesYet,
                  filesQueuedTemplate: dictionary.dashboard.checkups.multipleFilesSummary,
                  removeQueuedFile: dictionary.dashboard.checkups.removeFileButton,
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState title={dictionary.dashboard.checkups.noData} />
        )}
      </div>
    </main>
  );
}
