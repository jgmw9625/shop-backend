// 處理資料庫對接
import { prisma } from "../lib/prisma";
import type { Event } from "../generated/prisma/client";

type FindEventsParams = {
  skip: number;
  take: number;
  id?: Event["id"];
  title?: Event["title"];
  startFrom?: Date;
  startTo?: Date;
  status?: Event["status"];
};
export const getEvents = async (params: FindEventsParams) => {
  const where = {
    deletedAt: null,
    ...(params.status && { status: params.status }),
    ...(params.id !== undefined && { id: params.id }),
    ...(params.title && { title: { contains: params.title } }),
    ...(params.startFrom &&
      params.startTo && {
        startAt: { gte: params.startFrom, lte: params.startTo },
      }),
  };

  const [items, total] = await Promise.all([
    prisma.event.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: params.skip,
      take: params.take,
    }),
    prisma.event.count({ where }),
  ]);

  return { items, total };
};

type FindEventParams = {
  id: Event["id"];
};
export const getEvent = async (params: FindEventParams) => {
  const item = await prisma.event.findFirst({
    where: {
      deletedAt: null,
      id: params.id,
    },
  });

  return { item };
};

type PostEventParams = Pick<
  Event,
  "description" | "endAt" | "location" | "startAt" | "title"
>;
export const postEvent = async (params: PostEventParams) => {
  const data = await prisma.event.create({
    data: {
      description: params.description,
      startAt: params.startAt,
      endAt: params.endAt,
      title: params.title,
      location: params.location,
      status: "DISABLED",
    },
  });

  return { id: data.id };
};

type PatchEventParams = Pick<
  Event,
  "id" | "description" | "endAt" | "location" | "startAt" | "title"
>;
export const patchEvent = async (params: PatchEventParams) => {
  const item = await prisma.event.updateMany({
    where: {
      deletedAt: null,
      id: params.id,
      status: { not: "ENABLED" },
    },
    data: {
      title: params.title,
      description: params.description,
      location: params.location,
      startAt: params.startAt,
      endAt: params.endAt,
    },
  });

  return item;
};

type DeleteParams = Pick<Event, "id">;
export const deleteEvent = async (params: DeleteParams) => {
  const now = new Date();
  const item = await prisma.event.updateMany({
    where: {
      deletedAt: null,
      id: params.id,
      status: { not: "ENABLED" },
    },
    data: {
      deletedAt: now,
      updatedAt: now,
    },
  });

  return item;
};

type PutStatusEvent = Pick<Event, "id" | "status">;
export const putStatusEvent = async (params: PutStatusEvent) => {
  const now = new Date();
  const item = await prisma.event.updateMany({
    where: {
      deletedAt: null,
      id: params.id,
    },
    data: {
      status: params.status,
      updatedAt: now,
    },
  });

  return item;
};
