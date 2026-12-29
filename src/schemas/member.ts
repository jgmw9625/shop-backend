import * as z from "zod";
import { MemberStatus } from "../generated/prisma/client";

const MAX_UINT = 9999999999;

const positiveInt = z
  .string()
  .regex(/^[1-9]\d*$/, "必須是正整數")
  .transform(Number)
  .refine((n) => n <= MAX_UINT, "數值過大");

const isoDate = z.iso.datetime({ offset: true }).transform((s) => new Date(s));

// ---------- 共用欄位 ----------

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(100, "最多 100 字")
  .pipe(z.email("Email 格式錯誤"));

// bcrypt 只看前 72 個「位元組」，中文一個字 3 位元組，所以用位元組數限制
const password = z
  .string()
  .min(8, "至少 8 個字元")
  .refine(
    (v) => Buffer.byteLength(v, "utf8") <= 72,
    "密碼過長（最多 72 位元組）",
  );

const name = z.string().trim().min(1, "不能為空白").max(50, "最多 50 字");

// 手機：09 開頭共 10 碼
const mobile = z
  .string()
  .trim()
  .regex(/^09\d{8}$/, "需為 09 開頭的 10 碼手機號碼");

const uuid = z.uuid("uuid 格式錯誤");

// ---------- 前台：認證 ----------

export const registerBody = z.object({
  email,
  password,
  name,
  phone: mobile,
});

export const loginBody = z.object({
  email,
  // 登入不重複套用密碼規則，避免洩漏規則細節，只確保有填
  password: z.string().min(1, "請輸入密碼"),
});

// ---------- 前台：個人資料 ----------

export const patchMeBody = z
  .object({
    name: name.optional(),
    phone: mobile.optional(),
  })
  .refine(
    (v) => v.name !== undefined || v.phone !== undefined,
    "至少要修改一個欄位",
  );

export const putPasswordBody = z.object({
  oldPassword: z.string().min(1, "請輸入舊密碼"),
  newPassword: password,
});

// ---------- 前台：收件地址 ----------

export const addressIdParams = z.object({ id: positiveInt });

export const postAddressBody = z.object({
  recipient: name,
  phone: mobile,
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{3,6}$/, "郵遞區號需為 3 到 6 碼數字"),
  city: z.string().trim().min(1, "不能為空白").max(30, "最多 30 字"),
  addressLine: z.string().trim().min(1, "不能為空白").max(200, "最多 200 字"),
  isDefault: z.boolean().optional(),
});

// 修改：欄位與新增相同，預設地址改用專屬端點
export const patchAddressBody = z.object({
  recipient: name,
  phone: mobile,
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{3,6}$/, "郵遞區號需為 3 到 6 碼數字"),
  city: z.string().trim().min(1, "不能為空白").max(30, "最多 30 字"),
  addressLine: z.string().trim().min(1, "不能為空白").max(200, "最多 200 字"),
});

// ---------- 後台：會員管理 ----------

export const memberUuidParams = z.object({ uuid });

export const listMemberQuery = z
  .object({
    page: positiveInt.optional(),
    pageSize: positiveInt.refine((n) => n <= 50, "最大為 50").optional(),
    uuid: uuid.optional(),
    email: z
      .string()
      .trim()
      .min(1, "不能為空白")
      .max(100, "最多 100 字")
      .optional(),
    name: z
      .string()
      .trim()
      .min(1, "不能為空白")
      .max(50, "最多 50 字")
      .optional(),
    phone: z
      .string()
      .trim()
      .min(1, "不能為空白")
      .max(20, "最多 20 字")
      .optional(),
    status: z.enum(MemberStatus).optional(),
    createdFrom: isoDate.optional(),
    createdTo: isoDate.optional(),
  })
  .refine(
    (q) => !q.createdFrom || !q.createdTo || q.createdFrom <= q.createdTo,
    "createdFrom 不能晚於 createdTo",
  );

export const putMemberStatusBody = z.object({ status: z.enum(MemberStatus) });

export const patchMemberBody = z.object({
  // 空字串視為清除備註
  adminNote: z
    .string()
    .trim()
    .max(200, "最多 200 字")
    .nullable()
    .transform((v) => (v === "" ? null : v)),
});
