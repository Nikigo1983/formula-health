import Link from "next/link";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/dashboard/section-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getDashboardContext } from "@/lib/dashboard";
import { buildDashboardNavigation } from "@/lib/navigation/dashboard-navigation";

export default async function MorePage() {
  const { dictionary, profile } = await getDashboardContext();

  if (!profile) {
    return <EmptyState title={dictionary.dashboard.profile.notProvided} />;
  }

  const { moreLinks } = buildDashboardNavigation(dictionary, profile);

  return (
    <main className="space-y-6">
      <SectionHeader title={dictionary.dashboard.morePage.title} subtitle={dictionary.dashboard.morePage.subtitle} />
      <ul className="space-y-2">
        {moreLinks.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>
              <Card className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 transition-colors hover:border-accent/50">
                <span className="text-sm font-semibold text-white">{item.label}</span>
                <span className="text-muted" aria-hidden>
                  →
                </span>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
