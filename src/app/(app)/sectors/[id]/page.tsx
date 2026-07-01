import { notFound } from "next/navigation";
import Link from "next/link";
import { getSectorWithExposure } from "@/lib/data";
import { getPortfolio } from "@/lib/config";
import { sectorActualAllocationPct, stockExposure } from "@/lib/calculations";
import { Card, CardTitle } from "@/components/ui/Card";
import { EditSectorForm } from "./EditSectorForm";
import { AddMemberForm } from "./AddMemberForm";
import { LeaderSelect } from "./LeaderSelect";
import { removeMember } from "@/lib/actions/sectors";
import { formatCurrency } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SectorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sectorId = Number(id);
  if (Number.isNaN(sectorId)) notFound();

  const [sector, portfolio] = await Promise.all([
    getSectorWithExposure(sectorId),
    getPortfolio(),
  ]);
  if (!sector) notFound();

  const actualPct = sectorActualAllocationPct(sector, portfolio.totalCapital);
  const sectorBudget = (portfolio.totalCapital * sector.targetAllocationPct) / 100;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/sectors" className="text-xs text-muted hover:underline">
          ← 返回族群管理
        </Link>
        <h1 className="mt-1 text-xl font-semibold">{sector.name}</h1>
        <p className="mt-1 text-sm text-muted">
          目標配置 {sector.targetAllocationPct}% · 建議配置金額 {formatCurrency(sectorBudget)} · 實際配置 {actualPct}%
        </p>
      </div>

      <Card>
        <CardTitle>族群設定</CardTitle>
        <div className="mt-3">
          <EditSectorForm
            sectorId={sector.id}
            name={sector.name}
            targetAllocationPct={sector.targetAllocationPct}
            totalCapital={portfolio.totalCapital}
          />
        </div>
      </Card>

      <Card>
        <CardTitle>龍頭股</CardTitle>
        <p className="mt-1 text-xs text-muted">
          市場消息常在利多正式公布前提前反映股價,因此族群內建議分散配置多檔標的,而非僅押龍頭股。
        </p>
        <div className="mt-3">
          <LeaderSelect
            sectorId={sector.id}
            leaderStockId={sector.leaderStockId}
            members={sector.members}
          />
        </div>
      </Card>

      <Card>
        <CardTitle>新增成員</CardTitle>
        <div className="mt-3">
          <AddMemberForm sectorId={sector.id} />
        </div>
      </Card>

      <Card className="p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted">
              <th className="px-4 py-3 font-medium">代號</th>
              <th className="px-4 py-3 font-medium">名稱</th>
              <th className="px-4 py-3 font-medium">龍頭股</th>
              <th className="px-4 py-3 font-medium">曝險金額</th>
              <th className="px-4 py-3 font-medium">持股部位</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {sector.members.map((stock) => (
              <tr key={stock.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-medium">{stock.ticker}</td>
                <td className="px-4 py-3">{stock.name}</td>
                <td className="px-4 py-3">{stock.isLeader ? "是" : ""}</td>
                <td className="px-4 py-3 tabular-nums">
                  {stockExposure(stock).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <Link href={`/positions?stockId=${stock.id}`} className="text-accent hover:underline">
                    {stock.positions.length} 筆
                  </Link>
                </td>
                <td className="px-4 py-3 text-right">
                  <form
                    action={async () => {
                      "use server";
                      await removeMember(sector.id, stock.id);
                    }}
                  >
                    <button type="submit" className="text-xs text-muted hover:text-severity-high">
                      移除
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {sector.members.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted">
                  尚未加入任何成員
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
