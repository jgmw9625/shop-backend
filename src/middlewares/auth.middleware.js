const jwt = require("jsonwebtoken");

const verifyAccessToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 檢查是否有帶 Bearer Token
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      errorCode: 90002,
      message: "無效的 accessToken（未提供）",
    });
  }

  const accessToken = authHeader.split(" ")[1];

  try {
    // 驗證 5 分鐘 accessToken
    const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
    req.user = decoded; // 將解碼後的使用者資訊掛載到 req，供後續 API 使用
    next();
  } catch (err) {
    // 過期或簽章錯誤 -> 統一回傳 90002
    return res.status(401).json({
      success: false,
      errorCode: 90002,
      message: "無效的 accessToken",
    });
  }
};

module.exports = { verifyAccessToken };
