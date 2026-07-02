import { ApiError } from '../api';

const UNKNOWN_ERROR_MESSAGE = 'Произошла неизвестная ошибка';

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return UNKNOWN_ERROR_MESSAGE;
}
