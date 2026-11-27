// Seed CLI: `npm run db:seed` / `npm run db:setup`.
// Logika seed sesungguhnya ada di src/lib/bootstrap.ts agar dapat dipakai
// ulang oleh bootstrap otomatis saat berjalan di lingkungan serverless.

import { PrismaClient } from "@prisma/client";
import { seedDemo } from "../src/lib/bootstrap";

const prisma = new PrismaClient();

async function main() {
  const agentCount = await prisma.agent.count();
  if (agentCount > 0) {
    console.log("Seed dilewati — data sudah ada di basis data.");
    return;
  }
  await seedDemo(prisma);
  console.log("Seed selesai: 5 tools, 3 agen, 4 misi (2 selesai, 1 gagal, 1 antre).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
