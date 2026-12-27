import express from "express";
import { login, getAccessToken } from "../controllers/auth.controller";

const router = express.Router();
router.post("/login", login);
router.post("/getAccesstoken", getAccessToken);

export default router;
