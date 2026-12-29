// 處理欄位驗證：前台會員自己的資料（身分來自 token，見 middlewares/member-auth.ts）
import type { NextFunction, Request, Response } from "express";
import * as memberService from "../services/member";
import { patchMeBody, putPasswordBody } from "../schemas/member";
import { parseOrThrow } from "../utils/parse";

// GET /api/front/me
export const getMe = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const memberId: number = res.locals.memberId;
    const data = await memberService.getMe(memberId);

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/front/me
export const patchMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const memberId: number = res.locals.memberId;
    const body = parseOrThrow(patchMeBody, req.body);
    const data = await memberService.updateMe(memberId, body);

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// PUT /api/front/me/password
export const putPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const memberId: number = res.locals.memberId;
    const body = parseOrThrow(putPasswordBody, req.body);
    await memberService.changePassword(
      memberId,
      body.oldPassword,
      body.newPassword,
    );

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
