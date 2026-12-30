// Cloudinary 上傳簽章。API Secret 只留在後端，不會回傳給前端
import { v2 as cloudinary } from "cloudinary";

export const createUploadSignature = (folder: string) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("未設定 Cloudinary 環境變數");
  }

  // 簽進去的參數，前端上傳時要送一模一樣的值
  // 第一層資料夾表示環境：開發 dev、正式 product（沒設定就用 dev）
  const rootFolder = process.env.CLOUDINARY_ROOT_FOLDER || "dev";
  const fullFolder = `${rootFolder}/shop/${folder}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request(
    { folder: fullFolder, timestamp },
    apiSecret,
  );

  return { cloudName, apiKey, timestamp, folder: fullFolder, signature };
};
