// 建立初始管理員，帳密讀取自 .env：
//   ADMIN_ACCOUNT、ADMIN_PASSWORD、ADMIN_NAME（選填）
// 執行：node scripts/seed-admin.js
require("dotenv").config();
const bcrypt = require("bcryptjs");
const { pool } = require("../src/config/db");

const main = async () => {
  const account = process.env.ADMIN_ACCOUNT;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "管理員";

  if (!account || !password) {
    console.error("請先在 .env 設定 ADMIN_ACCOUNT 與 ADMIN_PASSWORD");
    process.exitCode = 1;
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await pool.execute(
    "INSERT INTO users (account, password_hash, name, role) VALUES (?, ?, ?, 'admin')",
    [account, passwordHash, name],
  );
  console.log(`已建立管理員：${account}`);
};

main()
  .catch((err) => {
    if (err.code === "ER_DUP_ENTRY") {
      console.error("這個帳號已經存在，不需要再建立");
    } else {
      console.error("建立失敗：", err.code || err.message);
    }
    process.exitCode = 1;
  })
  .finally(() => pool.end());
