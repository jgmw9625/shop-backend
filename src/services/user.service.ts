import bcrypt from "bcryptjs";
import { findAll, create } from "../repositories/user.repository";
import { BadRequestError, ConflictError } from "../errors/http-error";
import { users } from "../generated/prisma/client";

const ROLES = ["admin", "user"];

const listUsers = () => findAll();

type CreateUserQuery = {
  account: users["account"];
  password: string;
  name: users["name"];
  role: users["role"];
};
const createUser = async (query: CreateUserQuery) => {
  if (!ROLES.includes(query.role)) {
    const error = new BadRequestError("role 只能是 admin 或 user");

    throw error;
  }

  const passwordHash = await bcrypt.hash(query.password, 10);

  try {
    return await create({
      account: query.account,
      passwordHash,
      name: query.name,
      role: query.role,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    )
      throw new ConflictError("帳號已存在");
    throw error;
  }
};

export { listUsers, createUser };
