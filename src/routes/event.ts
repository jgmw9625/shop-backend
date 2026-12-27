import { verifyAccessToken } from "../middlewares/auth.middleware";
import { Router } from "express";
import {
  getEvents,
  getEvent,
  postEvent,
  patchEvent,
  deleteEvent,
  putStatusEvent,
} from "../controllers/event";

const router = Router();
router.use(verifyAccessToken);

router.get("/", getEvents);
router.get("/:id", getEvent);
router.post("/", postEvent);
router.patch("/:id", patchEvent);
router.delete("/:id", deleteEvent);
router.put("/:id/status", putStatusEvent);

export default router;
