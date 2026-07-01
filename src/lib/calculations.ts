export interface StrategyConfig {
  relativeStrengthStrongThreshold: number;
  relativeStrengthWeakThreshold: number;
  consecutiveWeakDays: number;
  maPeriod: number;
  sectorAllocationDeviationPct: number;
  minStocksPerSector: number;
  maxStocksPerSector: number;
  singleStockExposurePct: number;
}

export interface TrancheLike {
  id: number;
  targetPct: number;
  executed: boolean;
}

export interface PositionLike {
  id: number;
  instrumentType: string;
  totalExposure: number;
  targetAllocationPctWithinSector: number | null;
  tranches: TrancheLike[];
}

export interface StockLike {
  id: number;
  ticker: string;
  name: string;
  isLeader: boolean;
  positions: PositionLike[];
}

export interface SectorLike {
  id: number;
  name: string;
  targetAllocationPct: number;
  leaderStockId: number | null;
  members: StockLike[];
}

export type AlertSeverity = "high" | "medium" | "low";

export interface Alert {
  id: string;
  severity: AlertSeverity;
  category:
    | "sector_target_sum"
    | "sector_deviation"
    | "stock_count_low"
    | "stock_count_high"
    | "single_stock_concentration"
    | "unallocated_funds";
  title: string;
  message: string;
  href?: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** total_exposure = underlyingPrice * shares * actualLeverage */
export function computeExposure(
  underlyingPrice: number,
  shares: number,
  actualLeverage: number
): number {
  return round2(underlyingPrice * shares * actualLeverage);
}

export function stockExposure(stock: StockLike): number {
  return round2(stock.positions.reduce((sum, p) => sum + p.totalExposure, 0));
}

export function sectorExposure(sector: SectorLike): number {
  return round2(sector.members.reduce((sum, s) => sum + stockExposure(s), 0));
}

export function portfolioAllocatedExposure(sectors: SectorLike[]): number {
  return round2(sectors.reduce((sum, s) => sum + sectorExposure(s), 0));
}

export function sectorActualAllocationPct(
  sector: SectorLike,
  totalCapital: number
): number {
  if (totalCapital <= 0) return 0;
  return round2((sectorExposure(sector) / totalCapital) * 100);
}

export function sectorTargetAmount(
  sector: SectorLike,
  totalCapital: number
): number {
  return round2((totalCapital * sector.targetAllocationPct) / 100);
}

export function positionPlannedAmount(
  position: PositionLike,
  sector: SectorLike,
  totalCapital: number
): number {
  const pct = position.targetAllocationPctWithinSector ?? 0;
  return round2((sectorTargetAmount(sector, totalCapital) * pct) / 100);
}

export function positionUnallocatedAmount(
  position: PositionLike,
  sector: SectorLike,
  totalCapital: number
): number {
  const planned = positionPlannedAmount(position, sector, totalCapital);
  const unexecutedPct = position.tranches
    .filter((t) => !t.executed)
    .reduce((sum, t) => sum + t.targetPct, 0);
  return round2((planned * unexecutedPct) / 100);
}

const DISCLAIMER =
  "本警示為根據使用者自訂規則計算之參考資訊,不構成投資建議。";

export function detectAlerts(
  totalCapital: number,
  sectors: SectorLike[],
  config: StrategyConfig
): Alert[] {
  const alerts: Alert[] = [];

  const targetSum = round2(
    sectors.reduce((sum, s) => sum + s.targetAllocationPct, 0)
  );
  if (sectors.length > 0 && Math.abs(targetSum - 100) > 0.01) {
    alerts.push({
      id: "sector-target-sum",
      severity: "medium",
      category: "sector_target_sum",
      title: "族群目標配置加總不為 100%",
      message: `目前所有族群目標配置比例加總為 ${targetSum}%,建議調整至 100%。`,
      href: "/sectors",
    });
  }

  for (const sector of sectors) {
    const actualPct = sectorActualAllocationPct(sector, totalCapital);
    const deviation = round2(actualPct - sector.targetAllocationPct);
    if (Math.abs(deviation) > config.sectorAllocationDeviationPct) {
      const severity: AlertSeverity =
        Math.abs(deviation) > config.sectorAllocationDeviationPct * 2
          ? "high"
          : "medium";
      alerts.push({
        id: `sector-deviation-${sector.id}`,
        severity,
        category: "sector_deviation",
        title: `${sector.name}:配置偏離目標`,
        message: `實際配置 ${actualPct}%,目標 ${sector.targetAllocationPct}%,偏離 ${deviation > 0 ? "+" : ""}${deviation}%。${DISCLAIMER}`,
        href: `/sectors/${sector.id}`,
      });
    }

    const heldStocks = sector.members.filter((s) => stockExposure(s) > 0);
    if (heldStocks.length > 0 && heldStocks.length < config.minStocksPerSector) {
      alerts.push({
        id: `stock-count-low-${sector.id}`,
        severity: "high",
        category: "stock_count_low",
        title: `${sector.name}:集中風險`,
        message: `族群內僅持有 ${heldStocks.length} 檔個股(門檻 ${config.minStocksPerSector} 檔),單押風險較高。${DISCLAIMER}`,
        href: `/sectors/${sector.id}`,
      });
    }
    if (heldStocks.length > config.maxStocksPerSector) {
      alerts.push({
        id: `stock-count-high-${sector.id}`,
        severity: "low",
        category: "stock_count_high",
        title: `${sector.name}:過度分散`,
        message: `族群內持有 ${heldStocks.length} 檔個股(門檻 ${config.maxStocksPerSector} 檔),可能稀釋策略效果。${DISCLAIMER}`,
        href: `/sectors/${sector.id}`,
      });
    }

    for (const stock of sector.members) {
      const exp = stockExposure(stock);
      if (exp <= 0 || totalCapital <= 0) continue;
      const pct = round2((exp / totalCapital) * 100);
      if (pct > config.singleStockExposurePct) {
        alerts.push({
          id: `single-stock-${stock.id}`,
          severity: "high",
          category: "single_stock_concentration",
          title: `${stock.ticker} ${stock.name}:單一標的過度集中`,
          message: `曝險占總資金 ${pct}%(門檻 ${config.singleStockExposurePct}%)。${DISCLAIMER}`,
          href: `/positions`,
        });
      }

      for (const position of stock.positions) {
        const unallocated = positionUnallocatedAmount(
          position,
          sector,
          totalCapital
        );
        if (unallocated > 0) {
          alerts.push({
            id: `unallocated-${position.id}`,
            severity: "low",
            category: "unallocated_funds",
            title: `${stock.ticker} ${stock.name}:尚有未進場資金`,
            message: `尚有約 ${unallocated.toLocaleString()} 元規劃資金未執行分批進場。`,
            href: `/positions/${position.id}`,
          });
        }
      }
    }
  }

  const severityRank: Record<AlertSeverity, number> = {
    high: 0,
    medium: 1,
    low: 2,
  };
  return alerts.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);
}
