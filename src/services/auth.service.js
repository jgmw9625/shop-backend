const jwt = require("jsonwebtoken");

// 模擬資料庫使用者（實務上會從 SQL 查詢，密碼會用 bcrypt 雜湊）
const mockUsers = [
  { id: 1, account: "admin", password: "password123", name: "管理員" },
];

// 1. 驗證帳密並產生 7 天 authToken
const login = (account, password) => {
  const user = mockUsers.find(
    (u) => u.account === account && u.password === password,
  );

  if (!user) {
    const error = new Error("帳號或密碼錯誤");
    error.status = 401;
    error.errorCode = 90000;
    throw error;
  }

  // 簽發 7 天 authToken
  const authToken = jwt.sign(
    { userId: user.id, account: user.account },
    process.env.AUTH_TOKEN_SECRET,
    { expiresIn: "7d" },
  );

  return {
    authToken,
    user: { id: user.id, account: user.account, name: user.name },
  };
};

// 2. 驗證 authToken 並換發 5 分鐘 accessToken
const refreshAccessToken = (authToken) => {
  try {
    const decoded = jwt.verify(authToken, process.env.AUTH_TOKEN_SECRET);

    // 簽發 5 分鐘 accessToken
    const accessToken = jwt.sign(
      { userId: decoded.userId, account: decoded.account },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "5m" },
    );

    return accessToken;
  } catch (err) {
    // authToken 無效或超過 7 天過期 -> 噴出 90001
    const error = new Error("authToken 無效或已過期");
    error.status = 401;
    error.errorCode = 90001;
    throw error;
  }
};

module.exports = { login, refreshAccessToken };
