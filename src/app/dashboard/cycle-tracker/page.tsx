import { redirect } from "next/navigation";
import { SectionHeader } from "@/components/dashboard/section-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { CyclePageClient } from "@/components/cycle/cycle-page-client";
import { getDashboardContext } from "@/lib/dashboard";
import { isProfileFemaleForCycle } from "@/lib/cycle-tracker-access";

export default async function CycleTrackerPage() {
  const { dictionary, profile, locale } = await getDashboardContext();

  if (!profile) {
    return <EmptyState title={dictionary.dashboard.profile.notProvided} />;
  }

  if (!isProfileFemaleForCycle(profile.gender)) {
    redirect("/dashboard");
  }

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.dashboard.cycleTracker.pageTitle} subtitle={dictionary.dashboard.cycleTracker.pageSubtitle} />
      <CyclePageClient locale={locale} labels={dictionary.dashboard.cycleTracker} />
    </main>
  );
}
