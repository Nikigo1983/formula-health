import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/dashboard/info-row";
import type { Profile } from "@/types/database";

type ProfileSummaryCardProps = {
  title: string;
  profile: Profile;
  labels: {
    name: string;
    email: string;
    open: string;
  };
};

export function ProfileSummaryCard({ title, profile, labels }: ProfileSummaryCardProps) {
  return (
    <Card className="space-y-4">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <div className="space-y-1">
        <InfoRow label={labels.name} value={`${profile.first_name} ${profile.last_name}`} />
        <InfoRow label={labels.email} value={profile.email} />
      </div>
      <Link href="/dashboard/profile">
        <Button type="button">{labels.open}</Button>
      </Link>
    </Card>
  );
}
