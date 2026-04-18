import { Card } from "@/components/ui/card";
import { getMessages } from "@/lib/i18n/shared";
import { getLocaleFromCookies } from "@/lib/i18n/server";

export default async function DashboardLoading() {
  const locale = await getLocaleFromCookies();
  const dictionary = getMessages(locale);

  return (
    <main className="space-y-4">
      <Card>
        <p className="text-sm text-muted">{dictionary.dashboard.shared.loading}</p>
      </Card>
    </main>
  );
}
