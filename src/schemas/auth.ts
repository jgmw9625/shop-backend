import * as z from "zod";

export const loginBody = z.object({
  account: z.string().trim().min(1),
  password: z.string().trim().min(1),
});

export const getAccessTokenHeaders = z.object({
  authorization: z.string(),
});
