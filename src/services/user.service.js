const bcrypt = require("bcryptjs");
const userRepository = require("../repositories/user.repository");

const ROLES = ["admin", "user"];

const listUsers = () => userRepository.findAll();

const createUser = async ({ account, password, name, role = "user" }) => {
  if (!ROLES.includes(role)) {
    const error = new Error("role 只能是 admin 或 user");
    error.status = 400;
    error.errorCode = 40000;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    return await userRepository.create({ account, passwordHash, name, role });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      const error = new Error("帳號已存在");
      error.status = 409;
      error.errorCode = 40900;
      throw error;
    }
    throw err;
  }
};

module.exports = { listUsers, createUser };
