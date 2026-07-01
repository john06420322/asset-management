import { prisma } from "@/lib/db";
import { toNum } from "@/lib/decimal";
import type { SectorLike } from "@/lib/calculations";

const sectorInclude = {
  members: {
    include: {
      positions: {
        include: { tranches: true },
      },
    },
  },
} as const;

export async function getSectorsWithExposure(): Promise<SectorLike[]> {
  const portfolio = await prisma.portfolio.findFirst();
  if (!portfolio) return [];

  const sectors = await prisma.sectorGroup.findMany({
    where: { portfolioId: portfolio.id },
    include: sectorInclude,
    orderBy: { createdAt: "asc" },
  });

  return sectors.map((sector) => ({
    id: sector.id,
    name: sector.name,
    targetAllocationPct: toNum(sector.targetAllocationPct),
    leaderStockId: sector.leaderStockId,
    members: sector.members.map((stock) => ({
      id: stock.id,
      ticker: stock.ticker,
      name: stock.name,
      isLeader: stock.isLeader,
      positions: stock.positions.map((p) => ({
        id: p.id,
        instrumentType: p.instrumentType,
        totalExposure: toNum(p.totalExposure),
        targetAllocationPctWithinSector: p.targetAllocationPctWithinSector
          ? toNum(p.targetAllocationPctWithinSector)
          : null,
        tranches: p.tranches.map((t) => ({
          id: t.id,
          targetPct: toNum(t.targetPct),
          executed: t.executed,
        })),
      })),
    })),
  }));
}

export async function getSectorWithExposure(sectorId: number) {
  const sectors = await getSectorsWithExposure();
  return sectors.find((s) => s.id === sectorId) ?? null;
}

export async function getAllStocks() {
  const stocks = await prisma.stock.findMany({
    include: { sectorGroup: true },
    orderBy: { ticker: "asc" },
  });
  return stocks.map((s) => ({
    id: s.id,
    ticker: s.ticker,
    name: s.name,
    sectorGroupId: s.sectorGroupId,
    sectorName: s.sectorGroup?.name ?? null,
    sectorTargetAllocationPct: s.sectorGroup
      ? toNum(s.sectorGroup.targetAllocationPct)
      : null,
  }));
}

export async function getAllPositions() {
  const positions = await prisma.position.findMany({
    include: {
      stock: { include: { sectorGroup: true } },
      tranches: true,
    },
    orderBy: { updatedAt: "desc" },
  });
  return positions.map((p) => ({
    id: p.id,
    stockId: p.stockId,
    ticker: p.stock.ticker,
    name: p.stock.name,
    sectorGroupId: p.stock.sectorGroupId,
    sectorName: p.stock.sectorGroup?.name ?? null,
    sectorTargetAllocationPct: p.stock.sectorGroup
      ? toNum(p.stock.sectorGroup.targetAllocationPct)
      : null,
    instrumentType: p.instrumentType,
    underlyingPrice: toNum(p.underlyingPrice),
    shares: toNum(p.shares),
    actualLeverage: toNum(p.actualLeverage),
    totalExposure: toNum(p.totalExposure),
    targetAllocationPctWithinSector: p.targetAllocationPctWithinSector
      ? toNum(p.targetAllocationPctWithinSector)
      : null,
    updatedAt: p.updatedAt,
    tranches: p.tranches
      .sort((a, b) => a.trancheOrder - b.trancheOrder)
      .map((t) => ({
        id: t.id,
        trancheOrder: t.trancheOrder,
        targetPct: toNum(t.targetPct),
        executed: t.executed,
        executedPrice: t.executedPrice ? toNum(t.executedPrice) : null,
        executedShares: t.executedShares ? toNum(t.executedShares) : null,
        executedAt: t.executedAt,
      })),
  }));
}

export async function getPositionDetail(positionId: number) {
  const positions = await getAllPositions();
  return positions.find((p) => p.id === positionId) ?? null;
}
