"use client";

import { useActionState, useState, useMemo } from "react";
import { createPosition } from "@/lib/actions/positions";
import type { ActionState } from "@/lib/actions/sectors";
import { SuggestionHint } from "@/components/ui/SuggestionHint";
import { ExposureHint } from "@/components/ui/ExposureHint";
import { formatCurrency } from "@/lib/format";
import { computeExposure } from "@/lib/calculations";

const initialState: ActionState = {};

interface StockOption {
  id: number;
  ticker: string;
  name: string;
  sectorName: string | null;
  sectorTargetAllocationPct: number | null;
}

export function NewPositionForm({
  stocks,
  totalCapital,
  defaultStockId,
}: {
  stocks: StockOption[];
  totalCapital: number;
  defaultStockId?: number;
}) {
  const [state, formAction, pending] = useActionState(createPosition, initialState);
  const [instrumentType, setInstrumentType] = useState<"stock" | "warrant">("stock");
  const [stockId, setStockId] = useState<string>(defaultStockId ? String(defaultStockId) : "");
  const [withinSectorPct, setWithinSectorPct] = useState("");
  const [underlyingPrice, setUnderlyingPrice] = useState("");
  const [shares, setShares] = useState("");
  const [leverage, setLeverage] = useState("1");

  const selectedStock = stocks.find((s) => String(s.id) === stockId);

  const sectorBudget =
    selectedStock?.sectorTargetAllocationPct != null
      ? (totalCapital * selectedStock.sectorTargetAllocationPct) / 100
      : null;

  const withinPctValue = parseFloat(withinSectorPct);
  const plannedAmount =
    sectorBudget !== null && !Number.isNaN(withinPctValue) && withinPctValue > 0
      ? (sectorBudget * withinPctValue) / 100
      : null;

  const liveExposure = useMemo(() => {
    const price = parseFloat(underlyingPrice);
    const sharesNum = parseFloat(shares);
    const leverageNum = parseFloat(leverage);
    if ([price, sharesNum, leverageNum].some((n) => Number.isNaN(n) || n <= 0)) return null;
    return computeExposure(price, sharesNum, leverageNum);
  }, [underlyingPrice, shares, leverage]);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-muted">股票</label>
        <select
          name="stockId"
          required
          value={stockId}
          onChange={(e) => setStockId(e.target.value)}
          className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        >
          <option value="" disabled>
            請選擇股票
          </option>
          {stocks.map((s) => (
            <option key={s.id} value={s.id}>
              {s.ticker} {s.name}
              {s.sectorName ? ` · ${s.sectorName}` : ""}
            </option>
          ))}
        </select>
        {stocks.length === 0 && (
          <p className="mt-1 text-xs text-severity-medium">
            尚未有任何股票,請先至族群管理新增族群成員。
          </p>
        )}
        {selectedStock && sectorBudget !== null && (
          <SuggestionHint
            lines={[
              `${selectedStock.sectorName} 族群建議配置金額:${formatCurrency(sectorBudget)}`,
              `(= 總資金 ${formatCurrency(totalCapital)} × 族群目標 ${selectedStock.sectorTargetAllocationPct}%)`,
            ]}
          />
        )}
        {selectedStock && sectorBudget === null && (
          <p className="mt-1 text-xs text-severity-medium">
            此股票尚未設定所屬族群的目標配置%,無法試算建議金額。
          </p>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-muted">商品類型</label>
        <div className="mt-1 flex gap-4">
          <label className="flex items-center gap-1.5 text-sm">
            <input
              type="radio"
              name="instrumentType"
              value="stock"
              checked={instrumentType === "stock"}
              onChange={() => setInstrumentType("stock")}
            />
            一般股票
          </label>
          <label className="flex items-center gap-1.5 text-sm">
            <input
              type="radio"
              name="instrumentType"
              value="warrant"
              checked={instrumentType === "warrant"}
              onChange={() => setInstrumentType("warrant")}
            />
            權證
          </label>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-muted">
          族群內目標配置 %(選填,但填寫後可試算建議部位金額)
        </label>
        <input
          name="targetAllocationPctWithinSector"
          type="number"
          step="0.1"
          min="0"
          max="100"
          value={withinSectorPct}
          onChange={(e) => setWithinSectorPct(e.target.value)}
          className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
        {plannedAmount !== null && sectorBudget !== null && (
          <SuggestionHint
            lines={[
              `建議此持股配置金額:${formatCurrency(plannedAmount)}`,
              `(= 族群建議配置金額 ${formatCurrency(sectorBudget)} × 個股目標 ${withinPctValue}%)`,
            ]}
          />
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-muted">
            {instrumentType === "warrant" ? "連結標的股價" : "股價"}
          </label>
          <input
            name="underlyingPrice"
            type="number"
            step="0.01"
            min="0"
            required
            value={underlyingPrice}
            onChange={(e) => setUnderlyingPrice(e.target.value)}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted">
            持有股數/單位數
          </label>
          <input
            name="shares"
            type="number"
            step="1"
            min="0"
            required
            value={shares}
            onChange={(e) => setShares(e.target.value)}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-muted">
          實際槓桿倍數 {instrumentType === "warrant" && <span className="text-severity-high">(權證必填,請填入券商公告實際槓桿)</span>}
        </label>
        <input
          name="actualLeverage"
          type="number"
          step="0.01"
          min="0"
          required
          value={leverage}
          onChange={(e) => setLeverage(e.target.value)}
          key={instrumentType}
          className="mt-1 w-full max-w-[calc(50%-0.5rem)] rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
        {liveExposure !== null && (
          <ExposureHint liveExposure={liveExposure} plannedAmount={plannedAmount} />
        )}
      </div>

      {state.error && <p className="text-sm text-severity-high">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "建立中..." : "建立持股"}
      </button>
    </form>
  );
}
