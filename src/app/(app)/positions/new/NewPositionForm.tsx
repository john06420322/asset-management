"use client";

import { useActionState, useState } from "react";
import { createPosition } from "@/lib/actions/positions";
import type { ActionState } from "@/lib/actions/sectors";

const initialState: ActionState = {};

export function NewPositionForm({
  stocks,
  defaultStockId,
}: {
  stocks: { id: number; ticker: string; name: string; sectorName: string | null }[];
  defaultStockId?: number;
}) {
  const [state, formAction, pending] = useActionState(createPosition, initialState);
  const [instrumentType, setInstrumentType] = useState<"stock" | "warrant">("stock");

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-muted">股票</label>
        <select
          name="stockId"
          required
          defaultValue={defaultStockId ?? ""}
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
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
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
            defaultValue={instrumentType === "stock" ? 1 : undefined}
            key={instrumentType}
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
        {pending ? "建立中..." : "建立持股"}
      </button>
    </form>
  );
}
