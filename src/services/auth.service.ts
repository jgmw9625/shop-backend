import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { findByAccount } from "../repositories/user.repository";
import { User } from "../generated/prisma/client";
import { HttpError, UnauthorizedEError } from "../errors/http-error";

// 1. 驗證帳密並產生 7 天 authToken
type LoginQuery = {
  account: User["account"];
  password: string;
};
const login = async (query: LoginQuery) => {
  const user = await findByAccount({ account: query.account });
  if (!user) throw new UnauthorizedEError("無此帳號");

  const passwordMatched = user
    ? await bcrypt.compare(query.password, user.passwordHash)
    : false;

  if (!passwordMatched) {
    const error = new UnauthorizedEError("帳號或密碼錯誤", 401, 90000);

    throw error;
  }

  // 簽發 7 天 authToken
  if (!process.env.AUTH_TOKEN_SECRET) throw new Error("無 AUTH_TOKEN_SECRET");
  const authToken = jwt.sign(
    { userId: user.id, account: user.account },
    process.env.AUTH_TOKEN_SECRET,
    { expiresIn: "7d" },
  );

  return {
    authToken,
    user: { id: user.id, account: user.account, name: user.name },
  };
};

// 2. 驗證 authToken 並換發 5 分鐘 accessToken
type RefreshAccessTokenQuery = {
  authToken: string;
};
const refreshAccessToken = (query: RefreshAccessTokenQuery) => {
  try {
    if (!process.env.AUTH_TOKEN_SECRET) throw new Error("無 AUTH_TOKEN_SECRET");
    const decoded = jwt.verify(query.authToken, process.env.AUTH_TOKEN_SECRET);
    if (typeof decoded === "string") {
      throw new UnauthorizedEError("authToken 無效或已過期", 401, 90001);
    }
    if (!process.env.ACCESS_TOKEN_SECRET)
      throw new Error("無 ACCESS_TOKEN_SECRET");

    // 簽發 5 分鐘 accessToken
    const accessToken = jwt.sign(
      { userId: decoded.userId, account: decoded.account },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "5m" },
    );

    return accessToken;
  } catch (err) {
    // 自己丟的 HttpError（401、403）原樣往外丟
    if (err instanceof HttpError) throw err;

    // authToken 簽章錯誤或超過 7 天過期 -> 90001
    if (err instanceof jwt.JsonWebTokenError) {
      throw new UnauthorizedEError("authToken 無效或已過期", 401, 90001);
    }

    // 其他（資料庫錯誤、沒設定密鑰）不偽裝，交給全域錯誤處理回 500
    throw err;
  }
};

export { login, refreshAccessToken };
