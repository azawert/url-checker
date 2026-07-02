import { apiConfig } from './api-config';
import { ApiError, type ApiErrorPayload } from './api-error';

const JSON_CONTENT_TYPE = 'application/json';
const NO_CONTENT_STATUS_CODE = 204;

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

export async function request<TResponse>(
  path: string,
  options: RequestOptions = {},
): Promise<TResponse> {
  const response = await fetch(buildApiUrl(path), {
    ...options,
    headers: buildHeaders(options.headers, options.body),
    body: serializeBody(options.body),
  });

  if (!response.ok) {
    throw await buildApiError(response);
  }

  if (response.status === NO_CONTENT_STATUS_CODE) {
    return undefined as TResponse;
  }

  return (await response.json()) as TResponse;
}

function buildApiUrl(path: string): string {
  return new URL(path, apiConfig.baseUrl).toString();
}

function buildHeaders(headers: HeadersInit | undefined, body: unknown): Headers {
  const result = new Headers(headers);

  if (body !== undefined && !result.has('Content-Type')) {
    result.set('Content-Type', JSON_CONTENT_TYPE);
  }

  return result;
}

function serializeBody(body: unknown): BodyInit | undefined {
  if (body === undefined) {
    return undefined;
  }

  if (typeof body === 'string' || body instanceof FormData || body instanceof Blob) {
    return body;
  }

  return JSON.stringify(body);
}

async function buildApiError(response: Response): Promise<ApiError> {
  const payload = await readErrorPayload(response);
  const normalizedPayload = normalizeErrorPayload(payload);
  const message = normalizeErrorMessage(normalizedPayload, response.status);

  return new ApiError({
    statusCode: response.status,
    message,
    requestId: normalizedPayload?.requestId ?? response.headers.get('x-request-id'),
    payload,
  });
}

async function readErrorPayload(response: Response): Promise<unknown> {
  const contentType = response.headers.get('Content-Type');

  if (!contentType?.includes(JSON_CONTENT_TYPE)) {
    return response.text();
  }

  return response.json();
}

function normalizeErrorPayload(payload: unknown): ApiErrorPayload | null {
  if (typeof payload !== 'object' || payload === null) {
    return null;
  }

  return payload;
}

function normalizeErrorMessage(payload: ApiErrorPayload | null, statusCode: number): string {
  if (!payload?.message) {
    return `Request failed with status ${statusCode}`;
  }

  return Array.isArray(payload.message) ? payload.message.join(', ') : payload.message;
}
