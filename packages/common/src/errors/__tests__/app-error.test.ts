import { BadRequestError, UnauthorizedError, ValidationError } from '../app-error.js';

describe('AppError Hierarchy Tests', () => {
  it('should serialize BadRequestError correctly', () => {
    const error = new BadRequestError('Invalid parameter');
    expect(error.statusCode).toBe(400);
    expect(error.serializeErrors()).toEqual([{ message: 'Invalid parameter' }]);
  });

  it('should serialize UnauthorizedError with default message', () => {
    const error = new UnauthorizedError();
    expect(error.statusCode).toBe(401);
    expect(error.serializeErrors()).toEqual([{ message: 'Unauthorized access' }]);
  });

  it('should serialize ValidationError with field array', () => {
    const fieldErrors = [{ field: 'email', message: 'Email is required' }];
    const error = new ValidationError(fieldErrors);
    expect(error.statusCode).toBe(422);
    expect(error.serializeErrors()).toEqual(fieldErrors);
  });
});
