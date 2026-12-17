const { pool } = require("../config/db");

// 對外公開的欄位（不含 password_hash）
const PUBLIC_COLUMNS = "id, account, name, role, created_at AS createdAt";

// 登入用：需要 password_hash 才能比對
const findByAccount = async (account) => {
  const [rows] = await pool.execute(
    "SELECT id, account, name, role, password_hash AS passwordHash FROM users WHERE account = ? LIMIT 1",
    [account],
  );
  return rows[0] || null;
};

const findAll = async () => {
  const [rows] = await pool.execute(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY id`,
  );
  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows[0] || null;
};

const create = async ({ account, passwordHash, name, role }) => {
  const [result] = await pool.execute(
    "INSERT INTO users (account, password_hash, name, role) VALUES (?, ?, ?, ?)",
    [account, passwordHash, name, role],
  );
  return findById(result.insertId);
};

module.exports = { findByAccount, findAll, findById, create };
