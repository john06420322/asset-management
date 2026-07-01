import { notFound } from "next/navigation";
import Link from "next/link";
import { getPositionDetail } from "@/lib/data";
import { getPortfolio } from "@/lib/config";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EditPositionForm } from "./EditPositionForm";
import { TrancheSection } from "./TrancheSection";
import { deletePosition } from "@/lib/actions/positions";

export const dynamic = "force-dynamic";

export default async function PositionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const positionId = Number(id);
  if (Number.isNaN(positionId)) notFound();

  const [position, portfolio] = await Promise.all([
    getPositionDetail(positionId),
    getPortfolio(),
  ]);
  if (!position) notFound();

  const sectorPct = position.sectorTargetAllocationPct ?? 0;
  const withinSectorPct = position.targetAllocationPctWithinSector ?? 0;
  const plannedAmount = (portfolio.totalCapital * sectorPct * withinSectorPct) / 10000;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/positions" className="text-xs text-muted hover:underline">
          ← 返回持股列表
        </Link>
        <div className="mt-1 flex items-center gap-2">
          <h1 className="text-xl font-semibold">
            {position.ticker} {position.name}
          </h1>
          <Badge tone={position.instrumentType === "warrant" ? "accent" : "neutral"}>
            {position.instrumentType === "warrant" ? "權證" : "股票"}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted">
          族群:{position.sectorName ?? "未分類"} · 曝險金額{" "}
          <span className="font-medium text-foreground">
            {position.totalExposure.toLocaleString()}
          </span>
        </p>
      </div>

      <Card className="max-w-xl">
        <CardTitle>持股資訊</CardTitle>
        <div className="mt-4">
          <EditPositionForm
            positionId={position.id}
            instrumentType={position.instrumentType}
            underlyingPrice={position.underlyingPrice}
            shares={position.shares}
            actualLeverage={position.actualLeverage}
            targetAllocationPctWithinSector={position.targetAllocationPctWithinSector}
            sectorName={position.sectorName}
            sectorTargetAllocationPct={position.sectorTargetAllocationPct}
            totalCapital={portfolio.totalCapital}
          />
        </div>
      </Card>

      <Card>
        <CardTitle>分批進場</CardTitle>
        <div className="mt-4">
          <TrancheSection
            positionId={position.id}
            tranches={position.tranches}
            plannedAmount={plannedAmount}
          />
        </div>
      </Card>

      <form
        action={async () => {
          "use server";
          await deletePosition(position.id);
        }}
      >
        <button type="submit" className="text-xs text-muted hover:text-severity-high">
          刪除此持股部位
        </button>
      </form>
    </div>
  );
}
