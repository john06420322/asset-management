"use client";

import { useActionState } from "react";
import { updateConfigAction } from "@/lib/actions/settings";
import type { ActionState } from "@/lib/actions/sectors";
import type { StrategyConfig } from "@/lib/calculations";

const initialState: ActionState = {};

const FIELDS: {
  name: keyof StrategyConfig;
  label: string;
  help: string;
  step: string;
}[] = [
  {
    name: "relativeStrengthStrongThreshold",
    label: "強勢股相對強弱門檻 (%)",
    help: "相對強弱 > 此門檻且站上均線 → 判定為強勢",
    step: "0.1",
  },
  {
    name: "relativeStrengthWeakThreshold",
    label: "弱勢股相對強弱門檻 (%)",
    help: "相對強弱 < 此門檻 → 判定為弱勢",
    step: "0.1",
  },
  {
    name: "consecutiveWeakDays",
    label: "連續弱勢天數",
    help: "連續跌破均線且無改善的天數門檻",
    step: "1",
  },
  {
    name: "maPeriod",
    label: "均線天數",
    help: "判斷是否站上均線所使用的天數",
    step: "1",
  },
  {
    name: "sectorAllocationDeviationPct",
    label: "族群配置偏離門檻 (%)",
    help: "|實際配置% - 目標配置%| 超過此值 → 觸發警示",
    step: "0.1",
  },
  {
    name: "minStocksPerSector",
    label: "族群最少持股數",
    help: "低於此數量 → 集中風險警示",
    step: "1",
  },
  {
    name: "maxStocksPerSector",
    label: "族群最多持股數",
    help: "超過此數量 → 過度分散警示",
    step: "1",
  },
  {
    name: "singleStockExposurePct",
    label: "單一標的曝險門檻 (%)",
    help: "個股曝險占總資金比重超過此值 → 過度集中警示",
    step: "0.1",
  },
];

export function ConfigForm({ config }: { config: StrategyConfig }) {
  const [state, formAction, pending] = useActionState(updateConfigAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.name}>
            <label className="block text-xs font-medium text-muted">{field.label}</label>
            <input
              name={field.name}
              type="number"
              step={field.step}
              required
              defaultValue={config[field.name]}
              className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <p className="mt-1 text-xs text-muted">{field.help}</p>
          </div>
        ))}
      </div>

      {state.error && <p className="text-sm text-severity-high">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "儲存中..." : "儲存設定"}
      </button>
    </form>
  );
}
