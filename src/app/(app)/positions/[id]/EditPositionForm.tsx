"use client";

import { useActionState, useState, useMemo } from "react";
import { updatePosition } from "@/lib/actions/positions";
import type { ActionState } from "@/lib/actions/sectors";
import { SuggestionHint } from "@/components/ui/SuggestionHint";
import { ExposureHint } from "@/components/ui/ExposureHint";
import { formatCurrency } from "@/lib/format";
import { computeExposure } from "@/lib/calculations";

const initialState: ActionState = {};

export function EditPositionForm({
  positionId,
  instrumentType: initialInstrumentType,
  underlyingPrice,
  shares,
  actualLeverage,
  targetAllocationPctWithinSector,
  sectorName,
  sectorTargetAllocationPct,
  totalCapital,
}: {
  positionId: number;
  instrumentType: string;
  underlyingPrice: number;
  shares: number;
  actualLeverage: number;
  targetAllocationPctWithinSector: number | null;
  sectorName: string | null;
  sectorTargetAllocationPct: number | null;
  totalCapital: number;
}) {
  const action = updatePosition.bind(null, positionId);
  const [state, formAction, pending] = useActionState(action, initialState);
  const [instrumentType, setInstrumentType] = useState<"stock" | "warrant">(
    initialInstrumentType === "warrant" ? "warrant" : "stock"
  );
  const [withinSectorPct, setWithinSectorPct] = useState(
    targetAllocationPctWithinSector != null ? String(targetAllocationPctWithinSector) : ""
  );
  const [priceInput, setPriceInput] = useState(String(underlyingPrice));
  const [sharesInput, setSharesInput] = useState(String(shares));
  const [leverageInput, setLeverageInput] = useState(String(actualLeverage));

  const sectorBudget =
    sectorTargetAllocationPct != null ? (totalCapital * sectorTargetAllocationPct) / 100 : null;

  const withinPctValue = parseFloat(withinSectorPct);
  const plannedAmount =
    sectorBudget !== null && !Number.isNaN(withinPctValue) && withinPctValue > 0
      ? (sectorBudget * withinPctValue) / 100
      : null;

  const liveExposure = useMemo(() => {
    const price = parseFloat(priceInput);
    const sharesNum = parseFloat(sharesInput);
    const leverageNum = parseFloat(leverageInput);
    if ([price, sharesNum, leverageNum].some((n) => Number.isNaN(n) || n <= 0)) return null;
    return computeExposure(price, sharesNum, leverageNum);
  }, [priceInput, sharesInput, leverageInput]);

  return (
    <form action={formAction} className="space-y-4">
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
          族群內目標配置 %(選填)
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
        {sectorBudget !== null && (
          <SuggestionHint
            lines={[
              `${sectorName} 族群建議配置金額:${formatCurrency(sectorBudget)}`,
              ...(plannedAmount !== null
                ? [
                    `建議此持股配置金額:${formatCurrency(plannedAmount)}(= ${formatCurrency(sectorBudget)} × ${withinPctValue}%)`,
                  ]
                : []),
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
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted">持有股數/單位數</label>
          <input
            name="shares"
            type="number"
            step="1"
            min="0"
            required
            value={sharesInput}
            onChange={(e) => setSharesInput(e.target.value)}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-muted">
          實際槓桿倍數{" "}
          {instrumentType === "warrant" && (
            <span className="text-severity-high">(權證必填)</span>
          )}
        </label>
        <input
          name="actualLeverage"
          type="number"
          step="0.01"
          min="0"
          required
          value={leverageInput}
          onChange={(e) => setLeverageInput(e.target.value)}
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
        {pending ? "儲存中..." : "儲存變更"}
      </button>
    </form>
  );
}
