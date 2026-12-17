const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const userRepository = require("../repositories/user.repository");

// 1. 驗證帳密並產生 7 天 authToken
const login = async (account, password) => {
  const user = await userRepository.findByAccount(account);
  const passwordMatched = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;

  if (!passwordMatched) {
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
