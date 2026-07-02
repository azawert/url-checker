import { useMemo } from 'react';

import { SUPPORTED_URL_PROTOCOLS } from './jobs.constants';

interface UrlListValidationResult {
  urls: string[];
  errors: string[];
  isValid: boolean;
}

const EMPTY_INPUT_ERROR = 'Добавьте хотя бы один URL';
const UNSUPPORTED_PROTOCOL_ERROR = 'Поддерживаются только http и https';
const INVALID_URL_ERROR = 'Некорректный URL';

export function useUrlListValidation(value: string): UrlListValidationResult {
  return useMemo(() => validateUrlList(value), [value]);
}

function validateUrlList(value: string): UrlListValidationResult {
  const urls = value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const errors: string[] = [];

  if (urls.length === 0) {
    errors.push(EMPTY_INPUT_ERROR);
  }

  for (const url of urls) {
    try {
      const parsedUrl = new URL(url);

      if (!isSupportedProtocol(parsedUrl.protocol)) {
        errors.push(`${UNSUPPORTED_PROTOCOL_ERROR}: ${url}`);
      }
    } catch {
      errors.push(`${INVALID_URL_ERROR}: ${url}`);
    }
  }

  return {
    urls,
    errors,
    isValid: errors.length === 0,
  };
}

function isSupportedProtocol(protocol: string): boolean {
  return SUPPORTED_URL_PROTOCOLS.some((supportedProtocol) => supportedProtocol === protocol);
}
