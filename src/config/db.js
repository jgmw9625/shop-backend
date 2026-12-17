const mysql = require("mysql2/promise");

// 連線池：所有 DB 存取共用，連線資訊一律來自環境變數
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  charset: "utf8mb4",
  // 僅限本機開發：無 TLS 時允許向 MySQL 索取 RSA 公鑰（caching_sha2_password 需要）。
  // 預設關閉；正式環境請改用 TLS（ssl 選項），不要開啟這個。
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === "true",
});

// 啟動時確認資料庫連得上，避免到第一個請求才發現設定錯誤
const checkConnection = async () => {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
};

module.exports = { pool, checkConnection };
