"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { configSchema, getPortfolio } from "@/lib/config";
import { updateConfig as persistConfig } from "@/lib/config";
import type { ActionState } from "@/lib/actions/sectors";

const capitalSchema = z.object({
  totalCapital: z.coerce.number().min(0, "總資金不可為負數"),
});

export async function updateTotalCapital(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = capitalSchema.safeParse({
    totalCapital: formData.get("totalCapital"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "輸入有誤" };
  }

  const portfolio = await getPortfolio();
  await prisma.portfolio.update({
    where: { id: portfolio.id },
    data: { totalCapital: parsed.data.totalCapital },
  });

  revalidatePath("/");
  revalidatePath("/settings");
  revalidatePath("/sectors");
  revalidatePath("/positions");
  revalidatePath("/alerts");
  return {};
}

export async function updateConfigAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = configSchema.safeParse({
    relativeStrengthStrongThreshold: formData.get("relativeStrengthStrongThreshold"),
    relativeStrengthWeakThreshold: formData.get("relativeStrengthWeakThreshold"),
    consecutiveWeakDays: formData.get("consecutiveWeakDays"),
    maPeriod: formData.get("maPeriod"),
    sectorAllocationDeviationPct: formData.get("sectorAllocationDeviationPct"),
    minStocksPerSector: formData.get("minStocksPerSector"),
    maxStocksPerSector: formData.get("maxStocksPerSector"),
    singleStockExposurePct: formData.get("singleStockExposurePct"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "輸入有誤" };
  }

  await persistConfig(parsed.data);

  revalidatePath("/");
  revalidatePath("/settings");
  revalidatePath("/alerts");
  return {};
}
