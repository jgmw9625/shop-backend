export class HttpError extends Error {
  constructor(
    message: string,
    public status?: number,
    public errorCode?: number,
  ) {
    super(message);
  }
}

export class BadRequestError extends HttpError {
  status = 400;
  errorCode = 40000;
}

export class NotFoundError extends HttpError {
  status = 404;
  errorCode = 40400;
}

export class ConflictError extends HttpError {
  status = 409;
  errorCode = 40900;
}

export class UnauthorizedEError extends HttpError {
  status = 401;
  errorCode = 40100;
}
