// 處理業務邏輯
import * as goodsRepository from "../repositories/goods";
import type { Goods } from "../generated/prisma/client";
import { ConflictError, NotFoundError } from "../errors/http-error";

type ListGoodsQuery = {
  page: number;
  pageSize: number;
  id?: Goods["id"];
  name?: Goods["name"];
  status?: Goods["status"];
  minPrice?: number;
  maxPrice?: number;
};
export const listGoods = ({ page, pageSize, ...filter }: ListGoodsQuery) =>
  goodsRepository.findGoodsList({
    skip: (page - 1) * pageSize,
    take: pageSize,
    ...filter,
  });

type ListFrontGoodsQuery = {
  page: number;
  pageSize: number;
  name?: Goods["name"];
  sort: goodsRepository.FrontGoodsSort;
};
export const listFrontGoods = async ({
  page,
  pageSize,
  ...filter
}: ListFrontGoodsQuery) => {
  const { items, total } = await goodsRepository.findFrontGoodsList({
    skip: (page - 1) * pageSize,
    take: pageSize,
    ...filter,
  });

  // 前台只需要知道是否售完，不回傳實際庫存
  return {
    items: items.map(({ stock, ...item }) => ({
      ...item,
      isSoldOut: stock === 0,
    })),
    total,
  };
};

const assertGoodsExists =async (id: Goods["id"]) => {
  const item = await goodsRepository.findGoods(id);
  if (!item) throw new NotFoundError("找不到商品");
};

export const createGoods = (
  data: Pick<Goods, "name" | "price" | "stock"> & { imageUrl?: string | null },
) => goodsRepository.createGoods(data);

export const updateGoods = async (
  id: Goods["id"],
  data: Pick<Goods, "name" | "price"> & { imageUrl?: Goods["imageUrl"] },
) => {
  const result = await goodsRepository.updateGoods(id, data);
  if (result.count === 0) await assertGoodsExists(id);
};

export const updateGoodsStatus = async (
  id: Goods["id"],
  status: Goods["status"],
) => {
  const result = await goodsRepository.updateGoodsStatus(id, status);
  if (result.count === 0) {
    await assertGoodsExists(id);
    throw new ConflictError("商品狀態已被變更");
  }
};

export const adjustGoodsStock = async (id: Goods["id"], delta: number) => {
  const item = await goodsRepository.adjustGoodsStock(id, delta);
  if (!item) {
    await assertGoodsExists(id);
    throw new ConflictError("庫存不足");
  }
  return item;
};
