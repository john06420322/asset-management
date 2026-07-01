import Link from "next/link";
import { getSectorsWithExposure } from "@/lib/data";
import { getPortfolio } from "@/lib/config";
import {
  sectorActualAllocationPct,
  sectorExposure,
} from "@/lib/calculations";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { NewSectorForm } from "./NewSectorForm";
import { deleteSector } from "@/lib/actions/sectors";
import { formatCurrency } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SectorsPage() {
  const [sectors, portfolio] = await Promise.all([
    getSectorsWithExposure(),
    getPortfolio(),
  ]);

  const targetSum = Math.round(
    sectors.reduce((sum, s) => sum + s.targetAllocationPct, 0) * 100
  ) / 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">族群管理</h1>
        <p className="mt-1 text-sm text-muted">
          管理產業族群、目標配置比例與成員標的。所有配置比例以持股 total_exposure(含槓桿曝險)為基礎計算。
        </p>
      </div>

      {sectors.length > 0 && Math.abs(targetSum - 100) > 0.01 && (
        <div className="rounded-md border border-severity-medium bg-severity-medium-bg px-4 py-3 text-sm text-severity-medium">
          目前所有族群目標配置比例加總為 <strong>{targetSum}%</strong>,建議調整至 100%。
        </div>
      )}

      <Card>
        <CardTitle>新增族群</CardTitle>
        <div className="mt-3">
          <NewSectorForm totalCapital={portfolio.totalCapital} />
        </div>
      </Card>

      <Card className="p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted">
              <th className="px-4 py-3 font-medium">族群</th>
              <th className="px-4 py-3 font-medium">來源</th>
              <th className="px-4 py-3 font-medium">目標配置</th>
              <th className="px-4 py-3 font-medium">建議配置金額</th>
              <th className="px-4 py-3 font-medium">實際配置</th>
              <th className="px-4 py-3 font-medium">曝險金額</th>
              <th className="px-4 py-3 font-medium">持股數</th>
              <th className="px-4 py-3 font-medium">龍頭股</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {sectors.map((sector) => {
              const actualPct = sectorActualAllocationPct(
                sector,
                portfolio.totalCapital
              );
              const leader = sector.members.find((m) => m.id === sector.leaderStockId);
              const deviation = Math.round((actualPct - sector.targetAllocationPct) * 100) / 100;
              return (
                <tr key={sector.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/sectors/${sector.id}`} className="font-medium text-accent hover:underline">
                      {sector.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Badge>manual</Badge>
                  </td>
                  <td className="px-4 py-3">{sector.targetAllocationPct}%</td>
                  <td className="px-4 py-3 tabular-nums text-muted">
                    {formatCurrency((portfolio.totalCapital * sector.targetAllocationPct) / 100)}
                  </td>
                  <td className="px-4 py-3">
                    {actualPct}%
                    {Math.abs(deviation) > 0.01 && (
                      <span className={deviation > 0 ? "ml-1 text-severity-medium" : "ml-1 text-muted"}>
                        ({deviation > 0 ? "+" : ""}{deviation}%)
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {sectorExposure(sector).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">{sector.members.length}</td>
                  <td className="px-4 py-3">
                    {leader ? `${leader.ticker} ${leader.name}` : "-"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form
                      action={async () => {
                        "use server";
                        await deleteSector(sector.id);
                      }}
                    >
                      <button
                        type="submit"
                        className="text-xs text-muted hover:text-severity-high"
                      >
                        刪除
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
            {sectors.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-sm text-muted">
                  尚未建立任何族群
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      </Card>
    </div>
  );
}
