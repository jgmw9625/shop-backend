import * as z from "zod";
import { GoodsStatus } from "../generated/prisma/client";

const MAX_INT = 99999999;

const positiveInt = z
  .string()
  .regex(/^[1-9]\d*$/, "必須是正整數")
  .transform(Number);

// query string 的非負整數（價格可為 0）
const nonNegativeIntQuery = z
  .string()
  .regex(/^(0|[1-9]\d*)$/, "必須是非負整數")
  .transform(Number)
  .refine((n) => n <= MAX_INT, "數值過大");

const name = z.string().trim().min(1, "不能為空白").max(200, "最多 200 字");
const amount = z.int().min(0, "不能小於 0").max(MAX_INT, "數值過大");
const status = z.enum(GoodsStatus);
// 不傳代表不變更，null 代表移除圖片
const imageUrl = z
  .string()
  .max(500, "最多 500 字")
  .startsWith(
    `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`,
    "圖片網址不正確",
  )
  .nullable()
  .optional();

export const goodsIdParams = z.object({ id: positiveInt });

export const listGoodsQuery = z
  .object({
    page: positiveInt.optional(),
    pageSize: positiveInt.refine((n) => n <= 50, "最大為 50").optional(),
    id: positiveInt.optional(),
    name: name.optional(),
    status: status.optional(),
    // 價格區間（含邊界），可只傳一邊
    minPrice: nonNegativeIntQuery.optional(),
    maxPrice: nonNegativeIntQuery.optional(),
  })
  .refine(
    (q) =>
      q.minPrice === undefined ||
      q.maxPrice === undefined ||
      q.minPrice <= q.maxPrice,
    "minPrice 不能大於 maxPrice",
  );

// 前台商品列表
export const listFrontGoodsQuery = z.object({
  name: name.optional(),
  sort: z.enum(["newest", "oldest", "price_asc", "price_desc"]).optional(),
  page: positiveInt.optional(),
  pageSize: positiveInt.refine((n) => n <= 50, "最大為 50").optional(),
});

export const postGoodsBody = z.object({
  name,
  price: amount,
  stock: amount,
  imageUrl,
});

// 編輯不含庫存：庫存只能用增減量調整
export const patchGoodsBody = z.object({ name, price: amount, imageUrl });

export const putGoodsStatusBody = z.object({ status });

export const adjustStockBody = z.object({
  delta: z
    .int()
    .min(-MAX_INT, "數值過大")
    .max(MAX_INT, "數值過大")
    .refine((n) => n !== 0, "不能為 0"),
  // 目前只驗證、不儲存（尚無庫存異動紀錄表）
  reason: z.string().trim().max(200, "最多 200 字").optional(),
});
