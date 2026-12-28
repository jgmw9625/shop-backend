import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === "true",
  ssl: process.env.DB_SSL === "true",
});
const prisma = new PrismaClient({ adapter });

async function main(): Promise<void> {
  const account = process.env.ADMIN_ACCOUNT;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "管理員";

  if (!account || !password) {
    throw new Error("請先在 .env 設定 ADMIN_ACCOUNT 與 ADMIN_PASSWORD");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.users.upsert({
    where: { account },
    update: {},
    create: {
      account,
      password_hash: passwordHash,
      name,
      role: "admin",
    },
  });

  console.log(`管理員已就緒：${admin.account}`);
}

main()
  .catch((error: unknown) => {
    console.error("seed 失敗：", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
