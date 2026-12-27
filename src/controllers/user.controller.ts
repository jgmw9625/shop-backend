import userService from "../services/user.service";
import { Request, Response, NextFunction } from "express";

// GET /api/users
const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await userService.listUsers();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// POST /api/users
const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { account, password, name, role } = req.body;
    if (!account || !password || !name) {
      return res.status(400).json({
        success: false,
        errorCode: 40000,
        message: "請提供帳號、密碼與名字",
      });
    }

    const data = await userService.createUser({
      account,
      password,
      name,
      role,
    });
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = { getUsers, createUser };
