import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/dashboard/section-header";
import { InfoRow } from "@/components/dashboard/info-row";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getDashboardContext, mapStatusLabel } from "@/lib/dashboard";

export default async function ProfilePage() {
  const { dictionary, profile } = await getDashboardContext();

  if (!profile) {
    return <EmptyState title={dictionary.dashboard.profile.notProvided} />;
  }

  const fallback = dictionary.dashboard.profile.notProvided;
  const createdAt = profile.created_at ? new Date(profile.created_at).toLocaleDateString() : fallback;

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.dashboard.profile.title} subtitle={dictionary.dashboard.profile.subtitle} />
      <Card className="space-y-2">
        <InfoRow label={dictionary.dashboard.fields.firstName} value={profile.first_name || fallback} />
        <InfoRow label={dictionary.dashboard.fields.lastName} value={profile.last_name || fallback} />
        <InfoRow label={dictionary.dashboard.fields.email} value={profile.email || fallback} />
        <div className="flex items-center justify-between gap-4 border-b border-border/60 py-2">
          <span className="text-sm text-muted">{dictionary.dashboard.fields.status}</span>
          <StatusBadge label={mapStatusLabel(profile.status, dictionary)} />
        </div>
        <InfoRow label={dictionary.dashboard.fields.createdAt} value={createdAt} />
      </Card>
    </main>
  );
}
