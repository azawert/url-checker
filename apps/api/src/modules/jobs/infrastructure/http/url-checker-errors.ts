export class UrlCheckFailedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UrlCheckFailedError';
  }
}

export class UrlCheckCancelledError extends Error {
  constructor() {
    super('URL check was cancelled');
    this.name = 'UrlCheckCancelledError';
  }
}
