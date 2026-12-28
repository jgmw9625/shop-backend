import {
  listUsers,
  createUser as serviceCreateUser,
} from "../services/user.service";
import { Request, Response, NextFunction } from "express";
import { parseOrThrow } from "../utils/parse";
import { createUserBody } from "../schemas/user";

// GET /api/users
const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await listUsers();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// POST /api/users
const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parse = parseOrThrow(createUserBody, req.body);

    if (!parse.account || !parse.password || !parse.name) {
      return res.status(400).json({
        success: false,
        errorCode: 40000,
        message: "請提供帳號、密碼與名字",
      });
    }

    const data = await serviceCreateUser({
      account: parse.account,
      password: parse.password,
      name: parse.name,
      role: parse.role,
    });
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export { getUsers, createUser };
