"use client";

import { useActionState, useState } from "react";
import { updatePosition } from "@/lib/actions/positions";
import type { ActionState } from "@/lib/actions/sectors";

const initialState: ActionState = {};

export function EditPositionForm({
  positionId,
  instrumentType: initialInstrumentType,
  underlyingPrice,
  shares,
  actualLeverage,
  targetAllocationPctWithinSector,
}: {
  positionId: number;
  instrumentType: string;
  underlyingPrice: number;
  shares: number;
  actualLeverage: number;
  targetAllocationPctWithinSector: number | null;
}) {
  const action = updatePosition.bind(null, positionId);
  const [state, formAction, pending] = useActionState(action, initialState);
  const [instrumentType, setInstrumentType] = useState<"stock" | "warrant">(
    initialInstrumentType === "warrant" ? "warrant" : "stock"
  );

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
            defaultValue={underlyingPrice}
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
            defaultValue={shares}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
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
            defaultValue={actualLeverage}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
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
            defaultValue={targetAllocationPctWithinSector ?? undefined}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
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
