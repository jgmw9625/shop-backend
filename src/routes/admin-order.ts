import { Router } from "express";
import { verifyAccessToken } from "../middlewares/auth.middleware";
import {
  getOrder,
  getOrders,
  putOrderStatus,
} from "../controllers/admin-order";

const router = Router();
router.use(verifyAccessToken);

router.get("/", getOrders);
router.get("/:orderNo", getOrder);
router.put("/:orderNo/status", putOrderStatus);

export default router;
