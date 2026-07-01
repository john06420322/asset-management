import { getSectorsWithExposure } from "@/lib/data";
import { getPortfolio, getConfig } from "@/lib/config";
import { detectAlerts } from "@/lib/calculations";
import { Card, CardTitle } from "@/components/ui/Card";
import { AlertList } from "@/components/alerts/AlertList";

export const dynamic = "force-dynamic";

export default async function AlertsPage() {
  const [sectors, portfolio, config] = await Promise.all([
    getSectorsWithExposure(),
    getPortfolio(),
    getConfig(),
  ]);

  const alerts = detectAlerts(portfolio.totalCapital, sectors, config);
  const counts = {
    high: alerts.filter((a) => a.severity === "high").length,
    medium: alerts.filter((a) => a.severity === "medium").length,
    low: alerts.filter((a) => a.severity === "low").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">警示中心</h1>
        <p className="mt-1 text-sm text-muted">
          彙總族群配置偏離、持股集中度、單一標的過度集中與未進場資金等警示,依嚴重程度排序。所有警示皆為根據使用者自訂規則計算之參考資訊,不構成投資建議。
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-severity-high-bg border-severity-high/30">
          <p className="text-xs text-severity-high">高</p>
          <p className="mt-1 text-2xl font-semibold text-severity-high">{counts.high}</p>
        </Card>
        <Card className="bg-severity-medium-bg border-severity-medium/30">
          <p className="text-xs text-severity-medium">中</p>
          <p className="mt-1 text-2xl font-semibold text-severity-medium">{counts.medium}</p>
        </Card>
        <Card className="bg-severity-low-bg border-severity-low/30">
          <p className="text-xs text-severity-low">低</p>
          <p className="mt-1 text-2xl font-semibold text-severity-low">{counts.low}</p>
        </Card>
      </div>

      <Card>
        <CardTitle>全部警示</CardTitle>
        <div className="mt-3">
          <AlertList alerts={alerts} emptyText="目前沒有任何警示,配置狀況良好。" />
        </div>
      </Card>
    </div>
  );
}
