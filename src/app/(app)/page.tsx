import Link from "next/link";
import { getSectorsWithExposure } from "@/lib/data";
import { getPortfolio, getConfig } from "@/lib/config";
import {
  detectAlerts,
  portfolioAllocatedExposure,
  sectorActualAllocationPct,
} from "@/lib/calculations";
import { Card, CardTitle } from "@/components/ui/Card";
import { AlertList } from "@/components/alerts/AlertList";
import { SectorAllocationChart } from "@/components/charts/SectorAllocationChart";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [sectors, portfolio, config] = await Promise.all([
    getSectorsWithExposure(),
    getPortfolio(),
    getConfig(),
  ]);

  const allocated = portfolioAllocatedExposure(sectors);
  const unallocatedCapital = portfolio.totalCapital - allocated;
  const allocatedPct =
    portfolio.totalCapital > 0
      ? Math.round((allocated / portfolio.totalCapital) * 1000) / 10
      : 0;

  const alerts = detectAlerts(portfolio.totalCapital, sectors, config);
  const topAlerts = alerts.slice(0, 5);

  const chartData = sectors.map((s) => ({
    name: s.name,
    target: s.targetAllocationPct,
    actual: sectorActualAllocationPct(s, portfolio.totalCapital),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">儀表板</h1>
        <p className="mt-1 text-sm text-muted">
          所有配置比例與曝險金額皆以持股 total_exposure(含槓桿)為基礎計算,系統僅提供追蹤與提醒,不構成投資建議。
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs text-muted">總資金</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {portfolio.totalCapital.toLocaleString()}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-muted">已配置曝險金額</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {allocated.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-muted">占總資金 {allocatedPct}%</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">未配置資金</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {unallocatedCapital.toLocaleString()}
          </p>
        </Card>
      </div>

      <Card>
        <CardTitle>族群配置:目標 vs 實際</CardTitle>
        <div className="mt-4">
          {sectors.length > 0 ? (
            <SectorAllocationChart data={chartData} />
          ) : (
            <p className="text-sm text-muted">
              尚未建立任何族群,請前往
              <Link href="/sectors" className="text-accent hover:underline">
                族群管理
              </Link>
              新增。
            </p>
          )}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <CardTitle>警示摘要</CardTitle>
          <Link href="/alerts" className="text-xs text-accent hover:underline">
            查看全部 ({alerts.length})
          </Link>
        </div>
        <div className="mt-3">
          <AlertList alerts={topAlerts} />
        </div>
      </Card>
    </div>
  );
}
