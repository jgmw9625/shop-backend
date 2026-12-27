// 處理欄位驗證
import type { NextFunction, Request, Response } from "express";
import {
  listEvents,
  singleEvent,
  postEvent as servicePostEvent,
  patchEvent as servicePatchEvent,
  deleteEvent as serviceDeleteEvent,
  putStatusEvent as servicePutStatusEvent,
} from "../services/event";
import {
  idPrams,
  listEventQuery,
  patchEventBody,
  postEventBody,
  putStatusEventBody,
} from "../schemas/event";
import { parseOrThrow } from "../utils/parse";

export const getEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = parseOrThrow(listEventQuery, req.query);

    const data = await listEvents({
      page: parsed.page ?? 1,
      pageSize: parsed.pageSize ?? 10,
      id: parsed.id,
      startFrom: parsed.startFrom,
      startTo: parsed.startTo,
      status: parsed.status,
      title: parsed.title,
    });

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = parseOrThrow(idPrams, req.params);

    const data = await singleEvent({ id: parsed.id });

    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const postEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = parseOrThrow(postEventBody, req.body);

    const data = await servicePostEvent({
      title: parsed.title,
      description: parsed.description,
      location: parsed.location || null,
      startAt: parsed.startAt,
      endAt: parsed.endAt,
    });

    return res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const patchEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsedForId = parseOrThrow(idPrams, req.params);
    const parsed = parseOrThrow(patchEventBody, req.body);

    await servicePatchEvent({
      id: parsedForId.id,
      title: parsed.title,
      description: parsed.description,
      location: parsed?.location || null,
      startAt: parsed.startAt,
      endAt: parsed.endAt,
    });

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = parseOrThrow(idPrams, req.params);

    await serviceDeleteEvent({
      id: parse.id,
    });

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const putStatusEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const idParse = parseOrThrow(idPrams, req.params);
    const parse = parseOrThrow(putStatusEventBody, req.body);

    await servicePutStatusEvent({
      id: idParse.id,
      status: parse.status,
    });

    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
