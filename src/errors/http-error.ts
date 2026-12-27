export class BadRequestError extends Error {
  status = 400;
  errorCode = 40000;
}

export class NotFoundError extends Error {
  status = 404;
  errorCode = 40400;
}

export class ConflictError extends Error {
  status = 409;
  errorCode = 40900;
}

export class UnauthorizedEError extends Error {
  status = 401;
  errorCode: number = 40100;
  constructor(message: string, errorCode: number = 40100) {
    super(message);
    this.errorCode = errorCode;
  }
}
