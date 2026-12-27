import * as z from "zod";
import { BadRequestError } from "../errors/http-error";

export const parseOrThrow = <T extends z.ZodType>(
  schema: T,
  input: unknown,
): z.output<T> => {
  const result = schema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue.path.map(String).join(".");
    throw new BadRequestError(
      field ? `${field}: ${issue.message}` : issue.message,
    );
  }

  return result.data;
};
