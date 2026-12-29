// 處理欄位驗證：前台會員收件地址
import type { NextFunction, Request, Response } from "express";
import * as addressService from "../services/member-address";
import {
  addressIdParams,
  patchAddressBody,
  postAddressBody,
} from "../schemas/member";
import { parseOrThrow } from "../utils/parse";

// GET /api/front/me/addresses
export const getAddresses = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const memberId: number = res.locals.memberId;
    const data = await addressService.listAddresses(memberId);

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// POST /api/front/me/addresses
export const postAddress = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const memberId: number = res.locals.memberId;
    const body = parseOrThrow(postAddressBody, req.body);
    const data = await addressService.createAddress(
      memberId,
      {
        recipient: body.recipient,
        phone: body.phone,
        postalCode: body.postalCode,
        city: body.city,
        addressLine: body.addressLine,
      },
      body.isDefault ?? false,
    );

    return res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/front/me/addresses/:id
export const patchAddress = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const memberId: number = res.locals.memberId;
    const { id } = parseOrThrow(addressIdParams, req.params);
    const body = parseOrThrow(patchAddressBody, req.body);
    await addressService.updateAddress(memberId, id, body);

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/front/me/addresses/:id
export const deleteAddress = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const memberId: number = res.locals.memberId;
    const { id } = parseOrThrow(addressIdParams, req.params);
    await addressService.deleteAddress(memberId, id);

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

// PUT /api/front/me/addresses/:id/default
export const putDefaultAddress = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const memberId: number = res.locals.memberId;
    const { id } = parseOrThrow(addressIdParams, req.params);
    await addressService.setDefaultAddress(memberId, id);

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
