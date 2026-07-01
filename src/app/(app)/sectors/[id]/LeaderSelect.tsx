"use client";

import { useTransition } from "react";
import { setLeader } from "@/lib/actions/sectors";

export function LeaderSelect({
  sectorId,
  leaderStockId,
  members,
}: {
  sectorId: number;
  leaderStockId: number | null;
  members: { id: number; ticker: string; name: string }[];
}) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      defaultValue={leaderStockId ?? ""}
      disabled={pending}
      onChange={(e) => {
        const value = e.target.value ? Number(e.target.value) : null;
        startTransition(() => {
          setLeader(sectorId, value);
        });
      }}
      className="rounded-md border border-border bg-surface px-2 py-1 text-sm outline-none focus:border-accent"
    >
      <option value="">未指定龍頭股</option>
      {members.map((m) => (
        <option key={m.id} value={m.id}>
          {m.ticker} {m.name}
        </option>
      ))}
    </select>
  );
}
