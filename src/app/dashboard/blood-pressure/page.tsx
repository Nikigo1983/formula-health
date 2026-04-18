import { SectionHeader } from "@/components/dashboard/section-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { BloodPressurePageClient } from "@/components/blood-pressure/blood-pressure-page-client";
import { getDashboardContext } from "@/lib/dashboard";

export default async function BloodPressurePage() {
  const { dictionary, profile, locale } = await getDashboardContext();

  if (!profile) {
    return <EmptyState title={dictionary.dashboard.profile.notProvided} />;
  }

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.dashboard.bloodPressure.pageTitle} subtitle={dictionary.dashboard.bloodPressure.pageSubtitle} />
      <BloodPressurePageClient locale={locale} labels={dictionary.dashboard.bloodPressure} />
    </main>
  );
}
