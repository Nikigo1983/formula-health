import Link from "next/link";
import { SectionHeader } from "@/components/dashboard/section-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DocumentItem } from "@/components/dashboard/document-item";
import { CheckupCard } from "@/components/dashboard/checkup-card";
import { DOCUMENT_CATEGORIES } from "@/lib/document-categories";
import { getDashboardContext, getCheckupsForUser, getDocumentsForUser, mapStatusLabel } from "@/lib/dashboard";
import type { Checkup, Document } from "@/types/database";

type AnalysesPageProps = {
  searchParams: Promise<{ category?: string; scope?: string }>;
};

function analysesHref(category: string, scope: string) {
  const sp = new URLSearchParams();
  if (category !== "all") sp.set("category", category);
  if (scope !== "all") sp.set("scope", scope);
  const q = sp.toString();
  return q ? `/dashboard/analyses?${q}` : "/dashboard/analyses";
}

function groupDocumentsByCheckupId(documents: Document[]) {
  return documents.reduce<Record<string, Document[]>>((acc, doc) => {
    if (!doc.checkup_id) {
      return acc;
    }
    acc[doc.checkup_id] = [...(acc[doc.checkup_id] || []), doc];
    return acc;
  }, {});
}

function filterDocumentsByCategory(documents: Document[], selectedCategory: string) {
  if (selectedCategory === "all") {
    return documents;
  }
  return documents.filter((item) => item.category === selectedCategory);
}

function documentSortKey(document: Document) {
  return document.document_date || document.created_at || "";
}

function checkupSortKey(checkup: Checkup, docs: Document[]) {
  if (checkup.event_date) {
    return checkup.event_date;
  }
  const keys = docs.map(documentSortKey).filter(Boolean).sort();
  return keys[keys.length - 1] || checkup.created_at || "";
}

type AnalysisRow =
  | { kind: "document"; document: Document; sortKey: string }
  | { kind: "checkup"; checkup: Checkup; documents: Document[]; sortKey: string };

export default async function AnalysesPage({ searchParams }: AnalysesPageProps) {
  const { dictionary, profile, locale } = await getDashboardContext();
  const params = await searchParams;

  if (!profile) {
    return <EmptyState title={dictionary.dashboard.profile.notProvided} />;
  }

  const { documents } = await getDocumentsForUser(profile.user_id);
  const { checkups } = await getCheckupsForUser(profile.user_id);
  const selectedCategory =
    params.category && DOCUMENT_CATEGORIES.includes(params.category as (typeof DOCUMENT_CATEGORIES)[number])
      ? params.category
      : "all";
  const selectedScope = params.scope === "linked" ? "linked" : "all";

  const byCheckupId = groupDocumentsByCheckupId(documents);
  const standaloneAll = documents.filter((item) => !item.checkup_id);
  const standaloneFiltered = filterDocumentsByCategory(standaloneAll, selectedCategory);

  const checkupRows = checkups
    .map((checkup) => {
      const raw = byCheckupId[checkup.id] || [];
      const filtered = filterDocumentsByCategory(raw, selectedCategory);
      return {
        checkup,
        documents: filtered,
        sortKey: checkupSortKey(checkup, filtered),
      };
    })
    .filter(({ documents: docs }) => docs.length > 0);

  // Category filters apply only to standalone uploads. Check-up files in Armenia use a separate flow
  // and may share the same category enum — they must not appear when a specific category is selected.
  const rows: AnalysisRow[] = [
    ...(selectedScope === "all"
      ? standaloneFiltered.map((document) => ({
          kind: "document" as const,
          document,
          sortKey: documentSortKey(document),
        }))
      : []),
    ...(selectedCategory === "all"
      ? checkupRows.map(({ checkup, documents: docs, sortKey }) => ({
          kind: "checkup" as const,
          checkup,
          documents: docs,
          sortKey,
        }))
      : []),
  ];

  rows.sort((a, b) => b.sortKey.localeCompare(a.sortKey));

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.dashboard.nav.analyses} subtitle={dictionary.dashboard.documents.subtitle} />
      <div className="rounded-2xl border border-border/70 bg-card/70 p-2">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          <Link
            href={analysesHref("all", selectedScope)}
            className={`inline-flex min-h-10 items-center justify-center rounded-xl border px-3 py-2 text-center text-sm font-semibold transition-all ${
              selectedCategory === "all"
                ? "border-accent bg-accent text-white shadow-[0_0_0_1px_rgba(145,13,13,0.4)]"
                : "border-border/80 bg-slate-800/70 text-slate-200 hover:border-slate-500/70 hover:bg-slate-800/90 hover:text-white"
            }`}
          >
            {dictionary.dashboard.documents.categoryAll}
          </Link>
          {DOCUMENT_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={analysesHref(category, "all")}
              className={`inline-flex min-h-10 items-center justify-center rounded-xl border px-3 py-2 text-center text-sm font-semibold transition-all ${
                selectedCategory === category
                  ? "border-accent bg-accent text-white shadow-[0_0_0_1px_rgba(145,13,13,0.4)]"
                  : "border-border/80 bg-slate-800/70 text-slate-200 hover:border-slate-500/70 hover:bg-slate-800/90 hover:text-white"
              }`}
            >
              {dictionary.dashboard.documents.categories[category]}
            </Link>
          ))}
          <Link
            href={selectedScope === "linked" ? analysesHref("all", "all") : analysesHref("all", "linked")}
            className={`inline-flex min-h-10 items-center justify-center rounded-xl border px-3 py-2 text-center text-sm font-semibold transition-all ${
              selectedScope === "linked"
                ? "border-accent bg-accent text-white shadow-[0_0_0_1px_rgba(145,13,13,0.4)]"
                : "border-border/80 bg-slate-800/70 text-slate-200 hover:border-slate-500/70 hover:bg-slate-800/90 hover:text-white"
            }`}
          >
            {dictionary.dashboard.documents.analysesInArmeniaTitle}
          </Link>
        </div>
      </div>
      {rows.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((row) =>
            row.kind === "document" ? (
              <DocumentItem
                key={row.document.id}
                document={row.document}
                locale={locale}
                categoryLabels={dictionary.dashboard.documents.categories}
                checkups={checkups}
                withoutCheckupLabel={dictionary.dashboard.documents.withoutCheckup}
                chooseCheckupOption={dictionary.dashboard.documents.chooseCheckupOption}
                labels={{
                  category: dictionary.dashboard.fields.category,
                  uploadDate: dictionary.dashboard.fields.uploadDate,
                  fileType: dictionary.dashboard.fields.fileType,
                  description: dictionary.dashboard.fields.description,
                  open: dictionary.dashboard.documents.open,
                  download: dictionary.dashboard.documents.download,
                  edit: dictionary.dashboard.documents.editToggle,
                  cancel: dictionary.dashboard.documents.cancelEdit,
                  save: dictionary.dashboard.documents.editButton,
                  delete: dictionary.dashboard.documents.deleteButton,
                  checkupBadgePrefix: dictionary.dashboard.documents.checkupBadgePrefix,
                }}
                notProvided={dictionary.dashboard.profile.notProvided}
              />
            ) : (
              <CheckupCard
                key={row.checkup.id}
                checkup={row.checkup}
                documents={row.documents}
                labels={{
                  date: dictionary.dashboard.fields.date,
                  description: dictionary.dashboard.fields.description,
                  analyses: dictionary.dashboard.checkups.analysesInCheckup,
                  open: dictionary.dashboard.documents.open,
                  download: dictionary.dashboard.documents.download,
                }}
                statusLabel={mapStatusLabel(row.checkup.status, dictionary)}
                notProvided={dictionary.dashboard.profile.notProvided}
              />
            ),
          )}
        </div>
      ) : (
        <EmptyState title={dictionary.dashboard.documents.noData} />
      )}
    </main>
  );
}
