"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { computeExposure } from "@/lib/calculations";
import type { ActionState } from "@/lib/actions/sectors";

const positionSchema = z.object({
  stockId: z.coerce.number().int().positive("請選擇股票"),
  instrumentType: z.enum(["stock", "warrant"]),
  underlyingPrice: z.coerce.number().positive("請輸入標的股價"),
  shares: z.coerce.number().positive("請輸入股數"),
  actualLeverage: z.coerce.number().positive("請輸入槓桿倍數"),
  targetAllocationPctWithinSector: z
    .union([z.coerce.number().min(0).max(100), z.literal("")])
    .optional(),
});

function parsePositionForm(formData: FormData) {
  return positionSchema.safeParse({
    stockId: formData.get("stockId"),
    instrumentType: formData.get("instrumentType"),
    underlyingPrice: formData.get("underlyingPrice"),
    shares: formData.get("shares"),
    actualLeverage: formData.get("actualLeverage"),
    targetAllocationPctWithinSector:
      formData.get("targetAllocationPctWithinSector") || undefined,
  });
}

export async function createPosition(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = parsePositionForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "輸入有誤" };
  }
  const d = parsed.data;
  const totalExposure = computeExposure(d.underlyingPrice, d.shares, d.actualLeverage);

  const position = await prisma.position.create({
    data: {
      stockId: d.stockId,
      instrumentType: d.instrumentType,
      underlyingPrice: d.underlyingPrice,
      shares: d.shares,
      actualLeverage: d.actualLeverage,
      totalExposure,
      targetAllocationPctWithinSector:
        d.targetAllocationPctWithinSector === "" ||
        d.targetAllocationPctWithinSector === undefined
          ? null
          : d.targetAllocationPctWithinSector,
    },
  });

  revalidatePath("/positions");
  revalidatePath("/");
  revalidatePath("/sectors");
  redirect(`/positions/${position.id}`);
}

export async function updatePosition(
  positionId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = parsePositionForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "輸入有誤" };
  }
  const d = parsed.data;
  const totalExposure = computeExposure(d.underlyingPrice, d.shares, d.actualLeverage);

  await prisma.position.update({
    where: { id: positionId },
    data: {
      instrumentType: d.instrumentType,
      underlyingPrice: d.underlyingPrice,
      shares: d.shares,
      actualLeverage: d.actualLeverage,
      totalExposure,
      targetAllocationPctWithinSector:
        d.targetAllocationPctWithinSector === "" ||
        d.targetAllocationPctWithinSector === undefined
          ? null
          : d.targetAllocationPctWithinSector,
    },
  });

  revalidatePath("/positions");
  revalidatePath(`/positions/${positionId}`);
  revalidatePath("/");
  revalidatePath("/sectors");
  return {};
}

export async function deletePosition(positionId: number) {
  await prisma.position.delete({ where: { id: positionId } });
  revalidatePath("/positions");
  revalidatePath("/");
  revalidatePath("/sectors");
  redirect("/positions");
}
