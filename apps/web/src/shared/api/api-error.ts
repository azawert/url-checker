export interface ApiErrorPayload {
  statusCode?: number;
  error?: string;
  message?: string | string[];
  requestId?: string;
}

interface ApiErrorOptions {
  statusCode: number;
  message: string;
  requestId: string | null;
  payload: unknown;
}

export class ApiError extends Error {
  readonly statusCode: number;
  readonly requestId: string | null;
  readonly payload: unknown;

  constructor(options: ApiErrorOptions) {
    super(options.message);
    this.name = 'ApiError';
    this.statusCode = options.statusCode;
    this.requestId = options.requestId;
    this.payload = options.payload;
  }
}
