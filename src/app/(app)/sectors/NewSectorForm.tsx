"use client";

import { useActionState, useState } from "react";
import { createSector, type ActionState } from "@/lib/actions/sectors";
import { SuggestionHint } from "@/components/ui/SuggestionHint";
import { formatCurrency } from "@/lib/format";

const initialState: ActionState = {};

export function NewSectorForm({ totalCapital }: { totalCapital: number }) {
  const [state, formAction, pending] = useActionState(createSector, initialState);
  const [name, setName] = useState("");
  const [targetPct, setTargetPct] = useState("");

  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    setHandledState(state);
    if (!state.error) {
      setName("");
      setTargetPct("");
    }
  }

  const pctValue = parseFloat(targetPct);
  const suggestedAmount =
    !Number.isNaN(pctValue) && pctValue > 0 ? (totalCapital * pctValue) / 100 : null;

  return (
    <form action={formAction} className="flex flex-wrap items-start gap-3">
      <div>
        <label className="block text-xs font-medium text-muted">族群名稱</label>
        <input
          name="name"
          required
          placeholder="例如:載板"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 w-40 rounded-md border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-muted">目標配置 %</label>
        <input
          name="targetAllocationPct"
          type="number"
          step="0.1"
          min="0"
          max="100"
          required
          placeholder="40"
          value={targetPct}
          onChange={(e) => setTargetPct(e.target.value)}
          className="mt-1 w-28 rounded-md border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
        {suggestedAmount !== null && (
          <SuggestionHint
            lines={[
              `建議配置金額:${formatCurrency(suggestedAmount)}`,
              `(= 總資金 ${formatCurrency(totalCapital)} × ${pctValue}%)`,
            ]}
          />
        )}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="mt-5 rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        新增族群
      </button>
      {state.error && <p className="text-sm text-severity-high">{state.error}</p>}
    </form>
  );
}
