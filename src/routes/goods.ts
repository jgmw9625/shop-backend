import { Router } from "express";
import { verifyAccessToken } from "../middlewares/auth.middleware";
import {
  getGoodsList,
  patchGoods,
  postGoods,
  postGoodsStock,
  putGoodsStatus,
} from "../controllers/goods";

const router = Router();
router.use(verifyAccessToken);

router.get("/", getGoodsList);
router.post("/", postGoods);
router.patch("/:id", patchGoods);
router.put("/:id/status", putGoodsStatus);
router.post("/:id/stock", postGoodsStock);

export default router;
