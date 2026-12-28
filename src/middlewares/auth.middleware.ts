import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

const verifyAccessToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  // 檢查是否有帶 Bearer Token
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      errorCode: 90002,
      message: "無效的 accessToken（未提供）",
    });
  }

  const accessToken = authHeader.split(" ")[1];
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) return next(new Error("未設定 ACCESS_TOKEN_SECRET"));

  try {
    // 驗證 5 分鐘 accessToken
    jwt.verify(accessToken, secret);

    next();
  } catch (err) {
    // 過期或簽章錯誤 -> 統一回傳 90002
    return res.status(401).json({
      success: false,
      errorCode: 90002,
      message: "無效的 accessToken",
    });
  }
};

export { verifyAccessToken };
