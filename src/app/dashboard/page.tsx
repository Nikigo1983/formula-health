import Link from "next/link";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/dashboard/section-header";
import { ProfileSummaryCard } from "@/components/dashboard/profile-summary-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { BloodPressureWidget } from "@/components/blood-pressure/blood-pressure-widget";
import { CycleTrackerWidget } from "@/components/cycle/cycle-widget";
import { getDashboardContext } from "@/lib/dashboard";
import { isProfileFemaleForCycle } from "@/lib/cycle-tracker-access";

export default async function DashboardPage() {
  const { user, dictionary, profile } = await getDashboardContext();
  const firstName = profile?.first_name || user.user_metadata.first_name || user.email?.split("@")[0] || "Client";
  const greeting = dictionary.dashboard.home.greeting.replace("{name}", firstName);

  return (
    <main className="space-y-6">
      <SectionHeader title={greeting} subtitle={dictionary.dashboard.home.subtitle} />

      {profile ? (
        <div className="grid gap-4">
          <ProfileSummaryCard
            title={dictionary.dashboard.home.profileSummaryTitle}
            profile={profile}
            labels={{
              name: `${dictionary.dashboard.fields.firstName} / ${dictionary.dashboard.fields.lastName}`,
              email: dictionary.dashboard.fields.email,
              open: dictionary.dashboard.home.openProfile,
            }}
          />
          <BloodPressureWidget userId={profile.user_id} labels={dictionary.dashboard.bloodPressure} />
          {isProfileFemaleForCycle(profile.gender) ? (
            <CycleTrackerWidget userId={profile.user_id} labels={dictionary.dashboard.cycleTracker} />
          ) : null}
        </div>
      ) : (
        <EmptyState title={dictionary.dashboard.profile.notProvided} />
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">{dictionary.dashboard.home.quickActions}</h2>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          <Card>
            <Link href="/dashboard/profile" className="text-sm font-semibold text-white">
              {dictionary.dashboard.home.openProfile}
            </Link>
          </Card>
          <Card>
            <Link href="/dashboard/analyses" className="text-sm font-semibold text-white">
              {dictionary.dashboard.home.openDocuments}
            </Link>
          </Card>
          <Card>
            <Link href="/dashboard/checkups" className="text-sm font-semibold text-white">
              {dictionary.dashboard.home.openCheckups}
            </Link>
          </Card>
          <Card>
            <Link href="/dashboard/blood-pressure" className="text-sm font-semibold text-white">
              {dictionary.dashboard.nav.bloodPressure}
            </Link>
          </Card>
          {isProfileFemaleForCycle(profile?.gender) ? (
            <Card>
              <Link href="/dashboard/cycle-tracker" className="text-sm font-semibold text-white">
                {dictionary.dashboard.nav.cycleTracker}
              </Link>
            </Card>
          ) : null}
        </div>
      </section>
    </main>
  );
}
