const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const { verifyAccessToken } = require("../middlewares/auth.middleware");

// 加上 verifyAccessToken，沒有合法 accessToken 就會被擋下並回傳 90002
router.get("/", verifyAccessToken, userController.getUsers);
router.post("/", verifyAccessToken, userController.createUser);

module.exports = router;
