import * as z from "zod";
import { OrderStatus } from "../generated/prisma/client";

const MAX_INT = 99999999;

const positiveInt = z
  .string()
  .regex(/^[1-9]\d*$/, "必須是正整數")
  .transform(Number)
  .refine((n) => n <= MAX_INT, "數值過大");

const page = positiveInt.optional();
const pageSize = positiveInt.refine((n) => n <= 50, "最大為 50").optional();
const keyword = z.string().trim().min(1, "不能為空白").max(20, "最多 20 字");

export const orderNoParams = z.object({
  orderNo: z.string().max(20, "訂單編號格式錯誤"),
});

// ---------- 前台 ----------

// 只收商品和數量，金額一律由後端計算
export const postOrderBody = z.object({
  items: z
    .array(
      z.object({
        goodsId: z.int().min(1, "商品 id 錯誤").max(MAX_INT, "數值過大"),
        quantity: z.int().min(1, "至少 1 個").max(99, "最多 99 個"),
      }),
    )
    .min(1, "至少要有一項商品")
    .max(20, "最多 20 項商品")
    .refine(
      (items) => new Set(items.map((i) => i.goodsId)).size === items.length,
      "商品不可重複",
    ),
  pickupName: z.string().trim().min(1, "不能為空白").max(50, "最多 50 字"),
  pickupPhone: z
    .string()
    .trim()
    .regex(/^09\d{8}$/, "需為 09 開頭的 10 碼手機號碼"),
  note: z.string().trim().max(200, "最多 200 字").optional(),
});

export const listMyOrdersQuery = z.object({ page, pageSize });

// ---------- 後台 ----------

export const listOrdersQuery = z.object({
  page,
  pageSize,
  status: z.enum(OrderStatus).optional(),
  orderNo: keyword.optional(),
  phone: keyword.optional(),
});

// PENDING 只會在下單時產生，不能改回去
export const putOrderStatusBody = z.object({
  status: z.enum(["READY", "COMPLETED", "CANCELLED"]),
});
