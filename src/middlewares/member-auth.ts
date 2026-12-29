import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import { findByUuid } from "../repositories/member";
import {
  ForbiddenError,
  HttpError,
  UnauthorizedEError,
} from "../errors/http-error";

// 驗證會員 accessToken，通過後把會員的數字 id 放進 res.locals.memberId，
// controller 一律從這裡取得「目前是哪位會員」，不接受前端傳 memberId。
// 每次都查一次資料庫，所以後台停權後會立刻生效。
const verifyMemberAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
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
  const secret = process.env.MEMBER_ACCESS_TOKEN_SECRET;
  if (!secret) return next(new Error("未設定 MEMBER_ACCESS_TOKEN_SECRET"));

  try {
    // 驗證 5 分鐘 accessToken
    const decoded = jwt.verify(accessToken, secret);
    if (typeof decoded === "string" || typeof decoded.memberUuid !== "string") {
      throw new UnauthorizedEError("無效的 accessToken", 401, 90002);
    }

    const member = await findByUuid(decoded.memberUuid);
    if (!member) throw new UnauthorizedEError("無效的 accessToken", 401, 90002);
    if (member.status === "SUSPENDED") {
      throw new ForbiddenError("此帳號已被停權");
    }

    res.locals.memberId = member.id;
    next();
  } catch (err) {
    // 自己丟的 HttpError（401、403）-> 用它的 status 和 errorCode 回應
    if (err instanceof HttpError) {
      return res.status(err.status).json({
        success: false,
        errorCode: err.errorCode,
        message: err.message,
      });
    }

    // 過期或簽章錯誤 -> 90002
    if (err instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        success: false,
        errorCode: 90002,
        message: "無效的 accessToken",
      });
    }

    // 其他（例如資料庫錯誤）交給全域錯誤處理回 500
    next(err);
  }
};

export { verifyMemberAccessToken };
