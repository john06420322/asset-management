"use client";

import { useActionState, useRef, useEffect } from "react";
import { createSector, type ActionState } from "@/lib/actions/sectors";

const initialState: ActionState = {};

export function NewSectorForm() {
  const [state, formAction, pending] = useActionState(createSector, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state.error) {
      formRef.current?.reset();
    }
  }, [pending, state.error]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-wrap items-end gap-3">
      <div>
        <label className="block text-xs font-medium text-muted">族群名稱</label>
        <input
          name="name"
          required
          placeholder="例如:載板"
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
          className="mt-1 w-28 rounded-md border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        新增族群
      </button>
      {state.error && <p className="text-sm text-severity-high">{state.error}</p>}
    </form>
  );
}
