export interface SerializedErrorField {
  message: string;
  field?: string;
}

export abstract class AppError extends Error {
  abstract readonly statusCode: number;

  constructor(message: string) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }

  abstract serializeErrors(): SerializedErrorField[];
}

export class BadRequestError extends AppError {
  readonly statusCode = 400;

  constructor(public message: string) {
    super(message);
  }

  serializeErrors(): SerializedErrorField[] {
    return [{ message: this.message }];
  }
}

export class UnauthorizedError extends AppError {
  readonly statusCode = 401;

  constructor(public message: string = 'Unauthorized access') {
    super(message);
  }

  serializeErrors(): SerializedErrorField[] {
    return [{ message: this.message }];
  }
}

export class ForbiddenError extends AppError {
  readonly statusCode = 403;

  constructor(public message: string = 'Forbidden resource') {
    super(message);
  }

  serializeErrors(): SerializedErrorField[] {
    return [{ message: this.message }];
  }
}

export class NotFoundError extends AppError {
  readonly statusCode = 404;

  constructor(public message: string = 'Resource not found') {
    super(message);
  }

  serializeErrors(): SerializedErrorField[] {
    return [{ message: this.message }];
  }
}

export class ConflictError extends AppError {
  readonly statusCode = 409;

  constructor(public message: string) {
    super(message);
  }

  serializeErrors(): SerializedErrorField[] {
    return [{ message: this.message }];
  }
}

export class ValidationError extends AppError {
  readonly statusCode = 422;

  constructor(public errors: { field?: string; message: string }[]) {
    super('Validation failed');
  }

  serializeErrors(): SerializedErrorField[] {
    return this.errors;
  }
}

export class InternalServerError extends AppError {
  readonly statusCode = 500;

  constructor(public message: string = 'Internal server error occurred') {
    super(message);
  }

  serializeErrors(): SerializedErrorField[] {
    return [{ message: this.message }];
  }
}
