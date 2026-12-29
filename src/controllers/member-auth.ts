// 處理欄位驗證：前台會員認證
import type { NextFunction, Request, Response } from "express";
import * as memberAuthService from "../services/member-auth";
import { loginBody, registerBody } from "../schemas/member";
import { parseOrThrow } from "../utils/parse";
import { UnauthorizedEError } from "../errors/http-error";

// POST /api/front/auth/register
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const body = parseOrThrow(registerBody, req.body);
    const data = await memberAuthService.register(body);

    return res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// POST /api/front/auth/login
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = parseOrThrow(loginBody, req.body);
    const data = await memberAuthService.login(body);

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// POST /api/front/auth/getAccesstoken（Authorization: Bearer <authToken>）
export const getAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedEError("未提供 authToken", 401, 90001);
    }

    const data = await memberAuthService.refreshAccessToken(
      authHeader.slice(7),
    );

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
