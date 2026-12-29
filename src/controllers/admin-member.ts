// 處理欄位驗證：後台會員管理（對外識別碼一律用 uuid）
import type { NextFunction, Request, Response } from "express";
import * as adminMemberService from "../services/admin-member";
import {
  listMemberQuery,
  memberUuidParams,
  patchMemberBody,
  putMemberStatusBody,
} from "../schemas/member";
import { parseOrThrow } from "../utils/parse";

// GET /api/admin/members
export const getMembers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { page = 1, pageSize = 10, ...filter } = parseOrThrow(
      listMemberQuery,
      req.query,
    );
    const data = await adminMemberService.listMembers({
      page,
      pageSize,
      ...filter,
    });

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/members/:uuid
export const getMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { uuid } = parseOrThrow(memberUuidParams, req.params);
    const data = await adminMemberService.getMember(uuid);

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/members/:uuid（目前只能改 adminNote）
export const patchMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { uuid } = parseOrThrow(memberUuidParams, req.params);
    const { adminNote } = parseOrThrow(patchMemberBody, req.body);
    await adminMemberService.updateAdminNote(uuid, adminNote);

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/members/:uuid/status
export const putMemberStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { uuid } = parseOrThrow(memberUuidParams, req.params);
    const { status } = parseOrThrow(putMemberStatusBody, req.body);
    await adminMemberService.updateMemberStatus(uuid, status);

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
