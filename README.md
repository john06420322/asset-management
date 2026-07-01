# 台股自組 ETF 動態配置追蹤系統

個人使用的網頁應用,依「三層式動態配置策略」(產業族群 → 個股 → 分批進場)追蹤台股(含權證)投資組合。系統定位為**決策輔助與追蹤工具**,不執行自動下單、不連接券商 API。所有警示與建議文字皆為根據使用者自訂規則計算之參考資訊,不構成投資建議。

## 目前開發階段

本次交付為 **MVP(Phase 1)**:

- ✅ 完整資料模型(涵蓋所有模組所需的表)
- ✅ 模組 1:儀表板(總資金 vs 已配置曝險、族群配置圖表、警示摘要)
- ✅ 模組 3:族群管理(CRUD、目標配置%、成員/龍頭股編輯、100% 加總檢查)
- ✅ 模組 4:持股與批次管理(含槓桿曝險即時計算、權證槓桿必填、分批進場執行紀錄)
- ✅ 模組 6:警示中心(配置偏離 / 集中風險 / 過度分散 / 單一標的過度集中 / 未進場資金)
- ✅ 設定頁(總資金、策略門檻參數皆可調整)
- ✅ 密碼保護(單一使用者)

**尚未包含(留待後續 phase)**:

- 模組 2:AI 產業/題材辨識(需 Anthropic API Key,待提供後開發)
- 模組 5:強弱勢動態監控自動計算(`MomentumSnapshot` 資料表已建立,MVP 僅支援手動輸入,尚無自動計算 UI)
- 模組 7:再平衡建議產出器
- TWSE / TPEx 股價自動抓取(`PriceHistory` 資料表已建立,尚未串接)

## 技術棧

| 項目 | 選擇 |
|---|---|
| 框架 | Next.js 16(App Router)+ TypeScript |
| 資料庫 | PostgreSQL(本地開發可用 Docker 或本機 Postgres;正式環境建議 Neon 等 Serverless Postgres) |
| ORM | Prisma 7(driver adapter 架構,使用 `@prisma/adapter-pg`,不需下載原生 query engine binary) |
| 樣式 | Tailwind CSS 4 |
| 圖表 | Recharts |
| 表單驗證 | Zod + React Server Actions(`useActionState`) |
| 認證 | 共用密碼(`APP_PASSWORD`)+ 簽章 Cookie(`jose`),透過 `src/proxy.ts` 保護全站 |

所有列舉欄位(`source` / `instrumentType` / `classification` 等)於資料庫層以 `String` 儲存,並在應用層以 Zod 驗證,保持 schema 可攜性。

## 資料模型

完整定義於 [`prisma/schema.prisma`](./prisma/schema.prisma):

- `Portfolio`:總資金
- `Config`:單例設定表,存放所有可調整的策略門檻參數
- `SectorGroup`:產業族群(目標配置%、來源、龍頭股)
- `Stock`:股票主檔(代號、名稱、所屬族群)
- `Position`:持股部位(核心:`total_exposure = underlyingPrice × shares × actualLeverage`)
- `Tranche`:分批進場紀錄
- `MomentumSnapshot`:強弱勢快照(Phase 3 用)
- `PriceHistory`:每日收盤價快取(Phase 3 用)

所有配置比例、警示計算一律以 `Position.totalExposure`(含槓桿曝險)為基礎加總,而非市值或成本,以正確反映權證部位的槓桿風險。

## 股價資料來源評估(供 Phase 3 參考)

- **上市股票**:[TWSE OpenAPI](https://openapi.twse.com.tw/)—免金鑰、免費,`STOCK_DAY` 系列端點可取得個股歷史日收盤價。
- **上櫃股票**:[TPEx OpenAPI](https://www.tpex.org.tw/openapi/)—同樣免金鑰、免費。
- **限制**:兩者皆為盤後資料,非即時,建議快取進 `PriceHistory` 表避免重複請求觸發 rate limit。
- **權證**:上述來源均不提供權證報價,權證價格一律採**手動輸入**,系統不嘗試自動抓取。

## 本地開發

### 前置需求

- Node.js 20.9+
- pnpm
- PostgreSQL 16(本機安裝或 Docker)

### 使用本機 PostgreSQL

```bash
# 建立資料庫與使用者(依你的 psql 權限調整指令)
psql -c "CREATE USER asset_management WITH PASSWORD 'asset_management' CREATEDB;"
psql -c "CREATE DATABASE asset_management OWNER asset_management;"
```

### 使用 Docker(若有 Docker 環境)

```bash
docker compose up -d
```

會啟動一個本地 Postgres 容器(帳密皆為 `asset_management`,對應 `.env` 預設值)。

### 安裝與啟動

```bash
pnpm install
cp .env.example .env   # 依需要調整 DATABASE_URL / APP_PASSWORD / AUTH_SECRET
pnpm prisma migrate dev
pnpm prisma db seed
pnpm dev
```

開啟 http://localhost:3000,以 `.env` 中的 `APP_PASSWORD` 登入。

### 環境變數

| 變數 | 說明 |
|---|---|
| `DATABASE_URL` | PostgreSQL 連線字串 |
| `APP_PASSWORD` | 登入密碼(必填,正式環境務必更換) |
| `AUTH_SECRET` | 簽章 session cookie 用的密鑰,建議至少 32 字元隨機字串(正式環境務必更換) |

## 部署(建議:Vercel + Neon)

1. 於 [Neon](https://neon.tech) 建立免費 PostgreSQL 專案,取得連線字串。
2. 於 Vercel 建立專案並連接此 repository。
3. 在 Vercel 專案設定中加入環境變數:`DATABASE_URL`(Neon 連線字串)、`APP_PASSWORD`、`AUTH_SECRET`。
4. 部署前執行一次 `pnpm prisma migrate deploy`(可於本機以 Neon 的 `DATABASE_URL` 執行,或加入部署流程的 build step)。
5. 部署後以 `APP_PASSWORD` 登入即可使用。

若偏好自架,`docker-compose.yml` 僅包含資料庫服務;應用程式本身可用 `next build && next start` 或包成 Docker image 部署於任一支援 Node.js 的環境。

## 常用指令

```bash
pnpm dev              # 開發伺服器(Turbopack)
pnpm build            # 正式建置
pnpm prisma studio    # 圖形化檢視/編輯資料庫
pnpm prisma migrate dev --name <name>   # 新增 migration
```
