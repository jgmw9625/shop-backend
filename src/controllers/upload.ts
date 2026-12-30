import type { NextFunction, Request, Response } from "express";
import { createUploadSignature } from "../lib/cloudinary";
import { parseOrThrow } from "../utils/parse";
import { uploadBody } from "../schemas/upload";

// POST /api/admin/uploads/signature
export const postUploadSignature = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = parseOrThrow(uploadBody, req.body);

    const data = createUploadSignature(parse.folder);

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
