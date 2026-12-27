import * as z from "zod";

export const loginBody = z.object({
  account: z.string(),
  password: z.string(),
});

export const getAccessTokenHeaders = z.object({
  authorization: z.string(),
});
