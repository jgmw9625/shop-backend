// 處理欄位驗證
import type { NextFunction, Request, Response } from "express";
import * as goodsService from "../services/goods";
import {
  adjustStockBody,
  goodsIdParams,
  listFrontGoodsQuery,
  listGoodsQuery,
  patchGoodsBody,
  postGoodsBody,
  putGoodsStatusBody,
} from "../schemas/goods";
import { parseOrThrow } from "../utils/parse";

export const getGoodsList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { page = 1, pageSize = 10, ...filter } = parseOrThrow(
      listGoodsQuery,
      req.query,
    );
    const data = await goodsService.listGoods({ page, pageSize, ...filter });

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getFrontGoodsList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const {
      page = 1,
      pageSize = 12,
      sort = "newest",
      name,
    } = parseOrThrow(listFrontGoodsQuery, req.query);
    const data = await goodsService.listFrontGoods({
      page,
      pageSize,
      sort,
      name,
    });

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const postGoods = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const body = parseOrThrow(postGoodsBody, req.body);
    const data = await goodsService.createGoods(body);

    return res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const patchGoods = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = parseOrThrow(goodsIdParams, req.params);
    const body = parseOrThrow(patchGoodsBody, req.body);
    await goodsService.updateGoods(id, body);

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const putGoodsStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = parseOrThrow(goodsIdParams, req.params);
    const { status } = parseOrThrow(putGoodsStatusBody, req.body);
    await goodsService.updateGoodsStatus(id, status);

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const postGoodsStock = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = parseOrThrow(goodsIdParams, req.params);
    const { delta } = parseOrThrow(adjustStockBody, req.body);
    const data = await goodsService.adjustGoodsStock(id, delta);

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
