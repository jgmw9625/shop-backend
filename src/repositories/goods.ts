// 處理資料庫對接
import { prisma } from "../lib/prisma";
import type { Goods, Prisma } from "../generated/prisma/client";

const publicSelect = {
  id: true,
  name: true,
  price: true,
  stock: true,
  status: true,
  imageUrl: true,
  updatedAt: true,
} as const;

type FindGoodsListParams = {
  skip: number;
  take: number;
  id?: Goods["id"];
  name?: Goods["name"];
  status?: Goods["status"];
  minPrice?: number;
  maxPrice?: number;
};
export const findGoodsList = async ({
  skip,
  take,
  id,
  name,
  status,
  minPrice,
  maxPrice,
}: FindGoodsListParams) => {
  const where = {
    ...(id !== undefined && { id }),
    ...(name && { name: { contains: name } }),
    ...(status && { status }),
    // 只有傳了的那一邊才加條件；0 是合法值，所以用 !== undefined 判斷
    ...((minPrice !== undefined || maxPrice !== undefined) && {
      price: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice }),
      },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.goods.findMany({
      where,
      select: publicSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take,
    }),
    prisma.goods.count({ where }),
  ]);

  return { items, total };
};

export type FrontGoodsSort = "newest" | "oldest" | "price_asc" | "price_desc";

// 值相同時再依 id 排序，避免換頁時商品重複或漏掉
const frontOrderBy = {
  newest: [{ createdAt: "desc" }, { id: "desc" }],
  oldest: [{ createdAt: "asc" }, { id: "desc" }],
  price_asc: [{ price: "asc" }, { id: "desc" }],
  price_desc: [{ price: "desc" }, { id: "desc" }],
} satisfies Record<FrontGoodsSort, Prisma.GoodsOrderByWithRelationInput[]>;

type FindFrontGoodsListParams = {
  skip: number;
  take: number;
  name?: Goods["name"];
  sort: FrontGoodsSort;
};
// 前台只查上架中的商品
export const findFrontGoodsList = async ({
  skip,
  take,
  name,
  sort,
}: FindFrontGoodsListParams) => {
  const where = {
    status: "ENABLED",
    ...(name && { name: { contains: name } }),
  } satisfies Prisma.GoodsWhereInput;

  const [items, total] = await Promise.all([
    prisma.goods.findMany({
      where,
      select: {
        id: true,
        name: true,
        price: true,
        stock: true,
        imageUrl: true,
        updatedAt: true,
      },
      orderBy: frontOrderBy[sort],
      skip,
      take,
    }),
    prisma.goods.count({ where }),
  ]);

  return { items, total };
};

export const findGoods = (id: Goods["id"]) =>
  prisma.goods.findUnique({ where: { id }, select: publicSelect });

export const createGoods = (
  data: Pick<Goods, "name" | "price" | "stock"> & {
    imageUrl?: Goods["imageUrl"];
  },
) => prisma.goods.create({ data, select: { id: true } });

export const updateGoods = (
  id: Goods["id"],
  data: Pick<Goods, "name" | "price"> & { imageUrl?: Goods["imageUrl"] },
) => prisma.goods.updateMany({ where: { id }, data });

// 只有狀態不同才更新，count 為 0 代表不存在或已是目標狀態
export const updateGoodsStatus = (id: Goods["id"], status: Goods["status"]) =>
  prisma.goods.updateMany({
    where: { id, status: { not: status } },
    data: { status },
  });

// 由資料庫一次完成增減，避免並行請求算錯庫存。
// 回傳 null 代表沒有更新（商品不存在或庫存不足）
export const adjustGoodsStock = (id: Goods["id"], delta: number) =>
  prisma.$transaction(async (tx) => {
    const result = await tx.goods.updateMany({
      where: { id, ...(delta < 0 && { stock: { gte: -delta } }) },
      data: { stock: { increment: delta } },
    });
    if (result.count === 0) return null;

    return tx.goods.findUniqueOrThrow({
      where: { id },
      select: { stock: true },
    });
  });
