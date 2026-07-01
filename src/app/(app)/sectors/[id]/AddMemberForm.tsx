"use client";

import { useActionState, useRef, useEffect } from "react";
import { addMember, type ActionState } from "@/lib/actions/sectors";

const initialState: ActionState = {};

export function AddMemberForm({ sectorId }: { sectorId: number }) {
  const action = addMember.bind(null, sectorId);
  const [state, formAction, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state.error) {
      formRef.current?.reset();
    }
  }, [pending, state.error]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-wrap items-end gap-3">
      <div>
        <label className="block text-xs font-medium text-muted">股票代號</label>
        <input
          name="ticker"
          required
          placeholder="3661"
          className="mt-1 w-28 rounded-md border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-muted">股票名稱</label>
        <input
          name="stockName"
          required
          placeholder="世芯-KY"
          className="mt-1 w-32 rounded-md border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        加入族群
      </button>
      {state.error && <p className="text-sm text-severity-high">{state.error}</p>}
    </form>
  );
}
