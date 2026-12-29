// 處理資料庫對接
import { prisma } from "../lib/prisma";
import type { MemberStatus } from "../generated/prisma/client";

// 後台可見欄位：不回傳數字 id 和 passwordHash
const adminSelect = {
  uuid: true,
  email: true,
  name: true,
  phone: true,
  status: true,
  adminNote: true,
  lastLoginAt: true,
  createdAt: true,
} as const;

// ---------- 前台 ----------
// 這三支回傳整筆資料（含 passwordHash），只給 service 內部使用，不可直接回給前端

export const findByEmail = (email: string) =>
  prisma.member.findFirst({ where: { email, deletedAt: null } });

export const findByUuid = (uuid: string) =>
  prisma.member.findFirst({ where: { uuid, deletedAt: null } });

export const findById = (id: number) =>
  prisma.member.findFirst({ where: { id, deletedAt: null } });

type CreateParams = {
  email: string;
  passwordHash: string;
  name: string;
  phone: string;
};
export const create = (data: CreateParams) =>
  prisma.member.create({ data, select: { uuid: true } });

type UpdateParams = {
  name?: string;
  phone?: string;
  passwordHash?: string;
  lastLoginAt?: Date;
};
export const update = (id: number, data: UpdateParams) =>
  prisma.member.updateMany({ where: { id, deletedAt: null }, data });

// ---------- 後台 ----------

type FindListParams = {
  skip: number;
  take: number;
  uuid?: string;
  email?: string;
  name?: string;
  phone?: string;
  status?: MemberStatus;
  createdFrom?: Date;
  createdTo?: Date;
};
export const findList = async (params: FindListParams) => {
  const where = {
    deletedAt: null,
    ...(params.uuid && { uuid: params.uuid }),
    ...(params.status && { status: params.status }),
    ...(params.email && { email: { contains: params.email } }),
    ...(params.name && { name: { contains: params.name } }),
    ...(params.phone && { phone: { contains: params.phone } }),
    ...((params.createdFrom || params.createdTo) && {
      createdAt: {
        ...(params.createdFrom && { gte: params.createdFrom }),
        ...(params.createdTo && { lte: params.createdTo }),
      },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.member.findMany({
      where,
      select: adminSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: params.skip,
      take: params.take,
    }),
    prisma.member.count({ where }),
  ]);

  return { items, total };
};

export const findDetail = (uuid: string) =>
  prisma.member.findFirst({
    where: { uuid, deletedAt: null },
    select: {
      ...adminSelect,
      addresses: {
        select: {
          id: true,
          recipient: true,
          phone: true,
          postalCode: true,
          city: true,
          addressLine: true,
          isDefault: true,
        },
        orderBy: [{ isDefault: "desc" }, { id: "asc" }],
      },
    },
  });

export const exists = async (uuid: string) => {
  const count = await prisma.member.count({ where: { uuid, deletedAt: null } });

  return count > 0;
};

export const updateAdminNote = (uuid: string, adminNote: string | null) =>
  prisma.member.updateMany({
    where: { uuid, deletedAt: null },
    data: { adminNote },
  });

// 只有狀態不同才更新，count 為 0 代表不存在或已是目標狀態
export const updateStatus = (uuid: string, status: MemberStatus) =>
  prisma.member.updateMany({
    where: { uuid, deletedAt: null, status: { not: status } },
    data: { status },
  });
