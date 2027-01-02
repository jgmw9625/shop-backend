// 處理欄位驗證：後台訂單管理
import type { NextFunction, Request, Response } from "express";
import * as orderService from "../services/order";
import {
  listOrdersQuery,
  orderNoParams,
  putOrderStatusBody,
} from "../schemas/order";
import { parseOrThrow } from "../utils/parse";

// GET /api/admin/orders
export const getOrders = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { page = 1, pageSize = 10, ...filter } = parseOrThrow(
      listOrdersQuery,
      req.query,
    );
    const data = await orderService.listOrders({ page, pageSize, ...filter });

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/orders/:orderNo
export const getOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { orderNo } = parseOrThrow(orderNoParams, req.params);
    const data = await orderService.getOrder(orderNo);

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/orders/:orderNo/status
export const putOrderStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { orderNo } = parseOrThrow(orderNoParams, req.params);
    const { status } = parseOrThrow(putOrderStatusBody, req.body);
    await orderService.updateOrderStatus(orderNo, status);

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
