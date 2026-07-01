import { getPortfolio, getConfig } from "@/lib/config";
import { Card, CardTitle } from "@/components/ui/Card";
import { TotalCapitalForm } from "./TotalCapitalForm";
import { ConfigForm } from "./ConfigForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [portfolio, config] = await Promise.all([getPortfolio(), getConfig()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">設定</h1>
        <p className="mt-1 text-sm text-muted">
          調整總資金與強弱勢動態監控 / 配置偏離警示的判斷門檻,所有規則皆可依個人需求調整。
        </p>
      </div>

      <Card className="max-w-md">
        <CardTitle>總資金</CardTitle>
        <div className="mt-3">
          <TotalCapitalForm totalCapital={portfolio.totalCapital} />
        </div>
      </Card>

      <Card>
        <CardTitle>策略門檻參數</CardTitle>
        <div className="mt-4">
          <ConfigForm config={config} />
        </div>
      </Card>
    </div>
  );
}
