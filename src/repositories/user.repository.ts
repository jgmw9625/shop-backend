import { pool } from "../config/db";
import { prisma } from "../lib/prisma";
import { users } from "../generated/prisma/client";

// 對外公開的欄位（不含 password_hash）
const PUBLIC_COLUMNS = "id, account, name, role, created_at AS createdAt";

type FindByAccountParams = {
  account: string;
};
// 登入用：需要 password_hash 才能比對
const findByAccount = async (params: FindByAccountParams) => {
  const data = await prisma.users.findUnique({
    where: {
      account: params.account,
    },
  });

  if (!data) return null;
  const { password_hash, created_at, ...rest } = data;

  return { ...rest, passwordHash: password_hash };
};

const findAll = async () => {
  const data = await prisma.users.findMany({
    select: {
      account: true,
      id: true,
      role: true,
      name: true,
      created_at: true,
    },
    orderBy: {
      id: "asc",
    },
  });

  return data.map((item) => {
    const { created_at, ...rest } = item;
    return { ...rest, createdAt: created_at };
  });
};

type findByIdParams = {
  id: number;
};
const findById = async (params: findByIdParams) => {
  const data = await prisma.users.findUnique({
    where: {
      id: params.id,
    },
  });

  return data;
};

type CreatAccountParams = Pick<users, "account" | "name" | "role"> & {
  passwordHash: users["password_hash"];
};
const create = async (params: CreatAccountParams) => {
  const data = await prisma.users.create({
    data: {
      account: params.account,
      name: params.name,
      password_hash: params.passwordHash,
      created_at: new Date(),
    },
  });

  return data;
};

export { findByAccount, findAll, findById, create };
