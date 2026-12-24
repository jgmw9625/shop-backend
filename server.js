require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { checkConnection } = require("./src/config/db");
const authRoutes = require("./src/routes/auth.routes");
const userRoutes = require("./src/routes/user.routes");
const eventRoutes = require("./src/routes/event").default;

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 公開路由
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/auth", authRoutes);

// 受保護的業務路由（內部已掛載 verifyAccessToken）
app.use("/api/users", userRoutes);

app.use("/api/events", eventRoutes);

// 統一錯誤處理 Middleware（確保自訂 errorCode 90001 等能正確回傳）
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    errorCode: err.errorCode || 50000,
    message: err.message || "伺服器內部錯誤",
  });
});

// 資料庫連線成功才啟動，設定錯誤時直接中止並顯示原因
checkConnection()
  .then(() => {
    console.log("MySQL 連線成功");
    app.listen(PORT, () => {
      console.log(`後端伺服器已啟動：http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    // 連不上時 err.message 可能是空的，所以一併印出錯誤代碼
    console.error("MySQL 連線失敗：", err.code || err.message);
    if (err.code === "ECONNREFUSED") {
      console.error(
        "→ 連不到 MySQL：請確認 MySQL 已安裝並啟動，且 .env 的 DB_HOST、DB_PORT 正確",
      );
    } else if (err.code === "ER_ACCESS_DENIED_ERROR") {
      console.error("→ 帳號或密碼錯誤：請檢查 .env 的 DB_USER、DB_PASSWORD");
    } else if (err.code === "ER_BAD_DB_ERROR") {
      console.error("→ 資料庫不存在：請先執行 sql/schema.sql 建立 shop 資料庫");
    }
    process.exit(1);
  });
