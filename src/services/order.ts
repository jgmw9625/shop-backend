// 處理業務邏輯：訂單
import { randomBytes } from "node:crypto";
import { prisma } from "../lib/prisma";
import * as orderRepository from "../repositories/order";
import type { OrderStatus } from "../generated/prisma/client";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../errors/http-error";

const MAX_TOTAL = 99999999;

// 例如 O20261231-9F3A01BC（日期用台灣時間）
const createOrderNo = () => {
  const date = new Intl.DateTimeFormat("zh-TW", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date())
    .replaceAll("/", "");
  return `O${date}-${randomBytes(4).toString("hex").toUpperCase()}`;
};

type CreateOrderInput = {
  items: { goodsId: number; quantity: number }[];
  pickupName: string;
  pickupPhone: string;
  note?: string;
};
export const createOrder = (
  memberId: number,
  { items, note, ...pickup }: CreateOrderInput,
) =>
  // 任何一步 throw，整筆（包含已扣的庫存）都會還原
  prisma.$transaction(async (tx) => {
    const lines = [];

    // 固定依商品 id 順序扣庫存，避免兩張訂單互相等待（deadlock）
    const innerItem = items.sort((a, b) => a.goodsId - b.goodsId);
    for (const { goodsId, quantity } of innerItem) {
      const { count } = await orderRepository.takeStock(tx, goodsId, quantity);
      const goods = await orderRepository.findGoodsForOrder(tx, goodsId);

      if (!goods || goods.status !== "ENABLED") {
        throw new ConflictError("商品不存在或已下架");
      }
      if (count === 0) throw new ConflictError(`「${goods.name}」庫存不足`);

      lines.push({ goodsId, quantity, name: goods.name, price: goods.price });
    }

    const totalAmount = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    if (totalAmount > MAX_TOTAL) {
      throw new BadRequestError("訂單金額超過上限");
    }

    return orderRepository.create(tx, {
      ...pickup,
      note: note || null,
      orderNo: createOrderNo(),
      memberId,
      totalAmount,
      items: { create: lines },
    });
  });

export const listMyOrders = (
  memberId: number,
  page: number,
  pageSize: number,
) => orderRepository.findMemberList(memberId, (page - 1) * pageSize, pageSize);

export const getMyOrder = async (memberId: number, orderNo: string) => {
  const item = await orderRepository.findMemberDetail(memberId, orderNo);
  if (!item) throw new NotFoundError("找不到訂單");

  return { item };
};

export const listOrders = ({
  page,
  pageSize,
  ...filter
}: {
  page: number;
  pageSize: number;
  status?: OrderStatus;
  orderNo?: string;
  phone?: string;
}) =>
  orderRepository.findAdminList({
    skip: (page - 1) * pageSize,
    take: pageSize,
    ...filter,
  });

export const getOrder = async (orderNo: string) => {
  const item = await orderRepository.findAdminDetail(orderNo);
  if (!item) throw new NotFoundError("找不到訂單");

  return { item };
};

const changeStatus = async (params: {
  orderNo: string;
  memberId?: number;
  from: OrderStatus[];
  to: OrderStatus;
}) => {
  const changed = await prisma.$transaction(async (tx) => {
    const { count } = await orderRepository.changeStatus(tx, params);
    if (count === 0) return false;

    // 只有真的從未取消變成取消才會走到這裡，所以庫存只會加回一次
    if (params.to === "CANCELLED") {
      await orderRepository.restoreStock(tx, params.orderNo);
    }
    return true;
  });
  if (changed) return;

  if (!(await orderRepository.exists(params.orderNo, params.memberId))) {
    throw new NotFoundError("找不到訂單");
  }
  throw new ConflictError("目前的訂單狀態無法執行此操作");
};

// 會員只能取消自己的、還在待備貨的訂單
export const cancelMyOrder = (memberId: number, orderNo: string) =>
  changeStatus({ orderNo, memberId, from: ["PENDING"], to: "CANCELLED" });

// 後台可以執行的狀態轉換：目標狀態 ← 允許的目前狀態
const allowedFrom = {
  READY: ["PENDING"],
  COMPLETED: ["READY"],
  CANCELLED: ["PENDING", "READY"],
} satisfies Record<string, OrderStatus[]>;

export const updateOrderStatus = (
  orderNo: string,
  to: keyof typeof allowedFrom,
) => changeStatus({ orderNo, from: allowedFrom[to], to });
