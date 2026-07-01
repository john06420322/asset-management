-- CreateTable
CREATE TABLE "Portfolio" (
    "id" SERIAL NOT NULL,
    "totalCapital" DECIMAL(18,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Portfolio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Config" (
    "id" SERIAL NOT NULL,
    "relativeStrengthStrongThreshold" DECIMAL(6,2) NOT NULL DEFAULT 5,
    "relativeStrengthWeakThreshold" DECIMAL(6,2) NOT NULL DEFAULT -5,
    "consecutiveWeakDays" INTEGER NOT NULL DEFAULT 5,
    "maPeriod" INTEGER NOT NULL DEFAULT 20,
    "sectorAllocationDeviationPct" DECIMAL(6,2) NOT NULL DEFAULT 5,
    "minStocksPerSector" INTEGER NOT NULL DEFAULT 2,
    "maxStocksPerSector" INTEGER NOT NULL DEFAULT 5,
    "singleStockExposurePct" DECIMAL(6,2) NOT NULL DEFAULT 15,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SectorGroup" (
    "id" SERIAL NOT NULL,
    "portfolioId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "targetAllocationPct" DECIMAL(6,2) NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'manual',
    "leaderStockId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SectorGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Stock" (
    "id" SERIAL NOT NULL,
    "ticker" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sectorGroupId" INTEGER,
    "isLeader" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Stock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Position" (
    "id" SERIAL NOT NULL,
    "stockId" INTEGER NOT NULL,
    "instrumentType" TEXT NOT NULL,
    "underlyingPrice" DECIMAL(12,4) NOT NULL,
    "shares" DECIMAL(18,4) NOT NULL,
    "actualLeverage" DECIMAL(6,2) NOT NULL DEFAULT 1,
    "totalExposure" DECIMAL(18,2) NOT NULL,
    "targetAllocationPctWithinSector" DECIMAL(6,2),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Position_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tranche" (
    "id" SERIAL NOT NULL,
    "positionId" INTEGER NOT NULL,
    "trancheOrder" INTEGER NOT NULL,
    "targetPct" DECIMAL(6,2) NOT NULL,
    "executed" BOOLEAN NOT NULL DEFAULT false,
    "executedPrice" DECIMAL(12,4),
    "executedShares" DECIMAL(18,4),
    "executedAt" TIMESTAMP(3),

    CONSTRAINT "Tranche_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MomentumSnapshot" (
    "id" SERIAL NOT NULL,
    "positionId" INTEGER NOT NULL,
    "snapshotDate" TIMESTAMP(3) NOT NULL,
    "lookbackDays" INTEGER NOT NULL DEFAULT 20,
    "returnPct" DECIMAL(8,2) NOT NULL,
    "sectorAvgReturnPct" DECIMAL(8,2) NOT NULL,
    "relativeStrength" DECIMAL(8,2) NOT NULL,
    "aboveMa" BOOLEAN NOT NULL,
    "classification" TEXT NOT NULL,
    "suggestedAction" TEXT NOT NULL,

    CONSTRAINT "MomentumSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceHistory" (
    "id" SERIAL NOT NULL,
    "ticker" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "closePrice" DECIMAL(12,4) NOT NULL,
    "source" TEXT NOT NULL,

    CONSTRAINT "PriceHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Stock_ticker_key" ON "Stock"("ticker");

-- CreateIndex
CREATE UNIQUE INDEX "PriceHistory_ticker_date_key" ON "PriceHistory"("ticker", "date");

-- AddForeignKey
ALTER TABLE "SectorGroup" ADD CONSTRAINT "SectorGroup_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SectorGroup" ADD CONSTRAINT "SectorGroup_leaderStockId_fkey" FOREIGN KEY ("leaderStockId") REFERENCES "Stock"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Stock" ADD CONSTRAINT "Stock_sectorGroupId_fkey" FOREIGN KEY ("sectorGroupId") REFERENCES "SectorGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Position" ADD CONSTRAINT "Position_stockId_fkey" FOREIGN KEY ("stockId") REFERENCES "Stock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tranche" ADD CONSTRAINT "Tranche_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "Position"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MomentumSnapshot" ADD CONSTRAINT "MomentumSnapshot_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "Position"("id") ON DELETE CASCADE ON UPDATE CASCADE;
