export const URL_CHECKER = Symbol('URL_CHECKER');

export interface UrlHeadResult {
  httpStatus: number;
}

export interface UrlChecker {
  head(url: string, signal: AbortSignal): Promise<UrlHeadResult>;
}
