"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import type { ActionState } from "@/lib/actions/sectors";

const trancheSchema = z.object({
  trancheOrder: z.coerce.number().int().positive(),
  targetPct: z.coerce.number().min(0).max(100),
});

export async function createTranche(
  positionId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = trancheSchema.safeParse({
    trancheOrder: formData.get("trancheOrder"),
    targetPct: formData.get("targetPct"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "輸入有誤" };
  }

  await prisma.tranche.create({
    data: {
      positionId,
      trancheOrder: parsed.data.trancheOrder,
      targetPct: parsed.data.targetPct,
    },
  });

  revalidatePath(`/positions/${positionId}`);
  revalidatePath("/positions");
  revalidatePath("/");
  return {};
}

const executeSchema = z.object({
  executedPrice: z.coerce.number().positive("請輸入執行價格"),
  executedShares: z.coerce.number().positive("請輸入執行股數"),
});

export async function executeTranche(
  positionId: number,
  trancheId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = executeSchema.safeParse({
    executedPrice: formData.get("executedPrice"),
    executedShares: formData.get("executedShares"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "輸入有誤" };
  }

  await prisma.tranche.update({
    where: { id: trancheId },
    data: {
      executed: true,
      executedPrice: parsed.data.executedPrice,
      executedShares: parsed.data.executedShares,
      executedAt: new Date(),
    },
  });

  revalidatePath(`/positions/${positionId}`);
  revalidatePath("/positions");
  revalidatePath("/");
  return {};
}

export async function unexecuteTranche(positionId: number, trancheId: number) {
  await prisma.tranche.update({
    where: { id: trancheId },
    data: {
      executed: false,
      executedPrice: null,
      executedShares: null,
      executedAt: null,
    },
  });
  revalidatePath(`/positions/${positionId}`);
  revalidatePath("/positions");
  revalidatePath("/");
}

export async function deleteTranche(positionId: number, trancheId: number) {
  await prisma.tranche.delete({ where: { id: trancheId } });
  revalidatePath(`/positions/${positionId}`);
  revalidatePath("/positions");
  revalidatePath("/");
}
