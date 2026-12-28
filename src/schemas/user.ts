import * as z from "zod";
import { users_role } from "../generated/prisma/client";

export const createUserBody = z.object({
  account: z.string().trim().min(4, "最小需要4個字元"),
  password: z.string().trim().min(6, "最小需要6個字元"),
  name: z.string().trim().min(1, "不能為空白"),
  role: z.enum(users_role),
});
