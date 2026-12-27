import * as z from "zod";
import { EventStatus } from "../generated/prisma/client";

const positiveInt = z
  .string()
  .regex(/^[1-9]\d*$/, "必須是正整數")
  .transform(Number);

const isoDate = z.iso.datetime({ offset: true }).transform((s) => new Date(s));

const title = z.string().trim().min(1, "不能為空白").max(300, "最多 300 字");
const description = z
  .string()
  .trim()
  .min(1, "不能為空白")
  .max(5000, "最多 5000 字");
const location = z.string().trim().max(200, "最多 200 字");
const status = z.enum(EventStatus);

export const listEventQuery = z
  .object({
    page: positiveInt.optional(),
    pageSize: positiveInt.refine((n) => n <= 50, "最大為 50").optional(),
    id: positiveInt.optional(),
    title: title.optional(),
    status: status.optional(),
    startFrom: isoDate.optional(),
    startTo: isoDate.optional(),
  })
  .refine(
    (q) => (q.startFrom === undefined) === (q.startTo === undefined),
    "startFrom 與 startTo 必須同時提供",
  )
  .refine(
    (q) => !q.startFrom || !q.startTo || q.startFrom <= q.startTo,
    "startFrom 不能晚於 startTo",
  );

export const idPrams = z.object({ id: positiveInt });

export const postEventBody = z
  .object({
    title,
    description,
    location: location.optional(),
    startAt: isoDate,
    endAt: isoDate,
  })
  .refine((e) => e.startAt < e.endAt, "endAt 必須晚於 startAt");

export const patchEventBody = z
  .object({
    title: title,
    description: description,
    location: location.optional(),
    startAt: isoDate,
    endAt: isoDate,
  })
  .refine((e) => e.startAt < e.endAt, "endAt 必須晚於 startAt");

export const putStatusEventBody = z.object({
  status: z.enum(EventStatus),
});

export type PostEventBody = z.infer<typeof postEventBody>;
export type PatchEventBody = z.infer<typeof patchEventBody>;
