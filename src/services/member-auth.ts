// 處理業務邏輯：會員註冊、登入、換發 token
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import * as memberRepository from "../repositories/member";
import {
  ConflictError,
  ForbiddenError,
  HttpError,
  UnauthorizedEError,
} from "../errors/http-error";
import { toProfile } from "./member";

type RegisterQuery = {
  email: string;
  password: string;
  name: string;
  phone: string;
};
export const register = async (query: RegisterQuery) => {
  const exists = await memberRepository.findByEmail(query.email);
  if (exists) throw new ConflictError("此 Email 已註冊", 40901);

  const passwordHash = await bcrypt.hash(query.password, 10);

  return memberRepository.create({
    email: query.email,
    passwordHash,
    name: query.name,
    phone: query.phone,
  });
};

type LoginQuery = { email: string; password: string };
export const login = async (query: LoginQuery) => {
  const member = await memberRepository.findByEmail(query.email);
  // 查無帳號和密碼錯誤用同一個訊息，不讓人猜出哪些 Email 註冊過
  if (!member) throw new UnauthorizedEError("帳號或密碼錯誤", 401, 90000);

  const matched = await bcrypt.compare(query.password, member.passwordHash);
  if (!matched) throw new UnauthorizedEError("帳號或密碼錯誤", 401, 90000);

  if (member.status === "SUSPENDED") throw new ForbiddenError("此帳號已被停權");

  await memberRepository.update(member.id, { lastLoginAt: new Date() });

  // 簽發 7 天 authToken（只放 uuid，不放數字 id）
  if (!process.env.MEMBER_AUTH_TOKEN_SECRET) {
    throw new Error("無 MEMBER_AUTH_TOKEN_SECRET");
  }
  const authToken = jwt.sign(
    { memberUuid: member.uuid },
    process.env.MEMBER_AUTH_TOKEN_SECRET,
    { expiresIn: "7d" },
  );

  return { authToken, member: toProfile(member) };
};

export const refreshAccessToken = async (authToken: string) => {
  try {
    if (!process.env.MEMBER_AUTH_TOKEN_SECRET) {
      throw new Error("無 MEMBER_AUTH_TOKEN_SECRET");
    }
    const decoded = jwt.verify(authToken, process.env.MEMBER_AUTH_TOKEN_SECRET);
    if (typeof decoded === "string" || typeof decoded.memberUuid !== "string") {
      throw new UnauthorizedEError("authToken 無效或已過期", 401, 90001);
    }

    const member = await memberRepository.findByUuid(decoded.memberUuid);
    if (!member) {
      throw new UnauthorizedEError("authToken 無效或已過期", 401, 90001);
    }
    if (member.status === "SUSPENDED") {
      throw new ForbiddenError("此帳號已被停權");
    }

    // 簽發 5 分鐘 accessToken
    if (!process.env.MEMBER_ACCESS_TOKEN_SECRET) {
      throw new Error("無 MEMBER_ACCESS_TOKEN_SECRET");
    }
    const accessToken = jwt.sign(
      { memberUuid: member.uuid },
      process.env.MEMBER_ACCESS_TOKEN_SECRET,
      { expiresIn: "5m" },
    );

    return { accessToken };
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
