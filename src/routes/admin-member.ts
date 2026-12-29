import { Router } from "express";
import { verifyAccessToken } from "../middlewares/auth.middleware";
import {
  getMember,
  getMembers,
  patchMember,
  putMemberStatus,
} from "../controllers/admin-member";

const router = Router();
router.use(verifyAccessToken);

router.get("/", getMembers);
router.get("/:uuid", getMember);
router.patch("/:uuid", patchMember);
router.put("/:uuid/status", putMemberStatus);

export default router;
