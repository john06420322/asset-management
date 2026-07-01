import Link from "next/link";
import type { Alert } from "@/lib/calculations";
import { SeverityBadge } from "@/components/ui/Badge";

export function AlertList({ alerts, emptyText = "目前沒有任何警示" }: { alerts: Alert[]; emptyText?: string }) {
  if (alerts.length === 0) {
    return <p className="text-sm text-muted">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {alerts.map((alert) => (
        <li key={alert.id} className="flex items-start gap-3 py-3">
          <SeverityBadge severity={alert.severity} />
          <div className="min-w-0 flex-1">
            {alert.href ? (
              <Link href={alert.href} className="text-sm font-medium text-accent hover:underline">
                {alert.title}
              </Link>
            ) : (
              <p className="text-sm font-medium text-foreground">{alert.title}</p>
            )}
            <p className="mt-0.5 text-xs text-muted">{alert.message}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
