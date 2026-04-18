import Link from "next/link";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { Profile } from "@/types/database";

type ClientRowProps = {
  client: Profile;
  labels: {
    open: string;
    createdAt: string;
  };
};

export function ClientRow({ client, labels }: ClientRowProps) {
  return (
    <Card className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">
            {client.first_name} {client.last_name}
          </h3>
          <p className="text-sm text-muted">{client.email}</p>
        </div>
        <StatusBadge label={client.status || "active"} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <span>{client.role}</span>
        <span>
          {labels.createdAt}: {new Date(client.created_at).toLocaleDateString()}
        </span>
      </div>
      <Link href={`/admin/clients/${client.user_id}`} className="text-sm font-semibold text-white underline underline-offset-4">
        {labels.open}
      </Link>
    </Card>
  );
}
