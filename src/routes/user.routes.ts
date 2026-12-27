import express from "express";

import { getUsers, createUser } from "../controllers/user.controller";
import { verifyAccessToken } from "../middlewares/auth.middleware";

const router = express.Router();

// 加上 verifyAccessToken，沒有合法 accessToken 就會被擋下並回傳 90002
router.get("/", verifyAccessToken, getUsers);
router.post("/", verifyAccessToken, createUser);

module.exports = router;
