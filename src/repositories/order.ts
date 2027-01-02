// 處理資料庫對接：訂單
// 需要放進 transaction 的函式，第一個參數收 tx
import { prisma } from "../lib/prisma";
import type { OrderStatus, Prisma } from "../generated/prisma/client";

type Tx = Prisma.TransactionClient;

const itemSelect = {
  goodsId: true,
  name: true,
  price: true,
  quantity: true,
} as const;

const summarySelect = {
  orderNo: true,
  status: true,
  totalAmount: true,
  createdAt: true,
} as const;

const detailSelect = {
  ...summarySelect,
  pickupName: true,
  pickupPhone: true,
  note: true,
  completedAt: true,
  cancelledAt: true,
  updatedAt: true,
  items: { select: itemSelect, orderBy: { id: "asc" } },
} as const;

const newestFirst = [
  { createdAt: "desc" },
  { id: "desc" },
] satisfies Prisma.OrderOrderByWithRelationInput[];

// ---------- 下單 ----------

// 「上架中且庫存足夠」和「扣庫存」在同一句完成，避免超賣
export const takeStock = (tx: Tx, goodsId: number, quantity: number) =>
  tx.goods.updateMany({
    where: { id: goodsId, status: "ENABLED", stock: { gte: quantity } },
    data: { stock: { decrement: quantity } },
  });

export const findGoodsForOrder = (tx: Tx, goodsId: number) =>
  tx.goods.findUnique({
    where: { id: goodsId },
    select: { name: true, price: true, status: true },
  });

export const create = (tx: Tx, data: Prisma.OrderUncheckedCreateInput) =>
  tx.order.create({ data, select: { orderNo: true } });

// ---------- 查詢 ----------

export const findMemberList = async (
  memberId: number,
  skip: number,
  take: number,
) => {
  const where = { memberId };
  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      select: { ...summarySelect, items: detailSelect.items },
      orderBy: newestFirst,
      skip,
      take,
    }),
    prisma.order.count({ where }),
  ]);

  return { items, total };
};

export const findMemberDetail = (memberId: number, orderNo: string) =>
  prisma.order.findFirst({
    where: { orderNo, memberId },
    select: detailSelect,
  });

export const findAdminList = async ({
  skip,
  take,
  status,
  orderNo,
  phone,
}: {
  skip: number;
  take: number;
  status?: OrderStatus;
  orderNo?: string;
  phone?: string;
}) => {
  const where = {
    ...(status && { status }),
    ...(orderNo && { orderNo: { contains: orderNo } }),
    ...(phone && { pickupPhone: { contains: phone } }),
  } satisfies Prisma.OrderWhereInput;

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      select: { ...summarySelect, pickupName: true, pickupPhone: true },
      orderBy: newestFirst,
      skip,
      take,
    }),
    prisma.order.count({ where }),
  ]);

  return { items, total };
};

export const findAdminDetail = (orderNo: string) =>
  prisma.order.findUnique({
    where: { orderNo },
    select: {
      ...detailSelect,
      member: { select: { uuid: true, email: true, name: true } },
    },
  });

// ---------- 狀態變更 ----------

// 只有目前狀態在 from 之內才會更新；count 為 0 代表沒有改到
// 有帶 memberId 時，只能改到自己的訂單
export const changeStatus = (
  tx: Tx,
  {
    orderNo,
    memberId,
    from,
    to,
  }: {
    orderNo: string;
    memberId?: number;
    from: OrderStatus[];
    to: OrderStatus;
  },
) =>
  tx.order.updateMany({
    where: { orderNo, memberId, status: { in: from } },
    data: {
      status: to,
      ...(to === "COMPLETED" && { completedAt: new Date() }),
      ...(to === "CANCELLED" && { cancelledAt: new Date() }),
    },
  });

export const exists = async (orderNo: string, memberId?: number) =>
  (await prisma.order.count({ where: { orderNo, memberId } })) > 0;

// 取消訂單時把庫存加回去
export const restoreStock = async (tx: Tx, orderNo: string) => {
  const items = await tx.orderItem.findMany({
    where: { order: { orderNo } },
    select: { goodsId: true, quantity: true },
    orderBy: { goodsId: "asc" }, // 和下單用同樣的順序鎖商品，避免 deadlock
  });

  for (const { goodsId, quantity } of items) {
    await tx.goods.update({
      where: { id: goodsId },
      data: { stock: { increment: quantity } },
    });
  }
};
