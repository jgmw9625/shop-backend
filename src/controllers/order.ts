// 處理欄位驗證：前台會員訂單（memberId 一律取自 res.locals）
import type { NextFunction, Request, Response } from "express";
import * as orderService from "../services/order";
import {
  listMyOrdersQuery,
  orderNoParams,
  postOrderBody,
} from "../schemas/order";
import { parseOrThrow } from "../utils/parse";

// POST /api/front/orders
export const postOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const body = parseOrThrow(postOrderBody, req.body);
    const data = await orderService.createOrder(res.locals.memberId, body);

    return res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/front/orders
export const getMyOrders = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { page = 1, pageSize = 10 } = parseOrThrow(
      listMyOrdersQuery,
      req.query,
    );
    const data = await orderService.listMyOrders(
      res.locals.memberId,
      page,
      pageSize,
    );

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/front/orders/:orderNo
export const getMyOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { orderNo } = parseOrThrow(orderNoParams, req.params);
    const data = await orderService.getMyOrder(res.locals.memberId, orderNo);

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// PUT /api/front/orders/:orderNo/cancel
export const putMyOrderCancel = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { orderNo } = parseOrThrow(orderNoParams, req.params);
    await orderService.cancelMyOrder(res.locals.memberId, orderNo);

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
