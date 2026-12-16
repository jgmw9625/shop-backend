require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRoutes = require("./src/routes/auth.routes");
const userRoutes = require("./src/routes/user.routes");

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

// 統一錯誤處理 Middleware（確保自訂 errorCode 90001 等能正確回傳）
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    errorCode: err.errorCode || 50000,
    message: err.message || "伺服器內部錯誤",
  });
});

app.listen(PORT, () => {
  console.log(`後端伺服器已啟動：http://localhost:${PORT}`);
});
