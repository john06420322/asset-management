import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const portfolio = await prisma.portfolio.findFirst();
  if (!portfolio) {
    await prisma.portfolio.create({
      data: { totalCapital: 1000000 },
    });
    console.log("Created default portfolio");
  }

  const config = await prisma.config.findFirst();
  if (!config) {
    await prisma.config.create({ data: {} });
    console.log("Created default config");
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
