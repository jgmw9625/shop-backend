import * as z from "zod";

export const uploadBody = z.object({
  folder: z.enum(["goods"]),
});
