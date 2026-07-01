"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getPortfolio } from "@/lib/config";

const sectorSchema = z.object({
  name: z.string().trim().min(1, "請輸入族群名稱").max(50),
  targetAllocationPct: z.coerce.number().min(0).max(100),
});

export interface ActionState {
  error?: string;
}

export async function createSector(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = sectorSchema.safeParse({
    name: formData.get("name"),
    targetAllocationPct: formData.get("targetAllocationPct"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "輸入有誤" };
  }

  const portfolio = await getPortfolio();
  await prisma.sectorGroup.create({
    data: {
      portfolioId: portfolio.id,
      name: parsed.data.name,
      targetAllocationPct: parsed.data.targetAllocationPct,
      source: "manual",
    },
  });

  revalidatePath("/sectors");
  revalidatePath("/");
  return {};
}

export async function updateSector(
  sectorId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = sectorSchema.safeParse({
    name: formData.get("name"),
    targetAllocationPct: formData.get("targetAllocationPct"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "輸入有誤" };
  }

  await prisma.sectorGroup.update({
    where: { id: sectorId },
    data: {
      name: parsed.data.name,
      targetAllocationPct: parsed.data.targetAllocationPct,
      source: "manual",
    },
  });

  revalidatePath("/sectors");
  revalidatePath(`/sectors/${sectorId}`);
  revalidatePath("/");
  return {};
}

export async function deleteSector(sectorId: number) {
  await prisma.$transaction([
    prisma.stock.updateMany({
      where: { sectorGroupId: sectorId },
      data: { sectorGroupId: null, isLeader: false },
    }),
    prisma.sectorGroup.delete({ where: { id: sectorId } }),
  ]);
  revalidatePath("/sectors");
  revalidatePath("/");
}

const memberSchema = z.object({
  ticker: z
    .string()
    .trim()
    .min(1, "請輸入股票代號")
    .max(10),
  stockName: z.string().trim().min(1, "請輸入股票名稱").max(50),
});

export async function addMember(
  sectorId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = memberSchema.safeParse({
    ticker: formData.get("ticker"),
    stockName: formData.get("stockName"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "輸入有誤" };
  }

  await prisma.stock.upsert({
    where: { ticker: parsed.data.ticker },
    update: { name: parsed.data.stockName, sectorGroupId: sectorId },
    create: {
      ticker: parsed.data.ticker,
      name: parsed.data.stockName,
      sectorGroupId: sectorId,
    },
  });

  revalidatePath(`/sectors/${sectorId}`);
  revalidatePath("/sectors");
  revalidatePath("/");
  return {};
}

export async function removeMember(sectorId: number, stockId: number) {
  await prisma.$transaction([
    prisma.stock.update({
      where: { id: stockId },
      data: { sectorGroupId: null, isLeader: false },
    }),
    prisma.sectorGroup.updateMany({
      where: { id: sectorId, leaderStockId: stockId },
      data: { leaderStockId: null },
    }),
  ]);
  revalidatePath(`/sectors/${sectorId}`);
  revalidatePath("/sectors");
  revalidatePath("/");
}

export async function setLeader(sectorId: number, stockId: number | null) {
  await prisma.$transaction([
    prisma.sectorGroup.update({
      where: { id: sectorId },
      data: { leaderStockId: stockId },
    }),
    prisma.stock.updateMany({
      where: { sectorGroupId: sectorId },
      data: { isLeader: false },
    }),
    ...(stockId
      ? [
          prisma.stock.update({
            where: { id: stockId },
            data: { isLeader: true },
          }),
        ]
      : []),
  ]);
  revalidatePath(`/sectors/${sectorId}`);
  revalidatePath("/sectors");
  revalidatePath("/");
}
