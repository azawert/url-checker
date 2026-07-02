import { UrlCheckStatus } from '../enums/url-check-status.enum';

export interface JobUrlCheckSnapshot {
  id: string;
  url: string;
  status: UrlCheckStatus;
  httpStatus: number | null;
  errorMessage: string | null;
  startedAt: Date | null;
  finishedAt: Date | null;
  durationMs: number | null;
}

interface JobUrlCheckProps {
  id: string;
  url: string;
  status: UrlCheckStatus;
  httpStatus: number | null;
  errorMessage: string | null;
  startedAt: Date | null;
  finishedAt: Date | null;
}

const terminalStatuses = new Set<UrlCheckStatus>([
  UrlCheckStatus.Success,
  UrlCheckStatus.Error,
  UrlCheckStatus.Cancelled,
]);

export class JobUrlCheck {
  private constructor(private readonly props: JobUrlCheckProps) {}

  static create(id: string, url: string): JobUrlCheck {
    return new JobUrlCheck({
      id,
      url,
      status: UrlCheckStatus.Pending,
      httpStatus: null,
      errorMessage: null,
      startedAt: null,
      finishedAt: null,
    });
  }

  get id(): string {
    return this.props.id;
  }

  get url(): string {
    return this.props.url;
  }

  get status(): UrlCheckStatus {
    return this.props.status;
  }

  get isTerminal(): boolean {
    return terminalStatuses.has(this.props.status);
  }

  start(now: Date): void {
    if (this.props.status !== UrlCheckStatus.Pending) {
      return;
    }

    this.props.status = UrlCheckStatus.InProgress;
    this.props.startedAt = now;
  }

  succeed(httpStatus: number, now: Date): void {
    if (this.isTerminal) {
      return;
    }

    this.props.status = UrlCheckStatus.Success;
    this.props.httpStatus = httpStatus;
    this.props.errorMessage = null;
    this.props.finishedAt = now;
  }

  fail(message: string, now: Date, httpStatus: number | null = null): void {
    if (this.isTerminal) {
      return;
    }

    this.props.status = UrlCheckStatus.Error;
    this.props.httpStatus = httpStatus;
    this.props.errorMessage = message;
    this.props.finishedAt = now;
  }

  cancel(now: Date): void {
    if (this.isTerminal) {
      return;
    }

    this.props.status = UrlCheckStatus.Cancelled;
    this.props.finishedAt = now;
  }

  toSnapshot(): JobUrlCheckSnapshot {
    const { startedAt, finishedAt } = this.props;

    return {
      id: this.props.id,
      url: this.props.url,
      status: this.props.status,
      httpStatus: this.props.httpStatus,
      errorMessage: this.props.errorMessage,
      startedAt,
      finishedAt,
      durationMs:
        startedAt && finishedAt ? Math.max(finishedAt.getTime() - startedAt.getTime(), 0) : null,
    };
  }
}
