"use client";

import { useActionState, useState } from "react";
import {
  createTranche,
  executeTranche,
  unexecuteTranche,
  deleteTranche,
} from "@/lib/actions/tranches";
import type { ActionState } from "@/lib/actions/sectors";
import { SuggestionHint } from "@/components/ui/SuggestionHint";
import { formatCurrency } from "@/lib/format";

const initialState: ActionState = {};

interface TrancheRow {
  id: number;
  trancheOrder: number;
  targetPct: number;
  executed: boolean;
  executedPrice: number | null;
  executedShares: number | null;
  executedAt: Date | null;
}

function NewTrancheForm({
  positionId,
  nextOrder,
  plannedAmount,
  usedPct,
}: {
  positionId: number;
  nextOrder: number;
  plannedAmount: number;
  usedPct: number;
}) {
  const action = createTranche.bind(null, positionId);
  const [state, formAction, pending] = useActionState(action, initialState);
  const [targetPct, setTargetPct] = useState("");
  const [trancheOrder, setTrancheOrder] = useState(String(nextOrder));

  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    setHandledState(state);
    if (!state.error) {
      setTargetPct("");
    }
  }

  const [prevNextOrder, setPrevNextOrder] = useState(nextOrder);
  if (nextOrder !== prevNextOrder) {
    setPrevNextOrder(nextOrder);
    setTrancheOrder(String(nextOrder));
  }

  const pctValue = parseFloat(targetPct);
  const trancheAmount =
    !Number.isNaN(pctValue) && pctValue > 0 ? (plannedAmount * pctValue) / 100 : null;
  const remainingPct = Math.round((100 - usedPct) * 100) / 100;

  return (
    <form action={formAction} className="flex flex-wrap items-start gap-3">
      <div>
        <label className="block text-xs font-medium text-muted">批次序號</label>
        <input
          name="trancheOrder"
          type="number"
          min="1"
          step="1"
          value={trancheOrder}
          onChange={(e) => setTrancheOrder(e.target.value)}
          required
          className="mt-1 w-24 rounded-md border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-muted">目標比例 %</label>
        <input
          name="targetPct"
          type="number"
          min="0"
          max="100"
          step="0.1"
          required
          placeholder="30"
          value={targetPct}
          onChange={(e) => setTargetPct(e.target.value)}
          className="mt-1 w-28 rounded-md border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
        {trancheAmount !== null && (
          <SuggestionHint
            tone={pctValue > remainingPct ? "warning" : "info"}
            lines={[
              `建議此批次金額:${formatCurrency(trancheAmount)}`,
              `(= 規劃投入金額 ${formatCurrency(plannedAmount)} × ${pctValue}%)`,
              ...(pctValue > remainingPct
                ? [`目前尚未分配比例僅剩 ${remainingPct}%,此批次可能超出規劃`]
                : []),
            ]}
          />
        )}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="mt-5 rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        新增批次
      </button>
      {state.error && <p className="text-sm text-severity-high">{state.error}</p>}
    </form>
  );
}

function ExecuteForm({ positionId, trancheId }: { positionId: number; trancheId: number }) {
  const action = executeTranche.bind(null, positionId, trancheId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input
        name="executedPrice"
        type="number"
        step="0.01"
        min="0"
        required
        placeholder="執行價格"
        className="w-24 rounded-md border border-border bg-surface px-2 py-1 text-xs outline-none focus:border-accent"
      />
      <input
        name="executedShares"
        type="number"
        step="1"
        min="0"
        required
        placeholder="執行股數"
        className="w-24 rounded-md border border-border bg-surface px-2 py-1 text-xs outline-none focus:border-accent"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-accent px-3 py-1 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        標記已執行
      </button>
      {state.error && <span className="text-xs text-severity-high">{state.error}</span>}
    </form>
  );
}

export function TrancheSection({
  positionId,
  tranches,
  plannedAmount,
}: {
  positionId: number;
  tranches: TrancheRow[];
  plannedAmount: number;
}) {
  const nextOrder = tranches.length > 0 ? Math.max(...tranches.map((t) => t.trancheOrder)) + 1 : 1;
  const usedPct = tranches.reduce((sum, t) => sum + t.targetPct, 0);

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">
        規劃投入金額 ≈ {plannedAmount.toLocaleString()}(= 族群目標% × 個股族群內目標% × 總資金),各批次金額 = 規劃投入金額 × 該批目標比例。
      </p>
      <NewTrancheForm
        positionId={positionId}
        nextOrder={nextOrder}
        plannedAmount={plannedAmount}
        usedPct={usedPct}
      />

      <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted">
            <th className="py-2 font-medium">批次</th>
            <th className="py-2 font-medium">目標比例</th>
            <th className="py-2 font-medium">目標金額</th>
            <th className="py-2 font-medium">執行狀態</th>
            <th className="py-2 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {tranches.map((t) => (
            <tr key={t.id} className="border-b border-border last:border-0">
              <td className="py-2">第 {t.trancheOrder} 批</td>
              <td className="py-2">{t.targetPct}%</td>
              <td className="py-2 tabular-nums">
                {((plannedAmount * t.targetPct) / 100).toLocaleString()}
              </td>
              <td className="py-2">
                {t.executed ? (
                  <div className="text-xs text-muted">
                    已執行 · {t.executedPrice} 元 × {t.executedShares} 股
                    {t.executedAt && (
                      <> · {new Date(t.executedAt).toLocaleDateString("zh-TW")}</>
                    )}
                  </div>
                ) : (
                  <ExecuteForm positionId={positionId} trancheId={t.id} />
                )}
              </td>
              <td className="py-2 text-right">
                <div className="flex justify-end gap-3">
                  {t.executed && (
                    <form action={unexecuteTranche.bind(null, positionId, t.id)}>
                      <button type="submit" className="text-xs text-muted hover:text-accent">
                        取消執行
                      </button>
                    </form>
                  )}
                  <form action={deleteTranche.bind(null, positionId, t.id)}>
                    <button type="submit" className="text-xs text-muted hover:text-severity-high">
                      刪除
                    </button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
          {tranches.length === 0 && (
            <tr>
              <td colSpan={5} className="py-6 text-center text-sm text-muted">
                尚未建立分批進場紀錄
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </div>
  );
}
