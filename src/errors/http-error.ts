// 子類別用 constructor 預設值，而不是用欄位賦值：
// 欄位初始化會在 super() 之後執行，會把呼叫端傳進來的 status / errorCode 蓋掉。
export class HttpError extends Error {
  constructor(
    message: string,
    public status: number = 500,
    public errorCode: number = 50000,
  ) {
    super(message);
  }
}

export class BadRequestError extends HttpError {
  constructor(message: string, errorCode: number = 40000) {
    super(message, 400, errorCode);
  }
}

export class NotFoundError extends HttpError {
  constructor(message: string, errorCode: number = 40400) {
    super(message, 404, errorCode);
  }
}

export class ConflictError extends HttpError {
  constructor(message: string, errorCode: number = 40900) {
    super(message, 409, errorCode);
  }
}

export class ForbiddenError extends HttpError {
  constructor(message: string, errorCode: number = 40300) {
    super(message, 403, errorCode);
  }
}

// 呼叫方式維持 (message, status, errorCode)，與 auth.service 既有用法相容
export class UnauthorizedEError extends HttpError {
  constructor(message: string, status: number = 401, errorCode: number = 40100) {
    super(message, status, errorCode);
  }
}
