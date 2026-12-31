// 前台（/api/front）：認證公開，其餘需會員 accessToken
// 之後新增公開路由時，直接加在這裡，不需要登入就不要掛 verifyMemberAccessToken
import { Router } from "express";
import { verifyMemberAccessToken } from "../middlewares/member-auth";
import {
  getAccessToken,
  login,
  register,
} from "../controllers/member-auth";
import { getMe, patchMe, putPassword } from "../controllers/member";
import {
  deleteAddress,
  getAddresses,
  patchAddress,
  postAddress,
  putDefaultAddress,
} from "../controllers/member-address";
import { getFrontGoodsList } from "../controllers/goods";
import {
  getMyOrder,
  getMyOrders,
  postOrder,
  putMyOrderCancel,
} from "../controllers/order";

const router = Router();

// 公開：註冊、登入、換發 token
router.post("/auth/register", register);
router.post("/auth/login", login);
router.post("/auth/getAccesstoken", getAccessToken);

// 公開：商品列表
router.get("/goods", getFrontGoodsList);

// 會員本人（驗證放在 /me 這一層，不影響之後新增的公開路由）
const me = Router();
me.use(verifyMemberAccessToken);

me.get("/", getMe);
me.patch("/", patchMe);
me.put("/password", putPassword);

me.get("/addresses", getAddresses);
me.post("/addresses", postAddress);
me.patch("/addresses/:id", patchAddress);
me.delete("/addresses/:id", deleteAddress);
me.put("/addresses/:id/default", putDefaultAddress);

router.use("/me", me);

// 會員訂單（需登入）
const orders = Router();
orders.use(verifyMemberAccessToken);

orders.post("/", postOrder);
orders.get("/", getMyOrders);
orders.get("/:orderNo", getMyOrder);
orders.put("/:orderNo/cancel", putMyOrderCancel);

router.use("/orders", orders);

export default router;
