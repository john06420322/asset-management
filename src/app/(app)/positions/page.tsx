import Link from "next/link";
import { getAllPositions } from "@/lib/data";
import { getPortfolio } from "@/lib/config";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

function plannedAndUnallocated(
  position: Awaited<ReturnType<typeof getAllPositions>>[number],
  totalCapital: number
) {
  const sectorPct = position.sectorTargetAllocationPct ?? 0;
  const withinSectorPct = position.targetAllocationPctWithinSector ?? 0;
  const planned = (totalCapital * sectorPct * withinSectorPct) / 10000;
  const unexecutedPct = position.tranches
    .filter((t) => !t.executed)
    .reduce((sum, t) => sum + t.targetPct, 0);
  const unallocated = (planned * unexecutedPct) / 100;
  return { planned, unallocated };
}

export default async function PositionsPage({
  searchParams,
}: {
  searchParams: Promise<{ stockId?: string }>;
}) {
  const { stockId } = await searchParams;
  const [positions, portfolio] = await Promise.all([
    getAllPositions(),
    getPortfolio(),
  ]);

  const filtered = stockId
    ? positions.filter((p) => p.stockId === Number(stockId))
    : positions;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">持股與批次管理</h1>
          <p className="mt-1 text-sm text-muted">
            所有曝險金額 = 標的股價 × 股數 × 實際槓桿倍數。
          </p>
        </div>
        <Link
          href={stockId ? `/positions/new?stockId=${stockId}` : "/positions/new"}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          + 新增持股
        </Link>
      </div>

      {stockId && (
        <Link href="/positions" className="text-xs text-accent hover:underline">
          清除篩選,顯示全部持股
        </Link>
      )}

      <Card className="p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted">
              <th className="px-4 py-3 font-medium">股票</th>
              <th className="px-4 py-3 font-medium">族群</th>
              <th className="px-4 py-3 font-medium">類型</th>
              <th className="px-4 py-3 font-medium">股價</th>
              <th className="px-4 py-3 font-medium">股數</th>
              <th className="px-4 py-3 font-medium">槓桿</th>
              <th className="px-4 py-3 font-medium">曝險金額</th>
              <th className="px-4 py-3 font-medium">未進場資金</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const { unallocated } = plannedAndUnallocated(p, portfolio.totalCapital);
              return (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/positions/${p.id}`} className="font-medium text-accent hover:underline">
                      {p.ticker} {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted">{p.sectorName ?? "-"}</td>
                  <td className="px-4 py-3">
                    <Badge tone={p.instrumentType === "warrant" ? "accent" : "neutral"}>
                      {p.instrumentType === "warrant" ? "權證" : "股票"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{p.underlyingPrice.toLocaleString()}</td>
                  <td className="px-4 py-3 tabular-nums">{p.shares.toLocaleString()}</td>
                  <td className="px-4 py-3 tabular-nums">{p.actualLeverage}x</td>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    {p.totalExposure.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {unallocated > 0 ? unallocated.toLocaleString() : "-"}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-sm text-muted">
                  尚無持股部位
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
