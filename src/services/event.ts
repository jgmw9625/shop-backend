// 處理業務邏輯
import {
  getEvents as repositoryGetEvents,
  getEvent as repositoryGetEvent,
  postEvent as repositoryPostEvent,
  patchEvent as repositoryPatchEvent,
  deleteEvent as repositoryDeleteEvent,
  putStatusEvent as repositoryPutStatusEvent,
} from "../repositories/event";
import type { Event } from "../generated/prisma/client";
import { ConflictError, NotFoundError } from "../errors/http-error";

type EventQuery = {
  page: number;
  pageSize: number;
  id?: Event["id"];
  title?: Event["title"];
  startFrom?: Date;
  startTo?: Date;
  status?: Event["status"];
};

type ListEvents = (query: EventQuery) => Promise<{
  items: Event[];
  total: number;
}>;
export const listEvents: ListEvents = async (query) => {
  const { page, pageSize, ...filter } = query;

  const { items, total } = await repositoryGetEvents({
    skip: (page - 1) * pageSize,
    take: pageSize,
    ...filter,
  });

  return {
    items,
    total,
  };
};

type SingleEvent = (params: {
  id: Event["id"];
}) => Promise<{ item: Event | null }>;
export const singleEvent: SingleEvent = async (query) => {
  const data = await repositoryGetEvent({ id: query.id });

  if (data.item === null) throw new NotFoundError("找不到活動");
  return { item: data.item };
};

export const postEvent = async (
  query: Pick<
    Event,
    "description" | "endAt" | "location" | "startAt" | "title"
  >,
) => {
  const data = await repositoryPostEvent({
    title: query.title,
    description: query.description,
    location: query.location,
    startAt: query.startAt,
    endAt: query.endAt,
  });

  return { id: data.id };
};

export const patchEvent = async (
  query: Pick<
    Event,
    "id" | "description" | "endAt" | "location" | "startAt" | "title"
  >,
) => {
  const result = await repositoryPatchEvent({
    id: query.id,
    title: query.title,
    description: query.description,
    location: query.location,
    startAt: query.startAt,
    endAt: query.endAt,
  });
  if (result.count === 0) {
    const getData = await repositoryGetEvent({ id: query.id });
    if (getData.item === null) throw new NotFoundError("找不到活動");
    if (getData.item.status === "ENABLED")
      throw new ConflictError("啟用中的活動不能修改");
    throw new ConflictError("活動狀態已變更，請重新整理");
  }
};

export const deleteEvent = async (query: Pick<Event, "id">) => {
  const result = await repositoryDeleteEvent({
    id: query.id,
  });

  if (result.count === 0) {
    const getData = await repositoryGetEvent({ id: query.id });
    if (getData.item === null) throw new NotFoundError("找不到活動");
    if (getData.item.status === "ENABLED")
      throw new ConflictError("啟用中的活動不能刪除");
    throw new ConflictError("活動狀態已變更，請重新整理");
  }
};

export const putStatusEvent = async (query: Pick<Event, "id" | "status">) => {
  const result = await repositoryPutStatusEvent({
    id: query.id,
    status: query.status,
  });

  if (result.count === 0) {
    const getData = await repositoryGetEvent({ id: query.id });
    if (getData.item === null) throw new NotFoundError("找不到活動");
    throw new ConflictError("活動狀態已變更，請重新整理");
  }
};
