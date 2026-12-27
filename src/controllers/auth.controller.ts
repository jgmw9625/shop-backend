import {
  login as serviceLogin,
  refreshAccessToken as serviceRefreshAccessToken,
} from "../services/auth.service";
import { Request, Response, NextFunction } from "express";
import { getAccessTokenHeaders, loginBody } from "../schemas/auth";
import { BadRequestError } from "../errors/http-error";
import { parseOrThrow } from "../utils/parse";

// POST /api/auth/login
const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parse = parseOrThrow(loginBody, req.body);

    if (!parse.account || !parse.password) {
      return res.status(400).json({
        success: false,
        errorCode: 40000,
        message: "請輸入帳號與密碼",
      });
    }

    const result = await serviceLogin({
      account: parse.account,
      password: parse.password,
    });
    res.json({
      success: true,
      message: "登入成功",
      ...result, // 包含 authToken 與 user
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/getAccesstoken
const getAccessToken = (req: Request, res: Response, next: NextFunction) => {
  try {
    // 支援從 Header (Authorization: Bearer <authToken>) 或 Body 傳入 authToken
    const parse = parseOrThrow(
      getAccessTokenHeaders,
      req.headers.authorization,
    );
    const authHeader = parse.authorization;
    const tokenFromHeader =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;
    const authToken = tokenFromHeader || req.body?.authToken;

    if (!authToken) {
      return res.status(401).json({
        success: false,
        errorCode: 90001,
        message: "未提供 authToken",
      });
    }

    const accessToken = serviceRefreshAccessToken(authToken);
    res.json({
      success: true,
      accessToken,
    });
  } catch (err) {
    next(err);
  }
};

export { login, getAccessToken };
