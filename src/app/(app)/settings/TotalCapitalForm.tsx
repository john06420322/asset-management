"use client";

import { useActionState } from "react";
import { updateTotalCapital } from "@/lib/actions/settings";
import type { ActionState } from "@/lib/actions/sectors";

const initialState: ActionState = {};

export function TotalCapitalForm({ totalCapital }: { totalCapital: number }) {
  const [state, formAction, pending] = useActionState(updateTotalCapital, initialState);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <div>
        <label className="block text-xs font-medium text-muted">總資金</label>
        <input
          name="totalCapital"
          type="number"
          step="1"
          min="0"
          required
          defaultValue={totalCapital}
          className="mt-1 w-48 rounded-md border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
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
