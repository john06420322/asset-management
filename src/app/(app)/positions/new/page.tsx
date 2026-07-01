import Link from "next/link";
import { getAllStocks } from "@/lib/data";
import { getPortfolio } from "@/lib/config";
import { Card, CardTitle } from "@/components/ui/Card";
import { NewPositionForm } from "./NewPositionForm";

export const dynamic = "force-dynamic";

export default async function NewPositionPage({
  searchParams,
}: {
  searchParams: Promise<{ stockId?: string }>;
}) {
  const { stockId } = await searchParams;
  const [stocks, portfolio] = await Promise.all([getAllStocks(), getPortfolio()]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/positions" className="text-xs text-muted hover:underline">
          ← 返回持股列表
        </Link>
        <h1 className="mt-1 text-xl font-semibold">新增持股部位</h1>
        <p className="mt-1 text-sm text-muted">
          曝險金額 = 標的股價 × 股數 × 實際槓桿倍數,將於儲存後即時計算。
        </p>
      </div>

      <Card className="max-w-xl">
        <CardTitle>持股資訊</CardTitle>
        <div className="mt-4">
          <NewPositionForm
            stocks={stocks}
            totalCapital={portfolio.totalCapital}
            defaultStockId={stockId ? Number(stockId) : undefined}
          />
        </div>
      </Card>
    </div>
  );
}
