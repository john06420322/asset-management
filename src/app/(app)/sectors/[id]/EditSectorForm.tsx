"use client";

import { useActionState } from "react";
import { updateSector, type ActionState } from "@/lib/actions/sectors";

const initialState: ActionState = {};

export function EditSectorForm({
  sectorId,
  name,
  targetAllocationPct,
}: {
  sectorId: number;
  name: string;
  targetAllocationPct: number;
}) {
  const action = updateSector.bind(null, sectorId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <div>
        <label className="block text-xs font-medium text-muted">族群名稱</label>
        <input
          name="name"
          defaultValue={name}
          required
          className="mt-1 w-48 rounded-md border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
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
          defaultValue={targetAllocationPct}
          required
          className="mt-1 w-28 rounded-md border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        儲存
      </button>
      {state.error && <p className="text-sm text-severity-high">{state.error}</p>}
    </form>
  );
}
