import { JobUrlCheck, type JobUrlCheckSnapshot } from './job-url-check.entity';
import { JobStatus } from '../enums/job-status.enum';
import { UrlCheckStatus } from '../enums/url-check-status.enum';
import { JobUrlCheckNotFoundError } from '../errors/job-url-check-not-found.error';

export interface JobStats {
  total: number;
  pending: number;
  inProgress: number;
  success: number;
  error: number;
  cancelled: number;
}

export interface JobSnapshot {
  id: string;
  createdAt: Date;
  status: JobStatus;
  stats: JobStats;
  checks: JobUrlCheckSnapshot[];
}

interface JobProps {
  id: string;
  createdAt: Date;
  status: JobStatus;
  checks: JobUrlCheck[];
  failedReason: string | null;
}

export class Job {
  private constructor(private readonly props: JobProps) {}

  static create(id: string, urls: string[], now: Date, createCheckId: () => string): Job {
    return new Job({
      id,
      createdAt: now,
      status: JobStatus.Pending,
      checks: urls.map((url) => JobUrlCheck.create(createCheckId(), url)),
      failedReason: null,
    });
  }

  get id(): string {
    return this.props.id;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get status(): JobStatus {
    return this.props.status;
  }

  get checks(): readonly JobUrlCheck[] {
    return this.props.checks;
  }

  get isCancelled(): boolean {
    return this.props.status === JobStatus.Cancelled;
  }

  start(): void {
    if (this.props.status !== JobStatus.Pending) {
      return;
    }

    this.props.status = JobStatus.InProgress;

    if (this.props.checks.length === 0) {
      this.props.failedReason = `Job ${this.props.id} has no URL checks`;
      this.props.status = JobStatus.Failed;
    }
  }

  markCheckStarted(checkId: string, now: Date): void {
    if (this.isCancelled) {
      return;
    }

    if (this.props.status === JobStatus.Pending) {
      this.props.status = JobStatus.InProgress;
    }

    this.findCheckOrFail(checkId).start(now);
  }

  markCheckSucceeded(checkId: string, httpStatus: number, now: Date): void {
    if (this.isCancelled) {
      return;
    }

    this.findCheckOrFail(checkId).succeed(httpStatus, now);
    this.completeIfFinished();
  }

  markCheckFailed(
    checkId: string,
    message: string,
    now: Date,
    httpStatus: number | null = null,
  ): void {
    if (this.isCancelled) {
      return;
    }

    this.findCheckOrFail(checkId).fail(message, now, httpStatus);
    this.completeIfFinished();
  }

  markCheckCancelled(checkId: string, now: Date): void {
    this.findCheckOrFail(checkId).cancel(now);
    this.completeIfFinished();
  }

  cancel(now: Date): void {
    if (this.props.status === JobStatus.Completed || this.props.status === JobStatus.Failed) {
      return;
    }

    this.props.status = JobStatus.Cancelled;

    for (const check of this.props.checks) {
      check.cancel(now);
    }
  }

  fail(reason: string): void {
    if (this.isCancelled) {
      return;
    }

    this.props.failedReason = reason;
    this.props.status = JobStatus.Failed;
  }

  pendingChecks(): readonly JobUrlCheck[] {
    return this.props.checks.filter((check) => check.status === UrlCheckStatus.Pending);
  }

  toSnapshot(): JobSnapshot {
    const checks = this.props.checks.map((check) => check.toSnapshot());

    return {
      id: this.props.id,
      createdAt: this.props.createdAt,
      status: this.props.status,
      stats: this.calculateStats(checks),
      checks,
    };
  }

  private completeIfFinished(): void {
    if (this.isCancelled || this.props.status === JobStatus.Failed) {
      return;
    }

    if (this.props.checks.every((check) => check.isTerminal)) {
      this.props.status = JobStatus.Completed;
    }
  }

  private findCheckOrFail(checkId: string): JobUrlCheck {
    const check = this.props.checks.find((item) => item.id === checkId);

    if (!check) {
      throw new JobUrlCheckNotFoundError(checkId);
    }

    return check;
  }

  private calculateStats(checks: JobUrlCheckSnapshot[]): JobStats {
    return checks.reduce<JobStats>(
      (stats, check) => {
        stats.total += 1;

        switch (check.status) {
          case UrlCheckStatus.Pending:
            stats.pending += 1;
            break;
          case UrlCheckStatus.InProgress:
            stats.inProgress += 1;
            break;
          case UrlCheckStatus.Success:
            stats.success += 1;
            break;
          case UrlCheckStatus.Error:
            stats.error += 1;
            break;
          case UrlCheckStatus.Cancelled:
            stats.cancelled += 1;
            break;
        }

        return stats;
      },
      {
        total: 0,
        pending: 0,
        inProgress: 0,
        success: 0,
        error: 0,
        cancelled: 0,
      },
    );
  }
}
