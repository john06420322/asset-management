import { z } from "zod";
import { prisma } from "@/lib/db";
import { toNum } from "@/lib/decimal";
import type { StrategyConfig } from "@/lib/calculations";

export const configSchema = z.object({
  relativeStrengthStrongThreshold: z.coerce.number().min(0).max(100),
  relativeStrengthWeakThreshold: z.coerce.number().min(-100).max(0),
  consecutiveWeakDays: z.coerce.number().int().min(1).max(60),
  maPeriod: z.coerce.number().int().min(1).max(200),
  sectorAllocationDeviationPct: z.coerce.number().min(0).max(100),
  minStocksPerSector: z.coerce.number().int().min(1).max(20),
  maxStocksPerSector: z.coerce.number().int().min(1).max(50),
  singleStockExposurePct: z.coerce.number().min(0).max(100),
});

export async function getConfig(): Promise<StrategyConfig & { id: number }> {
  let config = await prisma.config.findFirst();
  if (!config) {
    config = await prisma.config.create({ data: {} });
  }
  return {
    id: config.id,
    relativeStrengthStrongThreshold: toNum(config.relativeStrengthStrongThreshold),
    relativeStrengthWeakThreshold: toNum(config.relativeStrengthWeakThreshold),
    consecutiveWeakDays: config.consecutiveWeakDays,
    maPeriod: config.maPeriod,
    sectorAllocationDeviationPct: toNum(config.sectorAllocationDeviationPct),
    minStocksPerSector: config.minStocksPerSector,
    maxStocksPerSector: config.maxStocksPerSector,
    singleStockExposurePct: toNum(config.singleStockExposurePct),
  };
}

export async function updateConfig(input: z.infer<typeof configSchema>) {
  const data = configSchema.parse(input);
  const existing = await prisma.config.findFirst();
  if (!existing) {
    return prisma.config.create({ data });
  }
  return prisma.config.update({ where: { id: existing.id }, data });
}

export async function getPortfolio() {
  let portfolio = await prisma.portfolio.findFirst();
  if (!portfolio) {
    portfolio = await prisma.portfolio.create({ data: { totalCapital: 0 } });
  }
  return { id: portfolio.id, totalCapital: toNum(portfolio.totalCapital) };
}
