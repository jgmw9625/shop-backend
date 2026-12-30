import { Router } from "express";
import { verifyAccessToken } from "../middlewares/auth.middleware";
import { postUploadSignature } from "../controllers/upload";

const router = Router();
router.use(verifyAccessToken);

router.post("/signature", postUploadSignature);

export default router;
