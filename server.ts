import "dotenv/config";

import express from "express";
import cors from "cors";
import { checkConnection } from "./src/lib/prisma";
import authRoutes from "./src/routes/auth.routes";
import userRoutes from "./src/routes/user.routes";
import eventRoutes from "./src/routes/event";
import goodsRoutes from "./src/routes/goods";
import adminMemberRoutes from "./src/routes/admin-member";
import frontRoutes from "./src/routes/front";
import uploadRoutes from "./src/routes/upload";
import adminOrderRoutes from "./src/routes/admin-order";
import type { Request, Response, NextFunction } from "express";
import { HttpError } from "./src/errors/http-error";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 公開路由
app.get("/api/front/health", (req, res) => {
  res.json({ status: "ok" });
});
app.get("/api/admin/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/admin/auth", authRoutes);

// 受保護的業務路由（內部已掛載 verifyAccessToken）
app.use("/api/admin/users", userRoutes);

app.use("/api/admin/events", eventRoutes);

app.use("/api/admin/goods", goodsRoutes);

app.use("/api/admin/uploads", uploadRoutes);

app.use("/api/admin/members", adminMemberRoutes);

app.use("/api/admin/orders", adminOrderRoutes);

// 前台（會員）：認證路由公開，/me 內部掛載 verifyMemberAccessToken
app.use("/api/front", frontRoutes);

// 統一錯誤處理 Middleware（確保自訂 errorCode 90001 等能正確回傳）
app.use((err: HttpError, req: Request, res: Response, next: NextFunction) => {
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
    console.error("資料庫連線失敗：", err);
    console.error(
      "→ 請確認：1) MySQL 已啟動（docker compose up -d） 2) .env 的 DB_* 設定正確 3) 已執行 pnpm db:migrate",
    );
    process.exit(1);
  });
