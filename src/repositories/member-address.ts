// 處理資料庫對接：每支都帶 memberId，確保只能操作自己的地址
import { prisma } from "../lib/prisma";

const select = {
  id: true,
  recipient: true,
  phone: true,
  postalCode: true,
  city: true,
  addressLine: true,
  isDefault: true,
} as const;

type AddressData = {
  recipient: string;
  phone: string;
  postalCode: string;
  city: string;
  addressLine: string;
};

export const findAll = (memberId: number) =>
  prisma.memberAddress.findMany({
    where: { memberId },
    select,
    orderBy: [{ isDefault: "desc" }, { id: "asc" }],
  });

export const findOne = (memberId: number, id: number) =>
  prisma.memberAddress.findFirst({ where: { id, memberId }, select });

export const count = (memberId: number) =>
  prisma.memberAddress.count({ where: { memberId } });

export const create = (
  memberId: number,
  data: AddressData,
  isDefault: boolean,
) =>
  prisma.memberAddress.create({
    data: { ...data, memberId, isDefault },
    select,
  });

export const update = (memberId: number, id: number, data: AddressData) =>
  prisma.memberAddress.updateMany({ where: { id, memberId }, data });

export const remove = (memberId: number, id: number) =>
  prisma.memberAddress.deleteMany({ where: { id, memberId } });

// 把這位會員所有地址的「預設」取消
export const unsetDefault = (memberId: number) =>
  prisma.memberAddress.updateMany({
    where: { memberId, isDefault: true },
    data: { isDefault: false },
  });

export const setDefault = (memberId: number, id: number) =>
  prisma.memberAddress.updateMany({
    where: { id, memberId },
    data: { isDefault: true },
  });
